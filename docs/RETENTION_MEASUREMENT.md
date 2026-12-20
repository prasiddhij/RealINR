# Returning-user measurement protocol

## What REALINR now records

The Pages application emits two minimal GA4 events when analytics is available:

- `realinr_visit`: `visit_type=first_observed` when this browser has no visit timestamp, or `visit_type=returning` when the same browser returns within 90 days.
- `realinr_calculation_completed`: emitted when the user submits the main payout estimator form.

The visit timestamp is stored locally in this browser under `realinr-visit-ledger-v1`. No persistent user ID is created by this feature. The events do not include invoice amount, currency, selected provider, client information, invoice records or payout details.

## How to evaluate retention

In GA4, use the Events report to confirm both event names are arriving. Then use the Retention report / cohort exploration to compare returning activity over time. Treat `realinr_visit` with `visit_type=returning` as a browser-level return signal and `realinr_calculation_completed` as a product-use signal.

Review at least:
- weekly active browsers;
- first-observed versus returning browser sessions;
- returning browsers that also complete a payout calculation;
- 7-day and 30-day return rates;
- trends by acquisition source, where aggregate reporting is available.

Do not publish retention percentages until enough real traffic has accumulated and the measurement window is complete. Do not interpret a browser return as proof that the visitor is a freelancer. A visitor may clear storage, switch devices or use a shared browser. Cross-device identity and freelancer status are not measured.

## Evidence standard

A credible product-retention claim should include the date range, eligible cohort size, returning cohort size, event definition, measurement window and limitations. For a stronger claim that REALINR is used by working freelancers, pair aggregate analytics with voluntary, non-identifying user research or opt-in feedback. Never fabricate user counts, payout histories, testimonials or repeat-use claims.

## Privacy and controls

The feature uses the existing GA4 integration and a local timestamp. It does not send the timestamp or a persistent browser identifier to GA4. Users can clear the local visit marker by clearing site storage. Analytics availability, browser settings and consent requirements may affect event collection; follow the applicable privacy policy and jurisdictional requirements.
