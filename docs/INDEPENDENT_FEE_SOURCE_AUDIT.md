# Independent provider-fee source audit

**Audit date:** 2026-12-14  
**Scope:** Public, official provider pricing pages for India-facing international business receipts.  
**Audit status:** Official-page review completed; account-specific pricing and every payout route have not been independently reproduced with live provider accounts. This is a source audit, not a claim of provider endorsement or a binding quote.

## Executive finding

The current calculator defaults are still prototype parameters. The official pages reviewed do **not** support treating the existing single percentage-plus-flat-fee defaults as verified current tariffs. In particular, Wise pricing is currency- and route-dependent, Skydo has fee tiers, Payoneer varies by account/region/volume, PayPal publishes a distinct international receiving fee and currency-specific fixed fee, and SWIFT charges depend on the actual bank and correspondent route.

Therefore, no provider has been promoted to `verified` in `data/provider_fee_evidence.json`. The live calculator should continue to label its current defaults as illustrative until the pricing engine can represent the fee structures below and an account/corridor-specific reconciliation is completed.

## Official source observations

| Provider | Official source observation | What it means for REALINR | Audit classification |
|---|---|---|---|
| Wise Business India | Conversion fee depends on currency; 18% GST applies to Wise fees. Receiving international SWIFT payments can have separate fixed fees depending on currency. | A universal 0.6% + 4.14 invoice-currency-unit default is not substantiated. Require currency, payment rail and live quote. | Official source reviewed; current model input not verified |
| Skydo | Public pricing page lists USD 19 up to USD 2,000, USD 29 above USD 2,000 to USD 10,000, and 0.3% above USD 10,000; 18% GST applies to transaction fees. It states zero FX markup and free FIRA; incoming SWIFT/intermediary charges may still apply. | Existing flat USD 19 assumption is only representative of one tier before GST. It is not valid for all invoice sizes or rails. | Official source reviewed; current model input not verified |
| Payoneer | Public pricing page lists 1–4% for withdrawal from a foreign-currency balance to local currency, depending on region and volume. Receiving-account charges may be fixed or 1% depending on amount/currency; account-specific fee schedule governs. | Existing 2% markup is not a universal tariff. Separate receiving, conversion and withdrawal components; require the user's account fee schedule for a precise quote. | Official source reviewed; account/corridor-specific |
| PayPal India | Public merchant-fee page lists 4.40% plus a fixed fee for international commercial receipts from outside India. The fixed fee depends on received currency; USD fixed fee is USD 0.30. Currency conversion is a separate consideration and must not be silently folded into the receiving fee. | Existing 4.0% + USD 0.30 default understates the published percentage component for the stated international commercial transaction case. Use the currency-specific fixed fee and model conversion separately. | Official source reviewed; route and conversion details still required |
| Bank SWIFT | No specific Indian bank, account type, incoming-payment schedule or correspondent route is selected in the current model. | A generic 2% + 15 + ₹500 assumption cannot be independently verified. Obtain the bank's schedule and remittance advice for the actual route. | Unverified; bank-specific evidence required |

## Primary sources

All sources below are official provider pages, accessed 2026-12-14:

1. Wise India Business receiving fees: https://wise.com/in/pricing/business/receive
2. Wise India Business fee schedule: https://wise.com/in/pricing/business/
3. Skydo pricing: https://www.skydo.com/pricing
4. Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
5. PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees

## Reconciliation required before enabling verified defaults

For each supported route, capture a dated quote or pricing schedule that specifies:

- Origin country, beneficiary country, invoice currency and payout currency.
- Account type, plan, transaction classification and payment rail.
- Receiving fee, conversion fee/spread, withdrawal fee, fixed fee and intermediary-bank deductions as separate fields.
- Fee currency, tier thresholds, minimums, maximums, tax treatment and eligibility.
- Screenshot/PDF or durable source snapshot, source URL, retrieval date, reviewer and review notes.

A public tariff page is evidence of the published terms shown on that page; it is not proof that a particular account qualifies for those terms or that an individual transfer will execute at the displayed rate. A separate reviewer should reproduce the quote for the exact corridor before a model assumption is marked independently verified.

## Release decision

- Keep all five existing calculator defaults classified as illustrative/unverified.
- Do not replace them with a single blended fee copied from a public page.
- Implement tiered and currency-specific fee components before comparing providers.
- Keep reference-rate benchmarking separate from payout execution-cost validation.
- Do not publish a "cheapest provider" ranking until the same invoice amount, currency, corridor, route and tax basis are compared using verified quotes.
