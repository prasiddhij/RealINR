# Real payout observation intake

This file is a header-only template. **It contains no real payout observations.**

Use one row per completed transaction only after the source statement or receipt has been reviewed and personal information has been removed. Do not upload or commit original statements.

Required columns are intentionally restricted to the exact schema accepted by `scripts/benchmark_payouts.py`. Do not add names, email addresses, phone numbers, account identifiers, bank references, invoice IDs, PAN/tax IDs, addresses, login details or free-text statement excerpts. The benchmark rejects extra columns.

## Data handling

- Keep source documents with the account holder. Do not commit them to GitHub.
- Use country codes, ISO currency codes and dates in YYYY-MM-DD.
- Enter only completed payout observations with estimated and actual net INR amounts computed on a consistent basis.
- Record provider, route, payment rail, plan tier and transaction type accurately.
- Remove duplicate observations and exclude refunds, reversals or incomplete transfers unless the benchmark design explicitly handles them.
- Start with a small, manually checked sample. Do not publish aggregate metrics until the source evidence and calculation basis have been reviewed.

## Run

```bash
python scripts/benchmark_payouts.py /path/to/redacted_payouts.csv --output artifacts/payout_benchmark.json
```

The report is descriptive of the supplied sample only. It is not proof of future pricing or a recommendation. Compare like-for-like routes and disclose sample size and date range.
