# Provider fee assumption register

**Calculator status: mixed evidence. Skydo USD fee tiers and PayPal published international commercial fees are represented as source-based models; Wise and SWIFT remain illustrative, and Payoneer uses a scenario midpoint within a published account-dependent range. No provider result is an account-specific quote or independently verified offer.**

The values below describe the calculator inputs and their evidence boundaries. Skydo's USD tiers and PayPal's published India international commercial fee schedule are encoded as source-based models, not account-specific quotes. Other assumptions remain illustrative. The official source review is documented in [INDEPENDENT_FEE_SOURCE_AUDIT.md](INDEPENDENT_FEE_SOURCE_AUDIT.md).

| Method | Current calculator markup | Current flat-fee input | Additional INR deduction | Status | Main reconciliation issue |
|---|---:|---:|---:|---|---|
| Wise | 0.6% | 4.14 invoice-currency units | ₹0 | Unverified / illustrative | Official India pricing says conversion fees vary by currency; GST and rail-specific receiving charges must be separated |
| Skydo | 0.0% | Tiered USD 19 / USD 29 / 0.3% above USD 10,000 | 18% GST on transaction fee | Published USD schedule modelled | Non-USD tiers remain illustrative; SWIFT/intermediary charges may apply |
| Payoneer | 0.0% | Illustrative 2% percentage deduction | ₹0 | Scenario midpoint only | Official page states 1–4% withdrawal fees depending on region and volume; exact account fee must be checked |
| PayPal | 4.0% conversion assumption | 4.40% plus currency-specific fixed fee | ₹0 | Published fee basis modelled | Public page last updated 28 March 2024; confirm current account terms and conversion basis before relying on it |
| Indian Bank (SWIFT) | 2.0% | 15 invoice-currency units | ₹500 | Unverified / illustrative | No specific bank, account tariff, remittance route or correspondent charges selected |

## Official sources reviewed on 2026-12-17

- [Skydo pricing](https://www.skydo.com/pricing): USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000; 18% GST on the transaction fee.
- [PayPal India merchant fees](https://www.paypal.com/in/business/paypal-business-fees): 4.40% plus currency-specific fixed fee for international commercial receipts; the page states it was last updated 28 March 2024. It separately describes conversion spreads.
- [Payoneer India pricing](https://www.payoneer.com/en-in/about/pricing/): 1–4% withdrawal fee for local-currency withdrawal from a different-currency balance, depending on region and volume.



- [Wise India Business receiving fees](https://wise.com/in/pricing/business/receive)
- [Wise India Business pricing](https://wise.com/in/pricing/business/)
- [Skydo pricing](https://www.skydo.com/pricing)
- [Payoneer India pricing](https://www.payoneer.com/en-in/about/pricing/)
- [PayPal India merchant fees](https://www.paypal.com/in/business/paypal-business-fees)

These pages support the source observations in the audit report. They do not establish that an individual user's account, transaction category or payout corridor qualifies for the displayed terms.

## Evidence required before a fee can be marked verified

For every provider and payout corridor, record:

- Official pricing URL and access date, plus a durable source snapshot where possible.
- Sending and receiving countries, invoice currency and payout currency.
- Account/plan type, transaction category and payment rail.
- Receiving fee, conversion fee/spread, withdrawal fee, fixed fee and intermediary/receiving-bank deductions separately.
- Fee currency, minimums, maximums, tier thresholds, GST/tax basis and eligibility conditions.
- Dated account-specific quote or fee schedule when the public page is dynamic or account-dependent.
- Reviewer identity, review date and reconciliation notes.

A public pricing page is primary-source evidence of the terms displayed on that page, but it is not an account-specific quote. A separate reviewer must reproduce the fee for the exact route before a default is labelled independently verified.

## GST source boundary\n\nSee [GST methodology and legal-source register](GST_METHODOLOGY.md) for the primary legal sources and the distinction between GST on the underlying freelancer service, GST on a provider's fee, and other payout deductions. The fee engine accepts an explicit INR tax/deduction input and does not infer a GST rate or tax base.\n\n## Account-level reconciliation pack\n\nThe controlled evidence-intake protocol is documented in [ACCOUNT_LEVEL_RECONCILIATION.md](ACCOUNT_LEVEL_RECONCILIATION.md). Until dated account/corridor evidence and a second-person calculation review are available, all provider defaults remain unverified.\n\n## Product behaviour and release gate

The calculator continues to label its current values as illustrative assumptions. Users can edit them locally, but editing does not verify them. Do not imply that the lowest modelled payout cost is a recommendation.

Before enabling verified provider comparisons:

1. Extend the fee model to represent tiered, currency-specific and route-specific charges.
2. Separate receiving, FX conversion, withdrawal, tax and intermediary-bank components.
3. Add tests for tier boundaries, fee currencies, GST bases, rounding and missing evidence.
4. Reconcile the structured register with `src/calculations.py`, `docs/app.js` and the Cloudflare implementation.
5. Require a second-person review of the exact corridor and account-level evidence.

Until those gates pass, all defaults must remain unverified.
