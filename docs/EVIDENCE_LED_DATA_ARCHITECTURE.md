# Evidence-led provider data, payout reconciliation and production architecture

**Decision date:** 2026-12-19  
**Status:** Implementation policy and release gates. This document does not claim provider tariffs or payout outcomes have been independently verified.

## 1. Provider data verification

REALINR must distinguish an official public tariff observation, an account-specific quote, and a reconciled completed payout. A public pricing page is not an account quote. A generic provider label is not a corridor. No value may be marked verified merely because its source URL exists.

Each evidence record must include provider, source URL, access date, effective date where published, sender and beneficiary countries, invoice and payout currencies, payment rail, account/plan class, transaction type, fee components and fee currency, tier/minimum/maximum conditions, tax basis, source excerpt or archived evidence reference, reviewer and review date. Record the source's effective date separately from access date.

**Current state:** legacy calculator defaults remain illustrative and unverified. Wise and SWIFT must not be ranked without a route-specific quote. Skydo's published USD schedule must not be extrapolated to other currencies. Payoneer's published withdrawal range is not a universal receiving fee. PayPal's published receiving fee does not establish the conversion rate. No value is promoted in this change because the repository lacks sufficient dated, route-specific evidence to authenticate the exact fee components.

### Publication gate
- No universal provider score or cheapest-provider claim.
- Public tariff review and account quote reconciliation are separate statuses.
- A tariff change requires source capture, reviewer sign-off, tier-boundary tests and a changelog entry.
- Expired, superseded or scope-mismatched evidence returns to review and must not silently update the live calculator.
- Where a source is ambiguous, show quote required rather than substituting zero.

## 2. Real-world payout reconciliation

The benchmark utility now requires sender country, beneficiary country, invoice currency, payout currency, payment rail, account tier and transaction type, in addition to estimate, actual net payout and quote/payout dates. It rejects extra columns, validates dates and amounts, and reports metrics separately for each exact route/class key.

**No actual payout observations are included.** Synthetic test fixtures validate the program only. Do not upload statements, names, account numbers, tax IDs, payment references, client details or credentials. Manually prepare a minimal anonymised CSV locally and retain original statements in secure personal storage. A second reviewer should reconcile anonymised rows to source evidence outside the repository.

Use at least 10 observations per exact provider/corridor/currency/rail/tier/transaction class before describing a preliminary pattern. Always show sample size and period. Small samples are not evidence of a stable tariff.

## 3. Backend, storage and controlled API decision

The GitHub Pages product is static and has no server-side user database. Browser localStorage is appropriate only for disposable local preferences and draft calculations; it is not a financial record system.

Do not add a production database merely to make the architecture look mature. No measured usage telemetry, multi-user workflow, authenticated customer-account requirement or localStorage limitation has yet justified the operational and privacy burden.

When usage demonstrates a need, implement in this order:
1. **Read-only API boundary:** versioned /api/v1 endpoints for reference-rate snapshots and public, reviewed tariff metadata. Validate query parameters, currency allowlists, response schemas and maximum date ranges. Return source date, retrieval timestamp, provenance and stale status with every dataset.
2. **Controlled ingestion:** scheduled workers fetch allowlisted official sources, persist immutable raw snapshots and parsed records, compare content hashes, and open a review task on change. Scraping must not infer a tariff from arbitrary page text or auto-publish a change.
3. **Persistent storage:** choose managed PostgreSQL only when multi-user history, audit retention, server-side reconciliation or query volume requires it. Store tariff versions and provenance separately from user records. Use migrations, backups, retention limits and least-privilege credentials.
4. **Authenticated user records:** only if users explicitly need cross-device history. Encrypt in transit and at rest, isolate tenant data, provide export/deletion, minimise fields and never store bank credentials or full account identifiers.
5. **Operational controls:** rate limits, request-size limits, strict CORS allowlists, input validation, structured redacted logs, secret rotation, health checks and dependency/security updates.

### Evidence to justify persistence

Start storage only after measured recurring cross-device requests, a supported authenticated workflow, a defined audit-retention obligation, or server-side workloads that exceed static/client-side capabilities. Record the requirement, expected traffic, data classification, retention policy, threat model, cost and rollback plan first.

## 4. Scheduled ingestion and freshness

The existing daily reference-rate workflow is appropriate because reference rates have a public repeatable source and an established daily update need. It is separate from provider tariff ingestion.
- Reference-rate jobs may publish validated snapshots automatically, retaining source publication date and retrieval time.
- Provider pages may be checked for changes, but a changed page only creates a review flag.
- Provider tariff updates require human review and route-scope confirmation before publication.
- Data responses should expose source, source URL, observed_at, effective_from, effective_to, currency pair, corridor, status and content hash where applicable.
- Failed ingestion preserves the last known good snapshot and marks it stale; it must not replace it with fabricated or silently cached values.

## 5. Quantitative validation

Reference-rate model validation and payout-fee validation are separate experiments. A USD/INR backtest cannot validate PayPal fees or SWIFT deductions.

For every FX model, test multiple currency pairs with documented source/licence, multiple chronological periods including calm/volatile/changing regimes, rolling-origin forecasts without look-ahead leakage, random-walk and trailing-volatility baselines, MAE/RMSE/directional accuracy/interval coverage, sample counts, confidence intervals, missing-data policy and window sensitivity.

For payout models, stratify actual statement outcomes by exact provider/corridor/currency/rail/account tier/transaction class. Compare estimated and actual net INR with MAE, signed bias and MAPE, and decompose residuals into fee, FX timing, tax and intermediary-charge components where evidence permits. Do not combine incomparable transactions.

The existing USD/INR rolling-origin pipeline is an initial benchmark only. It does not establish performance across other currencies or regimes. A future multi-currency run must preserve per-pair provenance and report each pair separately before any pooled statistic.

## 6. Release checklist

- [ ] Official source, access/effective dates, exact corridor and transaction scope recorded.
- [ ] Reviewer checked each published tariff and tier boundary.
- [ ] Account-level claims backed by redacted quotes/receipts and independent reconciliation.
- [ ] No personal or payment identifiers committed.
- [ ] API responses expose provenance and stale status; controls are tested before public exposure.
- [ ] Storage is justified by measured product requirements and has retention/security controls.
- [ ] FX validation covers multiple pairs, periods and regimes with chronological holdouts.
- [ ] Payout metrics come only from real anonymised observations, stratified by exact route.
- [ ] Software tests, public tariff review, account reconciliation and market-model validation remain distinct.

Passing CI establishes tested software behaviour only. It does not certify a provider tariff, tax treatment, market forecast or production financial service.