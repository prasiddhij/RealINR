# REALINR reliability and evidence acceptance matrix

**Review date:** 2026-12-26

This matrix separates software controls from external evidence. Passing tests or reviewing a public pricing page does not prove that a provider fee is correct or that real freelancers rely on REALINR.

## Release status

| Requirement | Existing repository controls | Evidence status |
|---|---|---|
| Independently verified fees for every provider | Structured register, evidence validator, source policy and account-level reconciliation pack | **Partially progressed, still blocked:** a dated single-review official-source desk check is recorded in `docs/PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-26.md`. Wise, Skydo, Payoneer, PayPal and bank/SWIFT remain `unverified`; no genuine redacted payout observations or completed second-person independent reviews are recorded. |
| Reproducible payout comparisons | Fixed-point browser engine, explicit fee/tax inputs, paise rounding, fee-component output and reproducibility protocol | **Implemented for documented scenarios:** deterministic fixtures exist in `tests/tiered-fee-engine.test.cjs`. |
| Automated calculation and currency-conversion tests | Node calculation tests, a UI-to-Frankfurter currency coverage test, Python tests/rate-snapshot validation and a new pull-request CI workflow | **Implemented in CI configuration; run status pending:** each selectable currency is checked against the scheduled FX feed and exercised through the payout engine. The CI result must pass before release. |
| Evidence of actual users relying on the product | GA4 visit/calculation event instrumentation and retention protocol | **Blocked:** instrumentation is documented, but no aggregate analytics export, cohort report or voluntary user feedback is stored as evidence. |

## Provider verification gate

Keep all provider statuses unverified until each provider × corridor × currency × account/plan × payment rail has:

- A dated official tariff or account-specific quote, with URL and retained redacted evidence reference.
- Receiving, conversion/spread, withdrawal, intermediary/bank and tax charges separated.
- At least one genuine redacted payout observation showing the final credited amount.
- A primary reviewer and a different independent reviewer, with dates.
- Reproducible expected-versus-actual reconciliation, rounding explanation and variance notes.
- Automated fixtures for approved fee components and fee-tier boundaries.

Use [ACCOUNT_LEVEL_RECONCILIATION.md](ACCOUNT_LEVEL_RECONCILIATION.md). Validate metadata with:

```bash
python -m src.provider_evidence
python -m unittest tests.test_provider_evidence -v
```

The validator checks metadata and internal consistency. It cannot authenticate receipts or prove a human review occurred.

**Privacy:** never commit names, contact details, account numbers, tax IDs, bank details, credentials, OTPs or unredacted statements. Keep originals in secure storage and publish only redacted evidence references and non-identifying fee facts.

## Reproducibility gate

The GitHub Pages estimator uses `docs/tiered-fee-engine.js`. The Python Decimal primitive is separate and is not the live Pages calculation path.

Every retained comparison should record invoice amount/currency, reference FX rate and source/date, each fee rule and currency, explicit tax input, engine commit/version, rounding convention, gross INR, each deduction and net INR.

Run:

```bash
npm run test:calc
```

A deterministic result proves repeatability for recorded inputs, not that the input tariff is current or applicable to a real account.

## Calculation and currency-conversion test gate

Keep tests deterministic and network-independent. `tests/currency-conversion.test.cjs` reads the selectable currency list from `docs/app.js`, checks it exactly matches the scheduled Frankfurter currency set in `scripts/update_daily_rates.py`, and exercises each currency through the fixed-point payout engine. The UI no longer offers BGN because the scheduled reference-rate feed does not provide it. The suite also checks deterministic repeatability and rejects unconverted foreign-currency fees. Existing rate snapshot tests cover quote inversion, per-currency observation dates, partial coverage, wrong bases and invalid rates. Expand further for each future fee/currency path as it is added.

The `.github/workflows/reliability-ci.yml` workflow runs the full Python suite and both Node calculation suites on pull requests and pushes to main. Record the CI run URL and commit SHA for each release.

Run the Python suite with:

```bash
python -m unittest discover -s tests -v
```

## Actual-user evidence gate

The documented GA4 events are `realinr_visit` and `realinr_calculation_completed`. Instrumentation is not evidence until real event data is reviewed.

For every usage claim, retain an aggregate report with measurement period, export date, active browser/session count, completed calculations, first-observed/returning cohort definitions and limitations (consent/ad-blocking, cleared storage, shared devices and cross-device duplication).

Analytics cannot establish that a visitor is a freelancer or relies on REALINR. For that stronger claim, obtain voluntary, non-identifying user feedback or opt-in research. Never fabricate user counts, retention rates, testimonials or payout histories. Do not send invoice amounts, currencies, provider choices or payment details as analytics parameters.

## Release checklist

- [ ] Dated provider evidence and independent reconciliation for each claimed route.
- [ ] Reconstructable comparisons with pinned inputs and engine version.
- [ ] Currency and calculation tests passing in CI for the release commit.
- [ ] Aggregate usage report supporting every public usage claim.
- [ ] Public copy distinguishes reference rates, illustrative assumptions, verified tariffs and actual payout observations.
- [ ] Redaction and privacy checks completed.

## Related controls

- [Provider fee register](PROVIDER_FEE_REGISTER.md)
- [Provider source-of-truth policy](PROVIDER_SOURCE_OF_TRUTH.md)
- [Account-level reconciliation pack](ACCOUNT_LEVEL_RECONCILIATION.md)
- [Calculation reproducibility protocol](CALCULATION_REPRODUCIBILITY.md)
- [Returning-user measurement protocol](RETENTION_MEASUREMENT.md)
