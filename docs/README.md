# REALINR documentation

This is the documentation index for the REALINR repository. Start here, then follow the guide that matches the task.

> **Product boundary:** REALINR is a research and planning tool. It produces estimates from reference FX observations and explicit fee/tax assumptions. It is not a bank, payment processor, provider quote engine, tax service or financial adviser.

## Start here

| If you want to… | Read |
|---|---|
| Understand the product, its scope and deployment targets | [Project README](../README.md) |
| Set up a local development environment | [Contributing guide](../CONTRIBUTING.md) |
| Understand the components and their relationships | [Technical architecture](TECHNICAL_ARCHITECTURE.md) |
| Understand the live browser payout formula | [Calculation methodology](CALCULATION_METHODOLOGY.md) |
| Understand daily FX data and freshness | [FX rate methodology](FX_RATE_METHODOLOGY.md) |
| Understand fields and data provenance | [Data dictionary](DATA_DICTIONARY.md) |
| Understand provider evidence and approval | [Provider evidence reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md) |
| Review the current illustrative fee inputs | [Provider fee register](PROVIDER_FEE_REGISTER.md) |
| Understand GST boundaries | [GST methodology](GST_METHODOLOGY.md) |
| Reproduce the browser calculation | [Calculation reproducibility](CALCULATION_REPRODUCIBILITY.md) |
| Run automated browser tests | [End-to-end testing](END_TO_END_TESTING.md) |
| Understand privacy and browser storage | [Privacy and data handling](PRIVACY_AND_DATA_HANDLING.md) |
| Operate, troubleshoot or release the project | [Operations runbook](OPERATIONS_RUNBOOK.md) |
| Review the deployment and release gate | [Release checklist](RELEASE_CHECKLIST.md) |
| Understand limitations and open evidence requirements | [Product reliability plan](PRODUCT_RELIABILITY_PLAN.md) |

## Documentation map

### Product and engineering
- [Technical architecture](TECHNICAL_ARCHITECTURE.md)
- [Data dictionary](DATA_DICTIONARY.md)
- [Calculation methodology](CALCULATION_METHODOLOGY.md)
- [Precision financial engine](FINANCIAL_ENGINE.md)
- [API and external data contracts](API_REFERENCE.md)

### Financial data and governance
- [FX rate methodology](FX_RATE_METHODOLOGY.md)
- [Provider fee register](PROVIDER_FEE_REGISTER.md)
- [Provider source-of-truth policy](PROVIDER_SOURCE_OF_TRUTH.md)
- [Provider evidence and payout reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md)
- [Account-level reconciliation pack](ACCOUNT_LEVEL_RECONCILIATION.md)
- [Public-source monitoring policy](PRICING_AND_GST_AUTOMATION.md)
- [GST methodology](GST_METHODOLOGY.md)
- [Calculation reproducibility protocol](CALCULATION_REPRODUCIBILITY.md)
- [Quantitative validation protocol](VALIDATION_PROTOCOL.md)

### Quality, privacy and operations
- [End-to-end testing](END_TO_END_TESTING.md)
- [Privacy and data handling](PRIVACY_AND_DATA_HANDLING.md)
- [Operations runbook](OPERATIONS_RUNBOOK.md)
- [Release checklist](RELEASE_CHECKLIST.md)
- [Product reliability plan](PRODUCT_RELIABILITY_PLAN.md)
- [Known limitations](KNOWN_LIMITATIONS.md)

### Contribution and security
- [Contributing](../CONTRIBUTING.md)
- [Security policy](../SECURITY.md)
- [Code of Conduct](../CODE_OF_CONDUCT.md)

## Evidence status vocabulary

Use these terms precisely:
- **Illustrative assumption:** a user-configurable or project-supplied scenario input that is not confirmed as the applicable fee.
- **Public tariff reviewed:** an official public source was checked for a stated date and scope. This does not prove account eligibility or the final payout.
- **Account quote reconciled:** an account-specific quote has been compared with the matching route and calculation.
- **Payout observed:** one or more actual, redacted payout records have been reconciled; always disclose sample size and date range.
- **Independently verified:** a different reviewer repeated the calculation against the retained evidence and documented the result. This status is route-specific, not universal to a provider.

A monitoring success, page hash change, passing unit test, synthetic fixture or public fee page alone must never be described as independent verification.

## Documentation maintenance

Update the relevant document whenever a calculation contract, data source, workflow, privacy behaviour, deployment target or evidence policy changes. Keep implementation claims tied to the current source code and tests. Record the tested commit SHA in release evidence. Do not state that a check passed unless it was actually run.
