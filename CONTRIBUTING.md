# Contributing to REALINR

Thank you for considering a contribution. REALINR is an evolving financial-data and payout-analysis project. Contributions should improve correctness, transparency, reliability, accessibility or developer usability.

## Before opening an issue

1. Search existing issues and pull requests.
2. For a bug, include the affected page/module, steps to reproduce, expected behaviour and actual behaviour.
3. For a proposed feature, explain the user or engineering problem before proposing an implementation.
4. Never include credentials, OTPs, account numbers, unredacted payout statements or other personal financial information.

## Development setup

Requirements:
- Python 3.12 or newer
- Node.js 22 for browser tests
- uv for the Cloudflare Worker development environment

Clone the repository:

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
```

Run the Python test suite:

```bash
python -m unittest discover -s tests -v
python -m src.provider_evidence
```

Run frontend syntax checks:

```bash
for file in docs/*.js; do node --check "$file"; done
```

Run browser tests:

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

For the static site, run `python -m http.server 8000 --directory docs` and open `http://localhost:8000`.

## Contribution expectations

- Keep pull requests focused and reasonably small.
- Explain the problem, design choice, testing performed and known limitations.
- Add or update tests for changed behaviour.
- Update relevant documentation and the data dictionary when input/output semantics change.
- Preserve backwards compatibility unless a breaking change is explicitly proposed.
- Do not add dependencies without explaining why they are needed.
- Do not commit generated credentials, secrets, private datasets or personal financial records.
- Use clear commit messages and link related issues.

## Financial-data and quantitative-research requirements

Any change affecting rates, fees, tax scenarios or quantitative outputs must:

1. Identify the source and units of each input.
2. Distinguish reference rates from executable provider quotes.
3. Distinguish observed data from simulated or user-supplied assumptions.
4. Document date, currency pair, corridor, account/plan context and fee basis where relevant.
5. Include deterministic tests for rounding, boundary conditions and invalid inputs.
6. Avoid presenting illustrative assumptions as verified tariffs or tax advice.
7. Include a reproducible evaluation procedure before making performance claims.

Provider pricing changes must not be inferred solely from a webpage layout change. A source monitor can flag a review; a human must validate the exact route, currency, plan and effective date before a model assumption is changed.

## Pull request checklist

- [ ] The change has a clear problem statement.
- [ ] Tests were added or updated.
- [ ] Relevant tests and checks pass locally.
- [ ] Documentation and limitations are updated.
- [ ] No secrets or personal financial data are included.
- [ ] Financial assumptions have traceable evidence and are labelled correctly.
- [ ] The change does not claim unverified pricing, tax treatment or predictive performance.

Maintainers may request revisions or additional evidence before merging.
