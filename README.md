
# REALINR

**A payout and foreign-exchange research workspace for international freelancers.**

REALINR helps users explore how an overseas invoice might translate into an estimated Indian-rupee receipt. It brings reference exchange rates, configurable fee scenarios, currency analysis, invoice utilities and quantitative research tools into one browser-based workspace.

<p align="center">
  <a href="https://prasiddhij.github.io/RealINR/"><strong>Open the live application</strong></a>
  ·
  <a href="https://github.com/prasiddhij/RealINR/issues">Report an issue</a>
  ·
  <a href="CONTRIBUTING.md">Contribute</a>
  ·
  <a href="https://github.com/prasiddhij/RealINR/issues/new?template=product-feedback.yml">Share product feedback</a>
  ·
  <a href="TECHNICAL_CASE_STUDY.md">Technical case study</a>
  ·
  <a href="docs/README.md">Documentation index</a>
</p>

> **Important:** REALINR is a research and planning tool. Its provider fee defaults are illustrative and unverified. Outputs are estimates, not provider quotes, guaranteed payouts, tax determinations or financial advice.

---

## Overview

International freelancers often need to understand the difference between an invoice amount, a reference exchange rate, provider charges and the amount ultimately credited in INR. REALINR makes those components easier to inspect and model.

The project is designed around three principles:

- **Transparency:** show the inputs and assumptions behind an estimate.
- **Evidence discipline:** distinguish public pricing information from verified, route-specific fees.
- **Reproducibility:** keep calculation tests, research methods and data provenance separate from product claims.

## Product capabilities

### 1. International payout estimator

- Compare estimated INR receipts for configured invoice currencies.
- Explore illustrative scenarios for Wise, Skydo, Payoneer, PayPal and an Indian bank SWIFT transfer.
- Inspect the reference rate, assumed markup, flat fee, indicative tax component and additional INR deduction.
- Use invoice presets, copy comparison results and export data to CSV.
- Work with a reverse calculator to estimate the invoice amount needed for a target receipt.
- Test custom fee assumptions without treating them as verified provider tariffs.

### 2. Currency intelligence

- View current available INR reference-rate observations.
- Explore historical currency movements over selectable periods.
- Review period opening, high, low and percentage-change summaries.
- Use the currency watchlist to follow selected pairs.

Reference rates are not executable transaction prices. Provider quotes, bank rates and final settlement amounts can differ.

### 3. Freelancer workspace

- Batch-convert invoice amounts across supported currencies.
- Create printable invoice drafts.
- Track invoices, due dates and payment status in the browser.
- Save calculation history locally.
- Model revenue projections and INR receipt goals.
- Export selected reports as CSV or use the browser print dialog.

Browser-local records are not synced or backed up. Do not store sensitive personal, banking or payment information in the application.

### 4. Quantitative research modules

The application includes separate educational and analytical workspaces:

| Module | Purpose |
|---|---|
| FX Risk Laboratory | Seeded Monte Carlo scenarios, receipt percentiles, downside probability, VaR and CVaR |
| Execution Quality Laboratory | Hypothetical spread, size-impact, latency and fixed-fee scenarios |
| Quantitative Research Studio | User-supplied CSV analysis, forecast baselines, pair diagnostics, portfolio scenarios and order-event replay |
| Walk-forward evidence | Chronological benchmark comparisons using user-supplied historical observations |

These modules do not provide executable quotes, investment recommendations or guaranteed forecasts. Their results depend on model assumptions, input quality and sample selection. The Research Studio does not connect to a live trading venue.

---

## Exchange-rate data

The GitHub Pages application uses Frankfurter reference-rate data. A scheduled GitHub Actions workflow refreshes the published snapshot at `docs/rates/latest.json` through `scripts/update_daily_rates.py`.

The updater validates the source response, supported-currency coverage and observation date before publishing a changed snapshot. The browser also has a latest-rate request path and a clearly labelled demonstration fallback when rate sources are unavailable. Check the displayed source and observation date rather than assuming a value is current.

Frankfurter reference rates follow the source publication calendar. Weekends, holidays or source delays may leave the latest available observation date unchanged. Rates are not bank or provider execution quotes.

- API: [Frankfurter](https://frankfurter.dev/)
- Daily snapshot: [docs/rates/latest.json](docs/rates/latest.json)
- Update workflow: [daily-rates.yml](.github/workflows/daily-rates.yml)

## Provider pricing and evidence governance

Provider defaults are **unverified illustrative inputs**. They must not be interpreted as current or comparable tariffs.

The current evidence register records these model inputs:

| Provider | Illustrative markup | Illustrative flat fee | Additional INR deduction | Status |
|---|---:|---:|---:|---|
| Wise | 0.60% | 4.14 | ₹0 | Unverified |
| Skydo | 0% | 19.00 | ₹0 | Unverified |
| Payoneer | 2.00% | 0 | ₹0 | Unverified |
| PayPal | 4.00% | 0.30 | ₹0 | Unverified |
| Indian Bank (SWIFT) | 2.00% | 15.00 | ₹500 | Unverified |

The fee currency and applicability depend on the implementation and scenario inputs. These values are not a representation of the providers' current prices and should not be ranked as equivalent quotes.

The project maintains a structured evidence register and dated public-source review:

- [Provider fee register](docs/PROVIDER_FEE_REGISTER.md)
- [Latest public-source review — 31 December 2026](docs/PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-31.md)
- [Financial arithmetic audit — 30 December 2026](docs/FINANCIAL_ARITHMETIC_AUDIT_2026-12-30.md)
- [Provider source-of-truth and approval policy](docs/PROVIDER_SOURCE_OF_TRUTH.md)
- [Calculation reproducibility protocol](docs/CALCULATION_REPRODUCIBILITY.md)
- [Returning-user measurement protocol](docs/RETENTION_MEASUREMENT.md)
- [User feedback and return-use pilot](docs/USER_FEEDBACK_AND_RETURN_USE.md)
- [Public-source review — 20 December 2026](docs/PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-20.md)
- [Public-source review — 22 December 2026](docs/PROVIDER_PUBLIC_SOURCE_REVIEW_2026-12-22.md)
- [Structured evidence data](data/provider_fee_evidence.json)
- [Account-level reconciliation requirements](docs/ACCOUNT_LEVEL_RECONCILIATION.md)

A provider assumption should only be promoted after the exact corridor, currencies, payment rail, account or plan, fee components, thresholds, tax basis, source date and reviewer have been documented. A public pricing page or automated page monitor alone does not verify a calculator default.

The daily governance review checks for material changes in official sources. Monitoring can identify a page or source change; it cannot independently authenticate a tariff. Detected changes require evidence review before calculator assumptions are altered.

## Tax and calculation limitations

The GST component is an indicative scenario calculation based on supplied assumptions. It does not determine the legal tax treatment of a particular payment. GST charged on a provider service, tax on an underlying supply and other deductions are distinct questions.

REALINR does not replace advice from a qualified tax professional. Review the [GST methodology](docs/GST_METHODOLOGY.md) and [professional review brief](docs/GST_PROFESSIONAL_REVIEW.md) for scope and unresolved questions.

The repository also contains a Decimal-based calculation primitive in `src/financial_engine.py`. It is separately tested and documented; it is not automatically the calculation path used by the live browser application. See [Financial Engine](docs/FINANCIAL_ENGINE.md).

---

## Architecture

REALINR currently contains a static application target and shared research/testing infrastructure.

| Component | Location | Role |
|---|---|---|
| GitHub Pages application | `docs/` | Static browser-based dashboard and tools |
| Python calculation core | `src/calculations.py` | Validated prototype payout calculations |
| Precision calculation primitive | `src/financial_engine.py` | Isolated Decimal arithmetic with dedicated tests |
| Rate updater | `scripts/update_daily_rates.py` | Validates and publishes the daily reference snapshot |
| Research and monitoring scripts | `scripts/` | Empirical validation and operational smoke checks |
| Tests | `tests/` | Python regression and calculation tests |
| Browser E2E tests | Playwright configuration and test files | Browser-level application checks |

### Technology

- HTML5, CSS3 and vanilla JavaScript
- Python
- Frankfurter reference-rate API
- SVG-based browser visualisations
- Browser localStorage for local user data
- Python unittest
- Playwright for browser end-to-end testing
- GitHub Actions for validation, scheduled data refresh, monitoring and deployment

---

## Run locally

### Preview the GitHub Pages application

Python 3 is sufficient to serve the static site:

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
python -m http.server 8000 --directory docs
```

Open [http://localhost:8000](http://localhost:8000).

An internet connection is needed for external reference-rate requests. If a source is unavailable, inspect the interface's source and fallback labels.

### Run Python tests

From the repository root:

```bash
python -m unittest discover -s tests -v
```

### Run deterministic browser-engine calculation tests

```bash
npm run test:calc
```

This runs the fixed-point JavaScript calculation tests without network access. It does not verify live provider tariffs or tax treatment.

### Run browser end-to-end tests

Install the project dependencies and Playwright browser binaries:

```bash
npm install
npx playwright install
npm run test:e2e
```

The browser suite validates selected user-facing flows. It does not verify provider tariffs, tax treatment or the accuracy of external financial data. The calculation and retention protocols describe what can and cannot be inferred from the automated tests and analytics.

### Validate provider evidence metadata

```bash
python -m src.provider_evidence
python -m unittest tests.test_provider_evidence -v
```

This checks internal consistency and required evidence metadata. It does not independently authenticate provider pricing or establish that a tariff applies to a particular account or route.

### Run the FX empirical validation workflow locally

```bash
python -m unittest tests.test_fx_validation -v
python scripts/fx_empirical_validation.py --output-dir artifacts/fx_validation
```

The workflow compares simple reference-rate forecast baselines on chronological observations. Read [Validation Protocol](docs/VALIDATION_PROTOCOL.md) before interpreting results. A backtest is not proof of future performance.

---

## Deployment

### GitHub Pages

The Pages workflow publishes the `docs/` directory when relevant changes are pushed to `main`, or when manually dispatched.

1. In repository settings, configure Pages to use **GitHub Actions**.
2. Push a change under `docs/` to `main`, or manually run **Deploy RealINR to GitHub Pages** from Actions.
3. Confirm that the deployment workflow succeeds for the intended commit.
4. Open the [live application](https://prasiddhij.github.io/RealINR/) and smoke-test the deployed page.

A merged commit is not, by itself, evidence of a successful deployment.

---

## Repository guide

| Path | Description |
|---|---|
| `docs/index.html` | Pages application entry point |
| `docs/style.css` | Main application styling |
| `docs/app.js` | Main browser application logic |
| `docs/expansion.js` / `docs/expansion.css` | Additional workspace modules |
| `docs/quant-lab.js` | FX risk research module |
| `docs/execution-lab.js` | Execution-cost scenario module |
| `docs/research-studio.js` | CSV-driven quantitative research tools |
| `docs/rates/latest.json` | Published reference-rate snapshot |
| `src/calculations.py` | Python payout calculation core |
| `src/financial_engine.py` | Isolated Decimal calculation primitive |
| `data/provider_fee_evidence.json` | Structured provider evidence status |
| `scripts/` | Data refresh, validation and monitoring scripts |
| `tests/` | Automated tests |
| `.github/workflows/` | CI, deployment and scheduled workflows |

For deeper implementation details, see [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md), [Data Dictionary](docs/DATA_DICTIONARY.md), [End-to-End Testing](docs/END_TO_END_TESTING.md) and [Flagship Roadmap](docs/FLAGSHIP_ROADMAP.md).

---



### Reliability and evidence release gates

The current supplementary-workspace hardening, browser test coverage and remaining external evidence requirements are tracked in [Product Reliability Plan](docs/PRODUCT_RELIABILITY_PLAN.md).

The implementation and acceptance criteria for account-level provider-fee reconciliation, explicit rate provenance, forecast assumptions and supplementary-workspace integration testing are documented in [Supplementary Workspace Reliability](docs/SUPPLEMENTARY_WORKSPACE_RELIABILITY.md). Passing software tests does not verify provider tariffs or actual payout accuracy; redacted account evidence and independent review are required.

## First contributions

Welcome to REALINR. You do not need to understand the entire codebase to make a useful first contribution. Start with a focused change, explain the behaviour you intend to improve and keep the pull request small enough to review.

**Suggested starting points**

- [Improve contributor onboarding and keep starter tasks current](https://github.com/prasiddhij/RealINR/issues/57) — documentation, setup instructions and contribution links.
- [Extend keyboard and screen-reader accessibility](https://github.com/prasiddhij/RealINR/issues/55) — accessible names, focus order and chart alternatives.
- [Standardise FX rate freshness and fallback handling](https://github.com/prasiddhij/RealINR/issues/54) — source labels, observation dates and explicit unavailable states.
- [Audit production deployment documentation](https://github.com/prasiddhij/RealINR/issues/53) — identify and document the canonical deployment path.

These are open project issues, not pre-approved assignments. Check the issue for its current status and scope before starting. If you have an idea that is not listed, open an issue first so the approach can be discussed.

**Before opening a pull request**

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
2. Comment on the issue with your proposed approach, especially if the change affects shared calculation or rate-handling code.
3. Run the relevant tests and include the commands and results in your pull request.
4. Keep provider fees labelled as illustrative unless independently supported by route- and account-relevant evidence.
5. Never commit credentials, personal information or private payout records.
6. For security concerns, follow [SECURITY.md](SECURITY.md) and report vulnerabilities privately.

Browse [all open issues](https://github.com/prasiddhij/RealINR/issues?q=is%3Aissue+is%3Aopen) for other ways to contribute.


## Support REALINR

If REALINR is useful to you, consider supporting its continued development through [GitHub Sponsors](https://github.com/sponsors/prasiddhij).

---

## Licence

REALINR is released under the [MIT License](LICENSE).

## Author

**Prasiddhi B**
