# Contributing to REALINR

Thank you for considering a contribution. REALINR is an evidence-conscious financial software project. Contributions should improve correctness, reproducibility, accessibility, security or maintainability without overstating what the data can prove.

## Before opening an issue

1. Search existing issues and pull requests for related work.
2. For a defect, include the affected page/module, reproducible steps, expected behaviour and actual behaviour.
3. Never include passwords, API tokens, OTPs, full account numbers, unredacted payout statements or other personal financial information.
4. For provider-pricing changes, include the exact country corridor, currency, account/plan, transaction type, source URL and date accessed. A marketing page or reference FX rate is not an account-specific quote.

## Development setup

Requirements:
- Python 3.12 or later
- Node.js 22 or later for browser-side tests
- Git

Clone and install the project:

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
python -m pip install -e .
npm install
npx playwright install chromium
```

Some Cloudflare Worker workflows require the optional Workers dependencies listed in `pyproject.toml`. Follow the relevant Cloudflare documentation when working on that deployment surface.

## Run checks before submitting

Run the full Python test suite and evidence-register validation:

```bash
python -m unittest discover -s tests -v
python -m src.provider_evidence
python -m compileall -q src tests scripts
```

Run JavaScript syntax and fee-engine tests:

```bash
for file in docs/*.js; do node --check "$file"; done
node --test tests/*.test.cjs
```

Run browser end-to-end tests:

```bash
npm run test:e2e
```

On Windows PowerShell, use this equivalent syntax check:

```powershell
Get-ChildItem docs/*.js | ForEach-Object { node --check $_.FullName }
```

If a check cannot be run locally, say so in the pull request and provide the reason. Do not report an unrun check as passing.

## Contribution expectations

- Keep changes focused. Avoid unrelated redesigns or feature additions in a correctness fix.
- Preserve existing behaviour unless the pull request explicitly changes it and documents the migration.
- Add or update tests for changed calculations, data parsing, API behaviour and user workflows.
- Use `Decimal` or the established fixed-point engine for financial arithmetic. Do not introduce binary floating-point arithmetic into payout calculations.
- Make rounding mode, currency precision, fee order and units explicit.
- Validate external responses for status, content type, schema, missing values and unreasonable values.
- Use timeouts and graceful failure paths for network requests.
- Keep provider charges, FX conversion spreads, taxes and intermediary deductions separate in the calculation model.
- Never silently promote illustrative or unverified inputs to verified provider prices.
- Record data source, retrieval time, dataset identity and limitations for empirical research.
- Do not commit secrets, private customer data, generated credentials or unnecessary large data files.
- Update the relevant documentation and data dictionary when public behaviour or a data contract changes.

## Pull request process

1. Create a focused branch from `main`.
2. Make small, reviewable commits with descriptive messages.
3. Complete the pull request template.
4. Link related issues and describe the user-visible and technical impact.
5. Include tests and evidence. Screenshots are useful for interface changes.
6. Identify any assumptions, limitations, migration steps and deployment implications.
7. Wait for CI and review. Do not merge your own change merely because CI is green; financial and data-contract changes benefit from independent review.

A passing test suite proves only the behaviour covered by those tests. It does not establish that provider tariffs, tax treatment, reference rates or quantitative models are accurate in the real world.

## Areas where contributions are especially useful

- Financial calculation correctness and currency-rounding tests
- Provider evidence and source provenance
- FX data ingestion and schema validation
- Reproducible empirical evaluation
- Accessibility and browser compatibility
- API reliability, security and operational observability
- Documentation and small, independently reviewable fixes

## Questions

Open a GitHub issue with the `question` label (or start a discussion if enabled). Please include enough technical context to reproduce the question without sharing private financial information.
