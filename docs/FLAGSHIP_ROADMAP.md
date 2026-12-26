# REALINR flagship engineering roadmap

This roadmap extends existing modules rather than duplicating them. It is a planning document; an item is complete only when implementation, tests and evidence are present in the repository.

## Existing capabilities to preserve

- GitHub Pages analytical dashboard and dark/light themes.
- Separate Cloudflare Worker application.
- Shared legacy payout calculator and provider evidence register.
- Historical FX analytics, seeded risk simulation and execution analysis.
- CSV-driven Research Studio and empirical USD/INR rolling-origin workflow.
- Security policy, security advisory process, architecture documentation and operational monitoring.
- Existing GitHub Pages and Cloudflare deployment workflows.

## Workstreams

### A. Precision financial arithmetic

- [x] Add a Decimal-based calculation primitive with explicit fee and tax inputs.
- [x] Return an auditable calculation decomposition.
- [x] Add boundary and invalid-input tests.
- [x] Route the live GitHub Pages provider comparison through the shared fixed-point engine with explicit tax input.
- [x] Add browser-engine coverage for all five illustrative provider assumption shapes.
- [ ] Independently review currency precision and rounding requirements with a qualified reviewer.
- [ ] Add reconciliation fixtures for representative, documented scenarios.

### B. Quantitative research

- [x] Preserve the existing empirical rolling-origin FX workflow.
- [x] Preserve random-walk and historical-drift comparisons.
- [ ] Add additional simple baselines only where a research question justifies them.
- [ ] Evaluate distinct non-overlapping regimes and currency pairs.
- [ ] Document uncertainty and dependence limitations before interpreting model differences.

### C. Data governance

- [x] Preserve provider evidence metadata and unverified defaults.
- [x] Preserve dataset hash and source metadata in empirical reports.
- [ ] Add a reviewed data-retention and licensing register for any new datasets.
- [ ] Add schema-version migration tests for persisted research artifacts.

### D. Software quality and operations

- [x] Preserve unit, empirical-validation, frontend syntax and monitoring workflows.
- [ ] Add dependency vulnerability scanning.
- [x] Add browser end-to-end tests for core user journeys, including supplementary workspace tabs, currency coverage, forecast assumptions and local-record rendering.
- [x] Publish the live payout-engine integration sequence and its validation boundaries.
- [ ] Publish additional benchmark methodology and measured results only after reproducible evaluation.
- [ ] Verify deployment workflow runs and deployed smoke checks after each release.

### E. Product and documentation

- [x] Maintain explicit limits for provider pricing, reference rates, tax and simulations.
- [ ] Keep the profile README, repository README and live product descriptions aligned.
- [ ] Publish a versioned release with migration notes and known limitations.
- [ ] Add a short technical demo showing one reproducible research experiment.

## Release gates

A release should not be described as production-ready until:

1. All automated tests pass on the release commit.
2. The deployed site passes availability and core-page checks.
3. Financial outputs can be reproduced from documented inputs.
4. Provider assumptions remain clearly labelled unless dated evidence is reviewed.
5. Research results include dataset identity, evaluation design and limitations.
6. Security and dependency checks have been reviewed.
7. No simulated result is represented as an observed market outcome.

## Non-goals

- Do not add a database, authentication or cloud synchronisation without a concrete product requirement.
- Do not claim live provider tariff verification from reference-rate data.
- Do not market a historical backtest as a reliable future forecast.
- Do not add additional dashboard modules merely to increase feature count.
