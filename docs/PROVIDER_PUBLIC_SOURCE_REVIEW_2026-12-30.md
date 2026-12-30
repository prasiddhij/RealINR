# Provider public-source review — 30 December 2026

**Review type:** public-source desk review  
**Reviewer:** repository maintainer review  
**Scope:** publicly accessible official pricing pages and bank schedules discovered on 30 December 2026  
**Decision:** no calculator default promoted; all five provider entries remain `unverified`

This review records what official public pages publish. It does not authenticate a user-specific quote, prove that a fee applies to a particular freelancer account, or reconcile an actual payout. Public tariffs are route-, account-, currency-, product- and amount-dependent. A web page being reachable is not verification.

## Findings

| Provider / route | Public information observed | Important scope limits |
|---|---|---|
| Wise, India receiving | India receiving is described as available to business customers. Wise says conversion fees depend on currency and GST of 18% applies to Wise fees. Its India business pricing page lists a USD wire receiving fee of USD 6.11. A separate India receiving FAQ says a client paying through Wise can avoid a USD 4.14 wire-transfer fee. | These are distinct payment paths and must not be collapsed into one flat fee. The applicable account type, payment method, currency and quote must be checked in the user's account. |
| Skydo | Published tiers: USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. Skydo states 18% GST applies to its transaction fee. Local transfer methods do not incur SWIFT charges; incoming SWIFT may involve sender/intermediary charges. | Public tier information is useful for modelling, but the selected receiving route, fee currency, amount boundary and account eligibility still need confirmation. No actual payout observation was supplied. |
| Payoneer India | The India pricing page says India customers' received payments are automatically withdrawn to a local Indian bank within 48 hours and displays a 1–4% withdrawal fee depending on region and transaction volume. It also describes an annual account fee of USD 29.95 under a stated low-receipt condition. | The page says exact fees vary and are available in the account. A single 2% model input is not established as generally applicable. Receiving-account fees and withdrawal fees are separate components. |
| PayPal India | The merchant fee page states a 4.40% fee plus a fixed fee for international commercial transactions received by Indian accounts. The fixed fee depends on the currency received; the USD fixed fee shown is USD 0.30. The same page states 3.0% above the base rate for converting balances and payments received into another currency, and 4.0% for other currency conversions. The page says it was last updated 28 March 2024. | The published page is dated and should be checked against policy updates and the account's current fee schedule. Transaction fee and conversion spread are separate. The illustrative 4% input is not the published 4.40% international commercial transaction fee. |
| Indian bank SWIFT / inward remittance | SBI's retail inward remittance schedule states INR 50 plus GST per successfully processed transaction, with the schedule dated 2 June 2026. HDFC's remittance page currently lists no inward remittance charge for its stated service, while noting possible originating/correspondent-bank charges and applicable GST. | There is no generic Indian-bank tariff. Bank, remittance product, payment purpose, charge option, intermediary route and account terms must be specified. The existing generic SWIFT model input cannot represent all banks. |

## Official sources reviewed

- Wise receiving fees (India): https://wise.com/in/pricing/receive
- Wise India business pricing: https://wise.com/in/pricing/business/
- Wise India receiving workflow and USD wire note: https://wise.com/in/business/receive-money/
- Skydo pricing: https://www.skydo.com/pricing
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees
- SBI cross-border retail remittance charges: https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf
- HDFC remittance fees and charges: https://www.hdfc.bank.in/remittance/fees-and-charges

## Disposition of existing model defaults

The existing illustrative defaults are not changed. In particular, no single fee from the table above is copied into the live calculator because the live model does not yet encode the complete route/account/rail dimensions required for an apples-to-apples comparison.

- Wise: retain `unverified`; distinguish Wise-to-Wise from USD wire receipt and conversion fees.
- Skydo: retain `unverified`; the public tiers can inform a future route-specific scenario but still need exact applicability and payout reconciliation.
- Payoneer: retain `unverified`; do not replace the 2% illustration with a public 1–4% range as though it were a quote.
- PayPal: retain `unverified`; record the published 4.40% + currency-specific fixed fee and conversion charge as separate public-source observations, not as an account quote.
- Bank SWIFT: retain `unverified`; model a named bank and remittance product rather than a generic Indian-bank default.

## Evidence still required before any status promotion

For each provider × account plan × sender country × beneficiary country × invoice currency × payout currency × rail × transaction class:

1. Current dated account-specific quote or applicable tariff.
2. At least one genuine, redacted payout observation with component-level fee reconciliation.
3. Gross amount, every deduction, fee currency, tax, intermediary charge and actual net INR credit.
4. Same-time reference-rate comparison and a documented variance explanation.
5. Primary reviewer plus a different independent reviewer.
6. Exact route scope and evidence reference retained without personal or account identifiers.

No account-specific quotes or payout observations were supplied for this review. All calculator defaults must therefore remain **UNVERIFIED / ILLUSTRATIVE**.
