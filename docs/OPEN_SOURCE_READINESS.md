# Open-source project readiness

This checklist tracks maintainability and contributor experience. It is not a claim of GSoC acceptance, production certification or independent financial validation.

## Repository governance

- [x] Contributor guide with local setup and validation commands.
- [x] Community code of conduct.
- [x] Pull request template.
- [x] Structured bug and feature issue forms.
- [x] Private security-reporting route linked from issue creation.
- [x] Select and add the MIT License (`LICENSE`).
- [ ] Identify at least one independent maintainer/reviewer.
- [ ] Publish a first tagged release with a complete validation record.

## Engineering quality

- [x] Python unit/regression tests.
- [x] Provider evidence-register validation.
- [x] Python compilation check in CI.
- [x] JavaScript syntax and fee-engine parity checks.
- [x] Browser end-to-end test workflow.
- [x] Dependency audit workflow.
- [ ] Add and enforce a consistent formatter/linter policy.
- [ ] Add static type checking with a documented baseline.
- [ ] Add coverage reporting with a meaningful baseline, not an arbitrary badge target.
- [ ] Add automated secret scanning and review its alerts.
- [ ] Add a tested database migration strategy only if persistent database storage is introduced.

## Data and research integrity

- [x] Provider fee evidence register with explicit unverified states.
- [x] Data dictionary and validation protocol.
- [x] Historical FX benchmark workflow with dataset provenance artifacts.
- [ ] Add reviewed data-source licensing and retention records for every external dataset.
- [ ] Extend empirical evaluation across pairs and market regimes.
- [ ] Obtain independent review of currency precision and rounding requirements.
- [ ] Reconcile payout estimates against properly redacted, permissioned real-world records before publishing accuracy claims.

## Community and external validation

- [x] Publish three scoped starter issues with acceptance criteria: [#41](https://github.com/prasiddhij/RealINR/issues/41), [#42](https://github.com/prasiddhij/RealINR/issues/42) and [#43](https://github.com/prasiddhij/RealINR/issues/43).
- [ ] Obtain external code review from developers who are not repository owners.
- [ ] Record contributor feedback and resolve onboarding friction.
- [ ] Interview intended users and publish aggregated, privacy-safe findings.
- [ ] Demonstrate that a new contributor can install, test and modify one component using the contributor guide.

## GSoC distinction

Google Summer of Code is organised around accepted mentoring organisations and their published project ideas. A standalone repository does not apply as a GSoC project by itself. REALINR can serve as a portfolio and open-source engineering example, while a contributor separately applies to an accepted organisation and works on a project proposed by that organisation.

## Definition of done

A readiness item is complete only when the relevant file, implementation, tests or independent evidence exists on the target branch. A checklist entry is not proof by itself.
