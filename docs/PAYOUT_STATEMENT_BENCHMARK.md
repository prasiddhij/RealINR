# Payout statement benchmarking

## Purpose

This benchmark compares REALINR's estimated INR net payout with actual outcomes from payout statements. It is distinct from the USD/INR historical-rate backtest: a reference-rate forecast cannot validate provider charges or the amount that reaches a beneficiary account.

## Privacy gate

Before running the script, manually create a new CSV containing only these columns:

`provider,invoice_amount,currency,estimated_net_inr,actual_net_inr,quote_date,payout_date`

Do not include or upload source statements, names, email addresses, client names, addresses, bank/account details, tax identifiers, payment references, statement IDs, screenshots with identifying details or credentials. Keep the original statements in your own secure storage. The benchmark script rejects any additional CSV column, including columns that might contain personal information.

Dates should use ISO format (YYYY-MM-DD). Amounts must be numeric. Use the same invoice currency and transaction scope for each estimate/outcome pair. Record only one transaction per row.

## Run

```bash
python scripts/benchmark_payouts.py path/to/anonymised_payouts.csv --output artifacts/payout_benchmark.json
```

The output reports observation count, mean absolute error (MAE), mean signed error, mean absolute percentage error (MAPE), and provider-level MAE/bias. Positive signed error means REALINR estimated a higher net payout than the actual outcome; negative means it estimated lower.

## Evidence and interpretation

- Use at least 10 observations per provider before drawing even a preliminary pattern; disclose the sample size and date range.
- Stratify or separately report by invoice currency, payout corridor, payment rail, account tier and transaction category. Do not combine unlike routes into one provider score.
- Keep quote-time and payout-time FX effects distinct from fee deductions where the source evidence permits.
- Retain a second-person review of the anonymised rows against the original documents locally. The original statements need not be shared with REALINR or committed to GitHub.
- A statement shows one realised transaction. It does not establish a permanent tariff or guarantee a future payout.
- Results from user-supplied records are not described as independent verification unless a separate reviewer has checked the source documents and calculation methodology.

## Current status

**Awaiting anonymised payout observations.** No actual payout statements have been supplied for this benchmark, so no real-world payout accuracy score is claimed. The included tests use synthetic fixtures only to test the benchmark code; they are not provider observations.
