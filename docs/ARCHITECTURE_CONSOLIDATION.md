# Architecture consolidation plan

**Status:** Target architecture and migration rules. This document does not claim that the modules have already been merged or that a new backend is required.

## Problem statement

REALINR has accumulated several parallel calculation and research surfaces. Their separation is useful where they have different evidence classes or runtime requirements, but duplicated fee arithmetic, repeated data parsing and unclear ownership increase the risk of inconsistent outputs.

The consolidation objective is a smaller set of explicit contracts, not a monolithic application rewrite.

## Canonical module boundaries

| Capability | Canonical owner | Contract |
|---|---|---|
| Tiered payout arithmetic in the Pages app | `docs/tiered-fee-engine.js` | Fixed-point fee rules, explicit fee currency, explicit tax input and deterministic decomposition |
| Python payout arithmetic | `src/financial_engine.py` for new Decimal integrations; `src/calculations.py` remains compatibility-only | Do not add new fee formulas to the legacy compatibility module |
| Provider evidence and review state | `data/provider_fee_evidence.json` plus `src/provider_evidence.py` | Evidence metadata is separate from calculator code; unverified inputs cannot be labelled verified |
| Reference-rate snapshots | Existing daily-rate ingestion and `docs/rates/latest.json` | Reference rates only; retain source date and retrieval provenance |
| FX risk simulation | `docs/quant-lab.js` | Simulated scenarios, never actual payout evidence |
| User-supplied empirical FX diagnostics | `docs/research-studio.js` and the Python rolling-origin validation workflow | Empirical only for the exact uploaded/downloaded dataset and period |
| Actual payout reconciliation | `scripts/benchmark_payouts.py` | Anonymised realised outcomes, exact-route stratification and explicit sample counts |
| Presentation and navigation | `docs/app.js`, `docs/navigation.js`, `docs/expansion.js` | UI orchestration only; avoid embedding a second fee engine |

## Consolidation rules

1. All new browser payout calculations must call the shared tiered-fee engine. Do not reimplement flat, percentage or tier arithmetic in page modules.
2. New Python payout integrations must use the Decimal engine. Keep `src/calculations.py` as a compatibility adapter until the Worker and tests are migrated together.
3. Provider source parsing must never live in UI components. Ingestion produces a reviewable evidence record; only an approved record can update published assumptions.
4. FX simulation, historical FX evaluation and realised payout reconciliation remain separate pipelines. Their datasets and metrics answer different questions and must not be combined.
5. Currency parsing, date validation and provenance handling should move into small shared utilities only when at least two callers have identical semantics. Avoid premature abstractions.
6. No backend/database is introduced by this consolidation. The static product remains the default until authenticated multi-user history, audit retention or server-side processing is a measured requirement.

## Migration sequence

### Phase A — contracts and inventory
- [x] Document canonical ownership and evidence boundaries.
- [x] Keep the actual-payout benchmark separate from FX backtests.
- [ ] Inventory duplicate helpers across JS modules and Python entry points.
- [ ] Add parity fixtures before moving any shared calculation.

### Phase B — safe calculation consolidation
- [ ] Route every browser payout path through `tiered-fee-engine.js`.
- [ ] Add Python compatibility tests comparing legacy supported cases with `financial_engine.py`.
- [ ] Migrate the Worker only after parity, rounding and fee-order tests pass.
- [ ] Remove duplicate implementations only after call-site and deployment checks.

### Phase C — data and research contracts
- [ ] Standardise source metadata fields: source URL, source date, retrieved time, currency pair/corridor, scope, content hash and review status.
- [ ] Add shared validation utilities only for genuinely identical schemas.
- [ ] Preserve immutable input snapshots and per-dataset reports for empirical workflows.

### Phase D — release and observability
- [ ] Add contract tests for all public data inputs and exports.
- [ ] Publish a module ownership map and deprecation notes.
- [ ] Verify GitHub Pages and Worker independently after each migration.

## Non-goals

- Do not combine simulated Monte Carlo paths with empirical observations.
- Do not treat a public provider pricing page as an account-specific quote.
- Do not auto-publish scraped tariff changes.
- Do not add PostgreSQL, authentication or customer financial records without a documented product requirement.
- Do not claim architecture consolidation is complete until duplicate call paths are removed and parity tests pass.

## Acceptance criteria

The consolidation is complete only when each payout route has one canonical calculation implementation per runtime, duplicated helpers have been removed, parity tests cover fee order and rounding, evidence metadata has a single owner, and both deployment targets pass their own tests.
