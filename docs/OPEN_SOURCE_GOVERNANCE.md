# Open-source governance and release process

## Project status

REALINR is an evolving, independently maintained project. It is not affiliated with, endorsed by or sponsored by Google Summer of Code or any mentoring organisation. Participation in an open-source programme is not guaranteed by the existence of this repository.

The project currently contains two separately deployed application surfaces:
- GitHub Pages frontend in `docs/`
- Cloudflare Worker application in `src/`

The calculation, data-source and research limitations documented in the README and technical notes apply to both surfaces where relevant.

## Roles

- **Maintainer:** reviews issues and pull requests, manages releases and is responsible for repository decisions.
- **Contributor:** proposes changes, supplies tests and documentation, and responds to review feedback.
- **Reviewer:** evaluates correctness, security, evidence quality and maintainability. Reviewers should disclose relevant conflicts of interest.

A contributor does not gain merge rights merely by submitting a contribution.

## Decision principles

Changes should be evaluated in this order:

1. Correctness and user safety.
2. Data provenance and reproducibility.
3. Security and privacy.
4. Maintainability and compatibility.
5. User value and accessibility.

For financial calculations, evidence quality takes precedence over convenience or an apparently attractive result.

## Issue and pull request process

1. Use the issue templates for reproducible defects and feature proposals.
2. Discuss substantial architectural changes before implementation.
3. Keep each pull request focused on one coherent change.
4. Require tests and documentation appropriate to the change.
5. Review financial assumptions and claims separately from software correctness.
6. Merge only after required checks pass and material review comments are resolved.

## Testing and CI

The repository's existing GitHub Actions workflows run Python tests, evidence-register validation, frontend checks, browser tests, scheduled reference-data experiments and operational monitoring.

A passing CI run is evidence about the checks that actually ran. It is not proof of provider tariff accuracy, tax correctness, market predictability, security certification or production suitability.

Before a release, inspect the Actions runs for the exact release commit and verify the relevant deployed surface independently.

## Financial evidence policy

- Reference rates are not executable remittance quotes.
- Public pricing pages are not account-specific quotes.
- A changed source page triggers review; it must not silently rewrite a provider assumption.
- Every verified pricing claim must state its source, access/effective date, currency, corridor, account or plan context and fee basis.
- Tax scenarios are mathematical estimates, not professional tax advice.
- Simulated outputs must be labelled simulated.
- Empirical claims must include dataset provenance, evaluation design, baselines, metrics and limitations.

## Releases

Use semantic versioning when a stable public API or reusable package is established. Until then, releases should identify the exact commit, list user-visible changes, note breaking changes and document known limitations.

Do not label a release production-ready unless the release evidence checklist in `docs/FLAGSHIP_ROADMAP.md` has been met.

## Licensing decision

The repository currently has no root licence file. This governance update deliberately does not choose a licence on the maintainer's behalf. Before inviting code contributions for broad reuse, the maintainer should select a licence after considering dependency licences, intended reuse and any third-party assets. Until a licence is added, do not imply that the repository is available for unrestricted reuse.

## Programme applications

REALINR may be used as a portfolio project and may help demonstrate engineering experience. Google Summer of Code participation requires applying to an accepted mentoring organisation and working on a project that organisation offers. This repository is not itself a GSoC mentoring organisation.
