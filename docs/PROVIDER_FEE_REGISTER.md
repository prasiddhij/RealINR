# Provider fee assumption register

**Scope:** India-facing international business receipts. All estimates use the invoice currency selected in the calculator and a separate Frankfurter reference rate. A provider's public pricing page is not an account-specific payout quote.

| Provider | Current model | Evidence / limitation | Ranking |
|---|---|---|---|
| Wise | No assumed FX markup or fixed fee. Fee is not included until a route-specific Wise quote is supplied. | Wise says conversion fees vary by currency and charges 18% GST on its fees. Its public Wise Business page lists fixed incoming SWIFT fees for USD, GBP and EUR, but the India receive flow and route can differ. The calculator therefore excludes Wise from the ranked comparison rather than treating the fee as zero. | Excluded pending quote |
| Skydo | USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. 18% GST is applied to the transaction fee. | Public USD schedule and GST described on Skydo's official pricing page. Non-USD invoices use a clearly labelled illustrative fee input; local transfer and SWIFT routes may have different intermediary charges. | Modelled for USD; illustrative for non-USD |
| Payoneer | 2% illustrative withdrawal scenario. | Payoneer publishes a 1–4% withdrawal range for foreign-currency balance to local-currency bank withdrawal in India. Exact fee depends on region and volume and is visible in the account. Other receiving fees may apply by currency and method. | Scenario only; not a verified quote |
| PayPal | 4.40% international commercial receipt fee plus currency-specific fixed fee. No assumed FX spread is added. | Official India fee page lists 4.40% plus a fixed fee by received currency. PayPal conversion is separate and can vary; the calculator's reference rate is not PayPal's executable conversion quote. | Published receipt-fee basis; FX quote excluded |
| Indian Bank (SWIFT) | No generic bank fee or FX markup assumed. | No bank, account type, charge option (OUR/SHA/BEN), correspondent route or remittance advice was specified. Actual fees and FX spread must come from the selected bank's tariff or a transaction quote. | Excluded pending bank quote |

## Official sources checked

- Wise India receiving fees: https://wise.com/in/pricing/receive
- Wise India Business pricing: https://wise.com/in/pricing/business/
- Skydo pricing: https://www.skydo.com/pricing
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees
- CBIC Tax Information Portal: https://taxinformation.cbic.gov.in/
- GST Council: https://gstcouncil.gov.in/

## Evidence rules

For each exact route, record origin and beneficiary countries, invoice currency, payment rail, account/plan, receiving fee, conversion fee/spread, withdrawal fee, fixed fee, intermediary-bank deductions, fee currency, minimums, maximums, tax basis, eligibility, official source URL and access date. Account-specific pricing must be confirmed from the account's own fee schedule or a dated quote.

## Daily automation

REALINR checks the official provider pages and GST source portals every day. See [Daily pricing and GST monitoring policy](PRICING_AND_GST_AUTOMATION.md) and the generated [latest source-monitor report](pricing-monitor/latest.json).

A page change triggers a review flag. It does not automatically rewrite a calculator assumption: arbitrary webpage changes can be navigation, marketing or layout changes rather than a tariff amendment. Only a validated, dated, currency- and route-matched pricing change should alter the model.


## Verification and reconciliation gate

A source monitor reachability result is not an independent pricing verification. The live site now includes a local-only CSV reconciliation workspace and a standardised intake template for redacted actual payout observations. The workspace computes expected-versus-actual net payout variance from supplied records; it does not authenticate source documents, identify reviewers or promote tariff statuses automatically.

**Current data status (2026-12-19):** no real, anonymised payout observations have been supplied to this repository, and no account-specific provider tariff has been independently verified. The sample observation must not be treated as evidence. Until real redacted records and a second-person review are available, all relevant assumptions remain illustrative or public-tariff-reviewed only. See [provider evidence and payout reconciliation protocol](PROVIDER_EVIDENCE_RECONCILIATION.md).
