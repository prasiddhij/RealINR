# REALINR 2.0 implementation progress

**Branch:** `realinr-2.0-foundation`  
**Pull request:** [#3 — REALINR 2.0 foundation](https://github.com/prasiddhij/RealINR/pull/3)

This tracker distinguishes committed code from live-product integration. A committed calculation primitive is not automatically part of the live website.

## Completed in this branch

- [x] Add an evidence-led 2.0 execution plan with explicit acceptance criteria and release gates.
- [x] Add an isolated Decimal-based tiered fee modelling engine.
- [x] Support fixed, percentage, tiered-fixed and tiered-percentage fee rules.
- [x] Separate invoice-currency fees from INR deductions.
- [x] Reject unsupported fee currencies and ambiguous INR percentage-fee bases.
- [x] Require increasing tier limits and an open-ended final tier.
- [x] Return a transparent fee-component decomposition.
- [x] Label model inputs as user-supplied assumptions rather than verified provider tariffs.
- [x] Add unit tests for fee components, tier boundaries, invalid inputs and currency controls.
- [x] Add a legacy-versus-Decimal reconciliation fixture with a shared explicit-tax input.
- [x] Document the engine's calculation order and evidence boundaries.
- [x] Add a dedicated CI quality gate for Python tests, evidence-register validation, Python compilation and browser JavaScript syntax checks.
- [x] Confirm quality-gate run [49547297016](https://github.com/prasiddhij/RealINR/actions/runs/49547297016) succeeded on commit `bb5523abc1ca`. All eight substantive job steps passed.

## Remaining work

- [x] Confirm CI passes on commit `2a695263fea0`; quality-gate run [49547373399](https://github.com/prasiddhij/RealINR/actions/runs/49547373399) succeeded.
- [x] Add a browser-side fixed-point BigInt implementation and Node parity tests for the same fee schema.\n- [x] Confirm the expanded quality gate passes with Node tests: [run 49547637255](https://github.com/prasiddhij/RealINR/actions/runs/49547637255). Python tests, evidence validation, Python compilation, JavaScript syntax checks and Node fee-engine tests all succeeded.
- [ ] Integrate the new engine into the live payout UI only after full reconciliation and review.
- [ ] Expand the provider evidence schema to model account, corridor, rail, fee currency, tiers and source snapshots.
- [ ] Add end-to-end browser tests and accessibility checks.
- [ ] Add visible source freshness and provenance labels to every rate-dependent module.
- [ ] Verify Pages and Cloudflare deployments independently.
- [ ] Publish a versioned release only after all release gates pass.

## Important product boundary

The new tiered engine is an additive backend primitive. It does not alter the current website or change provider defaults. Existing Wise, Skydo, Payoneer, PayPal and generic SWIFT defaults remain illustrative and unverified. No provider ranking is newly certified by this work.

The engine does not determine GST, tax liability, actual provider charges, settlement timing or executable rates. It accepts explicit tax and fee inputs and reports the arithmetic applied to them.


## Live-interface and validation follow-on

- [x] Load the shared fixed-point JavaScript tiered-fee engine in the GitHub Pages application.
- [x] Add a live tiered-fee workbench for user-supplied fixed, percentage, tiered-fixed and tiered-percentage schedules.
- [x] Display fee-component breakdown and explicit tax/deduction inputs without inferring GST.
- [x] Add Playwright coverage for a deterministic tiered-fee scenario and malformed fee schedules.
- [x] Document GST source mapping and distinguish provider-fee GST from tax on the underlying service.
- [x] Add eight-second timeout, response validation and explicit failure handling to direct reference-rate API calls.
- [x] Document the existing rolling-origin benchmark, historical backtesting and actual-payout error-analysis workflows.
- [ ] Run the new branch's GitHub Actions workflows and resolve any failures before release.
- [ ] Independently reconcile current account-specific provider fees using dated statements/quotes for exact corridors and a second reviewer. Public tariff-page review alone is not account-level verification.
- [ ] Have a qualified tax professional review the GST treatment for defined transaction scenarios.
- [ ] Verify the deployed GitHub Pages build after merge; branch changes are not live until deployment succeeds.
