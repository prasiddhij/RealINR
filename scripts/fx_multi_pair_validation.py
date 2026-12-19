#!/usr/bin/env python3
"""Multi-pair rolling-origin FX validation for REALINR.

Uses public reference-rate histories, not provider execution quotes. Each pair is
evaluated independently; annual and ex-post volatility-regime slices are reported
without pooling currencies or claiming that reference rates validate payout fees.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import statistics
import urllib.parse
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

from scripts.fx_empirical_validation import evaluate, parse_rows, write_csv

API_ROOT = "https://api.frankfurter.dev/v1"
DEFAULT_PAIRS = ("USD/INR", "EUR/INR", "GBP/INR", "AUD/INR", "CAD/INR", "SGD/INR", "AED/INR")


def parse_pairs(value: str) -> list[tuple[str, str]]:
    pairs = []
    for item in value.split(","):
        parts = item.strip().upper().split("/")
        if len(parts) != 2 or any(len(code) != 3 or not code.isalpha() for code in parts):
            raise ValueError(f"Invalid pair {item!r}; use comma-separated BASE/QUOTE codes.")
        pair = (parts[0], parts[1])
        if pair[0] == pair[1]:
            raise ValueError(f"Base and quote currencies must differ: {item!r}")
        if pair not in pairs:
            pairs.append(pair)
    if not pairs:
        raise ValueError("At least one currency pair is required.")
    return pairs


def download_pair(base: str, quote: str, start: str, end: str | None = None):
    end = end or date.today().isoformat()
    query = urllib.parse.urlencode({"base": base, "symbols": quote})
    url = f"{API_ROOT}/{start}..{end}?{query}"
    request = urllib.request.Request(url, headers={"User-Agent": "REALINR-MultiPair-Validation/1.0"})
    with urllib.request.urlopen(request, timeout=45) as response:
        payload = json.loads(response.read().decode("utf-8"))
    rows = [{"date": day, "rate": values[quote]} for day, values in payload.get("rates", {}).items()
            if start <= day <= end and quote in values]
    return parse_rows(rows), url


def metric_slice(records: list[dict]) -> dict:
    if not records:
        return {"observations": 0}
    drift = [r["actual_log_return"] - r["drift_forecast"] for r in records]
    rw = [r["actual_log_return"] for r in records]
    return {
        "observations": len(records),
        "drift_mae": statistics.mean(abs(x) for x in drift),
        "random_walk_mae": statistics.mean(abs(x) for x in rw),
        "drift_rmse": math.sqrt(statistics.mean(x * x for x in drift)),
        "random_walk_rmse": math.sqrt(statistics.mean(x * x for x in rw)),
        "drift_directional_accuracy": statistics.mean(r["direction_hit"] for r in records),
        "nominal_90pct_interval_coverage": statistics.mean(r["interval_hit"] for r in records),
    }


def stratify(rows: list[tuple[str, float]], forecast_records: list[dict]) -> dict:
    dates = [r[0] for r in rows]
    rates = [r[1] for r in rows]
    returns = [math.log(rates[i] / rates[i - 1]) for i in range(1, len(rates))]
    vol_by_date = {}
    for i in range(20, len(rates)):
        sample = returns[i - 20:i]
        vol_by_date[dates[i]] = statistics.stdev(sample) * math.sqrt(252)
    usable = [(record, vol_by_date[record["origin_date"]]) for record in forecast_records
              if record["origin_date"] in vol_by_date]
    if not usable:
        return {"by_calendar_year": {}, "by_prior_volatility_tercile": {}}
    vol_values = sorted(value for _, value in usable)
    low_cut = vol_values[len(vol_values) // 3]
    high_cut = vol_values[(2 * len(vol_values)) // 3]
    years: dict[str, list[dict]] = {}
    regimes: dict[str, list[dict]] = {"low": [], "medium": [], "high": []}
    for record, volatility in usable:
        years.setdefault(record["origin_date"][:4], []).append(record)
        label = "low" if volatility <= low_cut else "high" if volatility >= high_cut else "medium"
        regimes[label].append(record)
    return {
        "by_calendar_year": {year: metric_slice(items) for year, items in sorted(years.items())},
        "by_prior_volatility_tercile": {label: metric_slice(items) for label, items in regimes.items()},
        "volatility_cutoffs_annualised": {"low_max": low_cut, "medium_max": high_cut},
        "classification_note": "Volatility terciles use the trailing 20 observed returns available at each forecast origin; cutoffs are descriptive full-sample quantiles and are not model inputs."
    }


def run(pairs: list[tuple[str, str]], start: str, output_dir: Path) -> dict:
    output_dir.mkdir(parents=True, exist_ok=True)
    results = {}
    for base, quote in pairs:
        pair_name = f"{base}/{quote}"
        try:
            rows, source_url = download_pair(base, quote, start)
            if len(rows) < 260:
                raise ValueError(f"Only {len(rows)} observations; at least 260 are required.")
            dataset_path = output_dir / f"{base.lower()}_{quote.lower()}_daily.csv"
            write_csv(dataset_path, rows)
            digest = hashlib.sha256(dataset_path.read_bytes()).hexdigest()
            evaluated = evaluate(rows)
            forecasts_path = output_dir / f"{base.lower()}_{quote.lower()}_forecasts.csv"
            fields = list(evaluated[0]["forecasts"][0])
            with forecasts_path.open("w", newline="", encoding="utf-8") as handle:
                writer = csv.DictWriter(handle, fieldnames=fields)
                writer.writeheader()
                for item in evaluated:
                    writer.writerows(item["forecasts"])
            horizons = {}
            for item in evaluated:
                horizon = str(item["metrics"]["horizon_trading_observations"])
                horizons[horizon] = {
                    "overall": item["metrics"],
                    **stratify(rows, item["forecasts"])
                }
            results[pair_name] = {
                "status": "completed",
                "rate_type": "Frankfurter daily reference rate; not executable bid/ask or provider settlement pricing",
                "source_url": source_url,
                "dataset_file": dataset_path.name,
                "dataset_sha256": digest,
                "observations": len(rows),
                "first_observation": rows[0][0],
                "last_observation": rows[-1][0],
                "horizons": horizons,
                "forecasts_file": forecasts_path.name
            }
        except Exception as exc:
            results[pair_name] = {"status": "unavailable", "reason": f"{type(exc).__name__}: {exc}"}
    completed = sum(value["status"] == "completed" for value in results.values())
    report = {
        "project": "REALINR multi-pair rolling-origin FX validation",
        "retrieved_at_utc": datetime.now(timezone.utc).isoformat(),
        "requested_start": start,
        "method": "Independent expanding-window rolling-origin tests; 252-observation minimum training window; five-observation origin step; 1, 5 and 20 observation horizons; random-walk versus expanding historical-mean drift.",
        "pairs_requested": [f"{a}/{b}" for a, b in pairs],
        "pairs_completed": completed,
        "pairs_unavailable": len(results) - completed,
        "results": results,
        "limitations": [
            "Frankfurter reference rates are not executable provider quotes, bank settlement rates or actual freelancer payouts.",
            "Each pair is evaluated separately; metrics must not be pooled across currencies.",
            "Calendar-year and trailing-volatility slices are descriptive and may have small samples.",
            "Volatility regime labels are ex-post diagnostic buckets, not tradable signals.",
            "This analysis does not validate provider tariffs, tax treatment, intermediary deductions or transaction execution."
        ]
    }
    (output_dir / "multi_pair_validation_report.json").write_text(
        json.dumps(report, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    if completed == 0:
        raise RuntimeError("No requested pair produced a valid empirical dataset; see report.")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pairs", default=",".join(DEFAULT_PAIRS),
                        help="Comma-separated BASE/QUOTE pairs; default covers common INR corridors.")
    parser.add_argument("--start", default="2015-01-01")
    parser.add_argument("--output-dir", type=Path, default=Path("artifacts/multi_pair_validation"))
    args = parser.parse_args()
    report = run(parse_pairs(args.pairs), args.start, args.output_dir)
    print(json.dumps({
        "pairs_completed": report["pairs_completed"],
        "pairs_unavailable": report["pairs_unavailable"],
        "report": str(args.output_dir / "multi_pair_validation_report.json")
    }, indent=2))


if __name__ == "__main__":
    main()
