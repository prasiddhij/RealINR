# Known limitations and interpretation guide

This page records important interpretation boundaries. It should be updated when limitations are resolved or new ones are identified. It is not a claim that every listed item is a defect in every deployment.

## Provider pricing

- Configured provider defaults are illustrative and unverified unless the evidence register explicitly records a stronger status for the exact route and scope.
- Providers may vary prices by country, currency, payment rail, transaction type, amount tier, customer segment and account plan.
- Public pricing pages and automated reachability checks do not establish account-specific pricing.
- No universal provider ranking should be inferred from assumptions that are not comparable.
- Actual payout reconciliation requires suitably redacted transaction evidence and an exact route description.

## FX reference data

- Frankfurter reference rates are not executable bank or provider quotes.
- Observation dates follow the source publication calendar and may not advance on weekends, holidays or upstream delays.
- Retrieval timestamp and rate observation date are different fields.
- A demonstration fallback is not a current market rate and must remain clearly labelled.
- Reference rates do not include provider spreads, intermediary fees or settlement deductions.

## Tax

- Indicative provider-fee GST scenarios do not determine the user's GST liability.
- GST on a provider service, tax on an underlying freelance supply and other withholding/deductions are separate questions.
- Tax treatment depends on facts and applicable law. The application is not a tax opinion or compliance determination.
- A legal-source link or automated monitor does not replace professional review.

## Calculation engines

- The browser Pages estimator, Python compatibility calculator, Decimal calculation primitive and Worker are separate code paths with different roles.
- The Decimal engine is not automatically the live Pages calculation path.
- Do not assume cross-engine parity unless explicit parity tests cover the same inputs, fee semantics and rounding.
- Rounding conventions and supported currency minor units must be checked for the specific calculation path.

## User data and storage

- Browser-local workspace data is not automatically synced or backed up.
- Clearing browser data or changing browser profiles may make local records unavailable.
- Users should not store credentials, full account details or sensitive financial documents in the application.
- CSV exports can contain user-entered information and should be handled carefully.

## Research and measurement

- Simulations depend on chosen assumptions and are not forecasts of guaranteed outcomes.
- Historical tests depend on dataset coverage, quality, selection and evaluation design.
- Automated tests validate defined software behaviour, not real-world provider tariffs or settlement outcomes.
- Analytics and returning-user measurements do not by themselves prove that a person completed a payout or depends on the product.

## Deployment

- GitHub Pages and Cloudflare Worker are separate targets.
- A successful CI run, merged pull request or preview deployment is not proof that the intended production target is live.
- Confirm the deployed commit and smoke-test the public URL after each release.

For current evidence states and review dates, consult the [provider fee register](PROVIDER_FEE_REGISTER.md) and [transparency report](TRANSPARENCY_REPORT.md).
