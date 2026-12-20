# Provider public-source review

**Review/access date:** 2026-12-20  
**Review type:** Public-source desk review. This is not an account quote, independent tariff certification, or approval of calculator assumptions.  
**Beneficiary context:** India. Origin country, customer entity, plan, payment rail and actual bank route are not established unless explicitly stated below.

## Executive control decision

All five calculator defaults remain **unverified**. Public tariffs describe different fee events and scopes; they cannot be collapsed into the calculator's single illustrative markup/flat-fee inputs. No calculator value was changed.

| Provider / bank | Official source and review date | Published evidence and scope | Material gaps |
|---|---|---|---|
| Wise | [India receiving fees](https://wise.com/in/pricing/receive) · accessed 2026-12-20 | The page says receiving is currently available only to business customers; for India it directs residents to Wise Business. Conversion fees depend on currency. Wise states 18% GST on Wise fees. The page does not establish a single flat fee or percentage for a specified invoice amount in the retrieved content. | Confirm eligible Indian business/entity and account plan; supported currency and receiving rail; exact USD/other-currency amount quote; fee base, minimums and final INR conversion quote. |
| Skydo | [Pricing](https://www.skydo.com/pricing) · accessed 2026-12-20 | Public USD tiers: USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. The page states zero FX markup, 18% GST on transaction fees, and FIRA included. Local transfer methods do not incur SWIFT charges; incoming SWIFT may incur sender/intermediary-bank charges. | Public tier scope is USD-denominated. Confirm actual payment method, currency, sender route, any correspondent deductions, amount-specific estimate and account eligibility. No evidence that the calculator's USD 19 flat input represents every currency/rail. |
| Payoneer | [India pricing](https://www.payoneer.com/en-in/about/pricing/) · accessed 2026-12-20 | For India-based customers withdrawing a different-currency balance to a local INR bank account, the page displays 1–4% of transaction amount; exact fee depends on region and transaction volume and is visible in the account. It says payments are automatically withdrawn to the Indian bank within 48 hours. Receiving-account fees may be a fixed fee or 1% for currencies other than the primary-location currency, depending on amount; exemptions/minimums may apply. Annual account fee is USD 29.95 if receipts are below USD 6,000 (or equivalent) in any 12 consecutive months, subject to stated plan exceptions. | Exact in-account fee, applicable receiving-account fee and minimum, currency pair, account type/plan, annual-fee applicability and any intermediary charges. The automated monitor previously received HTTP 403; this browser review could retrieve the public page. Neither result substitutes for the account fee screen. |
| PayPal | [India merchant fees](https://www.paypal.com/in/business/paypal-business-fees) · accessed 2026-12-20 | Page states **Last Updated: 28 March 2024**. For India accounts, only international payments are supported. International commercial receipt from outside India is 4.40% plus a fixed fee. Fixed fee depends on received currency; examples include USD 0.30, INR 3.00 and EUR 0.35. | Page's stated update date is 2024-03-28, not a 2026 tariff revision. Confirm current policy updates, transaction category, currency, FX conversion rate/spread, reserves/holds and account-specific terms. |
| HDFC Bank inward remittance | [Remittance fees and charges](https://www.hdfc.bank.in/remittance/fees-and-charges) · accessed 2026-12-20 | Official page lists inward remittance charge as no charge. Its footnote says listed bank charges exclude originating/correspondent-bank charges, with a Full Value facility qualification. A separate HDFC inward-remittance page says nil inward charges when the remitter selects **OUR**. It lists ₹200 per FIRC. It also describes GST on fees/charges and GST on foreign currency exchanged under stated slabs. | Applies to HDFC's own listed charges, not a universal USD/INR SWIFT quote. Confirm beneficiary account type, currency, remitter OUR instruction, correspondent route, FX spread and documentation/FIRC need. |
| State Bank of India inward remittance | [Cross Border Retail Remittances tariff PDF](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) · accessed 2026-12-20 | PDF states retail inward remittance charge of ₹50 per transaction plus GST, as on 02-06-2026, subject to change. It separately lists return charges by currency if remittance messages are unsuitable or clarification is not received. | Confirm retail account/transaction applicability, current tariff version, sender/intermediary deductions, currency conversion and charge instruction. Return charges are not ordinary receipt charges. |

## Fee-component and GST interpretation

- **Provider receiving fee:** the charge for accepting/processing the incoming payment.
- **FX conversion:** a separate currency-dependent rate or conversion fee. Do not assume zero markup for providers whose page does not state it for the relevant route.
- **Withdrawal/settlement:** a separate fee where funds move from a provider balance to an Indian bank.
- **Correspondent/intermediary charges:** may be deducted independently of the beneficiary bank's own fee; confirm OUR/SHA/BEN or the applicable route instructions.
- **GST on provider/bank charges:** record only where the relevant official page explicitly states it. Wise states 18% on Wise fees; Skydo states 18% on its transaction fee; SBI states ₹50 plus GST; HDFC states GST treatment for its foreign-exchange charges and currency exchanged. PayPal's cited tariff table does not establish the GST treatment of every fee in this review. Do not infer it.
- **Freelancer output GST:** separate from GST charged on provider/bank fees. This review makes no determination about the freelancer's underlying supply.

## Monitoring and evidence limitations

The repository's 2026-12-20 source-monitor report recorded Wise receiving, Wise Business, PayPal India and GST Council page-content changes requiring manual review; Skydo showed no hash change; Payoneer returned HTTP 403; CBIC portal retrieval failed TLS verification. A hash change is not proof of a tariff change, and a failed automated fetch is not proof that a page or fee is unchanged. This review could retrieve the Payoneer public page through a separate browser retrieval.

No exact customer account quotes, actual payout records, named originating bank route, sender charge instructions or independent second-person review were supplied. Accordingly, the calculator defaults in `data/provider_fee_evidence.json` remain unverified and untouched.

## Calculator decision

| Provider | Existing illustrative defaults | Decision |
|---|---|---|
| Wise | 0.60% + 4.14 | Keep unverified; do not map to public tariff |
| Skydo | 0% + USD 19 | Keep unverified; published USD tier does not validate all corridors |
| Payoneer | 2.00% | Keep unverified; 1–4% is account/volume-specific and may represent withdrawal |
| PayPal | 4.00% + 0.30 | Keep unverified; public 4.40% + fixed fee is not equivalent to the model input |
| Indian Bank (SWIFT) | 2.00% + 15.00 + ₹500 | Keep unverified; HDFC and SBI public inward charges differ and are not interchangeable |

**Next evidence needed:** a redacted, dated, exact-route provider quote or fee-screen capture, plus a matched payout/remittance advice for the same amount, currency, account plan and charge instruction. Keep personal and account identifiers out of public artifacts.
