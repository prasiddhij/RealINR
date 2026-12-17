# REALINR GST model

## Purpose

REALINR provides configurable scenarios, not tax determinations. The application does not infer GST applicability from a foreign-currency invoice or a payout route.

## Payout comparison behaviour

- Service GST defaults to **Not modelled**. No service GST is deducted unless the user explicitly selects the taxable-service scenario and enters a rate.
- The export / zero-rated option is a scenario label only. It does not certify export-of-services eligibility or automatically determine a refund, LUT, place-of-supply or registration outcome.
- GST on provider fees is a separate, user-configured percentage. It defaults to 0% because REALINR has not verified provider- and account-specific GST invoices.
- Provider-fee GST is treated as an estimated payout cost. Service GST is displayed as a separate indicative amount and is not deducted from the payout estimate: the app does not know whether it is charged additionally to the client, included in the invoice, or accounted for separately.
- The standalone GST scenario calculator performs arithmetic only. It is not connected to the legal classification of a service.

## User-configurable modes

| Mode | Calculation effect |
|---|---|
| Not modelled | Service GST is zero in the payout comparison |
| Taxable service | Applies the manually entered service rate to the modelled INR gross amount and reports it separately |
| Export / zero-rated | Service GST is zero in the scenario; eligibility is not assessed |

The service-rate input defaults to 18% as an editable reference input, but it is disabled unless “Taxable service” is selected. This is not a claim that 18% applies to the user's transaction.

Provider-fee GST defaults to 0% and must be entered only when supported by the relevant provider invoice or other reliable evidence.

## Legal and operational limits

The correct treatment can depend on the nature of the service, supplier and recipient status, place of supply, consideration, documentation, time of supply, registration, input-tax-credit position and current notifications/circulars. Export-of-services and zero-rating conditions must be assessed independently. Rates for goods or other service categories must not be inferred from the headline standard rates.

REALINR does not currently classify SAC codes, determine export status, test LUT/bond conditions, calculate refunds or ITC reversals, decide reverse-charge liability, or produce a GST-compliant tax invoice. No provider-specific GST on fees is represented as verified.

## Official references

- GST Council / PIB, 56th GST Council recommendations (3 September 2025): https://gstcouncil.gov.in/sites/default/files/2025-09/press_release_press_information_bureau_0.pdf
- PIB, GST rate changes effective 22 September 2025: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2163560&lang=1&reg=3
- CBIC Tax Information Portal (notifications, circulars and amendments): https://taxinformation.cbic.gov.in/
- CBIC Notification 01/2026-Central Tax (Rate), 30 April 2026: https://taxinformation.cbic.gov.in/view-pdf/1010641/ENG/Notifications

Always verify the currently effective notification and transaction facts with a qualified GST professional before relying on a tax position.
