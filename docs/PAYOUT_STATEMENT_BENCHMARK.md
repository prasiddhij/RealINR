# Payout statement benchmarking

## Purpose

This benchmark compares REALINR's estimated INR net payout with actual outcomes from payout statements. It is distinct from the USD/INR historical-rate backtest: a reference-rate forecast cannot validate provider charges or the amount reaching a beneficiary account.

## Privacy gate

Before running the script, manually create a new CSV containing only these columns:

provider,sender_country,beneficiary_country,invoice_amount,currency,payout_currency,payment_rail,account_tier,transaction_type,estimated_net_inr,actual_net_inr,quote_date,payout_date

Do not include source statements, names, email addresses, client names, addresses, bank/account details, tax identifiers, payment references, statement IDs, screenshots with identifying details or credentials. The script rejects any additional CSV column. Keep original statements in secure personal storage.

Use ISO dates (YYYY-MM-DD), numeric amounts and one transaction per row. Country fields should be ISO country codes. Currency fields should be three-letter currency codes. Record the exact route, rail, account tier and transaction class; do not guess missing fields.

## Run

python scripts/benchmark_payouts.py path/to/anonymised_payouts.csv --output artifacts/payout_benchmark.json

## Metrics and stratification

The report preserves each anonymised observation's invoice amount, estimated net, actual net, signed/absolute error and dates. Summary metrics include observation count, MAE, mean signed error, MAPE and quote/payout date coverage. Each exact-route group is flagged when it reaches 10 observations; this is a preliminary reporting threshold, not statistical proof. It separately reports each exact provider × sender country × beneficiary country × invoice currency × payout currency × payment rail × account tier × transaction type group. This prevents unlike corridors and transaction classes from being silently pooled.

Positive signed error means REALINR estimated a higher net payout than the actual outcome; negative means it estimated lower. MAPE is omitted from zero actual payouts.

## Evidence and interpretation

- Use at least 10 observations per exact group before describing a preliminary pattern; always disclose sample size and date range.
- Keep quote-time and payout-time FX effects distinct from fee deductions where source evidence permits.
- Have a second reviewer compare the anonymised rows with original documents locally. Original statements need not be shared or committed.
- A statement validates one realised transaction, not a provider's future tariff.
- User-supplied records are not independent verification unless a separate reviewer checks source documents and calculation methodology.

## Current status

**Awaiting anonymised payout observations.** No actual payout statements have been supplied for this benchmark, so no real-world payout accuracy score is claimed. Synthetic test fixtures validate benchmark software only; they are not provider observations.