# REALINR product reliability plan

**Updated:** 26 December 2026

This document tracks implementation work separately from external evidence that the repository cannot manufacture.

## Implemented in this release candidate

- The supplementary research, forecast and invoice workspaces use the same 29-currency set as the scheduled Frankfurter INR reference-rate feed.
- Forecasting no longer silently starts with a fixed 2% cost deduction. A user must enter an explicit 0–100% illustrative cost assumption before a projection runs.
- Forecast output shows the gross reference value, modelled deduction, net scenario, selected currency, rate observation date and limitations.
- Latest and historical reference-rate requests use a timeout, reject malformed payloads and require positive numeric rates and valid ISO observation dates.
- A failed rate request leaves the forecast unavailable; no stale or hard-coded fallback is substituted.
- Locally stored invoice records are schema-filtered before rendering. User-provided client and reference text continues to be HTML-escaped.
- CSV object URLs are released after the browser has had time to start the download.
- Browser end-to-end tests cover tab accessibility/state, full currency coverage, explicit forecast assumptions and stored-text injection resistance.
- Dependabot is configured to check npm and GitHub Actions dependencies weekly.

## Verification commands

```bash
npm run test:calc
npm run test:workspace
npm run test:e2e
python -m unittest discover -s tests -v
python -m src.provider_evidence
```

A passing test suite validates software behaviour for its fixtures. It does not prove provider tariff accuracy, tax treatment, real payout outcomes or user adoption.

## Existing product capabilities retained

The main application already includes a provider evidence centre, structured fee register, public-source review records, a local CSV payout-reconciliation interface, calculation decomposition, privacy-conscious analytics events, rate provenance and a technical case study. This release extends those controls instead of creating duplicate dashboards.

## External evidence still required

### Provider pricing and payout accuracy

Wise, Skydo, Payoneer, PayPal and bank SWIFT must remain **unverified** until the exact route, account/plan, payment rail, fee components, applicable tax basis and dated official evidence are documented. A genuine redacted payout observation and a different independent reviewer are required for each claimed route. No public pricing-page check or synthetic test can replace this.

### Actual user reliance

Analytics instrumentation is not an adoption result. A dated aggregate GA4 export and voluntary, non-identifying user feedback are needed before claiming active users, retention or freelancer reliance. Do not publish fabricated metrics or testimonials.

### Tax review

The GST controls are configurable scenarios, not tax determinations. Any claim of tax correctness requires a qualified review of the actual transaction classification, tax base, effective legal sources and provider-fee treatment.

### Deployment

Merge only after required GitHub Actions checks pass. Verify the Pages deployment and production Vercel deployment against the merged commit. The Cloudflare Worker is a separate deployment target and is not changed or deployed by a GitHub Pages release.
