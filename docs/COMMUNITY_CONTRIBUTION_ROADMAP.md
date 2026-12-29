# Community contribution roadmap

**Purpose:** turn interest in REALINR into reviewable contributions and independent project stewardship. This document records actions the repository can take; it does not claim external contributors or maintainers already exist.

## First-contribution tracks

| Track | Starter task | Acceptance criteria |
|---|---|---|
| Documentation | Clarify one module's inputs, outputs and limitations | Docs match current code and include a reproducible example |
| Accessibility | Audit one calculator workflow using keyboard only | Findings include reproduction steps; fixes include a manual test note |
| Test engineering | Add edge cases to a calculation or parser | Regression test fails before the fix and passes after |
| Data provenance | Review one official source's scope and effective date | Exact URL, access date, corridor, currency, account scope and reviewer recorded; no tariff promotion without evidence |
| Frontend maintenance | Fix one isolated responsive or navigation issue | Small PR, before/after evidence and no unrelated redesign |

## Published starter issues

- [#41: Keyboard-accessibility coverage for the payout estimator](https://github.com/prasiddhij/RealINR/issues/41)
- [#42: Future-dated and malformed FX observation tests](https://github.com/prasiddhij/RealINR/issues/42)
- [#43: Shared payout-engine reconciliation fixtures](https://github.com/prasiddhij/RealINR/issues/43)

These issues are invitations, not assigned work. Contributors should comment before starting and follow the privacy and evidence boundaries in `CONTRIBUTING.md`.

## Maintainer pathway

1. Contributors begin with a scoped issue and a reproducible local setup.
2. A first PR should change one concern and include tests or a documentation verification method.
3. A returning contributor may be invited to review a second change after demonstrating familiarity with the evidence policy.
4. Maintainer status requires sustained review quality, responsiveness, conflict-of-interest disclosure for pricing evidence, and explicit repository-owner approval.
5. At least one independent maintainer must be active before the open-source readiness checklist can be marked complete.

## Community operating principles

- Be respectful and assume good intent; follow the repository Code of Conduct.
- Do not request or accept unredacted statements, customer identifiers, account credentials or payment references.
- Do not merge pricing claims based only on screenshots without scope, date and reviewer context.
- Reviewers must distinguish code correctness from the truth of external financial data.
- Credit contributors in release notes and preserve clear authorship history.
- Avoid assigning work to people who have not volunteered.

## Outreach checklist

- [x] Publish three starter issues with precise acceptance criteria: [keyboard accessibility](https://github.com/prasiddhij/RealINR/issues/41), [FX snapshot validation](https://github.com/prasiddhij/RealINR/issues/42) and [payout-engine reconciliation](https://github.com/prasiddhij/RealINR/issues/43).
- [ ] Invite feedback from independent developers and intended users without implying endorsement.
- [ ] Ask a non-owner to review a focused test or documentation PR.
- [ ] Record onboarding friction and fix the contributor guide.
- [ ] Review community health and maintainer coverage monthly.

## Suggested first issues

1. Add browser keyboard-navigation coverage for the payout comparison table.
2. Add cross-runtime rounding parity tests for the JavaScript and Python calculation engines.
3. Review the provider evidence schema for missing corridor/account dimensions.
4. Improve the payout benchmark report with an anonymised example fixture and explain its limitations.
5. Audit the historical-rate modules for duplicated date parsing and request validation.

A repository owner can create and label these issues, but external participation must be earned through useful, welcoming and well-scoped work. Do not describe the project as independently maintained until that is true.
