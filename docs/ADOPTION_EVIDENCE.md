# REALINR adoption evidence

## Purpose

This page defines how REALINR reports sustained use without turning estimates, page views or founder statements into unsupported adoption claims.

## Measurement currently described by the product

The application has a documented GA4 event model in [Returning-user measurement](RETENTION_MEASUREMENT.md):

- `realinr_visit`: first-observed or returning browser visit, using a local browser timestamp.
- `realinr_calculation_completed`: completion of the main payout-estimator form.

These are browser-level product signals. They do not establish a unique human identity, freelancer status, a completed transfer or reliance on REALINR for a financial decision.

## Monthly public scorecard

Populate this table only from an exported, dated analytics report. Use a consistent reporting window and retain the source export privately. Publish aggregate counts only.

| Metric | Reporting value | Definition / source |
|---|---:|---|
| Reporting period | Not yet reported | Exact start and end dates |
| Active users | Not yet reported | GA4 active users, with report definition |
| Weekly active users | Not yet reported | Distinct active users in each week; state GA4 definition |
| First-time users | Not yet reported | GA4 new users |
| Returning users | Not yet reported | GA4 returning users; not equivalent to verified customers |
| Payout calculations completed | Not yet reported | Count of `realinr_calculation_completed` events |
| 7-day retention | Not yet reported | Cohort definition, denominator and completed observation window |
| 30-day retention | Not yet reported | Cohort definition, denominator and completed observation window |
| Voluntary user feedback | Not yet reported | Number of responses and collection method |

No numeric adoption result is published in this repository until a dated source export supports it. "Not yet reported" is intentional and must not be replaced with a target, estimate or founder recollection.

## Stronger evidence of real-world use

Aggregate analytics can show repeat product interaction, but stronger evidence that the tool is useful to working freelancers requires voluntary validation. Collect only what is needed:

1. Invite users to complete an optional, short feedback form.
2. Ask whether they are an international freelancer and whether REALINR helped them compare a payout scenario.
3. Ask whether they returned to use it again and what task they completed.
4. Do not request account credentials, full invoices, bank statements, transaction references or personally identifying payout information.
5. If a user voluntarily supplies a redacted payout example for validation, obtain explicit permission, remove identifiers and keep the source evidence access-controlled. Do not publish raw evidence.
6. Report sample size, recruitment method, date range, question wording and limitations alongside any findings.

A completed calculator scenario is not proof of a real payout. A user testimonial is not a representative sample. Do not call users customers unless there is a documented customer relationship.

## Publication checklist

Before publishing an adoption claim, record:

- [ ] exact reporting dates and timezone;
- [ ] analytics property and report/export date;
- [ ] event definitions and filters;
- [ ] cohort denominator and numerator for retention;
- [ ] treatment of internal, test and bot traffic;
- [ ] whether the figure is users, sessions, browsers or events;
- [ ] known consent, ad-blocking and cross-device limitations;
- [ ] reviewer and date of review.

Never publish personal-level analytics, identifiers or raw transaction data. Follow the project's privacy notice and applicable consent requirements.

## Current evidence status

**Adoption instrumentation is documented; sustained adoption is not established by this document.** Populate the scorecard only after reviewing real analytics exports over a sufficiently long period.
