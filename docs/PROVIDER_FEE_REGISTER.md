# Provider fee assumption register

**Review date:** 2026-12-27  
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

The following official pages are useful starting points for research. Their inclusion does not mean they were successfully accessed on the review date, that the applicable fee was confirmed, or that the calculator values above match them. The register currently has no recorded access date, exact corridor scope or reviewer for any provider.

- Wise India Business guide: https://wise.com/in/blog/how-to-open-wise-business-account
- Wise India Business pricing: https://wise.com/in/pricing/business/receive
- Wise generic SWIFT receiving fees (route applicability must be checked): https://wise.com/help/articles/3EsxRDF4uNpQncdgH480os/fees-for-receiving-money-by-swift
- Skydo pricing: https://www.skydo.com/pricing
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India business fees: https://www.paypal.com/in/business/paypal-business-fees
- HDFC Bank remittance fees: https://www.hdfc.bank.in/remittance/fees-and-charges
- SBI FX Services schedule (12 Nov 2026): https://sbi.bank.in/documents/16012/1557541/FX%2BServices_12112026.pdf/54060051-2914-f5b1-07a0-46fd4cdb33e8?download=true&version=1.1
- SBI retail inward tariff (as at 2 Jun 2026): https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf

## Latest dated public-source review

A further public-source desk check was completed on 2026-12-27. It records official source URLs, access date, applicable currency/corridor, amount limits or tiers, account scope, fee components, explicit GST statements and unresolved gaps. See [Provider public-source review (27 Dec 2026)](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-27.md). The [26 Dec 2026 review](PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-26.md) and earlier reviews remain historical evidence.

The 27 Dec review adds Wise India Business payment limits and the USD-equivalent 2 e-FIRC statement, preserves the conflict with Wise's free-eFIRC pricing page and earlier USD 2.50 observation, and distinguishes the USD 4.14 client-side wire-fee comparison from a Wise fee. It also records the newer SBI FX Services schedule dated 12 Nov 2026: ₹50 per retail inward transaction up to and above USD 25,000, while flagging that the retail rows do not state GST and a separate June tariff says ₹50 + GST. HDFC's current page separately lists no inward charge, ₹200 per FIRC and its GST bases. Skydo, Payoneer and PayPal observations were rechecked. These public schedules are not equivalent and do not establish the exact fee for the calculator route.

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

No real anonymised payout observations or completed independent tariff review are recorded in this repository as of 2026-12-22. The sample observation, if present in any demonstration workflow, is not evidence and must not be used to support accuracy claims.

Before making a provider-accuracy claim, retain redacted source records for multiple transactions where permitted, reconcile expected and actual net payouts by fee component, explain every variance, and obtain a second-person review. Keep personal, account and payment identifiers out of public repository artifacts.

## Monitoring boundary

Automated page reachability or content-change monitoring is not tariff verification. A page can change for reasons unrelated to pricing, and a blocked page is not evidence that a tariff is unchanged. A detected change must create a human review task; it must never silently rewrite calculator defaults. No provider default should be promoted without the evidence requirements above.
