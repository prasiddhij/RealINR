# Independent review record — provider pricing and tiered fee engine

**Status: awaiting independent reviewer. No approval has been recorded.**

This review must be completed by a person other than the author who prepared the implementation and fee evidence.

## Reviewer details

- Reviewer name:
- GitHub username:
- Relevant experience / role:
- Review date (UTC):
- Commit SHA reviewed:
- Pull request:

## Review scope

### Account-specific fee evidence
- [ ] Provider account type and plan identified.
- [ ] Sender and beneficiary countries recorded.
- [ ] Invoice and payout currencies recorded.
- [ ] Payment rail and transaction classification recorded.
- [ ] Dated provider quote / fee schedule attached in a privacy-safe form.
- [ ] Receiving, conversion, withdrawal, fixed and intermediary fees separated.
- [ ] Fee currency, thresholds, minimums, maximums and tax treatment checked.
- [ ] Quote reproduced independently for at least three representative invoice amounts.
- [ ] Sensitive account identifiers, personal data and credentials excluded from repository.

### Tiered calculation engine
- [ ] Tier boundary inclusivity and selection verified.
- [ ] Fixed and percentage fee arithmetic independently recalculated.
- [ ] FX markup is separate from provider fee.
- [ ] Fee currency is consistent with invoice currency or explicit conversion is supplied.
- [ ] Rounding and paise handling verified.
- [ ] Tax is explicit and not represented as a tax determination.
- [ ] INR deductions are separate and no negative payout is possible.
- [ ] Tests cover boundaries, invalid schedules and realistic invoice examples.
- [ ] Legacy frontend and Worker outputs reconciled before integration.

## Findings

| Severity | File / section | Finding | Required action | Resolution |
|---|---|---|---|---|
| | | | | |

## Independent recalculation cases

| Provider / corridor | Invoice amount | Expected provider fee | Expected FX markup | Expected net INR | Reviewer result |
|---|---:|---:|---:|---:|---|
| | | | | | |
| | | | | | |
| | | | | | |

## Decision

- [ ] Approved
- [ ] Approved with follow-up actions
- [ ] Changes requested
- [ ] Not approved

Reviewer comments:

Approval is valid only for the exact commit SHA and evidence scope listed above. A public pricing-page review is not an account-specific quote. Do not mark a provider's account fee as verified based solely on passing unit tests or this checklist.
