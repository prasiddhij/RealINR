# Provider pricing evidence and payout reconciliation

**Control objective:** Do not present a provider price as independently verified unless a dated, route-matched primary source and an independently repeated calculation support it. Public tariff checks and actual payout observations are separate evidence classes.

## 1. Evidence hierarchy

1. **Official dated tariff:** provider pricing page, downloadable tariff, or official fee schedule with URL, access date, effective date/version, account eligibility, sender/beneficiary countries, currencies, payment rail and transaction category.
2. **Account-specific quote:** redacted in-app quote or written provider quote showing the exact route, amount, fee components, executable FX rate, quote timestamp and expiry.
3. **Actual payout observation:** redacted payout receipt/remittance advice paired with the corresponding invoice/quote. Capture amount sent, all deductions, rate, date and final credited amount.
4. **Independent review:** a second reviewer who did not prepare the original extraction repeats the fee calculation from the evidence and records their review date and variance explanation.

A reachable webpage is not a verified tariff. A public fee page alone cannot prove account eligibility or the final amount credited. An actual payout without matching quote and route metadata is not a reusable tariff observation.

## 2. Required scope key

Every pricing rule and payout observation must be keyed by provider × sender country × beneficiary country × invoice currency × payout currency × payment rail × account/plan × transaction category. Do not generalise evidence across currencies, routes, plans or rails.

## 3. Evidence record fields

Record source URL, source title, access timestamp (UTC), effective-from/effective-to dates where stated, source version or file hash, exact fee component, fee currency, percentage/fixed basis, thresholds, minimum/maximum, tax basis, eligibility conditions, reviewer and independent reviewer. Preserve a redacted evidence reference; keep original statements in the account holder's secure storage.

Never commit credentials, OTPs, account numbers, client names, addresses, tax identifiers, payment references or unredacted statements.

## 4. Payout reconciliation

For each anonymised payout:
- Match the actual payout to the same route and invoice/quote.
- Separate receiving, transaction, FX conversion, withdrawal, intermediary, receiving-bank and tax charges.
- Use the provider's executable FX rate and timestamp; keep an external reference rate as a separate benchmark.
- Recalculate expected net payout using the exact fee schedule and documented rounding sequence.
- Compare expected net with actual net credited. Report absolute INR variance and percentage variance; retain unexplained residuals rather than forcing a match.
- Test multiple transaction sizes, including amounts immediately below and above every fee-tier boundary.
- Have an independent reviewer repeat the calculation and record the review.

For this CSV-based browser audit, `expected_net_amount` and `net_credited_amount` must be in the same currency (normally INR). Use `provider_fee_amount`, `intermediary_fee_amount`, `bank_fee_amount` and `tax_amount` as separately recorded components. The tool does not infer missing deductions or convert currencies.

## 5. Status definitions

- `unverified`: missing, illustrative, stale or incomplete evidence.
- `public_tariff_reviewed`: official public source checked on a recorded date and scope; not account-specific.
- `account_quote_reconciled`: dated account quote reproduced for the exact route.
- `payout_observed`: one or more actual payout records matched and reconciled; sample size and date range must be shown.
- `independently_verified`: evidence and calculation independently repeated by a second reviewer, with no unexplained material variance under a published tolerance.

Status is route-specific, not provider-wide. Do not award `independently_verified` solely because a CSV has two reviewer names; reviewer identity and evidence must be checked outside the browser tool.

## 6. Current evidence boundary

The repository contains public-source monitoring and documentation, but no authenticated provider account access and no verified, anonymised payout dataset. Any example or template row is not a real payout observation. Until real redacted evidence is supplied and independently reviewed, calculator inputs must remain labelled illustrative/unverified and must not be promoted to verified.

## 7. Release gate

Before changing a production fee assumption, require: dated official evidence; exact route and account scope; independent second-person review; reconciliation across actual payouts where available; tests at tier boundaries; documented variance tolerance; and a reviewed pull request. Page-monitor hash changes only trigger manual review and must never rewrite pricing automatically.
