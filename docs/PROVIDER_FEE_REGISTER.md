# Provider fee assumption register

**Review date:** 2027-01-01  
**Scope:** Current illustrative defaults in the RealINR calculator. This register is an evidence-control document, not a provider quote.

## Current calculator defaults

The values below are the values recorded in `data/provider_fee_evidence.json`. They are scenario inputs, not verified tariffs. The fee currency follows the calculator's configured invoice-currency basis unless the interface explicitly says otherwise.

| Provider | Markup input | Flat-fee input | Additional INR input | Evidence status |
|---|---:|---:|---:|---|
| Wise | 0.60% | 4.14 | ₹0 | Unverified |
| Skydo | 0% | 19.00 | ₹0 | Unverified |
| Payoneer | 2.00% | 0 | ₹0 | Unverified |
| PayPal | 4.00% | 0.30 | ₹0 | Unverified |
| Indian Bank (SWIFT) | 2.00% | 15.00 | ₹500 | Unverified |

**Important:** these inputs are not a statement of the providers' current pricing. They may not correspond to the same fee type, currency, payment rail, customer segment or transaction corridor. Do not compare or rank them as if they were equivalent verified quotes.

## Official public-source observations — accessed 2027-01-01

These are public tariff observations, not account quotes or approvals. Detailed corridor, amount tier, account scope, fee components, tax statements and gaps are recorded in [Provider public-source review (1 Jan 2027)](PROVIDER_PUBLIC_SOURCE_REVIEW_2027-01-01.md).

- Wise India receiving: https://wise.com/in/pricing/receive — conversion fee varies by currency; Wise states 18% GST on Wise fees.
- Wise India Business receiving: https://wise.com/in/pricing/business/receive — page describes free eFIRC; this conflicts with the India Business guide's USD 2-equivalent eFIRC statement.
- Wise India Business pricing: https://wise.com/in/pricing/business/ — lists USD 6.11 for receiving USD wire/SWIFT; this is not the USD 4.14 client wire fee avoidance statement.
- Wise India Business guide: https://wise.com/in/blog/how-to-open-wise-business-account — USD 5 minimum, INR 2.5 million maximum/equivalent, conversion fee and USD 2-equivalent eFIRC fee; 18% GST on Wise fees.
- Skydo: https://www.skydo.com/pricing — USD 19 / USD 29 / 0.3% amount tiers and 18% GST on transaction fees.
- Payoneer India: https://www.payoneer.com/en-in/about/pricing/ — 1–4% India foreign-currency-to-INR withdrawal range; account-specific exact fee.
- PayPal India: https://www.paypal.com/in/business/paypal-business-fees — 4.40% plus currency-specific fixed fee for international commercial receipts; page says last updated 2024-03-28.
- HDFC Bank: https://www.hdfc.bank.in/remittance/fees-and-charges — no inward charge, ₹200 per FIRC and published GST treatment.
- SBI retail inward IRC framework: https://sbi.bank.in/documents/53471/53742/Comprehensive%2BFramework%2B--%2BCross-Border%2BTransactions%2B2026%2B-%2BRevised.pdf/84317666-b5e4-0e8a-c902-8221622df01e?t=1793451526593 — ₹50 commission and IRM GST slabs for the specified retail inward route.

## Latest dated public-source review

A public-source desk check was completed on 2027-01-01. See [Provider public-source review (1 Jan 2027)](PROVIDER_PUBLIC_SOURCE_REVIEW_2027-01-01.md). Earlier dated reviews are retained as historical evidence.

The 1 Jan 2027 review corrects the Wise fee-event distinction and records the unresolved eFIRC inconsistency, refreshes the Skydo, Payoneer, PayPal and HDFC observations, and rechecks the SBI retail inward schedule. It does **not** promote any calculator default.

`data/provider_fee_evidence.json` intentionally remains unchanged: all five statuses are `unverified`, and its source metadata fields remain empty because public page review alone does not satisfy the validator’s route-specific verified-evidence gate. No markup, flat fee or INR deduction was changed.

## Mandatory release standard: independent real-world reconciliation

A provider must remain `unverified` until all of the following are retained in the evidence register and independently reviewed:

- Dated, applicable official tariff or account-specific quote for the exact route, account tier, currencies, amount band and payment rail.
- At least one genuine, redacted payout observation with component-level expected-versus-actual fee reconciliation and the final credited amount. Synthetic examples and public marketing prices do not count.
- A recorded reconciliation result, observation count, reconciliation date and variance explanation. Every material variance must be resolved or explicitly bounded before approval.
- A named primary reviewer and a different independent reviewer who confirms the source records and arithmetic.
- A durable evidence reference that can be audited without exposing personal, account, payment or tax identifiers.

The software validator enforces the presence of these independent-reconciliation fields before it accepts `verified` or `account_quote`. It cannot authenticate records or decide whether a human review is genuine; the independent reviewer remains accountable. No real payout evidence has been supplied to this repository, so all five providers remain unverified.

## Evidence required before promotion

For every provider and exact payment route, capture:

1. Origin country and beneficiary country.
2. Invoice and settlement currencies.
3. Payment rail and transaction type.
4. Customer segment, account plan and eligibility conditions.
5. Receiving, conversion, withdrawal and fixed fees as separate components.
6. Fee currency, minimums, maximums, thresholds and tier boundaries.
7. Intermediary-bank deductions and OUR/SHA/BEN charge treatment, where relevant.
8. Tax treatment and the exact tax base, separately from provider fees.
9. Official source URL, access date, effective date and a saved source excerpt or evidence file.
10. Reviewer identity and review date.

An account-specific quote must be labelled as such and must not be generalised to other customers or routes.

## Structured source of truth and validation

`data/provider_fee_evidence.json` is the structured status register. The current status for all five providers is `unverified`. The validator can check that the metadata is complete and that the register matches `src/calculations.py`:

```bash
python -m src.provider_evidence
python -m unittest tests.test_provider_evidence -v
```

A passing validator proves only that the register is internally consistent and that required metadata fields are present. It does not fetch or authenticate a provider page, verify a fee, or establish that a fee applies to a specific transaction.

## Reconciliation and independent review

No real anonymised payout observations or completed independent tariff review are recorded in this repository as of 2027-01-01. The sample observation, if present in any demonstration workflow, is not evidence and must not be used to support accuracy claims.

Before making a provider-accuracy claim, retain redacted source records for multiple transactions where permitted, reconcile expected and actual net payouts by fee component, explain every variance, and obtain a second-person review. Keep personal, account and payment identifiers out of public repository artifacts.

## Monitoring boundary

Automated page reachability or content-change monitoring is not tariff verification. A page can change for reasons unrelated to pricing, and a blocked page is not evidence that a tariff is unchanged. A detected change must create a human review task; it must never silently rewrite calculator defaults. No provider default should be promoted without the evidence requirements above.
