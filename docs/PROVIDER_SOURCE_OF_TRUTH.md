# Provider fee source-of-truth and approval policy

**Status:** governance policy for the GitHub Pages estimator.

## Separate the three data layers

1. **Active browser model assumptions:** the provider definitions and fee-rule functions in `docs/app.js` are the inputs actually consumed by the GitHub Pages estimator. This is the production browser model source until a dedicated versioned schedule file is introduced.
2. **Evidence status register:** `data/provider_fee_evidence.json` and `docs/PROVIDER_FEE_REGISTER.md` record provenance and approval status. They are not runtime inputs to the Pages estimator. All entries currently marked `unverified` must remain so until the required evidence is reviewed.
3. **Python prototype assumptions:** `src/calculations.py` is a separate prototype calculation path. Its `PLATFORMS` constants do not drive the Pages estimator and must not be cited as the live browser tariff schedule.

Do not merge these layers in documentation or product copy. In particular, a public-source review or a reachable monitored page does not verify an active model assumption.

## Evidence hierarchy

For each exact provider route, retain:
- sender and beneficiary country;
- invoice and payout currencies;
- payment rail and transaction category;
- customer segment, account plan and eligibility;
- fixed, percentage, conversion, withdrawal, intermediary and bank fees as separate components;
- currency basis, minimums, maximums, tier boundaries and effective date;
- tax treatment and tax base, separately from provider fees;
- official URL, access timestamp, source excerpt or archived evidence reference;
- reviewer and independent reviewer.

A public schedule can be labelled `public_tariff_reviewed`; it cannot be labelled account-verified without the matching account scope. Actual payout reconciliation is a separate evidence class.

## Change control

1. Review the official source and record its exact route scope.
2. Update the evidence register and dated source review.
3. Have a second reviewer repeat the fee extraction and calculation.
4. Add tests for every tier boundary and fee component.
5. Update the active browser model only after approval.
6. Confirm that product labels disclose any remaining assumptions.
7. Run calculation tests and browser tests before deployment.

Automated page monitoring only creates a review signal. It must never rewrite the active fee rules.

## Current limitations

The active browser model contains route-specific rules and illustrative cases, while the evidence register intentionally keeps calculator defaults unverified. No real account quotes or redacted payout dataset are currently recorded as independently reconciled. Until that evidence exists, do not claim universal provider accuracy or savings.
