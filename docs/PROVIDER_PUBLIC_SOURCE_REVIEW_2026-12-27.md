# Provider public-source review

**Review/access date:** 2026-12-27  
**Review type:** Single-review public-source desk check. This is not independent certification, an account quote, or proof of actual payout outcomes.  
**Beneficiary context:** India. Sender country, customer entity, account plan and exact payment rail are not established unless explicitly stated below.

## Decision

Newer official Wise and SBI documentation adds material route and fee-scope detail. The live governance section and evidence register should point to this review. **All five calculator defaults remain unverified and unchanged.** No genuine payout observations or independent second-person review were supplied.

## Provider and bank observations

| Provider / bank | Official source, access date and published scope | Fee components, amount/currency scope and tax | Unresolved gaps |
|---|---|---|---|
| Wise | [Wise India Business account guide](https://wise.com/in/blog/how-to-open-wise-business-account) (accessed 2026-12-27; page indexed as published about two weeks before review; no exact effective date stated). India Business customers; payments from 140+ countries in 24 currencies; conversion to INR and payout to verified Indian bank. [Wise India receiving page](https://wise.com/in/business/receive-money) also checked. | Per-payment limits: USD 5 minimum and INR 2.5 million maximum or equivalent. Conversion fee varies by currency. The guide states an e-FIRC fee equivalent to USD 2 in the payment currency and 18% GST on Wise fees. No recurring fee is stated. | Exact entity eligibility, origin country, receiving currency/rail and quote remain unknown. Wise's [India Business pricing page](https://wise.com/in/pricing/business/receive) describes eFIRC as free, conflicting with the USD-equivalent 2 guide statement. An earlier review captured USD 2.50; that historical observation is not reconciled. Wise's separate [generic Swift receiving fee table](https://wise.com/help/articles/3EsxRDF4uNpQncdgH480os/fees-for-receiving-money-by-swift) lists USD 6.11, EUR 2.39 and GBP 2.16 in the currency received, but its application to the specific India Business receiving route is not established. [Wise's USD 4.14 comparison](https://wise.com/in/business/receive-money) describes a wire fee a client may avoid by paying through Wise; it is not evidence of a Wise receiving fee. |
| Skydo | [Official pricing](https://www.skydo.com/pricing) and [fees FAQ](https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge), accessed 2026-12-27. Product is marketed for international business payments; the published slabs are USD-denominated. | USD 19 per transaction up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. Skydo states zero FX markup, free FIRA and 18% GST on its transaction fee. Local transfer methods do not incur SWIFT charges; incoming SWIFT can involve sender/intermediary deductions. | Exact originating country, currency eligibility, payment rail, charge instruction and account-specific quote are not supplied. Do not apply the USD 19 tier to every invoice or currency. |
| Payoneer | [Payoneer India pricing](https://www.payoneer.com/en-in/about/pricing/), accessed 2026-12-27. Page states India-based customers' foreign-currency balances are automatically withdrawn to local Indian bank accounts. | Withdrawal from a different-currency balance to INR: 1–4% of transaction amount; exact rate depends on region and transaction volume and is shown in-account. Annual account fee USD 29.95 may apply below USD 6,000 (or equivalent) received in any 12 consecutive months, with a paid-plan first-year exception. Receiving-account fees vary by currency and account conditions. | No exact account quote, currency pair, volume tier or receiving-account fee is available. The page does not explicitly establish GST treatment for these fee lines. |
| PayPal | [PayPal India merchant fees](https://www.paypal.com/in/business/paypal-business-fees), accessed 2026-12-27. Page explicitly says India accounts support international payments only and was last updated 2024-03-28. | International commercial receipt from outside India: 4.40% plus fixed fee by currency received (USD 0.30; INR 3.00; EUR 0.35 among listed currencies). Conversion fee is a separate fee event; page lists 3% for converting balances/payments received and 4% for other currency conversions. | Confirm current policy updates, transaction classification, received currency, conversion path, reserves/holds and account terms. The page does not state a GST treatment for these fee lines. The 2024 update date limits freshness. |
| HDFC Bank (named beneficiary bank) | [HDFC remittance fees](https://www.hdfc.bank.in/remittance/fees-and-charges), accessed 2026-12-27. Published bank-side foreign-exchange tariff; no exact sender bank, correspondent chain or beneficiary account type established. | Inward remittance charge: no charge. Inward FIRC: ₹200 per certificate. HDFC states 18% GST on commissions, fees and charges and separately publishes GST slabs on amount of foreign currency exchanged: up to ₹1 lakh, 0.18% of amount (₹45 min/₹180 max); ₹1–10 lakh, ₹180 + 0.09% of amount (₹180 min/₹990 max); above ₹10 lakh, ₹990 + 0.018% of amount (₹990 min/₹10,800 max). | Originating/correspondent bank charges may be additional. “No inward charge” does not mean no FX conversion cost or no intermediary deductions. Confirm account, currency, conversion quote and charge instruction. |
| State Bank of India (named beneficiary bank) | [SBI FX Services schedule, 2026-11-12](https://sbi.bank.in/documents/16012/1557541/FX%2BServices_12112026.pdf/54060051-2914-f5b1-07a0-46fd4cdb33e8?download=true&version=1.1), retail remittance section, accessed 2026-12-27. | The schedule lists inward remittance up to USD 25,000 or equivalent at ₹50 per transaction, with no documents required at IRC; above USD 25,000, ₹50 per transaction with relevant documents. TAT is listed as T+0/T+1 for the lower band and T+1 after documents for the higher band. The retail rows do not explicitly state GST. A separate [SBI retail inward tariff PDF](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) says ₹50 + GST as on 2026-06-02. | The newer 2026-11-12 schedule does not repeat the GST wording on the retail rows, while the separate tariff states + GST. Treat tax treatment as unresolved pending bank confirmation; do not silently combine the documents. Intermediary deductions, FX rate/spread, account eligibility and OUR/SHA/BEN route are not established. This is not a universal SWIFT tariff. |

## Comparison boundaries

- Receiving, conversion, withdrawal, FIRC/eFIRC, correspondent deductions and bank service fees are separate events.
- Amount tiers apply only to the source's stated currency and product. They must not be converted into a generic percentage or applied to another route.
- Wise's USD 2 e-FIRC guide statement, free-eFIRC pricing-page statement and earlier USD 2.50 observation remain a documented conflict. Generic Wise SWIFT receipt fees are not assumed to apply to the India Business route.
- Wise's USD 4.14 reference is a client-side wire-fee saving comparison, not a Wise fee input.
- Payoneer's 1–4% applies to the described India foreign-currency-to-INR withdrawal case; its exact amount is account/volume-dependent.
- PayPal's 4.40% commercial receipt fee, currency fixed fee and conversion fee are separate. Its page carries a 2024-03-28 update date.
- HDFC's inward remittance charge and FIRC fee are distinct. GST on fee/commission and GST on currency exchanged are separate published bases.
- SBI's newer retail schedule lists ₹50 for both amount bands but omits GST wording in those rows; the separate June tariff says + GST. The tax treatment needs confirmation.
- GST on a provider/bank fee is distinct from tax on the freelancer's underlying supply. This review makes no tax determination.

## Evidence and approval status

| Requirement | Status |
|---|---|
| Official public pages accessed/reviewed | Completed for sources listed above on 2026-12-27 |
| Exact sender/beneficiary route and payment rail for calculator assumptions | Not supplied |
| Account/plan-specific quotes | Not supplied |
| Genuine redacted payout observations with net-credit reconciliation | Not supplied |
| Independent second-person review and re-performance | Not completed |
| Approval to change any calculator default | Not granted |

The structured `data/provider_fee_evidence.json` is intentionally unchanged. All five providers remain `unverified`; all illustrative calculator values remain unchanged. Public-source review is not account-level verification.

## Source URLs and access date

All URLs below were accessed on **2026-12-27**. Publication/effective dates are stated separately above where the source provides them.

- Wise India Business guide: https://wise.com/in/blog/how-to-open-wise-business-account
- Wise India receiving: https://wise.com/in/business/receive-money
- Wise India Business pricing: https://wise.com/in/pricing/business/receive
- Wise generic Swift receiving fees: https://wise.com/help/articles/3EsxRDF4uNpQncdgH480os/fees-for-receiving-money-by-swift
- Skydo pricing: https://www.skydo.com/pricing
- Skydo fees FAQ: https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees
- HDFC remittance fees: https://www.hdfc.bank.in/remittance/fees-and-charges
- SBI FX Services schedule (2026-11-12): https://sbi.bank.in/documents/16012/1557541/FX%2BServices_12112026.pdf/54060051-2914-f5b1-07a0-46fd4cdb33e8?download=true&version=1.1
- SBI retail inward tariff (as at 2026-06-02): https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf
