# Provider public-source review — 23 December 2026

**Review/access date:** 2026-12-23  
**Review type:** Public-source desk review of official provider and bank pages. Not an account quote, independent tariff certification or approval of calculator assumptions.  
**Beneficiary context:** India. Sender country, exact rail, originating bank, account plan and customer tier are unspecified unless stated.

## Control decision

All five calculator defaults remain **UNVERIFIED / ILLUSTRATIVE**. No fee input or structured status was changed. A material source discrepancy was found for Wise's India-business e-FIRC transfer charge: the current Wise Help Centre result states an equivalent of **USD 2**, whereas the 22 December review recorded USD 2.50 from the help material then consulted; Wise's India Business pricing page separately describes e-FIRC as free. These are inconsistent official statements. None is sufficient to choose a universal calculator fee. The discrepancy is explicitly unresolved.

## Official source observations

| Provider / bank | Official source and access date | Currency, corridor and amount tier | Fee components and explicit tax treatment | Account scope and unresolved gaps |
|---|---|---|---|---|
| **Wise** | [India business receiving help](https://wise.com/help/articles/71lNXW0Ls3gEFhUH8PtodV/receiving-payments-for-indian-businesses) and [India Business receiving pricing](https://wise.com/in/pricing/business/receive) · accessed 2026-12-23 | Indian business beneficiary; client payments in supported currencies; current help article says local methods generally 0–3 working days and international SWIFT 2–6 working days. No conversion amount tier published in retrieved text. | Help article states an amount equivalent to **USD 2 in requested currency** for the transfer to the INR bank account to issue e-FIRC. Pricing page says e-FIRC is free and separately states currency-dependent conversion fees and **18% GST on Wise fees**. Do not resolve the USD 2 / previously observed USD 2.50 / “free eFIRC” discrepancy by assumption. | Verified Wise Business account and supported account details; funds automatically convert to INR and settle to verified Indian bank. Exact applicable e-FIRC fee, currency/rail, conversion quote and fee tax base require Wise confirmation. |
| **Skydo** | [Official pricing](https://www.skydo.com/pricing) and [fees FAQ](https://www.skydo.com/faqs/fees?q=how-much-does-skydo-charge) · accessed 2026-12-23 | Published USD tiers: USD 19 up to USD 2,000; USD 29 above USD 2,000 through USD 10,000; 0.3% above USD 10,000. Amazon Global Selling has separate pricing. | Zero FX markup claim; 18% GST on transaction fee; FIRA included. Local transfer methods do not incur SWIFT charges; incoming SWIFT sender/intermediary banks may levy separate deductions. | Published standard international business payment pricing. Actual currency/rail, high-volume/custom pricing, sender route and correspondent deductions need confirmation. No exact payout quote. |
| **Payoneer** | [Payoneer India pricing](https://www.payoneer.com/en-in/about/pricing/) · accessed 2026-12-23 | India customer withdrawing a different-currency balance (example USD) to an INR bank account. Receiving-account charges vary by currency and amount; no single universal tier. | India local-currency withdrawal from a different-currency balance: **1–4%**, exact rate depends on region and transaction volume and is displayed in-account. Receiving-account fee may be fixed or 1% for other currencies, with possible minimum/exemptions. Card payment request: 2.90% + USD 0.49; US ACH debit: 1%. Annual account fee USD 29.95 if receipts below USD 6,000 in any 12 consecutive months, subject to paid-plan exception. Page does not state GST treatment for these fee lines. | Page says India payments are automatically withdrawn to local bank within 48 hours. Actual account plan, receiving fee, withdrawal percentage and annual-fee eligibility require in-account evidence. Do not treat 1–4% as receiving fee. |
| **PayPal** | [PayPal India merchant fees](https://www.paypal.com/in/business/paypal-business-fees) · accessed 2026-12-23 | India merchant account; sender outside India; international commercial receipt. Fixed fee depends on received currency (USD 0.30; EUR 0.35; INR 3.00 among listed examples). | Published receiving fee **4.40% + currency-specific fixed fee**. Currency conversion is a separate event and must be checked for the actual balance/transaction. The page says last updated 2024-03-28. No GST treatment for every fee line is established by the cited fee table. | India commercial account and international receipt scope. Current policy, transaction class, actual conversion, holds/reserves and account terms remain to be confirmed. |
| **HDFC Bank inward remittance** | [HDFC remittance fees and charges](https://www.hdfc.bank.in/remittance/fees-and-charges) · accessed 2026-12-23 | Published inward-remittance line; no amount tier or originating route specified. | Inward remittance charge: **No Charge**. This is not evidence of zero FX spread or zero sender/correspondent deductions. Tax notes for other services must not be transferred to this line. | HDFC service and beneficiary eligibility only. Account class, currency, OUR/SHA/BEN, correspondent route, conversion spread and documentation charges remain unresolved. |
| **SBI retail inward remittance** | [SBI retail cross-border remittance tariff](https://sbi.bank.in/documents/16012/22770835/18092026_CHARGES%2BFOR%2BRETAIL%2B%2BREMITTANCE%2BTRANSACTIONS.pdf) · accessed 2026-12-23; document states charge as on 2026-06-02 | Retail inward remittances up to USD 25,000 or equivalent. Commission is per successfully processed transaction. | ₹50 commission plus GST per transaction. SBI separately states GST slabs calculated automatically by IRM; the PDF states the slab may change. Return charges are separate and are not ordinary receipt charges. | Retail scope only; remitter message, KYC and beneficiary details apply. No named sender/correspondent route, OUR/SHA/BEN instruction or FX spread is established. Confirm current effective tariff and exact account applicability. |

## Modelling boundaries

- Keep receiving, conversion, withdrawal, bank, correspondent and tax events separate.
- Do not generalise USD amount tiers to other currencies or payment rails.
- Do not infer a missing FX spread, fee, GST base or intermediary deduction.
- GST on a provider service is distinct from tax on the underlying freelancer supply.
- A public tariff or accessible page is not an account quote or matched payout reconciliation.

## Calculator decision

| Provider | Existing illustrative input | Status | Reason |
|---|---|---|---|
| Wise | 0.60% + 4.14 | **Unverified; unchanged** | Conversion is currency-dependent and official e-FIRC fee statements conflict (USD 2 in current help result; USD 2.50 in prior review; pricing page says free). No exact quote. |
| Skydo | 0% + 19.00 | **Unverified; unchanged** | Public USD tiers do not validate every currency, rail or account route. |
| Payoneer | 2.00% | **Unverified; unchanged** | Published 1–4% is account/volume-dependent INR withdrawal, distinct from receiving-account charges. |
| PayPal | 4.00% + 0.30 | **Unverified; unchanged** | Public 4.40% plus currency-specific fixed fee differs from illustrative inputs; fee page is dated 2024-03-28 and exact conversion/account scope remains unresolved. |
| Indian Bank (SWIFT) | 2.00% + 15.00 + ₹500 | **Unverified; unchanged** | HDFC and SBI schedules are different services; neither establishes a named originating/correspondent route or exact FX spread. |

## Evidence still required

No exact account-specific quote, matching redacted payout record or independent second-person reconciliation was available on this review. Approval still requires the exact sender/beneficiary countries, invoice and settlement currencies, rail, amount tier, account plan, itemised fee components, FX quote timestamp, applicable tax treatment, net credited amount and independent review. Do not publish a cheapest-provider ranking or promote a default until these are present.

**Release decision:** no calculator values changed; all five providers remain unverified. The Wise fee discrepancy is recorded as unresolved rather than converted into an assumed charge.
