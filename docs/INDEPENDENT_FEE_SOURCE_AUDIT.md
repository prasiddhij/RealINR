# Independent provider-fee source audit

**Review date:** 2026-12-17  
**Scope:** Public official pricing pages relevant to India-facing international business receipts.  
**Status:** Public pricing observations recorded. No account-specific quote or exact SWIFT bank route has been independently verified.

## Findings and calculator treatment

| Provider | Official pricing observation | REALINR treatment |
|---|---|---|
| Wise | India receive pages state conversion fees vary by currency and GST of 18% applies to Wise fees. Wise Business pages also list fixed incoming SWIFT fees by currency, including USD 6.11, GBP 2.16 and EUR 2.39, but those account details/rails must not be assumed to match every India receiving flow. | Wise is excluded from the ranked table until the user supplies the actual Wise quote and payment rail. No generic 0.6% markup or USD 4.14 flat fee is retained. |
| Skydo | Official USD tiers: USD 19 up to USD 2,000; USD 29 from USD 2,001 to USD 10,000; 0.3% above USD 10,000. 18% GST applies to the transaction fee. Zero FX markup is stated; incoming SWIFT/intermediary fees may be charged by other banks. | USD tier schedule and 18% fee GST are represented in the calculator. Non-USD schedule is labelled illustrative. |
| Payoneer | India pricing page describes 1–4% for withdrawal from a foreign-currency balance to local currency, with exact fee depending on region and transaction volume. It also describes receiving fees that depend on currency and amount. | A 2% midpoint is retained only as an illustrative scenario. It is not labelled as a provider tariff or quote. |
| PayPal | Official India page lists 4.40% plus a currency-specific fixed fee for receiving international commercial transactions. Currency conversion is separate. | The 4.40% plus supported fixed-currency fee is modelled. No assumed FX spread is added; the Frankfurter rate is only a reference benchmark. |
| Indian Bank (SWIFT) | Charges depend on bank, account schedule, correspondent banks, charge option and transfer route. | No generic fee is assumed. SWIFT is excluded from the ranked comparison until a bank-specific quote or tariff is entered. |

## Primary sources

- Wise India receiving fees: https://wise.com/in/pricing/receive
- Wise India Business pricing: https://wise.com/in/pricing/business/
- Skydo pricing: https://www.skydo.com/pricing
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees

## GST boundary

- Skydo's 18% GST is applied only to the Skydo transaction fee, as stated on its pricing page.
- Wise states that 18% GST applies to Wise fees; the exact Wise fee is not modelled without a route-specific quote.
- Do not apply 18% to a freelancer's entire invoice automatically.
- Provider GST, freelancer output GST, withholding and bank deductions are separate items.
- Payoneer and PayPal tax treatment should be confirmed from the applicable invoice/account statement rather than inferred from another provider's fee rules.

## Review gate

A public source page can establish published terms but not account eligibility or a final payout. Before any provider is called verified, retain a dated quote or schedule for the exact country, currency, payment method, account plan and transaction category. Keep the reference FX benchmark separate from the provider's executable rate.
