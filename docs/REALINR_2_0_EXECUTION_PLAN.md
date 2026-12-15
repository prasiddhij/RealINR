# REALINR 2.0 execution plan

**Status:** Foundation plan created; implementation is not complete.
**Product direction:** Cross-border payout intelligence for planning and research.
**Compatibility rule:** Extend the existing GitHub Pages application and preserve the separate Cloudflare Worker unless a measured requirement justifies changing either deployment.

This plan is deliberately evidence-led. A feature is not complete because a page or chart exists: it is complete only when its inputs, assumptions, tests, limitations and user-facing labels are documented.

## 1. Existing capabilities to preserve

- GitHub Pages application, responsive layout, dark/light themes and topic navigation.
- Payout estimator, currency reference-rate lookups, provider comparison and CSV export.
- Historical currency analysis, freelancer planning tools and browser-local invoice workspace.
- FX Risk Laboratory, Execution Quality Laboratory and CSV-driven Research Studio.
- Empirical USD/INR rolling-origin benchmark workflow and retained data artifacts.
- Structured provider-fee evidence register; current defaults remain unverified.
- Decimal-based calculation primitive, Python regression tests and data dictionary.
- Daily reference-rate refresh, operational monitoring, dependency audit and deployment workflows.
- Separate Cloudflare Worker deployment and existing compatibility behaviour.

## 2. Release principles

1. Never describe a reference rate as an executable remittance quote.
2. Never describe an illustrative provider assumption as a current tariff or account-specific price.
3. Never label an estimated tax amount as a tax determination.
4. Keep observed data, user-supplied data, simulated values and illustrative assumptions visually distinct.
5. Never publish a cheapest-provider ranking unless all compared providers use the same route, currency, transaction type, amount, fee basis and sufficiently current evidence.
6. Preserve existing features and URLs unless a migration is documented.
7. Do not add authentication, cloud storage or collection of sensitive financial details without a demonstrated need and a privacy review.

## 3. Workstream A — Financial calculation integrity

### Deliverables
- Define one documented calculation contract for invoice amount, reference rate, fee currency, percentage markup, fixed fees, deductions and explicitly supplied tax inputs.
- Reconcile the Decimal calculation primitive with the legacy Python calculator and browser calculator before integration.
- Represent fee components separately: receiving, conversion, withdrawal, fixed, tax and intermediary-bank deductions.
- Support fee tiers and currency-specific fixed-fee units without silently converting fee currencies.
- Record rounding stage and currency precision for every output.
- Add representative reconciliation fixtures and edge-case tests.

### Acceptance criteria
- The same fixture produces the same documented result in every supported implementation, within explicitly defined rounding rules.
- Every output can be reconstructed from its displayed inputs and component breakdown.
- Missing or out-of-scope fee data produces an unavailable/illustrative state, not a fabricated zero.
- Existing calculator behaviour is preserved until the replacement is reconciled and tested.

## 4. Workstream B — Provider evidence and pricing model

### Deliverables
- Extend the structured evidence schema to support provider, corridor, sending/receiving country, invoice currency, payout currency, account/plan, transaction type, rail, fee component, fee currency, tiers, minimums, maximums, tax basis, source URL, access date, source snapshot and reviewer.
- Keep public-page observations separate from account-specific quotes.
- Add schema validation and migration tests.
- Provide a transparent evidence detail view in the product.
- Require a second-person review before a value is promoted to an independently reviewed status.

### Acceptance criteria
- Every provider value shown in a comparison has an evidence state and scope.
- The interface never implies that a public pricing page guarantees a user's actual fee.
- No provider ranking is shown when material fee components are unknown or incomparable.
- Existing defaults remain marked unverified until the required evidence is attached and reviewed.

## 5. Workstream C — Data and exchange-rate reliability

### Deliverables
- Document source, observation date, retrieval time, base/quote convention and freshness for every rate snapshot.
- Keep business-day publication delays distinct from fetch failures.
- Validate positive finite rates, currency coverage, response schema and source date.
- Keep a visible source/freshness indicator beside every rate-dependent result.
- Add deterministic fixtures for missing data, stale snapshots, malformed JSON, network errors and unsupported currencies.
- Keep daily data refresh and monitoring reports reproducible with source metadata and hashes.

### Acceptance criteria
- No stale or fallback value is presented as live.
- Every rate-dependent result identifies the source date and data classification.
- Failure states explain what is unavailable and do not silently substitute an unlabelled value.
- Monitoring checks availability and schema only; it does not claim financial accuracy.

## 6. Workstream D — Research quality

### Deliverables
- Keep Monte Carlo outputs explicitly simulated and empirical backtests explicitly observed-data diagnostics.
- Expand rolling-origin evaluation only with a stated research question and predeclared benchmarks.
- Add multiple time regimes and currency pairs when licensed, documented datasets are available.
- Report sample size, horizon definition, data gaps, error metrics, uncertainty and limitations together.
- Preserve exact dataset snapshots, hashes, retrieval timestamps, code revision and generated reports.
- Keep portfolio and microstructure tools clearly labelled as educational analysis, not live execution or personalised recommendations.

### Acceptance criteria
- No look-ahead leakage in chronological evaluation.
- Baselines and model scores use identical forecast origins.
- Reproduction instructions regenerate the reported metrics from retained inputs.
- Claims of improvement require uncertainty analysis and evidence across relevant samples; a single run is not presented as proof.

## 7. Workstream E — Product experience and accessibility

### Deliverables
- Consolidate the information architecture around Estimate, Compare, Analyse, Research and Plan.
- Add consistent source, freshness and evidence labels to rate-dependent modules.
- Improve empty, loading, stale-data and error states.
- Ensure tables and charts have accessible names, keyboard support and text alternatives.
- Test responsive layouts at narrow mobile, tablet and desktop widths.
- Add clear privacy notes wherever browser-local storage is used.
- Keep exports labelled with assumptions, source dates and evidence status.

### Acceptance criteria
- Core journeys work by keyboard and on small screens.
- Users can distinguish reference data, illustrative assumptions, simulations and uploaded observations without reading repository documentation.
- Exported files preserve units, currency basis, dates and caveats.
- Local-storage failures do not produce false success messages.

## 8. Workstream F — Engineering, security and operations

### Deliverables
- Add browser end-to-end tests for the main payout journey, theme control, history chart, CSV export and local persistence.
- Keep Python unit tests, provider evidence checks, JavaScript syntax checks and deployment checks in CI.
- Review third-party GitHub Actions versions and permissions; pin actions to immutable commit SHAs where practical.
- Add a documented release checklist and rollback procedure.
- Verify the deployed Pages URL and key assets after deployment.
- Keep Cloudflare deployment independently tested; do not assume Pages changes update the Worker.
- Review analytics collection and disclose the site's analytics and browser-local storage behaviour.

### Acceptance criteria
- Required checks pass on the exact release commit.
- Deployment smoke checks pass after publication.
- No secrets are committed or exposed in frontend assets.
- Dependency and workflow findings are reviewed, not merely generated.
- A release can be traced to a commit, workflow run and validation report.

## 9. Recommended implementation sequence

| Stage | Scope | Exit condition |
|---|---|---|
| 0. Baseline | Inventory current modules, workflows, deployed URLs and known limitations | Baseline report committed |
| 1. Calculation integrity | Reconcile Decimal and legacy calculation paths; add fixtures | Matching documented calculation fixtures |
| 2. Evidence schema | Tiered fee schema, migration and evidence validation | No unsupported verified claims |
| 3. Data integrity | Freshness/source labels, stale-data and failure tests | Rate provenance visible end-to-end |
| 4. Browser QA | End-to-end tests and accessibility fixes | Core user journeys pass |
| 5. Research reproducibility | Multi-regime/multi-pair protocol and artifact retention | Reproducible research package |
| 6. Release | Documentation, smoke tests, versioned release and rollback notes | All release gates pass |

## 10. Release checklist

- [ ] Python regression suite passes.
- [ ] Provider evidence schema and consistency checks pass.
- [ ] JavaScript syntax and asset-link checks pass.
- [ ] Browser end-to-end tests pass.
- [ ] Accessibility and responsive checks pass.
- [ ] Daily-rate data schema and freshness behaviour are verified.
- [ ] Empirical reports include source, date range, sample size and dataset hash.
- [ ] Provider assumptions remain unverified unless scope-specific evidence is reviewed.
- [ ] Pages and Worker deployments are tested separately.
- [ ] Deployed-site smoke checks pass.
- [ ] Release notes disclose changes, known limitations and rollback steps.

## 11. Explicitly out of scope for this release

- Executing, routing or holding money.
- Connecting to payment-provider accounts or collecting credentials.
- Guaranteeing a payout amount, exchange rate, settlement time or tax treatment.
- Publishing provider recommendations based on unverified assumptions.
- Adding predictive AI solely as a marketing feature.
- Adding user accounts or cloud-synced financial records before privacy, security and product requirements are established.

## Current implementation status

This document is a roadmap, not evidence that the workstreams above have been completed. The repository already contains many of the foundations listed in section 1. Each remaining item must be implemented, tested and reviewed before being marked complete.
