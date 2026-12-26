# Testing and verification guide

## Testing principles

Tests establish only the behaviour covered by their assertions and fixtures. A green CI run does not verify provider pricing, actual payout outcomes, legal tax treatment, source availability beyond the test, user adoption or production deployment unless a dedicated check explicitly measures that property.

Keep these evidence classes separate:

1. Unit and deterministic calculation tests.
2. Integration tests against external services.
3. Browser end-to-end tests.
4. Data and evidence-schema validation.
5. Empirical validation against identified datasets.
6. Independent review and realised payout reconciliation.
7. Deployment verification.

## Python tests

Run the complete suite:

```bash
python -m unittest discover -s tests -v
```

Validate provider evidence metadata:

```bash
python -m src.provider_evidence
python -m unittest tests.test_provider_evidence -v
```

Check Python syntax:

```bash
python -m compileall -q src tests scripts
```

## JavaScript calculation tests

```bash
npm run test:calc
```

This runs the deterministic tiered-fee engine test file configured in `package.json`. It should not require network access or provider accounts.

## Browser end-to-end tests

```bash
npm run test:e2e
```

For the supplementary workspace suite:

```bash
npm run test:workspace
```

Browser tests exercise selected application flows. They are not a substitute for manual checks across supported browsers, screen sizes, accessibility needs and external-service failure states.

## Rate-updater tests

```bash
python -m unittest discover -s tests -p 'test_daily_rates.py' -v
```

The live updater itself can be run with:

```bash
python scripts/update_daily_rates.py
```

That command contacts Frankfurter and should be treated as an integration operation. Do not run it as a prerequisite for deterministic unit tests.

## Suggested pre-release sequence

1. Review the diff and ensure no credentials or private financial data were added.
2. Run Python unit tests and provider-evidence validation.
3. Run JavaScript calculation tests.
4. Run syntax checks for changed JavaScript files.
5. Run relevant Playwright tests.
6. Validate generated JSON and data schemas.
7. Review calculation examples and fee-tier boundaries.
8. Check the intended deployment workflow and target.
9. After deployment, smoke-test the exact live URL and deployed commit.
10. Record any checks not run and all known limitations.

## What automated tests cannot establish

- Whether a public pricing page applies to a specific account or corridor.
- Whether a provider charged a fee on a real transaction.
- Whether an output is tax-compliant for an individual's facts.
- Whether the upstream reference rate equals an executable payout quote.
- Whether a user completed or retained a payment workflow.
- Whether an independent reviewer has approved a claim.

Those require distinct evidence and review procedures. See [provider governance](PROVIDER_SOURCE_OF_TRUTH.md), [account-level reconciliation](ACCOUNT_LEVEL_RECONCILIATION.md) and [validation protocol](VALIDATION_PROTOCOL.md).
