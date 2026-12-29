# Provider public-source review

**Review/access date:** 2026-12-29  
**Review type:** Single-review public-source desk check. This is not independent certification, an account quote, or proof of actual payout outcomes.  
**Beneficiary context:** India. Sender country, customer entity, account plan and exact payment rail are not established unless explicitly stated below.

## Decision

New detail on Payoneer's India-localized pricing page distinguishes client payment-request methods from receiving-account and withdrawal fees. PayPal's India merchant page was re-read in full and its conversion, micropayment and withdrawal terms are recorded separately. These details improve route-level evidence but do not verify REALINR's calculator inputs. **All five calculator defaults remain unverified and unchanged.** No genuine payout observations or independent second-person review were supplied.

## Provider and bank observations

| Provider / bank | Official source, access date and published scope | Fee components, amount/currency scope and tax | Unresolved gaps |
|---|---|---|---|
| Wise | [Wise India Business receiving help](https://wise.com/help/articles/71lNXW0Ls3gEFhUH8PtodV/receiving-payments-for-indian-businesses) and [India Business pricing](https://wise.com/in/pricing/business/receive), accessed 2026-12-29. India Business verified accounts; automatic conversion to INR and payout to the verified Indian bank account. | Help Centre states a charge equivalent to USD 2 in the requested currency for transfer to the INR account to issue e-FIRC. Per-payment limits are USD 5 minimum and INR 2.5 million maximum or equivalent. Conversion fee varies by currency. Wise states 18% GST on Wise fees. | The India Business pricing page still describes e-FIRC as free, conflicting with the help article's USD-equivalent 2 fee and an earlier USD 2.50 observation. No effective date for the conflicting statements is shown. Exact origin currency, rail, entity eligibility and account quote remain unknown. |
| Skydo | [Official pricing](https://www.skydo.com/pricing) and [fees FAQ](https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge), accessed 2026-12-29. International business payments; published amount tiers are USD-denominated. | USD 19 per payment up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. Skydo states zero FX markup, free FIRA and 18% GST on its transaction fee. Local transfer methods do not incur SWIFT charges; incoming SWIFT may involve sender/intermediary deductions. | Exact origin country, currency eligibility, payment rail, charge instruction and account-specific quote are not supplied. Do not apply USD tiers to another currency or product without confirmation. |
| Payoneer | [Payoneer India pricing](https://www.payoneer.com/en-in/about/pricing/), accessed 2026-12-29. India-localized pricing page. The page distinguishes client payment requests, receiving accounts and withdrawals. | Client payment requests: credit card 2.90% + USD 0.49 (page says all currencies); ACH bank debit 1% (US only). PayPal-funded payment requests 3.99% + USD 0.49 are labelled US only and are not treated as an India route. Receiving accounts: local-currency receipts in the primary location are shown as free; other currencies may incur a variable amount-based fee, country exemptions and minimums. Withdrawal from a different-currency balance to an INR bank account for India customers: 1–4%; exact fee depends on region and transaction volume and is shown in-account. Annual account fee USD 29.95 may apply below USD 6,000 (or equivalent) received in any 12 consecutive months, subject to the paid annual plan first-year exception. | The payment-request card fee is a distinct acceptance route, not the same as a receiving-account or withdrawal fee. The USD 0.49 denomination and applicability to a specific Indian account/merchant category should be confirmed in-account. Exact receiving-account currency fee, withdrawal quote and account plan are unavailable. The page does not state GST treatment for these fee lines. |
| PayPal | [PayPal India merchant fees](https://www.paypal.com/in/business/paypal-business-fees), accessed 2026-12-29. Page applies to India-resident PayPal accounts, says India supports international payments only and states last updated 2024-03-28. | International commercial receipt from outside India: 4.40% plus fixed fee by received currency (USD 0.30; INR 3.00; EUR 0.35 among listed currencies). Conversion of balances/payments received into another currency: 3.0% above base exchange rate. Other currency conversions: 4.0% above base rate. Pre-approved international micropayment rate: 6.00% plus currency-specific fixed fee. Standard business withdrawal to bank: no fee when no currency conversion is involved. | These are separate fee events and must not be combined without knowing the receipt currency and conversion path. Micropayments require application and pre-approval. The page is dated 2024-03-28; confirm policy updates and account terms. GST treatment is not stated on this page. |
| HDFC Bank (named beneficiary bank) | [HDFC remittance fees](https://www.hdfc.bank.in/remittance/fees-and-charges), accessed 2026-12-29. Published bank-side foreign-exchange tariff; exact sender bank, correspondent chain and beneficiary account type are not established. | Inward remittance charge: no charge. Inward FIRC: ₹200 per certificate. HDFC states 18% GST on commissions, fees and charges and separately publishes GST slabs on currency exchanged: up to ₹1 lakh, 0.18% of amount (₹45 min/₹180 max); ₹1–10 lakh, ₹180 + 0.09% of amount (₹180 min/₹990 max); above ₹10 lakh, ₹990 + 0.018% of amount (₹990 min/₹10,800 max). | Originating/correspondent bank charges may be additional. “No inward charge” does not mean no FX conversion cost or no intermediary deductions. Confirm account, currency, conversion quote and charge instruction. |
| State Bank of India (named beneficiary bank) | [SBI FX Services schedule, 2026-11-12](https://sbi.bank.in/documents/16012/1557541/FX%2BServices_12112026.pdf/54060051-2914-f5b1-07a0-46fd4cdb33e8?download=true&version=1.1), previously reviewed and recorded on 2026-12-27. A fresh direct retrieval attempt on 2026-12-29 failed; no newer SBI document was surfaced by this run's search. | The schedule lists inward remittance up to USD 25,000 or equivalent at ₹50 per transaction, with no documents required at IRC; above USD 25,000, ₹50 per transaction with relevant documents. The retail rows do not explicitly state GST. A separate [SBI retail inward tariff PDF](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) says ₹50 + GST as at 2026-06-02. | The newer 2026-11-12 schedule does not repeat the GST wording on the retail rows, while the separate tariff states + GST. Tax treatment remains unresolved pending bank confirmation. Intermediary deductions, FX rate/spread, account eligibility and OUR/SHA/BEN route are not established. This is not a universal SWIFT tariff. |

## Comparison boundaries

- Receiving, card acceptance, conversion, withdrawal, FIRC/e-FIRC, correspondent deductions and bank service fees are separate events.
- Payoneer's 2.90% + USD 0.49 credit-card payment-request fee is not the 1–4% India foreign-currency-to-INR withdrawal fee. ACH and PayPal-funded payment-request lines marked US-only are not treated as Indian routes.
- Payoneer's variable receiving-account fees for non-local currencies do not provide a fixed amount or a complete India corridor quote.
- PayPal's 4.40% commercial receipt fee, currency fixed fee, conversion markup and withdrawal are distinct. The page says 3.0% for converting balances/payments received into another currency and 4.0% for other conversions; micropayments are pre-approved and separately priced.
- Wise's USD-equivalent 2 e-FIRC help statement conflicts with the free-eFIRC India Business pricing page and earlier USD 2.50 observation. Its generic SWIFT fee table is not assumed to apply to this India Business route.
- Skydo's USD amount tiers and GST statement apply only to the published product and fee basis; incoming SWIFT intermediary deductions may be separate.
- HDFC's inward remittance charge and FIRC fee are distinct. GST on fee/commission and GST on currency exchanged are separate published bases.
- SBI's newer retail schedule lists ₹50 for both amount bands but omits GST wording in those rows; the separate June tariff says + GST. The tax treatment needs confirmation.
- GST on a provider/bank fee is distinct from tax on the freelancer's underlying supply. This review makes no tax determination.

## Evidence and approval status

| Requirement | Status |
|---|---|
| Official public pages accessed/reviewed | Completed for sources listed above on 2026-12-29 |
| Exact sender/beneficiary route and payment rail for calculator assumptions | Not supplied |
| Account/plan-specific quotes | Not supplied |
| Genuine redacted payout observations with net-credit reconciliation | Not supplied |
| Independent second-person review and re-performance | Not completed |
| Approval to change any calculator default | Not granted |

The structured `data/provider_fee_evidence.json` is intentionally unchanged. All five providers remain `unverified`; all illustrative calculator values remain unchanged. Public-source review is not account-level verification.

## Source URLs and access date

Wise, Skydo, Payoneer, PayPal and HDFC URLs below were checked on **2026-12-29**. The SBI schedule is retained from the **2026-12-27** review; the fresh retrieval attempt on 2026-12-29 failed. Publication/effective dates are stated separately where the source provides them.

- Wise India Business receiving help: https://wise.com/help/articles/71lNXW0Ls3gEFhUH8PtodV/receiving-payments-for-indian-businesses
- Wise India Business pricing: https://wise.com/in/pricing/business/receive
- Wise India Business guide: https://wise.com/in/blog/how-to-open-wise-business-account
- Skydo pricing: https://www.skydo.com/pricing
- Skydo fees FAQ: https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge
- Payoneer India pricing: https://www.payoneer.com/en-in/about/pricing/
- PayPal India merchant fees: https://www.paypal.com/in/business/paypal-business-fees
- HDFC remittance fees: https://www.hdfc.bank.in/remittance/fees-and-charges
- SBI FX Services schedule (2026-11-12): https://sbi.bank.in/documents/16012/1557541/FX%2BServices_12112026.pdf/54060051-2914-f5b1-07a0-46fd4cdb33e8?download=true&version=1.1
- SBI retail inward tariff (as at 2026-06-02): https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf
