# Supplementary workspace reliability and fee evidence release gate

**Scope:** GitHub Pages supplementary workspace and provider-fee governance.
**Current evidence status:** provider defaults remain unverified. No payout records or account-specific quotes have been supplied or independently reconciled.

## Provider fee accuracy

REALINR must not describe provider defaults as verified or comparable until the exact route is evidenced. The reconciliation unit is provider × account/plan × sender country × beneficiary country × invoice currency × payout currency × payment rail × transaction class.

Required evidence for each reconciliation:

- A dated account-specific quote or redacted payout receipt.
- Separate receiving, conversion, withdrawal, intermediary-bank and beneficiary-bank charges.
- FX quote and timestamp, with a same-time reference rate where available.
- Fee currency, amount thresholds, tier boundaries and applicable account conditions.
- Provider-fee tax as a separate line item and a documented tax base.
- Gross amount, every deduction, actual net credit and calculation residual.
- A primary reviewer and independent second reviewer.

Never upload account numbers, names, addresses, tax identifiers, credentials, OTPs or unredacted statements to the public repository. Keep source originals in the account holder's secure storage. Store only redacted evidence references and the minimum fields needed to reproduce the result.

### Reconciliation acceptance criteria

1. Reproduce the payout from the redacted source record.
2. Reconcile gross amount to net credit by fee component.
3. Report absolute variance, percentage variance and unexplained residual.
4. Explain rounding and timing differences rather than forcing a match.
5. Repeat the calculation independently.
6. Add tests for tier boundaries and every separately modelled fee.
7. Promote status only for the exact corridor and account class reviewed. Do not generalise to all users of the provider.

Until evidence is received, REALINR must show **UNVERIFIED / ILLUSTRATIVE** and must not claim provider accuracy, savings or a cheapest-provider ranking.

## Supplementary workspace reliability

### Exchange-rate provenance

Any rate used in a result must include its source, observation date and a statement that a reference rate is not an executable provider quote. If a live rate request fails, the calculation must stop and display an explicit unavailable state. A silent hard-coded fallback is not acceptable for a financial estimate.

### Forecast assumptions

The forecast must not silently apply a fixed cost deduction. The current workspace requires the user to enter an explicit 0–100% illustrative cost assumption before running a projection, then displays the gross reference value, modelled deduction, net scenario, rate source and observation date. This is not an observed provider charge. Results state that tax, operating expenses, payment delays and other deductions are excluded unless separately modelled.

### Test matrix

| Area | Required coverage |
|---|---|
| Inputs | Empty, zero, negative, non-numeric, boundary, excessive and valid values |
| Calculations | Deterministic examples, rounding, fee tiers, currency conversions and tax modes |
| Rate service | Success, malformed JSON, missing date/rate, HTTP failure, timeout and offline state |
| Workspace tabs | Every tab opens, keyboard navigation works, only the selected panel is visible |
| State | Save, reload, invalid stored data, unavailable localStorage and clear actions |
| Reports | CSV escaping, headers, empty records, download creation and print-popup blocking |
| Errors | User-readable errors, no stale output after a failed recalculation, no silent fallback |
| Accessibility | Labels, keyboard focus, selected-tab state and live status announcements |

### Release gate

- Unit tests pass for every calculation path.
- Browser tests cover every supplementary tab and its primary actions.
- A rate failure cannot produce a numeric forecast.
- All assumptions are visible in the result, not only in a separate help panel.
- CSV exports include rate source/date and all applied assumptions.
- No provider default is promoted without independent evidence review.
- GitHub Actions deployment succeeds and the deployed Pages URL is smoke-tested.

## What this release does not establish

Passing software tests does not verify provider tariffs, tax treatment, exchange-rate execution prices or real-world payout accuracy. Those require external evidence and independent reconciliation. No real payout records are included in this release.