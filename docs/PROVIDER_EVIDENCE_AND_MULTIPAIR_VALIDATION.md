# Provider evidence and multi-pair validation update

**Evidence review date: 2026-12-19**

## Provider evidence status

The structured public-source review is in `data/provider_corridor_evidence.json`. It records the source URL, review date, fee terms actually visible on the official page, scope and limitations.

| Provider | Public evidence captured | What remains unverified |
|---|---|---|
| Skydo | USD transaction tiers, 18% GST on its fee, advertised zero FX markup and free FIRA | Exact sender-country/currency/rail quote and intermediary charges |
| Payoneer | India withdrawal range of 1%-4% for foreign-currency balance to INR bank | Exact account fee, volume tier and corridor-specific receiving charges |
| PayPal | India international commercial receipt rate of 4.40% plus currency-specific fixed fee | Account quote and currency conversion spread |
| Wise | India Business receiving availability, currency-dependent conversion fee and 18% GST on fees | Exact live conversion fee for each currency and amount |
| Bank SWIFT | No generic fee is asserted | Named bank, account tariff, charge option and actual remittance advice |

These are **public tariff/terms observations**, not five verified account-level payout routes. The official public pages do not disclose enough information to truthfully assign an exact fee to every sender-country × invoice-currency × payment-rail × account-tier combination. REALINR's calculator defaults therefore remain marked illustrative/unverified. Do not copy public fee ranges into a single fixed markup.

## Corridor evidence intake

For each actual supported corridor, collect one row per provider × sender country × beneficiary country × invoice currency × payout currency × payment rail × account tier. Required evidence includes amount, quote/transaction timestamp, all fee line items, FX quote, reference-rate timestamp, tax and net credited amount. Keep the original statement in the account holder's secure storage; submit only redacted evidence. Never commit names, addresses, account numbers, PAN/tax IDs, invoice IDs, login details or full statements.

The existing `docs/ACCOUNT_LEVEL_RECONCILIATION.md` and `scripts/benchmark_payouts.py` remain the intake and reconciliation path. The repository contains synthetic fixtures for software tests only; no real payout observations have been supplied, so no real-world accuracy statistic is claimed.

## Multi-pair empirical testing

Run:

```bash
python -m unittest discover -s tests -v
python scripts/fx_multi_pair_validation.py --start 2015-01-01 --output-dir artifacts/multi_pair_validation
```

Default pairs: USD/INR, EUR/INR, GBP/INR, AUD/INR, CAD/INR, SGD/INR and AED/INR. The pipeline downloads each available reference series independently, saves the raw CSV and SHA-256, evaluates 1/5/20-observation rolling-origin forecasts against a random-walk baseline, and reports calendar-year and prior-volatility-tercile diagnostics. Unsupported or insufficient series are recorded as unavailable rather than replaced with synthetic data.

A scheduled GitHub Actions workflow runs this validation weekly and retains the report, data snapshots and forecasts as an artifact. Reference-rate backtests are not provider-execution or payout validation. Do not pool pair-level metrics or infer that one pair's performance generalises to another.

## Evidence release gates

1. Public tariff reviewed: exact official page, date, scope and currency are recorded.
2. Account quote reconciled: redacted dated account quote/receipt is reproduced for the exact route.
3. Independently verified: a second reviewer repeats the reconciliation.
4. Empirical FX validation: each pair has its own source snapshot, hash, sample window and out-of-sample metrics.
5. Real payout validation: only genuine, redacted payout records count; synthetic fixtures must remain visibly labelled synthetic.

**No provider has been upgraded to account-level verified status by this change. No real payout data has been fabricated or inferred.**
