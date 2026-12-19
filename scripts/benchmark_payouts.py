"""Compare REALINR estimates with anonymised, user-supplied payout outcomes.

Accepted columns only: provider,sender_country,beneficiary_country,invoice_amount,
currency,payout_currency,payment_rail,account_tier,transaction_type,estimated_net_inr,
actual_net_inr,quote_date,payout_date. Never place source statements or identifiers here.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
from datetime import date
from pathlib import Path
from statistics import mean

REQUIRED = {
    "provider", "sender_country", "beneficiary_country", "invoice_amount",
    "currency", "payout_currency", "payment_rail", "account_tier",
    "transaction_type", "estimated_net_inr", "actual_net_inr",
    "quote_date", "payout_date",
}
GROUP_DIMS = (
    "provider", "sender_country", "beneficiary_country", "currency",
    "payout_currency", "payment_rail", "account_tier", "transaction_type",
)
PRELIMINARY_MINIMUM = 10


def _iso_date(value, field, line):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError(f"Invalid {field} on CSV line {line}; use YYYY-MM-DD.") from None


def benchmark(path):
    rows = []
    with Path(path).open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        columns = set(reader.fieldnames or [])
        if columns != REQUIRED:
            raise ValueError(
                "CSV schema mismatch. Extra columns (possible personal data): "
                f"{sorted(columns - REQUIRED)}; missing columns: "
                f"{sorted(REQUIRED - columns)}. Use only the documented anonymised schema."
            )
        for line, row in enumerate(reader, start=2):
            try:
                invoice, estimate, actual = (
                    float(row[key])
                    for key in ("invoice_amount", "estimated_net_inr", "actual_net_inr")
                )
            except (TypeError, ValueError):
                raise ValueError(f"Invalid numeric value on CSV line {line}") from None
            if not all(math.isfinite(value) for value in (invoice, estimate, actual)):
                raise ValueError(f"Non-finite numeric value on CSV line {line}")
            if invoice <= 0 or estimate < 0 or actual < 0:
                raise ValueError(f"Out-of-range amount on CSV line {line}")
            for field in (
                "provider", "sender_country", "beneficiary_country",
                "payment_rail", "account_tier", "transaction_type",
            ):
                if not row[field].strip():
                    raise ValueError(f"Missing {field} on CSV line {line}")
            for field in ("currency", "payout_currency"):
                code = row[field].strip()
                if len(code) != 3 or not code.isalpha() or not code.isascii():
                    raise ValueError(f"Invalid {field} on CSV line {line}; use a three-letter code.")
            quote_date = _iso_date(row["quote_date"], "quote_date", line)
            payout_date = _iso_date(row["payout_date"], "payout_date", line)
            if payout_date < quote_date:
                raise ValueError(f"payout_date precedes quote_date on CSV line {line}")
            error = estimate - actual
            rows.append({
                "provider": row["provider"].strip(),
                "sender_country": row["sender_country"].strip().upper(),
                "beneficiary_country": row["beneficiary_country"].strip().upper(),
                "invoice_amount": invoice,
                "currency": row["currency"].strip().upper(),
                "payout_currency": row["payout_currency"].strip().upper(),
                "payment_rail": row["payment_rail"].strip().lower(),
                "account_tier": row["account_tier"].strip().lower(),
                "transaction_type": row["transaction_type"].strip().lower(),
                "quote_date": quote_date.isoformat(),
                "payout_date": payout_date.isoformat(),
                "estimated_net_inr": estimate,
                "actual_net_inr": actual,
                "absolute_error_inr": abs(error),
                "signed_error_inr": error,
                "absolute_percentage_error": abs(error) / actual if actual > 0 else None,
            })
    if not rows:
        raise ValueError("No payout observations found.")

    def metrics(subset):
        nonzero = [row for row in subset if row["actual_net_inr"] > 0]
        quote_dates = [row["quote_date"] for row in subset]
        payout_dates = [row["payout_date"] for row in subset]
        return {
            "observation_count": len(subset),
            "preliminary_pattern_threshold_met": len(subset) >= PRELIMINARY_MINIMUM,
            "mae_inr": round(mean(row["absolute_error_inr"] for row in subset), 2),
            "mean_signed_error_inr": round(mean(row["signed_error_inr"] for row in subset), 2),
            "mape_percent": round(
                mean(row["absolute_percentage_error"] for row in nonzero) * 100, 4
            ) if nonzero else None,
            "quote_date_min": min(quote_dates),
            "quote_date_max": max(quote_dates),
            "payout_date_min": min(payout_dates),
            "payout_date_max": max(payout_dates),
        }

    groups = {}
    keys = sorted({tuple(row[dimension] for dimension in GROUP_DIMS) for row in rows})
    for key in keys:
        subset = [
            row for row in rows
            if tuple(row[dimension] for dimension in GROUP_DIMS) == key
        ]
        groups["|".join(key)] = {**dict(zip(GROUP_DIMS, key)), **metrics(subset)}

    return {
        "classification": "user_supplied_anonymised_payout_observations",
        **metrics(rows),
        "stratification_dimensions": list(GROUP_DIMS),
        "by_exact_route_and_transaction_class": groups,
        "observation_records": rows,
        "limitations": [
            "Results describe only supplied observations and dates.",
            "Do not pool different corridors, currencies, rails, account tiers or transaction types.",
            "A payout statement validates one realised transaction, not a future tariff.",
            "FX timing, taxes, intermediary deductions and missing charges can distort comparisons.",
            "The preliminary threshold is a reporting guardrail, not statistical proof.",
            "Independent verification requires a separate reviewer to inspect source evidence outside this tool.",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_file")
    parser.add_argument("--output")
    args = parser.parse_args()
    output = json.dumps(benchmark(args.csv_file), indent=2)
    if args.output:
        Path(args.output).write_text(output + "\n", encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
