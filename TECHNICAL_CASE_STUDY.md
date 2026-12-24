# REALINR: Building an evidence-conscious international payout comparison workspace

*Technical case study · December 2026*

## The problem

An international freelancer billing in a foreign currency may want to estimate what could arrive in an Indian bank account in INR. A headline exchange rate alone cannot answer that question. The outcome can depend on the route, payment rail, account or plan, conversion spread, fixed charges, intermediary deductions, withdrawal fees and applicable taxes.

A comparison tool can therefore create false confidence if it presents illustrative assumptions as though they were current, equivalent provider quotes.

REALINR was built to make the components of an estimate inspectable while keeping the limits of the available evidence visible.

**Project:** [github.com/prasiddhij/RealINR](https://github.com/prasiddhij/RealINR)  
**Live application:** [prasiddhij.github.io/RealINR](https://prasiddhij.github.io/RealINR/)

## Product scope

REALINR is a browser-based payout and foreign-exchange research workspace. Its current documented capabilities include:

- Configurable payout scenarios for selected providers and an Indian bank SWIFT route.
- Reference FX-rate observations and historical currency analysis.
- Invoice utilities, batch conversion, local invoice tracking and CSV exports.
- Separate quantitative research modules for scenario analysis and historical-data experiments.

The application is a research and planning tool. It does not provide executable quotes, guarantee a settlement amount or determine an individual's tax treatment.

## The central engineering decision: evidence before labels

The most consequential design decision is to keep provider pricing assumptions separate from verified tariff claims.

The repository's README explicitly identifies the configured provider defaults as illustrative and unverified. A provider name appearing in a calculator is not evidence that the displayed assumption is its current price.

A useful evidence record needs enough context to determine what a source actually supports. The governance model therefore asks reviewers to distinguish, at minimum:

- Sender and beneficiary country.
- Invoice currency and payout currency.
- Payment rail and transaction type.
- Account, plan or customer tier.
- Variable fees, fixed fees, fee currency and thresholds.
- Conversion markup or rate methodology.
- Withdrawal, receiving-bank and intermediary deductions.
- Tax treatment, where the source documents it.
- Source URL, access date and tariff effective date.
- Reviewer, review date, unresolved gaps and supersession history.

These fields matter because two prices that look similar may apply to different corridors, account types or transaction stages. A public pricing page may be useful evidence, but it is not automatically proof of the price a particular account will receive.

## Reference rates are not payout quotes

The GitHub Pages application uses Frankfurter reference-rate data, including a published snapshot maintained by a scheduled GitHub Actions workflow. Reference rates provide a common analytical input; they are not executable provider rates or guaranteed bank settlement rates.

REALINR's documentation also distinguishes the static Pages application from its separate Worker target and describes the rate updater, calculation modules and automated tests. A successful test of calculation logic does not validate an external provider's tariff.

## Reproducibility and testing boundaries

The repository documents several complementary validation paths:

- Python unit tests for calculation and evidence-metadata behaviour.
- Deterministic JavaScript calculation tests.
- Playwright browser end-to-end tests for selected user-facing flows.
- Evidence metadata validation for required fields and internal consistency.
- Empirical FX research workflows using chronological observations.

Each test family has a defined boundary. For example, evidence-schema tests can detect missing metadata or inconsistent records; they cannot authenticate a provider's price. Browser tests can exercise a workflow; they cannot establish that a fee assumption matches a live account quote.

This separation is intentional. It prevents an automated green check from being misrepresented as proof of real-world pricing accuracy.

## Current limitations

The project should be evaluated with its limitations in view:

1. Provider fee defaults remain illustrative and unverified until independently reconciled against sufficiently specific evidence.
2. Reference FX rates can differ from provider execution rates and final settlement outcomes.
3. Tax scenarios are educational estimates, not professional tax determinations.
4. Browser-local workspace records are not synced or backed up.
5. Automated tests cover defined software behaviours, not every provider, account, corridor or settlement outcome.

The current application and governance documentation should be consulted for the latest implementation details and evidence status.

## Independent review requested

REALINR is seeking independent review from developers, fintech engineers, payment-operations specialists and data-governance contributors.

The most useful review is a critical one. In particular:

1. Does the evidence schema capture enough context to compare like with like?
2. Are fee stages and fee currencies represented without conflating conversion, receiving, withdrawal, intermediary and tax deductions?
3. Are source access dates distinguished from tariff effective dates?
4. Is the approval process strict enough to prevent unsupported "verified" labels?
5. Are the calculation and test boundaries communicated clearly to users?
6. What fixtures, edge cases or migration notes would be needed for a proposed schema improvement?

Please leave actionable findings in [the independent review issue](https://github.com/prasiddhij/RealINR/issues/11), or submit a focused pull request with tests and documentation. Please disclose relevant provider affiliations or conflicts of interest.

**Do not submit credentials, account identifiers, OTPs, private statements or other personal financial information.** Public-source review must not be described as account-level verification.

## Repository references

- [README and architecture overview](README.md)
- [Contribution guidelines](CONTRIBUTING.md)
- [Provider fee register](docs/PROVIDER_FEE_REGISTER.md)
- [Provider source-of-truth and approval policy](docs/PROVIDER_SOURCE_OF_TRUTH.md)
- [Calculation reproducibility protocol](docs/CALCULATION_REPRODUCIBILITY.md)
- [Account-level reconciliation requirements](docs/ACCOUNT_LEVEL_RECONCILIATION.md)
- [Open independent review issue](https://github.com/prasiddhij/RealINR/issues/11)

---

*Prepared as a project case study. It describes the repository's documented scope and validation boundaries; it does not claim that provider pricing has been independently verified.*
