# REALINR release checklist

Use this checklist for changes that affect calculations, rate data, provider evidence, privacy, workflows or user-visible behaviour.

## 1. Change scope

- [ ] Identify affected deployment target(s): GitHub Pages, Cloudflare Worker, shared Python module, scheduled workflow or documentation only.
- [ ] Identify affected files, data contracts and user-visible claims.
- [ ] Update the relevant architecture, methodology, data dictionary or operational documentation.
- [ ] Keep unrelated changes out of the release.

## 2. Financial and data correctness

- [ ] Keep reference rates distinct from executable quotes.
- [ ] Keep provider receiving, conversion, withdrawal, intermediary, bank and tax charges separate.
- [ ] Verify fee units, currency, tier thresholds and inclusive/exclusive boundaries.
- [ ] Keep all unsubstantiated provider inputs labelled illustrative/unverified.
- [ ] Do not infer tax treatment from a provider's GST-on-fee statement.
- [ ] Record rate source, retrieval time and pair-specific observation date.
- [ ] Fail safely on malformed, missing or stale data; do not invent fallback values.
- [ ] Update deterministic tests for changed calculation or data contracts.

## 3. Tests

Run the relevant checks and record actual results:

```bash
npm run test:calc
npm run test:workspace
npm run test:e2e
python -m unittest discover -s tests -v
python -m src.provider_evidence
python -m compileall -q src tests scripts
```

Run JavaScript syntax checks where relevant:

```bash
for file in docs/*.js; do node --check "$file"; done
```

- [ ] Record checks that passed.
- [ ] Record checks that failed, were skipped or could not run.
- [ ] Never mark an unrun test as passing.
- [ ] Attach reproducible artifacts for quantitative research claims.

## 4. Privacy and security

- [ ] No secrets, credentials, tokens, private payout records or personal data are committed.
- [ ] User-supplied text and CSV data are validated and safely rendered.
- [ ] Browser storage and analytics behaviour are accurately documented.
- [ ] Workflow permissions are no broader than needed.
- [ ] Dependency/security alerts are reviewed.

## 5. Review and merge

- [ ] Pull request describes behaviour changes, risks, limitations and deployment targets.
- [ ] Required status checks pass for the exact head commit.
- [ ] A second reviewer examines financial/data-contract changes.
- [ ] No force-merge or bypass of required checks without a documented, authorised exception.
- [ ] Provider fee or tax assumption changes have dated evidence and independent review.

## 6. Deployment verification

- [ ] Confirm the intended workflow ran for the merged commit.
- [ ] Confirm the target deployment completed successfully.
- [ ] Open the production site and smoke-test the affected journey.
- [ ] Verify source/observation labels and no stale or placeholder value is presented as live.
- [ ] Verify Pages and Worker separately if both are affected.
- [ ] Record deployment URL, commit SHA and workflow run.

## 7. External claims

Before publishing any public claim, confirm that the evidence supports its scope:
- [ ] No claim of verified provider fees without route-matched evidence and independent review.
- [ ] No claim of payout accuracy without real redacted observations and reconciliation.
- [ ] No claim of tax compliance without qualified review.
- [ ] No claim of model superiority without reproducible out-of-sample benchmarks.
- [ ] No claim of user adoption or retention without dated, appropriately aggregated evidence.
