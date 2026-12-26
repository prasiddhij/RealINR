# Provider public-source review

**Review/access date:** 2026-12-26  
**Review type:** Single-review public-source desk check. This is not independent certification, an account quote, or proof of actual payout outcomes.  
**Beneficiary context:** India. Sender country, customer entity, account plan, transaction amount and payment rail are not established unless stated below.

## Decision

The official public pages provide useful, route-limited evidence, but they do not establish one universal fee for each provider. **All five REALINR calculator defaults remain unverified and unchanged.** No real payout records or independent human reviewer were available for this review.

| Provider / bank | Official source and observations on 2026-12-26 | What this supports | What remains unresolved |
|---|---|---|---|
| Wise | [India receiving fees](https://wise.com/in/pricing/receive) and [Wise Business pricing](https://wise.com/in/pricing/business). Receiving is stated to be available only to business customers in India. Conversion fees depend on currency and Wise states 18% GST on Wise fees. The Business pricing page separately lists fixed fees for certain incoming SWIFT currencies (USD 6.11, GBP 2.16, EUR 2.39) and free domestic/non-SWIFT receipts for specified currencies. [Wise India receiving explainer](https://wise.com/in/business/receive-money) says clients using Wise can avoid a USD 4.14 USD-wire fee; that is not evidence that USD 4.14 is Wise's own receiving fee. | Business-only India scope; variable conversion fee; stated GST; route-specific Swift fee examples. | Exact eligible entity/account; actual receiving currency and rail; amount-specific quote; exact conversion fee and tax base; whether a sender-bank charge applies. Do not map the old 0.60% + 4.14 assumption to this schedule. |
| Skydo | [Official pricing](https://www.skydo.com/pricing) lists USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. It states zero FX markup, 18% GST on its transaction fee and free FIRA. Local transfer methods do not incur SWIFT charges; incoming SWIFT can involve sender/intermediary-bank charges. | Published USD tier schedule and stated tax/FX treatment for the described product. | Exact currency/payment method eligibility, sender route, account-specific estimate, correspondent deductions and transaction receipt. Do not apply the USD 19 tier to all amounts or currencies. |
| Payoneer | [India pricing](https://www.payoneer.com/en-in/about/pricing/) states that India-based customers withdrawing a different-currency balance to an INR bank account pay 1–4%, with the exact rate depending on region and transaction volume and shown in-account. It also describes receiving-account fees as currency/account dependent and a USD 29.95 annual account fee where receipts are below USD 6,000 (or equivalent) in any 12 consecutive months, subject to plan exceptions. | Published range and conditions for the India withdrawal case; account-fee conditions. | Exact account quote, withdrawal fee, receiving-account fee/minimum, account plan, currency pair, annual-fee applicability and transaction receipt. Do not treat 2% as a verified universal fee. |
| PayPal | [India merchant fees](https://www.paypal.com/in/business/paypal-business-fees) states that the page was last updated **28 March 2024**. It lists international commercial receipts to India at 4.40% plus a fixed fee. Fixed fees vary by received currency (USD 0.30; INR 3.00; EUR 0.35, among others). It separately lists a 3% conversion fee when converting balances and payments received into another currency, and 4% for other currency conversions. | Publicly stated international commercial fee and currency-specific fixed fee, with a clearly dated page. | The tariff page is dated 2024, so confirm current policy updates and account terms. Confirm transaction classification, received currency, conversion path, any holds/reserves and applicable tax treatment. Do not substitute the old 4.00% + USD 0.30 assumption for the published 4.40% plus fixed fee. |
| State Bank of India inward remittance | [SBI cross-border retail remittance tariff PDF](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) states a retail inward-remittance charge of ₹50 per transaction plus GST, marked as on 02-06-2026 and subject to change. It separately lists return charges for unsuitable/incomplete messages; those are not ordinary receipt fees. | A specific SBI retail inward-remittance charge, subject to the tariff's scope and date. | Whether the beneficiary account and transaction qualify as retail inward remittance; current tariff confirmation; currency conversion spread; sender/intermediary deductions; charge instruction and any separate bank services. This is not a universal “Indian Bank / SWIFT” fee. |

## Important comparison boundaries

- These are different fee events: receiving, conversion, withdrawal, and bank/intermediary deductions must remain separate.
- A public tariff is not an account-specific quote. A tariff review does not prove what a particular customer paid.
- The Wise USD 4.14 reference concerns a possible sender wire charge avoided when the client uses Wise; it must not be represented as a Wise platform fee without route-specific proof.
- Skydo's published tiers are USD-denominated. GST is stated as 18% of Skydo's transaction fee. SWIFT/intermediary charges can be separate.
- Payoneer's 1–4% figure is an account/volume-dependent withdrawal fee for the described India case, not a universal receiving fee.
- PayPal's public tariff page carries a 2024 last-updated date. Its fee and conversion rows are distinct and must not be collapsed into a single percentage.
- SBI's ₹50 + GST figure applies to the published retail inward-remittance schedule. It does not cover every bank, account type, rail or correspondent charge.
- GST on a provider/bank fee is distinct from GST or other tax obligations relating to the freelancer's underlying supply. This review makes no tax determination.

## Evidence status and next gates

| Requirement | Status after this review |
|---|---|
| Dated official public-source desk review | **Completed as a single-review desk check** for the sources above |
| Public tariff reviewed by a second independent person | **Not completed** |
| Exact account-specific quote for each claimed route | **Not supplied** |
| Genuine redacted payout observation and net-credit reconciliation | **Not supplied** |
| Independent second-person re-performance and approval | **Not completed** |
| Actual-user adoption report | **Not supplied** |

The structured provider evidence JSON remains unchanged. All five providers remain unverified; no illustrative calculator value was changed. This document must not be cited as independent verification.

## Sources

All links below are official provider/bank pages. Access date for this desk check: 2026-12-26.

- Wise: https://wise.com/in/pricing/receive
- Wise Business: https://wise.com/in/pricing/business
- Wise India receiving explainer: https://wise.com/in/business/receive-money
- Skydo: https://www.skydo.com/pricing
- Payoneer India: https://www.payoneer.com/en-in/about/pricing/
- PayPal India: https://www.paypal.com/in/business/paypal-business-fees
- SBI retail inward remittance tariff: https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf
