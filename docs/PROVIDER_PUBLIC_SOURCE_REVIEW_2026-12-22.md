# Provider public-source review — 22 December 2026

**Review date:** 2026-12-22  
**Review type:** Public official-source desk review. This is not an account-specific quotation, payout reconciliation or independent tariff certification.  
**Beneficiary context:** India. Sender country, customer entity, plan and exact payment rail are not fixed across all methods.

## Control decision

All five calculator provider defaults remain **UNVERIFIED / ILLUSTRATIVE**. Official public tariffs can identify fee components and scope, but do not establish the amount that a particular account will pay or the net amount credited for a particular payout. No default has been promoted to verified and no fee assumption has been changed on the strength of public pages alone.

## Official-source findings

| Provider | Official source reviewed | Publicly stated terms | What remains unresolved for REALINR |
|---|---|---|---|
| Wise | [India receiving fees](https://wise.com/in/pricing/receive) and [Wise Business pricing](https://wise.com/in/pricing/business/receive) | Receiving feature is for business customers; India residents are directed to Wise Business. Conversion fee depends on currency; 18% GST applies to Wise fees. Wise Business pricing separately lists certain receiving charges by rail/currency, including USD wire/SWIFT and GBP/EUR SWIFT fixed charges. | Account eligibility and entity type; exact currency and rail; actual conversion quote at amount/date; whether receiving charge applies to selected route; eFIRC/settlement details. Do not model one universal Wise percentage or flat fee. |
| Skydo | [Official pricing](https://www.skydo.com/pricing) and [fees FAQ](https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge) | USD 19 up to USD 2,000; USD 29 above USD 2,000 to USD 10,000; 0.3% above USD 10,000. 18% GST applies to transaction fee. Skydo states zero FX markup and FIRA included. Local transfer methods avoid SWIFT charges; incoming SWIFT may carry sender/intermediary deductions. | Exact supported currency, payment method, sender route and account eligibility; actual rate/time of conversion; whether incoming transfer used local rail or SWIFT; correspondent deductions. Do not generalise USD tier schedule to every currency/rail. |
| Payoneer | [India pricing](https://www.payoneer.com/en-in/about/pricing/) | For India-based customers withdrawing a different-currency balance to an INR bank account, published withdrawal fee is 1–4%, with exact fee depending on region and volume and visible in-account. Receiving-account charges can be fixed or 1% for some non-local currency cases. Annual fee may apply below USD 6,000 receipts in 12 consecutive months, with stated plan exceptions. | Account-specific withdrawal rate; receiving-account fee/minimum and currency; plan/volume eligibility; annual-fee applicability; actual payout deductions. Public range is not an account quote. |
| PayPal | [India merchant fees](https://www.paypal.com/in/business/paypal-business-fees) | Official page states last updated 28 March 2024. India accounts support international payments only. International commercial receipt is 4.40% plus currency-specific fixed fee. Currency conversion for received balances is stated as 3.0% above base exchange rate. Standard bank withdrawal is listed as no fee when no conversion is involved. | Confirm current policy updates and account terms; transaction category; received currency; conversion actually applied; fixed fee; any account-specific holds/reserves. Page age makes a current account quote especially important. |
| HDFC Bank | [Remittance fees and charges](https://www.hdfc.bank.in/remittance/fees-and-charges) | Official page lists no inward remittance charge. This does not include all sender/intermediary deductions or the FX spread; separate FIRC/documentation and currency-conversion charges may apply under relevant terms. | Exact account type, payment currency, remitter charge instruction (OUR/SHA/BEN), correspondent route, FX rate/spread and documentation fee. |
| State Bank of India | [Retail cross-border remittance tariff PDF](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) | The published tariff states retail inward remittance charge of ₹50 per transaction plus GST, dated 02 June 2026 and subject to change. It separately lists return charges; those are not ordinary receipt charges. | Confirm current tariff version and applicability to the exact account/transaction; sender/intermediary deductions; charge instruction; currency conversion spread. |

## Important modelling consequences

1. **Separate fee events.** Receiving, currency conversion, withdrawal, correspondent-bank deductions, beneficiary-bank charges and tax on fees must be separate line items.
2. **Do not infer missing values.** If the account quote does not expose a fee or FX rate, mark it unknown rather than filling a generic percentage.
3. **Compare like with like.** The same sender country, beneficiary, invoice/payout currencies, transaction amount, account class, payment rail and charge instruction are required for a valid comparison.
4. **Timestamp the exchange rate.** Compare the actual conversion quote with a reference rate from a comparable timestamp; do not use today's reference rate to explain a past payout.
5. **Keep tax categories separate.** GST on a provider service fee is not the same as GST treatment of a freelancer's underlying supply.
6. **Do not publish cheapest-provider rankings** until the complete net-credit result is evidenced for the same route and amount.

## Evidence required to finish account-level reconciliation

For each provider route, REALINR still needs a redacted account quote or fee screen and a matching redacted payout/remittance record containing only: provider and general plan class; sender and beneficiary countries; invoice and payout currencies; payment rail; transaction amount/date; itemised receiving/conversion/withdrawal/bank fees; FX quote and timestamp; provider-fee GST line; net credited amount; and a redacted evidence reference.

Never upload names, addresses, account numbers, tax identifiers, login credentials, OTPs or unredacted statements to the public repository. The source original should remain in the account holder's secure storage.

## Verification status

| Provider | Public-source review | Account quote | Matched payout | Independent second review | Calculator status |
|---|---|---|---|---|---|
| Wise | Reviewed 2026-12-22 | Not supplied | Not supplied | Not completed | **UNVERIFIED** |
| Skydo | Reviewed 2026-12-22 | Not supplied | Not supplied | Not completed | **UNVERIFIED** |
| Payoneer | Reviewed 2026-12-22 | Not supplied | Not supplied | Not completed | **UNVERIFIED** |
| PayPal | Reviewed 2026-12-22 | Not supplied | Not supplied | Not completed | **UNVERIFIED** |
| Bank SWIFT (HDFC/SBI public tariffs are not interchangeable) | Reviewed 2026-12-22 | Not supplied | Not supplied | Not completed | **UNVERIFIED** |

**Release decision:** retain all unverified labels. No actual payout records or account-specific quotations were available in this review, so account-level accuracy cannot yet be claimed.