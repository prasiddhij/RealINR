# REALINR transparency report

**Report date:** 26 December 2026  
**Scope:** Repository documentation and evidence position recorded for this report.  
**Purpose:** Separate implemented software capabilities from claims that require independent real-world evidence.

## Product description

REALINR is a browser-based payout and foreign-exchange research workspace for exploring how an overseas invoice might translate into an estimated INR receipt. It uses reference-rate observations, configurable fee scenarios, invoice utilities and separate research modules.

The product is a planning and research tool. It is not a bank, payment processor, provider quote engine, tax service or guarantee of a final settlement amount.

## Evidence position

| Area | Documented position | What is not established by this report |
|---|---|---|
| FX reference data | Frankfurter reference data and a scheduled snapshot updater are documented | Executable provider rates or guaranteed payout conversion |
| Provider pricing | Defaults are explicitly described as illustrative/unverified | Current account-specific tariffs across all routes |
| Source monitoring | Automated monitoring can detect reachability or page changes | Independent confirmation that a fee applies |
| Calculation software | Deterministic tests and calculation documentation exist | Real-world correctness of every provider fee input |
| Tax scenarios | GST methodology and source mapping are documented | A professional tax opinion or individual compliance determination |
| Payout reconciliation | Templates and requirements are documented | A representative, independently reconciled payout dataset |
| Independent review | Review process and request are documented | Approval by an independent reviewer unless a signed/dated record is published |
| User adoption | Analytics/retention measurement methodology is documented | Verified active users, completed payouts or dependency without supporting evidence |
| Deployment | Separate Pages and Worker targets are documented | A successful production deployment for every commit or target |

## Provider evidence status

The provider fee register and source-of-truth policy are authoritative for the current evidence classification. The presence of a provider in the calculator, a published source URL, a successful page fetch or a green CI check must not be represented as account-level verification.

No provider should be labelled independently verified unless the exact corridor, currency, rail, transaction type, account/plan, fee components, effective date, tax basis and reviewer evidence support that claim.

## What users should understand

- Reference FX rates are not executable payout quotes.
- Provider assumptions may be illustrative and may not apply to a user's account.
- Fee components can occur at different stages and may be charged in different currencies.
- GST and other tax treatment depends on the transaction facts and applicable law.
- Browser-local records are not guaranteed to sync or back up.
- Scenario outputs are estimates and should be checked against a provider's own quote before a transaction.

## Evidence needed to strengthen future reports

1. Dated official tariff evidence for exact provider routes and account scopes.
2. Independent second-review records for fee extraction and calculation.
3. Anonymised realised payout observations with route metadata and reconciliation methodology.
4. A reproducible benchmark dataset with sample counts, exclusions and uncertainty.
5. Independent technical review findings and their resolution status.
6. Clearly defined adoption metrics with event definitions, time windows and privacy safeguards.
7. Deployment records identifying the exact commit and production target.

## Corrections and updates

Corrections should be made through a focused pull request that cites the evidence supporting the change. Preserve prior review dates and supersession history rather than silently rewriting historical conclusions. Update this report when the evidence state materially changes.

Related documents: [provider fee register](PROVIDER_FEE_REGISTER.md), [provider source-of-truth policy](PROVIDER_SOURCE_OF_TRUTH.md), [account-level reconciliation](ACCOUNT_LEVEL_RECONCILIATION.md), [research methodology](RESEARCH_METHODOLOGY.md), [known limitations](KNOWN_LIMITATIONS.md).
