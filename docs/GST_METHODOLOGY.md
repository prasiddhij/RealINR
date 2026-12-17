# GST methodology and legal-source register

**Status: source mapping completed; daily official-source monitoring enabled; no tax opinion or transaction-specific determination is made.**

REALINR must distinguish three separate questions that must not be collapsed into one percentage:

1. GST potentially chargeable on the freelancer's underlying supply of services.
2. GST charged by a payment provider on its own fees.
3. Any tax or withholding amount separately deducted or collected in a particular payout.

These are different taxable events and may have different bases, place-of-supply rules, exemptions, registration requirements and documentation. A provider's statement that it charges GST on its service fee does not establish the freelancer's GST liability on the underlying invoice.

## Primary legal sources

- [Integrated Goods and Services Tax Act, 2017 — India Code](https://www.indiacode.nic.in/handle/123456789/15689): section 2(6) defines export of services using five cumulative conditions; section 16 addresses zero-rated supplies. A foreign customer or foreign-currency receipt alone is not enough to establish export treatment.
- [CBIC Circular 202/14/2023-GST, 27 October 2023](https://gstcouncil.gov.in/sites/default/files/2024-06/circular-no-202-14-2023.pdf): clarifies the payment condition in section 2(6)(iv), including permitted INR settlement through the RBI framework.
- [CBIC GST Rules portal — Rule 34](https://taxinformation.cbic.gov.in/content-page/explore-rules/1000120/1000001): sets the exchange-rate rule for determining value of taxable services by reference to generally accepted accounting principles for the relevant time of supply.
- [Central Goods and Services Tax Rules, 2017 — Rule 32](https://indiacode.ecourtsindia.com/cgst-rules-2017/rule/32/): special valuation provisions include services relating to purchase or sale of foreign currency. This should not be assumed to govern every freelancer service invoice or every provider fee.

## Required model changes and boundaries

- Do not hard-code an automatic 18% GST charge on every payout or on the freelancer's gross invoice.
- Do not assume the Rule 32 foreign-currency valuation method applies to the underlying freelance service.
- Keep provider-charged GST, freelancer output-tax scenarios and other INR deductions in separate fields.
- Require the user to enter an explicit tax/deduction amount when running the tiered engine. The engine performs arithmetic only.
- Record the transaction facts needed for a professional review: supplier and recipient locations, service description/classification, contractual parties, place-of-supply facts, export conditions, receipt currency and permitted settlement route, registration status, LUT/bond or tax-payment route where applicable, and invoice/remittance evidence.
- Show the applicable legal source, source version/access date and scope beside any future tax rule. A source citation is not a substitute for applying the law to the actual facts.

## Current REALINR behaviour

The legacy estimator contains an indicative GST formula and a user-adjustable percentage. It is a planning assumption, not an authoritative calculation of GST due. The tiered fee workbench deliberately accepts an explicit INR tax input and does not infer GST from the invoice amount, provider fee or currency conversion.

**Release rule:** no GST output may be labelled verified or tax-compliant until the underlying transaction classification, tax base, applicable rate, time-of-supply conversion rule and provider-fee tax treatment have been reviewed against the relevant law and facts by a qualified tax professional.


## Daily GST-source monitoring

REALINR checks the CBIC Tax Information Portal and GST Council website once per day for source-page changes. The automated monitor records page fingerprints and flags changes for review in [pricing-monitor/latest.json](pricing-monitor/latest.json). It does not change GST rates or tax logic merely because a webpage changes.

GST rates and legal treatment are not daily market data. Changes must be grounded in the relevant notification/circular, publication date, commencement/effective date, scope and applicable supply classification. A page-layout change or a GST Council recommendation is not, by itself, an effective legal amendment. REALINR therefore keeps tax assumptions unchanged until the official notification and effective date are checked.
