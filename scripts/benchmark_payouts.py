"""Compare REALINR estimates with anonymised, user-supplied payout outcomes.
Accepted columns only: provider,sender_country,beneficiary_country,invoice_amount,
currency,payout_currency,payment_rail,account_tier,transaction_type,estimated_net_inr,
actual_net_inr,quote_date,payout_date.
"""
from __future__ import annotations
import argparse, csv, json, math
from datetime import date
from pathlib import Path
from statistics import mean

REQUIRED = {"provider","sender_country","beneficiary_country","invoice_amount","currency",
 "payout_currency","payment_rail","account_tier","transaction_type","estimated_net_inr",
 "actual_net_inr","quote_date","payout_date"}

def _iso_date(value, field, line):
    try: return date.fromisoformat(value)
    except (TypeError, ValueError): raise ValueError(f"Invalid {field} on CSV line {line}; use YYYY-MM-DD.") from None

def benchmark(path):
    rows = []
    with Path(path).open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        columns = set(reader.fieldnames or [])
        if columns != REQUIRED:
            raise ValueError(f"CSV schema mismatch. Extra columns (possible personal data): {sorted(columns-REQUIRED)}; missing columns: {sorted(REQUIRED-columns)}. Use only the documented anonymised schema.")
        for line, row in enumerate(reader, start=2):
            try: invoice, estimate, actual = (float(row[k]) for k in ("invoice_amount","estimated_net_inr","actual_net_inr"))
            except (TypeError, ValueError): raise ValueError(f"Invalid numeric value on CSV line {line}") from None
            if not all(math.isfinite(v) for v in (invoice,estimate,actual)): raise ValueError(f"Non-finite numeric value on CSV line {line}")
            if invoice <= 0 or estimate < 0 or actual < 0: raise ValueError(f"Out-of-range amount on CSV line {line}")
            for field in ("provider","sender_country","beneficiary_country","payment_rail","account_tier","transaction_type"):
                if not row[field].strip(): raise ValueError(f"Missing {field} on CSV line {line}")
            for field in ("currency","payout_currency"):
                if len(row[field].strip()) != 3 or not row[field].strip().isalpha(): raise ValueError(f"Invalid {field} on CSV line {line}")
            qd, pd = _iso_date(row["quote_date"],"quote_date",line), _iso_date(row["payout_date"],"payout_date",line)
            if pd < qd: raise ValueError(f"payout_date precedes quote_date on CSV line {line}")
            error = estimate-actual
            rows.append({"provider":row["provider"].strip(),"sender_country":row["sender_country"].strip().upper(),
             "beneficiary_country":row["beneficiary_country"].strip().upper(),"currency":row["currency"].strip().upper(),
             "payout_currency":row["payout_currency"].strip().upper(),"payment_rail":row["payment_rail"].strip().lower(),
             "account_tier":row["account_tier"].strip().lower(),"transaction_type":row["transaction_type"].strip().lower(),
             "quote_date":qd.isoformat(),"payout_date":pd.isoformat(),"absolute_error_inr":abs(error),
             "signed_error_inr":error,"actual_net_inr":actual})
    if not rows: raise ValueError("No payout observations found.")
    def metrics(subset):
        nz = [r for r in subset if r["actual_net_inr"] > 0]
        return {"observations":len(subset),"mae_inr":round(mean(r["absolute_error_inr"] for r in subset),2),
         "mean_signed_error_inr":round(mean(r["signed_error_inr"] for r in subset),2),
         "mape_percent":round(mean(r["absolute_error_inr"]/r["actual_net_inr"] for r in nz)*100,4) if nz else None,
         "quote_date_min":min(r["quote_date"] for r in subset),"payout_date_max":max(r["payout_date"] for r in subset)}
    dims=("provider","sender_country","beneficiary_country","currency","payout_currency","payment_rail","account_tier","transaction_type")
    groups={}
    for key in sorted({tuple(row[d] for d in dims) for row in rows}):
        subset=[row for row in rows if tuple(row[d] for d in dims)==key]
        groups["|".join(key)]={**dict(zip(dims,key)),**metrics(subset)}
    return {"classification":"user_supplied_anonymised_payout_observations",**metrics(rows),
     "stratification_dimensions":list(dims),"by_exact_route_and_transaction_class":groups,
     "limitations":["Results describe only supplied observations and dates.","Do not pool different corridors, currencies, rails, account tiers or transaction types.","A payout statement validates one realised transaction, not a future tariff.","FX timing, taxes, intermediary deductions and missing charges can distort comparisons.","Independent verification requires a separate reviewer to inspect source evidence outside this tool."]}

def main():
    parser=argparse.ArgumentParser(description=__doc__); parser.add_argument("csv_file"); parser.add_argument("--output"); args=parser.parse_args()
    output=json.dumps(benchmark(args.csv_file),indent=2)
    if args.output: Path(args.output).write_text(output+"\n",encoding="utf-8")
    print(output)
if __name__=="__main__": main()