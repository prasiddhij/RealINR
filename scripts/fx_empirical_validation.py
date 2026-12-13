#!/usr/bin/env python3
"""Reproducible rolling-origin FX validation for RealINR (stdlib only).

Downloads daily USD/INR reference rates from Frankfurter, then evaluates
drift-vs-random-walk return forecasts and expanding-vs-trailing volatility
forecasts on chronological rolling origins. Outputs preserve the exact input
CSV and its SHA-256 so a run can be repeated from the same data snapshot.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import statistics
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

API_ROOT = "https://api.frankfurter.dev/v2"
DEFAULT_START = "2015-01-01"
HORIZONS = (1, 5, 20)
Z90 = 1.6448536269514722


def parse_rows(rows):
    clean = []
    seen = set()
    for row in rows:
        day = str(row["date"]).strip()
        value = float(row["rate"])
        parsed = date.fromisoformat(day)
        if day in seen:
            raise ValueError(f"Duplicate observation date: {day}")
        if not math.isfinite(value) or value <= 0:
            raise ValueError(f"Rate must be positive and finite on {day}")
        seen.add(day)
        clean.append((parsed.isoformat(), value))
    clean.sort()
    if len(clean) < 260:
        raise ValueError("At least 260 dated observations are required for a one-year training window.")
    return clean


def load_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        if not reader.fieldnames or not {"date", "rate"}.issubset(set(reader.fieldnames)):
            raise ValueError("CSV must contain date,rate columns.")
        return parse_rows(reader)


def download_series(start=DEFAULT_START, end=None):
    """Fetch reference rates with retries and a FRED fallback.

    Frankfurter is preferred; FRED's DEXINUS daily series is used if the
    primary endpoint is unavailable. The actual source is returned and saved
    in the run manifest so fallback data is never mislabelled.
    """
    end = end or date.today().isoformat()
    query = urllib.parse.urlencode({"base": "USD", "quotes": "INR", "from": start, "to": end})
    url = f"{API_ROOT}/rates?{query}"
    request = urllib.request.Request(url, headers={"User-Agent": "RealINR-Research/1.0"})
    last_error = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode("utf-8"))
            rows = [{"date": item["date"], "rate": item["rate"]} for item in payload if item.get("base") == "USD" and item.get("quote") == "INR" and start <= item["date"] <= end]
            return parse_rows(rows), url, "Frankfurter API (central-bank reference rates)"
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError, ValueError) as exc:
            last_error = exc
            if attempt < 2:
                time.sleep(2 ** attempt)

    fred_url = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXINUS"
    fred_request = urllib.request.Request(fred_url, headers={"User-Agent": "RealINR-Research/1.0"})
    try:
        with urllib.request.urlopen(fred_request, timeout=45) as response:
            text = response.read().decode("utf-8-sig")
        reader = csv.DictReader(text.splitlines())
        rows = []
        for item in reader:
            day = item.get("observation_date", "")
            raw_rate = item.get("DEXINUS", "")
            if not day or not raw_rate or raw_rate == "." or day < start or day > end:
                continue
            rows.append({"date": day, "rate": raw_rate})
        return parse_rows(rows), fred_url, "Federal Reserve Bank of St. Louis FRED series DEXINUS"
    except (urllib.error.URLError, TimeoutError, UnicodeDecodeError, ValueError, KeyError) as exc:
        raise RuntimeError(
            "Could not retrieve a valid USD/INR history from Frankfurter or FRED. "
            f"Frankfurter error: {last_error}; FRED error: {exc}"
        ) from exc


def write_csv(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["date", "rate"])
        writer.writerows(rows)


def mean_absolute(values):
    return sum(abs(x) for x in values) / len(values) if values else None


def rmse(values):
    return math.sqrt(sum(x * x for x in values) / len(values)) if values else None


def bootstrap_mean_ci(values, seed=20261211, repetitions=2000):
    """Deterministic percentile interval for the mean of paired differences."""
    if not values:
        return None
    # Local deterministic PRNG: no dependency on numpy or platform RNG state.
    state = seed & 0xFFFFFFFF
    def randbelow(n):
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state % n
    means = []
    n = len(values)
    for _ in range(repetitions):
        means.append(sum(values[randbelow(n)] for _ in range(n)) / n)
    means.sort()
    return {
        "lower_95": means[int(0.025 * (repetitions - 1))],
        "upper_95": means[int(0.975 * (repetitions - 1))],
        "method": "paired-origin percentile bootstrap",
        "repetitions": repetitions,
    }


def evaluate(rows, min_train=252, step=5, horizons=HORIZONS):
    dates = [x[0] for x in rows]
    rates = [x[1] for x in rows]
    returns = [math.log(rates[i] / rates[i - 1]) for i in range(1, len(rates))]
    return_rows = []
    for horizon in horizons:
        records = []
        start_origin = min_train
        # origin indexes rates; returns available before origin are [0:origin].
        for origin in range(start_origin, len(rates) - horizon, step):
            train = returns[:origin]
            mu = statistics.mean(train)
            sigma = statistics.stdev(train)
            future = returns[origin:origin + horizon]
            realised = sum(future)
            drift_prediction = mu * horizon
            trailing_mu = statistics.mean(train[-20:])
            trailing_prediction = trailing_mu * horizon
            rw_prediction = 0.0
            predicted_sd = sigma * math.sqrt(horizon)
            lower = drift_prediction - Z90 * predicted_sd
            upper = drift_prediction + Z90 * predicted_sd
            records.append({
                "origin_date": dates[origin],
                "target_date": dates[origin + horizon],
                "horizon_days": horizon,
                "train_observations": len(train),
                "actual_log_return": realised,
                "drift_forecast": drift_prediction,
                "random_walk_forecast": rw_prediction,
                "trailing_20_return_mean_forecast": trailing_prediction,
                "drift_abs_error": abs(realised - drift_prediction),
                "trailing_20_return_mean_abs_error": abs(realised - trailing_prediction),
                "random_walk_abs_error": abs(realised - rw_prediction),
                "drift_squared_error": (realised - drift_prediction) ** 2,
                "random_walk_squared_error": (realised - rw_prediction) ** 2,
                "direction_hit": int((drift_prediction >= 0) == (realised >= 0)),
                "interval_hit": int(lower <= realised <= upper),
                "forecast_vol_annualised": sigma * math.sqrt(252),
            })
        if not records:
            raise ValueError(f"Not enough observations for horizon {horizon}.")
        drift_errors = [x["drift_abs_error"] for x in records]
        rw_errors = [x["random_walk_abs_error"] for x in records]
        paired = [x["drift_abs_error"] - x["random_walk_abs_error"] for x in records]
        trailing_paired = [x["drift_abs_error"] - x["trailing_20_return_mean_abs_error"] for x in records]
        metrics = {
            "horizon_trading_observations": horizon,
            "origins": len(records),
            "drift_mae_log_return": mean_absolute([x["actual_log_return"] - x["drift_forecast"] for x in records]),
            "random_walk_mae_log_return": mean_absolute([x["actual_log_return"] for x in records]),
            "drift_rmse_log_return": rmse([x["actual_log_return"] - x["drift_forecast"] for x in records]),
            "random_walk_rmse_log_return": rmse([x["actual_log_return"] for x in records]),
            "trailing_20_return_mean_mae_log_return": mean_absolute([x["actual_log_return"] - x["trailing_20_return_mean_forecast"] for x in records]),
            "trailing_20_return_mean_rmse_log_return": rmse([x["actual_log_return"] - x["trailing_20_return_mean_forecast"] for x in records]),
            "paired_mae_difference_drift_minus_trailing_20_mean": statistics.mean(trailing_paired),
            "paired_mae_difference_drift_minus_trailing_20_mean_95pct_ci": bootstrap_mean_ci(trailing_paired),
            "drift_directional_accuracy": sum(x["direction_hit"] for x in records) / len(records),
            "drift_90pct_interval_coverage": sum(x["interval_hit"] for x in records) / len(records),
            "mean_train_observations": statistics.mean(x["train_observations"] for x in records),
            "paired_mae_difference_drift_minus_random_walk": statistics.mean(paired),
            "paired_mae_difference_95pct_ci": bootstrap_mean_ci(paired),
        }
        if horizon >= 5:
            expanding_vol_errors, trailing_vol_errors = [], []
            for x in records:
                origin_index = dates.index(x["origin_date"])
                train_returns = returns[:origin_index]
                trailing = train_returns[-20:]
                future = returns[origin_index:origin_index + horizon]
                if len(future) >= 2 and len(trailing) >= 10:
                    realised_vol = statistics.stdev(future) * math.sqrt(252)
                    expanding_vol = statistics.stdev(train_returns) * math.sqrt(252)
                    trailing_vol = statistics.stdev(trailing) * math.sqrt(252)
                    expanding_vol_errors.append(realised_vol - expanding_vol)
                    trailing_vol_errors.append(realised_vol - trailing_vol)
            metrics["expanding_volatility_mae_annualised"] = mean_absolute(expanding_vol_errors)
            metrics["trailing_20_observation_volatility_mae_annualised"] = mean_absolute(trailing_vol_errors)
            metrics["volatility_evaluation_origins"] = len(expanding_vol_errors)
        return_rows.append({"metrics": metrics, "forecasts": records})
    return return_rows


def run(data_path, output_dir, start=DEFAULT_START):
    output_dir.mkdir(parents=True, exist_ok=True)
    if data_path is None:
        rows, source_url, source_name = download_series(start=start)
        data_path = output_dir / "usd_inr_daily.csv"
        write_csv(data_path, rows)
    else:
        rows = load_csv(data_path)
        source_url = "User-supplied CSV; see dataset metadata."
        source_name = "User-supplied CSV"
    raw = data_path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    evaluated = evaluate(rows)
    forecasts_path = output_dir / "rolling_origin_forecasts.csv"
    forecast_fields = list(evaluated[0]["forecasts"][0].keys())
    with forecasts_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=forecast_fields)
        writer.writeheader()
        for item in evaluated:
            writer.writerows(item["forecasts"])
    metadata = {
        "project": "RealINR rolling-origin empirical validation",
        "pair": "USD/INR",
        "rate_type": "daily reference rate; not executable bid/ask pricing",
        "source": source_name,
        "source_documentation": "https://frankfurter.dev/ and https://fred.stlouisfed.org/series/DEXINUS",
        "retrieval_timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "source_request": source_url,
        "dataset_file": data_path.name,
        "dataset_sha256": digest,
        "observations": len(rows),
        "first_observation": rows[0][0],
        "last_observation": rows[-1][0],
        "missing_calendar_days": "Weekends and market holidays are absent by design; horizons count observed trading/reference-rate rows.",
        "method": "Expanding-window rolling-origin evaluation; 252-observation minimum training window; origins stepped by 5 observations; horizons 1, 5 and 20 observations.",
        "limitations": [
            "Reference rates are not provider execution prices, and this dataset cannot validate provider fees.",
            "USD/INR alone does not establish performance for other currency pairs or future regimes.",
            "The random-walk and historical-drift models are simple benchmarks, not trading recommendations.",
            "Overlapping forecast horizons are dependent; bootstrap intervals are descriptive and do not correct all time-series dependence.",
            "A 90% Gaussian interval is assessed empirically; nominal coverage is not guaranteed.",
            "Volatility metrics for 5- and 20-observation horizons are noisy because realised volatility is estimated over short windows."
        ],
        "results": [item["metrics"] for item in evaluated]
    }
    report_path = output_dir / "validation_report.json"
    report_path.write_text(json.dumps(metadata, indent=2, allow_nan=False) + "\n", encoding="utf-8")
    return metadata, forecasts_path, report_path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, help="Existing CSV with date,rate columns. Omit to download a fresh snapshot.")
    parser.add_argument("--output-dir", type=Path, default=Path("artifacts/fx_validation"))
    parser.add_argument("--start", default=DEFAULT_START, help="Start date for API download (default: 2015-01-01).")
    args = parser.parse_args()
    metadata, forecasts, report = run(args.data, args.output_dir, args.start)
    print(json.dumps({
        "dataset_sha256": metadata["dataset_sha256"],
        "observations": metadata["observations"],
        "period": [metadata["first_observation"], metadata["last_observation"]],
        "report": str(report),
        "forecasts": str(forecasts),
        "metrics": metadata["results"]
    }, indent=2))


if __name__ == "__main__":
    main()
