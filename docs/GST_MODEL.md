# REALINR GST model

**Reference review date: 17 December 2026**

## Purpose

REALINR provides configurable scenarios, not tax determinations. The application does not infer GST applicability from a foreign-currency invoice or payout route.

## Current rate references shown in the interface

The interface provides editable reference inputs for **0%, 5%, 18% and 40%**.

- 5% and 18% are the two main rates described in the post-56th GST Council rate framework.
- 40% is a special rate for specified goods and services.
- 0% is included as a mathematical input only. It does not establish that a supply is exempt, nil-rated or zero-rated.
- These values are not an exhaustive service-rate schedule. A service's applicable rate must be checked against its correct classification, conditions and current notification. Do not choose a rate solely because it appears in this list.

The 57th GST Council meeting in October 2026 primarily recommended process reforms, clarifications and trade-facilitation measures. It did not set one new GST rate for all freelance or professional services. The CBIC portal's latest-updates feed showed amendments to CGST Rules in November 2026; the rate framework should still be checked against the relevant service entry and notifications.

## Payout comparison behaviour

- Service GST defaults to **Not modelled**. No service GST is deducted unless the user explicitly selects the taxable-service scenario and enters a rate.
- The service-rate field starts at 18% as an editable reference input, but is disabled unless “Taxable service” is selected. This is not a claim that 18% applies to a particular user's service.
- The export / zero-rated option is a scenario label only. It does not certify export-of-services eligibility or automatically determine refund, LUT, place-of-supply or registration outcomes.
- GST on provider fees is a separate, user-configured percentage. It defaults to 0% because REALINR has not verified provider- and account-specific GST invoices.
- Provider-fee GST is treated as an estimated payout cost. Service GST is displayed separately and is not deducted from the payout estimate: the app does not know whether it is charged additionally to the client, included in the invoice, or accounted for separately.
- The standalone GST scenario calculator performs arithmetic only. It is not connected to the legal classification of a service.

## User-configurable modes

| Mode | Calculation effect |
|---|---|
| Not modelled | Service GST is zero in the payout comparison |
| Taxable service | Applies the manually entered service rate to the modelled INR gross amount and reports it separately |
| Export / zero-rated | Service GST is zero in the scenario; eligibility is not assessed |

## Legal and operational limits

The correct treatment can depend on the nature of the service and its SAC classification, supplier and recipient status, place of supply, consideration, documentation, time of supply, registration, input-tax-credit position and current notifications/circulars. Export-of-services and zero-rating conditions must be assessed independently. Rates for goods or selected special categories must not be inferred as applying to professional services generally.

REALINR does not currently classify SAC codes, determine export status, test LUT/bond conditions, calculate refunds or ITC reversals, decide reverse-charge liability, or produce a GST-compliant tax invoice. No provider-specific GST on fees is represented as verified.

## Official references

- CBIC GST rates and schedules: https://cbic-gst.gov.in/hindi/gst-goods-services-rates.html
- CBIC Tax Information Portal, including current notifications and circulars: https://taxinformation.cbic.gov.in/
- PIB, Next-Gen GST Process Reforms (9 October 2026): https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=160401&id=160401&lang=1&reg=5
- PIB, Recommendations of the 57th GST Council meeting (8 October 2026): https://www.pib.gov.in/PressReleasePage.aspx?PRID=2320934&lang=1&reg=48
- CBIC Notification 01/2026-Central Tax (Rate), 30 April 2026: https://taxinformation.cbic.gov.in/view-pdf/1010641/ENG/Notifications

Always verify the currently effective notification and transaction facts with a qualified GST professional before relying on a tax position.
