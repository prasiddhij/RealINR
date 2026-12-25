# Provider fee assumption register

**Review date:** 2026-12-24  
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

## Public source leads

The following official pages were rechecked through 2026-12-24. The dated review records the exact public terms observed, applicable currency/amount scope, account context, explicit tax statements and unresolved route-specific gaps. Public-page access does not establish an account quote or validate the calculator defaults.

- Wise India business receiving fees: https://wise.com/in/pricing/business/receive
- Wise India business receiving workflow and e-FIRC fee: https://wise.com/help/articles/71lNXW0Ls3gEFhUH8PtodV/receiving-payments-for-indian-businesses
- Wise Business pricing: https://wise.com/in/pricing/business/
- SBI revised 2026 cross-border framework (retail inward remittances, pp. 34–37): https://sbi.bank.in/documents/53471/53742/Comprehensive%2BFramework%2B--%2BCross-Border%2BTransactions%2B2026%2B-%2BRevised.pdf/84317666-b5e4-0e8a-c902-8221622df01e?t=1793451526593
- Skydo pricing: https://www.skydo.com/pricing
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India business fees: https://www.paypal.com/in/business/paypal-business-fees
- CBIC Tax Information Portal: https://taxinformation.cbic.gov.in/
- GST Council: https://gstcouncil.gov.in/

## Latest dated public-source review

A public-source desk review was completed on 2026-12-24. The current Wise Help Centre result states an amount equivalent to USD 2 in the requested currency for the INR transfer/e-FIRC process. This conflicts with the USD 2.50 amount recorded in the 22 December review and with Wise's India Business pricing page, which describes e-FIRC as free. Treat the applicable fee as unresolved; do not select any of these values as a calculator input. See [Provider public-source review (24 Dec 2026)](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-24.md), the [23 Dec review](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-23.md) and the [22 Dec review](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-22.md) for the dated comparison.

The review does **not** promote any calculator default. Wise's current India-business help page result documents a USD-equivalent 2 fee for the INR transfer/e-FIRC process, while the 22 Dec review had recorded USD 2.50 and Wise's India Business pricing page says e-FIRC is free. The conflict is unresolved. Wise's conversion pricing remains currency-dependent and its pricing page states 18% GST on Wise fees. Skydo publishes USD amount tiers; Payoneer distinguishes receiving-account charges from India withdrawal charges; PayPal's India merchant-fee page still states a last-updated date of 28 March 2024; and HDFC/SBI publish different inward-remittance terms. These fee events and public schedules are not equivalent and do not establish the exact fee for the calculator route.

`data/provider_fee_evidence.json` intentionally remains unchanged: all five statuses are `unverified`, and its source metadata fields remain empty because public page review alone does not satisfy the validator's route-specific verified-evidence gate. No markup, flat fee or INR deduction was changed. The Wise USD-equivalent e-FIRC transfer charge is documented as a source observation only; it has not been inserted into the calculator's flat-fee field.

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

No real anonymised payout observations or completed independent tariff review are recorded in this repository as of 2026-12-23. The sample observation, if present in any demonstration workflow, is not evidence and must not be used to support accuracy claims.

Before making a provider-accuracy claim, retain redacted source records for multiple transactions where permitted, reconcile expected and actual net payouts by fee component, explain every variance, and obtain a second-person review. Keep personal, account and payment identifiers out of public repository artifacts.

## Monitoring boundary

Automated page reachability or content-change monitoring is not tariff verification. A page can change for reasons unrelated to pricing, and a blocked page is not evidence that a tariff is unchanged. A detected change must create a human review task; it must never silently rewrite calculator defaults. No provider default should be promoted without the evidence requirements above.


## 24 December 2026 source update

The 24 December review adds current HDFC schedule detail: inward remittance is listed as no charge, inward FIRC is ₹200, and the bank separately publishes GST treatment for foreign-exchange charges, including 18% on commissions/fees/charges and an amount-of-currency-exchanged schedule. HDFC explicitly excludes originating/correspondent-bank charges from its listed charges except under its Full Value facility. These items are separate fee events, not a universal inward-transfer price.

The SBI FX Services schedule dated 12 November 2026 adds export-related IRM reporting charges for Export Bill Collection - Realisation: Export Credit Customer NIL; Non-Export Credit Customer ₹50 per IRM up to ₹10 lakh and ₹500 above ₹10 lakh, with GST/TCS and actual out-of-pocket expenses additionally wherever applicable. This is an export-related IRM reporting/documentation line, not a general incoming SWIFT tariff. The prior SBI retail inward-remittance schedule is a separate service.

Payoneer's current public pages continue to distinguish India foreign-currency-to-INR withdrawals (1–4%, account/volume-dependent) from receiving-account charges. Its general receiving-account page says non-local-currency receipts may incur a variable fee, with possible minimums and country exemptions; it does not establish a precise India-specific receiving fee. Wise continues to state USD-equivalent 2 for the e-FIRC transfer in Help Centre while its India pricing page says e-FIRC is free; unresolved. Skydo and PayPal public pricing observations remain as in the 23 December review.

All calculator assumptions remain unverified. The structured evidence JSON is intentionally unchanged because no exact account- and route-specific quote or matched payout evidence was obtained. See [24 December source review](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-24.md).


## 25 December 2026 source update

The 25 December review records a newly surfaced official Wise India Business article, accessed 2026-12-25: https://wise.com/in/blog/how-to-open-wise-business-account. It states that each India Wise Business payment must be at least USD 5 and no more than INR 2.5 million (or equivalent), that currency conversion fees apply, that an amount equivalent to USD 2 in the payment currency is charged for e-FIRC, and that 18% GST applies to Wise fees. The retrieved article does not state its publication/effective date. This corroborates the USD 2 Help Centre wording but does not resolve the separate pricing page's free-eFIRC statement or the USD 2.50 observation in the 22 December review. Keep this conflict unresolved and do not put the e-FIRC amount into the calculator flat-fee field.

Skydo's official standard pricing and FAQ were rechecked: USD 19 up to USD 2,000, USD 29 from USD 2,001 to USD 10,000 and 0.3% above USD 10,000, plus 18% GST on the transaction fee; local transfers avoid SWIFT charges while incoming SWIFT sender/intermediary deductions may apply. Payoneer's India page continues to show 1–4% for different-currency balance withdrawal to INR, with account/volume-specific pricing and USD 29.95 annual fee where receipts are below USD 6,000 in any 12 consecutive months, subject to the paid-plan exception. PayPal's India commercial international receipt remains 4.40% plus currency-specific fixed fee; its page retains the 2024-03-28 last-updated date. HDFC continues to list inward remittance as no charge and inward FIRC at ₹200, with separate GST and correspondent-charge qualifications. SBI's revised 2026 retail framework lists ₹50 per successfully processed inward remittance up to USD 25,000 or equivalent plus IRM-calculated GST slabs; the 12 November 2026 export-related IRM reporting schedule remains a distinct service with customer-category and amount tiers.

No exact route/account quote or matched payout reconciliation was obtained. All five calculator defaults and all five structured JSON statuses remain unchanged and unverified. See [25 December source review](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-25.md).