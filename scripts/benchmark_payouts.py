"""Compare REALINR estimates with anonymised, user-supplied payout outcomes.

Accepted CSV columns only:
provider,invoice_amount,currency,estimated_net_inr,actual_net_inr,quote_date,payout_date

No names, emails, account numbers, bank details, addresses, tax IDs, client names,
payment references or statement IDs are accepted. The input must be manually
redacted before it is passed to this script.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
from pathlib import Path
from statistics import mean

REQUIRED = {
    "provider", "invoice_amount", "currency",
    "estimated_net_inr", "actual_net_inr", "quote_date", "payout_date",
}


def benchmark(path: str) -> dict:
    rows = []
    with Path(path).open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        columns = set(reader.fieldnames or [])
        if columns != REQUIRED:
            extra = sorted(columns - REQUIRED)
            missing = sorted(REQUIRED - columns)
            raise ValueError(
                f"CSV schema mismatch. Extra columns (possible personal data): {extra}; "
                f"missing columns: {missing}. Use only the documented anonymised schema."
            )
        for line_number, row in enumerate(reader, start=2):
            try:
                invoice = float(row["invoice_amount"])
                estimate = float(row["estimated_net_inr"])
                actual = float(row["actual_net_inr"])
            except (TypeError, ValueError) as exc:
                raise ValueError(f"Invalid numeric value on CSV line {line_number}") from exc
            if not all(math.isfinite(v) for v in (invoice, estimate, actual)):
                raise ValueError(f"Non-finite numeric value on CSV line {line_number}")
            if invoice <= 0 or estimate < 0 or actual < 0:
                raise ValueError(f"Out-of-range amount on CSV line {line_number}")
            if not row["provider"].strip() or len(row["currency"]) != 3:
                raise ValueError(f"Invalid provider or currency on CSV line {line_number}")
            error = estimate - actual
            rows.append({
                "provider": row["provider"].strip(),
                "currency": row["currency"].upper(),
                "absolute_error_inr": abs(error),
                "signed_error_inr": error,
                "actual_net_inr": actual,
            })
    if not rows:
        raise ValueError("No payout observations found.")
    abs_errors = [r["absolute_error_inr"] for r in rows]
    signed_errors = [r["signed_error_inr"] for r in rows]
    nonzero_actual = [r for r in rows if r["actual_net_inr"] > 0]
    mape = (
        mean(r["absolute_error_inr"] / r["actual_net_inr"] for r in nonzero_actual) * 100
        if nonzero_actual else None
    )
    grouped = {}
    for provider in sorted({r["provider"] for r in rows}):
        subset = [r for r in rows if r["provider"] == provider]
        grouped[provider] = {
            "observations": len(subset),
            "mae_inr": round(mean(r["absolute_error_inr"] for r in subset), 2),
            "mean_signed_error_inr": round(mean(r["signed_error_inr"] for r in subset), 2),
        }
    return {
        "classification": "user_supplied_payout_observations",
        "observations": len(rows),
        "mae_inr": round(mean(abs_errors), 2),
        "mean_signed_error_inr": round(mean(signed_errors), 2),
        "mape_percent": round(mape, 4) if mape is not None else None,
        "by_provider": grouped,
        "limitations": [
            "Results describe only the supplied anonymised observations and period.",
            "A payout statement validates that transaction outcome, not a provider's future tariff.",
            "Missing fees, taxes, FX timing or intermediary deductions can distort comparisons.",
            "This report is not an independent audit unless a separate reviewer verifies source documents.",
        ],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_file", help="Path to a manually anonymised payout CSV")
    parser.add_argument("--output", help="Optional JSON report path")
    args = parser.parse_args()
    result = benchmark(args.csv_file)
    output = json.dumps(result, indent=2)
    if args.output:
        Path(args.output).write_text(output + "\n", encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
