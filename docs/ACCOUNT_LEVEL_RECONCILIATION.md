# Account-level provider fee reconciliation pack

**Status: prepared for evidence intake. No provider/account has been independently verified.**

This pack is the controlled intake record for reconciling the five REALINR payout methods against dated, account-specific evidence. Do not enter passwords, OTPs, full account numbers, tax IDs, customer names, addresses or unredacted bank statements in this repository.

## 1. Evidence required from the account holder

For each provider or bank route, supply a redacted fee schedule, in-app quote, downloadable transaction receipt, or remittance advice that shows:

- Provider and account/plan type (general plan name only; no login or account identifier).
- Sender country, recipient country, invoice currency and payout currency.
- Transaction type and payment rail (local transfer, SWIFT, card-funded, commercial payment, etc.).
- Quote/transaction date and amount.
- Receiving/collection fee.
- FX rate offered and a comparable reference rate at the same timestamp, where available.
- Conversion fee or FX markup, separately from the receiving fee.
- Withdrawal/settlement fee.
- Intermediary and receiving-bank deductions, if any.
- GST or other tax charged by the provider, with the tax base and invoice/receipt line item.
- Amount finally credited, credit date and any separately stated deduction.
- Official tariff URL or downloadable schedule version.

Redact personal information before sharing. Keep the original evidence in the account holder's own secure storage; REALINR should retain only the minimum redacted evidence needed for reproducibility.

## 2. Reconciliation record

Create one record per provider × corridor × currency × account-plan × transaction type. Never generalise one route's result to all currencies or plans.

| Field | Value |
|---|---|
| Provider / bank | Pending evidence |
| Account / plan class | Pending evidence |
| Sender country → beneficiary country | Pending evidence |
| Invoice currency → payout currency | Pending evidence |
| Payment rail | Pending evidence |
| Transaction amount | Pending evidence |
| Quote / transaction date | Pending evidence |
| Receiving fee and currency | Pending evidence |
| FX quote and timestamp | Pending evidence |
| Reference rate and timestamp | Pending evidence |
| Conversion charge / spread | Pending evidence |
| Withdrawal / settlement fee | Pending evidence |
| Intermediary / receiving-bank charge | Pending evidence |
| Provider-fee GST / tax | Pending evidence |
| Net credited amount | Pending evidence |
| Evidence file reference (redacted) | Pending evidence |
| Official tariff URL / version | Pending evidence |
| Primary reviewer and date | Pending |
| Independent reviewer and date | Pending |
| Variance explanation | Pending |
| Verification status | **UNVERIFIED** |

## 3. Calculation protocol

1. Reproduce the same transaction from the evidence, using exact currency units and the timestamped quote.
2. Convert every charge to a common reporting currency using an explicitly recorded rate and timestamp. Do not combine provider fees with the FX spread.
3. Reconcile gross amount less separately identified receiving, conversion, withdrawal, tax and intermediary charges to the actual net credit.
4. Record rounding at each provider's documented stage where known. If unknown, flag the difference instead of forcing a match.
5. Compare the result with the REALINR engine output and report absolute error, percentage error and the unexplained residual.
6. Have a second reviewer independently repeat the calculation from the redacted source evidence.
7. Test at least one further amount around each fee-tier boundary before promoting a tiered rule to verified.

## 4. Evidence status policy

- `unverified`: illustrative model value or evidence missing/incomplete.
- `public_tariff_reviewed`: official public page checked for a defined date and scope; not account-specific.
- `account_quote_reconciled`: dated account quote/receipt reproduced for the exact corridor and transaction class.
- `independently_verified`: account evidence and calculation independently repeated by a second reviewer, with no unexplained material variance.

A provider may have different statuses for different corridors. A provider name alone must never carry a universal verified status.

## 5. Provider-specific intake status

| Provider | Evidence needed | Current status |
|---|---|---|
| Wise | Account quote/receipt, currency, local/SWIFT rail, conversion fee and receiving charge | **UNVERIFIED** |
| Skydo | Account quote/receipt, amount tier, currency, GST line item and any SWIFT/intermediary deduction | **UNVERIFIED** |
| Payoneer | Account fee schedule, receiving fee, withdrawal/FX fee, region and volume tier | **UNVERIFIED** |
| PayPal | Account transaction receipt, transaction classification, currency-specific fixed fee and conversion details | **UNVERIFIED** |
| Indian bank / SWIFT | Named bank's current schedule, inward remittance advice, correspondent and beneficiary-bank deductions | **UNVERIFIED** |

## 6. What must not be done

- Do not mark a fee verified from a public marketing page alone.
- Do not infer account-specific eligibility from a generic provider fee page.
- Do not infer intermediary charges from the sending amount.
- Do not label the lowest estimate as the cheapest provider without a like-for-like corridor comparison.
- Do not commit private statements, account identifiers or personal tax documents to the public repository.

## Release gate

No account-level provider comparison is publishable as verified until evidence is received, reconciled, independently reviewed and covered by automated tests. Until then the live calculator must retain its unverified/illustrative labels.
