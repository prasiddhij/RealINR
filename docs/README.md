# REALINR documentation

This directory is the documentation index for REALINR. Start here, then follow the document closest to the question you are investigating.

## Start here

| Need | Document |
|---|---|
| Understand the product and its boundaries | [Project overview](../README.md) |
| Understand the system components | [Technical architecture](TECHNICAL_ARCHITECTURE.md) |
| Install and run locally | [Installation guide](INSTALLATION.md) |
| Understand payout arithmetic | [Calculation reproducibility](CALCULATION_REPRODUCIBILITY.md), [tiered fee engine](TIERED_FEE_ENGINE.md) |
| Understand FX data | [FX rate methodology](FX_RATE_METHODOLOGY.md) |
| Report real-world adoption responsibly | [Adoption evidence scorecard](ADOPTION_EVIDENCE.md), [returning-user measurement](RETENTION_MEASUREMENT.md) |
| Review provider pricing evidence | [Provider fee register](PROVIDER_FEE_REGISTER.md), [source-of-truth policy](PROVIDER_SOURCE_OF_TRUTH.md) |
| Understand GST assumptions | [GST methodology](GST_METHODOLOGY.md) |
| Run and interpret tests | [Testing guide](TESTING.md), [validation protocol](VALIDATION_PROTOCOL.md) |
| Deploy the application | [Deployment guide](DEPLOYMENT.md) |
| Understand known gaps | [Known limitations](KNOWN_LIMITATIONS.md), [transparency report](TRANSPARENCY_REPORT.md) |
| Contribute changes | [Contribution guidelines](../CONTRIBUTING.md) |

## Product, architecture and operations

- [Technical architecture](TECHNICAL_ARCHITECTURE.md)
- [Architecture consolidation plan](ARCHITECTURE_CONSOLIDATION.md)
- [Installation guide](INSTALLATION.md)
- [Deployment guide](DEPLOYMENT.md)
- [API and integration reference](API_REFERENCE.md)
- [Code standards](CODE_STANDARDS.md)
- [Release process](RELEASE_PROCESS.md)
- [Versioning policy](VERSIONING.md)
- [API reliability](API_RELIABILITY.md)
- [Product reliability plan](PRODUCT_RELIABILITY_PLAN.md)
- [Supplementary workspace reliability](SUPPLEMENTARY_WORKSPACE_RELIABILITY.md)

## Financial calculations, FX and tax

- [Calculation reproducibility](CALCULATION_REPRODUCIBILITY.md)
- [Tiered fee engine](TIERED_FEE_ENGINE.md)
- [Tiered provider fee engine](TIERED_PROVIDER_FEE_ENGINE.md)
- [Financial engine](FINANCIAL_ENGINE.md)
- [FX rate methodology](FX_RATE_METHODOLOGY.md)
- [GST methodology](GST_METHODOLOGY.md)
- [GST model](GST_MODEL.md)
- [GST professional review brief](GST_PROFESSIONAL_REVIEW.md)
- [Data dictionary](DATA_DICTIONARY.md)

## Provider evidence and payout reconciliation

- [Provider fee register](PROVIDER_FEE_REGISTER.md)
- [Provider source-of-truth policy](PROVIDER_SOURCE_OF_TRUTH.md)
- [Account fee verification template](ACCOUNT_FEE_VERIFICATION_TEMPLATE.md)
- [Account-level reconciliation](ACCOUNT_LEVEL_RECONCILIATION.md)
- [Real payout data intake](REAL_PAYOUT_DATA_INTAKE.md)
- [Payout statement benchmark](PAYOUT_STATEMENT_BENCHMARK.md)
- [Sample payout statement](SAMPLE_PAYOUT_STATEMENT.md)
- [Provider evidence reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md)
- [Independent fee source audit](INDEPENDENT_FEE_SOURCE_AUDIT.md)
- [Independent review record](INDEPENDENT_REVIEW_RECORD.md)

## Research, testing and transparency

- [Research methodology](RESEARCH_METHODOLOGY.md)
- [Empirical validation](EMPIRICAL_VALIDATION.md)
- [Validation protocol](VALIDATION_PROTOCOL.md)
- [Empirical benchmark report](EMPIRICAL_BENCHMARK_REPORT.md)
- [End-to-end testing](END_TO_END_TESTING.md)
- [Testing guide](TESTING.md)
- [Known limitations](KNOWN_LIMITATIONS.md)
- [Transparency report](TRANSPARENCY_REPORT.md)
- [Retention measurement](RETENTION_MEASUREMENT.md)
- [Adoption evidence scorecard](ADOPTION_EVIDENCE.md)
- [Community contribution roadmap](COMMUNITY_CONTRIBUTION_ROADMAP.md)

## Governance and security

- [Open-source governance](OPEN_SOURCE_GOVERNANCE.md)
- [Security policy](../SECURITY.md)
- [Security advisories](../SECURITY_ADVISORIES.md)
- [Privacy and data handling](PRIVACY_AND_DATA_HANDLING.md)
- [Contribution guidelines](../CONTRIBUTING.md)
- [Code of conduct](../CODE_OF_CONDUCT.md)

## Evidence status vocabulary

Use these terms precisely:

- **Illustrative:** a model input used to demonstrate a scenario; not asserted to match a provider tariff.
- **Source located:** a candidate source URL has been identified.
- **Source reachable:** the URL responded during a recorded check; its contents and applicability may still be unreviewed.
- **Public tariff reviewed:** a reviewer recorded and assessed an official public tariff for a stated scope.
- **Account verified:** the tariff was checked against evidence for a specifically described account, plan and route.
- **Payout reconciled:** a realised payout was compared with a reproducible estimate using suitably redacted transaction evidence.
- **Independently reviewed:** a reviewer other than the author repeated the defined review and recorded findings.

These states are not interchangeable. A successful build, passing test, reachable URL or automated page monitor does not establish provider pricing accuracy.

## Documentation maintenance

Update the relevant document whenever a calculation contract, data source, evidence state, supported route, deployment workflow or user-data behaviour changes. Include source links and access dates for time-sensitive claims. Mark unknowns explicitly rather than filling gaps with assumptions.
