# Open-source governance and release process

## Project status

REALINR is an independently maintained project. It is not affiliated with, endorsed by or sponsored by Google Summer of Code (GSoC), a mentoring organisation or a payment provider. This repository is a portfolio/open-source project; it is not itself a GSoC mentoring organisation, and no programme participation or acceptance is implied.

GSoC participation requires applying through the official programme to an accepted mentoring organisation and working on one of that organisation's published project ideas. A strong repository can demonstrate engineering experience, but cannot independently secure GSoC participation.

## Project surfaces

- GitHub Pages frontend: `docs/`
- Cloudflare Worker application: `src/`

The surfaces have distinct deployment pipelines. A successful Pages deployment does not establish that the Worker deployed successfully, and vice versa. Preview/deployment failures must be investigated at the relevant provider rather than described as successful CI.

## Roles and decision-making

- **Maintainer:** triages issues, reviews and merges pull requests, manages releases, and maintains project direction.
- **Contributor:** proposes changes, supplies tests and documentation, and responds to review feedback.
- **Reviewer:** evaluates correctness, security, evidence quality and maintainability; reviewers should disclose relevant conflicts.

A contribution does not automatically confer review or merge privileges. Changes are evaluated in this order:

1. Correctness and user safety.
2. Data provenance and reproducibility.
3. Security and privacy.
4. Maintainability and compatibility.
5. User value and accessibility.

For financial calculations, evidence quality takes precedence over convenience or an attractive result.

## Contribution process

1. Use the issue templates for reproducible defects and focused feature proposals.
2. Discuss substantial architectural changes before implementation.
3. Keep each pull request focused on one coherent change.
4. Require tests and documentation appropriate to the change.
5. Review financial assumptions and claims separately from software correctness.
6. Merge only after required checks pass and material review comments are resolved.
7. Where practical, obtain review from someone other than the author, especially for financial arithmetic, data contracts, security or operational changes.

## Testing and CI

The repository includes automated checks for Python tests, provider evidence validation, frontend syntax/behaviour, browser workflows and dependency/security hygiene. Consult the contributor guide for commands and the current readiness checklist for gaps.

A passing check proves only the behaviour covered by that check. It does not prove provider tariff accuracy, tax correctness, market predictability, security certification or production suitability. Record the exact commit and actual workflow result. Mark checks that were not run as not run.

Before a release, inspect the Actions runs for the exact release commit and verify each deployed application surface independently.

## Financial evidence and data integrity

- Reference exchange rates are not executable remittance quotes.
- Public pricing pages are not account-specific quotes.
- A source-page change triggers review; it must not silently rewrite a provider assumption.
- A verified pricing claim must identify its source, access/effective date, corridor, currency, account/plan context and fee basis.
- Provider assumptions must retain an explicit evidence status.
- Tax scenarios are mathematical estimates, not professional tax advice.
- Simulated and user-supplied inputs must be labelled as such.
- Empirical claims must include dataset provenance, evaluation design, baselines, metrics, uncertainty and limitations.
- Do not commit credentials, personal financial data or unredacted customer records.

## Releases

Use semantic versioning when a stable public API or reusable package is established. Until then, each release should identify the exact commit, list user-visible changes, note breaking changes and document known limitations.

Do not describe a release as production-ready unless the release evidence checklist in `docs/FLAGSHIP_ROADMAP.md` has been satisfied. A tagged release should include a validation record and deployment verification for the surfaces it claims to ship.

## Licensing

REALINR is licensed under the **MIT License**. The authoritative terms are in the repository-root `LICENSE` file. Contributions remain subject to the repository's licensing and contribution terms; contributors should only submit material they have the right to license under those terms. Third-party assets and dependencies retain their own applicable licences.

## External programmes and project applications

REALINR may demonstrate software engineering, quantitative research and financial-data governance experience in a portfolio. It does not replace an application to an accepted GSoC mentoring organisation, and this repository cannot claim GSoC affiliation or acceptance. Any programme-specific application must follow that organisation's official process and project ideas.
