# REALINR 2.0 implementation progress

**Branch:** `realinr-2.0-foundation`  
**Pull request:** [#3 — Add evidence-led REALINR 2.0 execution plan](https://github.com/prasiddhij/RealINR/pull/3)

This file distinguishes committed implementation from planned work. A committed primitive is not automatically part of the live website.

## Completed in this branch

- [x] Add an evidence-led 2.0 execution plan with explicit acceptance criteria and release gates.
- [x] Add an isolated Decimal-based tiered fee modelling engine.
- [x] Support fixed, percentage, tiered-fixed and tiered-percentage fee rules.
- [x] Separate invoice-currency fees from INR deductions.
- [x] Reject unsupported fee currencies rather than silently converting them.
- [x] Require increasing tier limits and an open-ended final tier.
- [x] Return a transparent fee-component decomposition.
- [x] Label model inputs as user-supplied assumptions rather than verified provider tariffs.
- [x] Add unit tests for fee components, tier boundaries, invalid inputs and currency controls.
- [x] Document the engine's calculation order and evidence boundaries.
- [x] Add a dedicated CI quality gate for Python tests, evidence-register validation, Python compilation and browser JavaScript syntax checks.

## Not yet completed

- [ ] Execute the new GitHub Actions quality gate and resolve any failures.
- [ ] Reconcile Decimal outputs against the existing Python and JavaScript legacy calculators using shared fixtures.
- [ ] Integrate the new engine into the live payout UI only after reconciliation and review.
- [ ] Expand the provider evidence schema to model account, corridor, rail, fee currency, tiers and source snapshots.
- [ ] Add end-to-end browser tests and accessibility checks.
- [ ] Add visible source freshness and provenance labels to every rate-dependent module.
- [ ] Verify Pages and Cloudflare deployments independently.
- [ ] Publish a versioned release only after the release checklist passes.

## Important product boundary

The new tiered engine is currently an additive backend primitive. It does not alter the current website or change provider defaults. Existing Wise, Skydo, Payoneer, PayPal and generic SWIFT defaults remain illustrative and unverified. No provider ranking is newly certified by this work.

The engine does not determine GST, tax liability, actual provider charges, settlement timing or executable rates. It accepts explicit tax and fee inputs and reports the arithmetic applied to them.
