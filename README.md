# RealINR
**RealINR** is an international payout intelligence workspace for comparing estimated Indian-rupee receipts from foreign-currency invoices. It combines reference-rate lookup, illustrative provider-cost modelling, historical currency analysis and lightweight freelancer invoice tools.
**Live website:** https://prasiddhij.github.io/RealINR/
## Contributing and project governance

Contributions are welcome. Start with the [contributor guide](CONTRIBUTING.md), review the [code of conduct](CODE_OF_CONDUCT.md), and use the GitHub issue and pull request templates. Security issues should be reported privately using [SECURITY.md](SECURITY.md).

The [open-source readiness checklist](docs/OPEN_SOURCE_READINESS.md) tracks contributor experience, engineering quality and independent validation. The [release process](docs/RELEASE_PROCESS.md) describes the checks and evidence expected before a release.

**Licence:** REALINR is distributed under the [MIT License](LICENSE). The licence permits reuse, modification and redistribution subject to its notice and warranty terms.

## Current release and engineering status

The current GitHub Pages release includes the live tiered-fee workbench, API reliability safeguards, browser end-to-end coverage and an evidence-led provider/GST review process.

- [Tiered fee modelling engine](docs/TIERED_FEE_ENGINE.md) — fixed, percentage, tiered-fixed and tiered-percentage fee rules.
- [REALINR 2.0 execution plan](docs/REALINR_2_0_EXECUTION_PLAN.md) — implementation workstreams, acceptance criteria and release gates.
- [Implementation progress](docs/REALINR_2_0_PROGRESS.md) — completed work, CI evidence and remaining dependencies.
- [GST methodology and legal-source register](docs/GST_METHODOLOGY.md) — distinctions between GST on the underlying service, provider fees and other deductions.
- [API reliability notes](docs/API_RELIABILITY.md) — request timeouts, response validation and graceful failure behaviour.
- [End-to-end testing](docs/END_TO_END_TESTING.md) — browser-level coverage and test instructions.

The live tiered-fee workbench is loaded by the GitHub Pages interface. It accepts user-supplied fee schedules and keeps tax/deduction inputs separate from provider fees. Outputs are scenario estimates, not verified provider quotes.

Provider-specific defaults remain illustrative and unverified. Public tariff review, account-level reconciliation and independent second-person review are separate evidence gates. GST documentation is a review brief, not a professional tax opinion.

## Product capabilities
### Payout estimator
- Supports 30 configured invoice currencies using a validated daily INR-base feed, with dated Frankfurter reference data as a fallback.
- Compares illustrative assumptions for Wise, Skydo, Payoneer, PayPal and an Indian bank SWIFT transfer.
- Displays applied rates, indicative GST, estimated costs and net INR payouts.
- Never substitutes hard-coded demonstration rates when a source is unavailable; source and observation date are displayed.
- Includes quick invoice presets, comparison copying and CSV export.

### Currency intelligence
- Historical exchange-rate chart using Frankfurter v2 time-series data for selectable currencies and 30-, 90-, 180-day or one-year periods.
- Period opening, high, low and percentage-change summaries.
- INR watchlist for selected major currencies, populated from the same validated daily feed as the estimator.
- Daily reference rates are indicative and may differ from intraday market prices or executable provider quotes. ExchangeRate-API attribution is provided in the website footer.

### Freelancer tools
- Reverse payout calculator for estimating the foreign invoice amount needed to reach an INR target.
- Custom scenario calculator for testing a hypothetical provider markup and flat fee.
- Adjustable indicative GST percentage for scenario analysis.
- Batch conversion for multiple amount/currency pairs; each line must resolve to a validated reference rate and unavailable currencies are excluded rather than replaced with static estimates.
- Print-ready invoice draft generator.
- Browser-local saved calculation history and invoice tracking.
- Editable provider assumptions, revenue projections and INR receipt-goal planning.
- CSV report export and print-to-PDF through the browser's print dialog.

## Interface and design

The GitHub Pages interface uses an institutional visual direction: charcoal and graphite surfaces, muted green accents, restrained typography, responsive tables and compact analytical panels. A light theme is also available.

### Additional planning tools
- Editable provider fee assumptions with browser-local saving and reset controls.
- Monthly revenue projections and annualised payout estimates.
- Monthly INR receipt-goal planning based on estimated invoice count.
- Invoice tracker with due dates, paid/outstanding status and CSV export.

## Data, assumptions and limitations

- **Exchange rates:** Frankfurter supplies reference exchange rates. The site requests latest and historical rates from its public API. These are not guaranteed bank or payment-provider execution rates.
- **Fallbacks:** static fallback values are demonstration estimates. The interface labels them when live reference-rate retrieval fails.
- **Provider pricing:** provider markups, flat fees and bank deductions are illustrative prototype assumptions, not verified current tariffs. They can differ by account, currency, corridor, transaction type and date.
- **GST:** the calculation is an indicative software model based on supplied assumptions. It is not a legal interpretation, tax determination or tax advice. The adjustable GST percentage does not establish the correct treatment of a transaction.
- **Batch conversion:** the selected currency uses the currently loaded rate; other currencies use labelled fallback estimates in this version.
- **Invoice drafts:** the print-ready invoice is a draft utility, not a guarantee of statutory invoice compliance. Add the required supplier, recipient, tax and payment details before issuing.
- **Local history:** saved calculation records are stored in the current browser's local storage. They are not synced, backed up or protected as a financial records service. Do not enter sensitive personal or payment information.

Use the results for educational comparison and planning only. Confirm current provider pricing and applicable tax treatment independently before making decisions.

## Technology

| Area | Tools |
| GitHub Pages application | HTML5, CSS3, vanilla JavaScript |
| Cloudflare application | Python 3.12+, Flask-compatible Cloudflare Workers runtime |
| Exchange-rate data | Frankfurter API |
| Charts | Lightweight SVG generated in the browser |
| Local persistence | Browser localStorage |
| Exports | CSV download and browser print dialog |
| Automation | GitHub Actions, Wrangler / pywrangler |

## Run the GitHub Pages version locally

Python is sufficient to preview the static application.

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
python -m http.server 8000 --directory docs
```

Open http://localhost:8000. An internet connection is required for current and historical reference-rate lookups. If the latest-rate request fails, the payout estimator uses labelled fallback estimates. Historical charts show an availability message if their request fails.

## Run the Cloudflare application locally

The Cloudflare Worker remains a separate deployment target with its own server-rendered calculator.

Requirements: Python 3.12+, Node.js 22 and [uv](https://docs.astral.sh/uv/).

```bash
uv sync
uv run pywrangler dev
```

Open the local URL printed by the command, normally http://localhost:8787.

## Deploy

### GitHub Pages

The workflow at `.github/workflows/deploy-pages.yml` publishes `docs/`.

1. Open **Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Push changes under `docs/` to `main`, or run **Deploy RealINR to GitHub Pages** from the Actions tab.
4. After the workflow succeeds, visit https://prasiddhij.github.io/RealINR/.

### Cloudflare Workers

The workflow at `.github/workflows/deploy-cloudflare.yml` deploys the Python Worker when relevant application files change.

```bash
npx wrangler login
uv sync
uv run pywrangler deploy
```

For GitHub Actions deployment, configure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository Actions secrets. Never commit credentials.

## Repository structure

```text
RealINR/
├── .github/workflows/
├── docs/
│   ├── TECHNICAL_ARCHITECTURE.md
│   ├── app.js
│   ├── expansion.js
│   ├── expansion.css
│   ├── navigation.js
│   ├── navigation.css
│   ├── quant-lab.js
│   ├── quant-lab.css
│   ├── execution-lab.js
│   ├── execution-lab.css
│   ├── research-studio.js
│   ├── research-studio.css
│   ├── favicon.svg
│   ├── index.html
│   └── style.css
├── public/
├── src/
│   ├── calculations.py
│   └── worker.py
├── tests/
├── pyproject.toml
└── wrangler.jsonc
```

## Tests

Run the Python calculation test suite from the repository root:

```bash
python -m unittest discover -s tests -v
```

The Python tests cover amount and rate validation, provider assumption structure, GST tier boundaries, payout ordering and non-negative output. They do not certify the accuracy of provider tariffs or tax treatment. The GitHub Pages JavaScript interface has separate browser-side functionality; verify its interactive features in a browser after deployment.

See [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) for implementation boundaries, rate-source behaviour and the assumption register.



## Advanced intelligence workspace

The GitHub Pages application also includes an eight-module workspace in `docs/expansion.js` and `docs/expansion.css`:

- Currency intelligence dashboard with Frankfurter reference-rate refresh and clearly labelled fallback estimates.
- Payout comparison lab using transparent illustrative provider assumptions.
- GST scenario calculator with tax-exclusive and tax-inclusive arithmetic.
- Historical currency research with period changes and daily-return correlation where overlapping data is available.
- Monthly and annual receipt scenario modelling.
- Local invoice CSV export and printable summaries.
- Freelancer invoice register with browser-local persistence.
- Client-side diagnostics for runtime, storage and key application controls.

These tools are planning utilities. They do not provide provider quotes, tax determinations, financial advice or guaranteed forecasts. Invoice records are stored in the current browser profile and are not synced or backed up.

A frontend validation workflow checks JavaScript syntax and verifies that the expansion assets are linked from the Pages entry point.

## Latest website updates

The GitHub Pages application includes the advanced eight-area workspace:

- **Intelligence:** currency reference-rate monitor and major-currency watchlist.
- **Optimisation:** payout scenario comparison using illustrative provider assumptions.
- **Tax:** GST-exclusive and GST-inclusive arithmetic scenarios.
- **Research:** historical currency comparison and daily-return correlation.
- **Analytics:** monthly and annualised receipt projections.
- **Reporting:** invoice CSV export and printable summaries.
- **Freelancer:** browser-local invoice register with due dates and payment status.
- **Infrastructure:** client-side runtime and storage diagnostics.

The workspace is implemented in `docs/expansion.js` and `docs/expansion.css`. Invoice records remain in the current browser profile. Exchange rates are reference data; provider charges are illustrative assumptions and the GST calculator is not a tax determination.



## Quantitative research laboratory

The latest workspace adds an FX Risk Laboratory with a reproducible Monte Carlo engine:

- Geometric Brownian motion terminal-rate simulation for a foreign-currency invoice.
- Configurable horizon, annualised drift and volatility assumptions, path count and random seed.
- Empirical 5th / 50th / 95th percentile receipt estimates.
- Spot-relative 95% Value at Risk, 95% Conditional Value at Risk and probability of ending below the spot-value baseline.
- In-browser histogram visualisation and deterministic reruns from the same seed.

The model is an educational scenario engine, not a forecast. It assumes constant drift and volatility and log-normal returns; it does not model jumps, fat tails, volatility clustering, transaction costs or hedging. Inputs are assumptions rather than calibrated market estimates.


## Execution quality laboratory

A separate, additive quantitative research module in `docs/execution-lab.js` and `docs/execution-lab.css` models implementation shortfall against a mid-market benchmark. It decomposes illustrative half-spread, square-root size impact, latency allowance and fixed execution fees, then exports an order-size sensitivity table as CSV.

The module is deterministic and uses user-supplied assumptions only. It does not connect to an order book, estimate executable prices, or claim calibrated market impact. The original payout estimator, analytics, freelancer workspace, FX Risk Laboratory, themes and navigation remain in place.


## Quantitative Research Studio

The standalone `docs/research-studio.js` and `docs/research-studio.css` modules add a CSV-driven research workbench without changing the existing payout calculator or Cloudflare Worker.

- Chronological train/holdout comparison of a last-observation baseline and linear-trend baseline, reporting holdout MAE and directional agreement.
- Pair diagnostics for overlapping asset histories: log-price spread, rolling z-score and daily-return correlation.
- Long-only, fully-invested minimum-variance portfolio allocation from sample covariance, compared with equal weights.
- Event replay for user-provided order-book ADD, REMOVE and TRADE events, with top-of-book spread and top-five-level depth imbalance.

Price CSV schema: `date,asset,close` (optional `volume`). Order-event CSV schema: `timestamp,side,price,quantity,action`, where side is BID/ASK and action is ADD/REMOVE/TRADE. The user supplies the data; the module does not invent market observations or connect to a live venue.

These are educational research diagnostics, not forecasts, investment recommendations, executable signals or a production order-book feed. The linear model is deliberately simple; pair diagnostics do not establish cointegration; the portfolio uses sample estimates and omits costs; and the event replay depends on valid, ordered input events.


## Homepage identity and capability overview

The homepage presents RealINR as **The Freelancer's Exchange Desk**, with the headline “Know what lands in your account.” The introductory area now includes a three-card capability overview so visitors can discover the quantitative modules before entering the payout workspace.

- **FX Risk Laboratory** — Monte Carlo FX scenarios, simulated receipt percentiles, spot-relative VaR and CVaR.
- **Execution Quality Laboratory** — illustrative implementation-shortfall decomposition, spread and size-impact assumptions, latency allowance, fixed fees and order-size sensitivity export.
- **Quantitative Research Studio** — user-supplied CSV analysis for chronological forecast-baseline evaluation, pair diagnostics, long-only minimum-variance portfolio allocation and order-book event replay.

Each capability card links to its corresponding module in the same page. The overview is responsive and follows the existing charcoal, graphite and green visual system. The original payout estimator, provider comparison, currency analytics, freelancer tools, theme controls and Cloudflare Worker remain separate and intact.

### Current research boundaries

These additions are analytical and educational prototypes. FX scenarios are not forecasts; execution costs are not live quotes or calibrated market-impact estimates; pair diagnostics do not establish cointegration; portfolio optimisation uses historical sample estimates and omits transaction costs; and order-book replay depends on valid, correctly ordered user-supplied events. No live venue connectivity or execution functionality is implied.

The GitHub Pages workflow publishes the docs directory. The deployment workflow uses a dedicated concurrency group to avoid interference from stale queued runs. Check the Actions tab for the latest validation and deployment result before assuming a commit is live.


## Live tiered-fee workbench\n\nThe GitHub Pages payout interface now loads the shared fixed-point tiered-fee engine and exposes a user-supplied fee-schedule workbench. It supports fixed, percentage, tiered-fixed and tiered-percentage rules, explicit FX markup and a separately entered INR tax/deduction. No provider tariff is pre-populated or marked verified by this interface. The scenario output is explicitly labelled as user-supplied assumptions. See [GST methodology and legal-source register](docs/GST_METHODOLOGY.md).\n\n## Evidence and professional review packs\n\n- [Account-level provider fee reconciliation](docs/ACCOUNT_LEVEL_RECONCILIATION.md): redacted evidence intake, exact-corridor reconciliation and independent-review gates.\n- [GST professional review brief](docs/GST_PROFESSIONAL_REVIEW.md): fact checklist and questions for a qualified Indian GST practitioner.\n\n## Provider evidence and model validation

Provider fee defaults are explicitly illustrative and unverified. The dated-source requirements and current evidence status are documented in [the provider fee register](docs/PROVIDER_FEE_REGISTER.md). Do not treat the lowest modelled fee as a provider recommendation.

The FX Risk Laboratory now accepts a user-supplied `date,rate` CSV, estimates annualised GBM drift and volatility from the chronological training segment, and reports 90% daily log-return interval coverage and realised volatility on a held-out segment. This is a limited diagnostic, not proof of predictive calibration. The [validation protocol](docs/VALIDATION_PROTOCOL.md) documents the data requirements, split, metrics and remaining research work. CI runs Python calculation regression tests alongside JavaScript syntax and asset-link checks. A successful CI run validates tested software behaviour only; it does not validate provider tariffs or market predictions.


## Evidence and validation status

RealINR makes its evidence boundaries explicit in the interface and supporting registers. Provider defaults remain **unverified illustrative inputs**; no current tariff or account-specific quote is claimed. See [`docs/PROVIDER_FEE_REGISTER.md`](docs/PROVIDER_FEE_REGISTER.md) for each default, verification status and the evidence required before a value can be described as current.

The FX Risk Laboratory supports user-supplied historical CSV calibration and chronological holdout diagnostics. In addition, the repository now includes a separate USD/INR rolling-origin benchmark suite using a timestamped external reference-rate snapshot. These diagnostics provide an initial empirical comparison, not proof of predictive validity or model superiority. Python regression tests establish tested software behaviour only; they do not validate provider prices, tax treatment or market-model accuracy. See [`docs/VALIDATION_PROTOCOL.md`](docs/VALIDATION_PROTOCOL.md) for methodology, reproducibility instructions and remaining research limitations.


## Empirical FX validation suite

A separate research workflow evaluates daily USD/INR reference rates using chronological rolling-origin tests. It retrieves a dated snapshot from [Frankfurter](https://frankfurter.dev/) with automatic retries and falls back to the [FRED DEXINUS series](https://fred.stlouisfed.org/series/DEXINUS) if Frankfurter is unavailable. The report records the actual source, request URL, retrieval timestamp and SHA-256, and preserves the input CSV with the forecasts.

Run locally (Python standard library only):

```bash
python -m unittest tests.test_fx_validation -v
python scripts/fx_empirical_validation.py --output-dir artifacts/fx_validation
```

The evaluator uses a 252-observation expanding training window, advances origins by five observations, and tests 1-, 5- and 20-observation horizons. It compares a historical-drift return forecast with a zero-return random-walk benchmark, reports MAE, RMSE, directional accuracy and 90% interval coverage, and compares expanding versus trailing-20-observation volatility estimates where the horizon permits. It exports a JSON provenance/metrics report and row-level forecast CSV.

GitHub Actions runs the empirical workflow on relevant code pushes, weekly and on manual dispatch. The downloadable artifact contains the exact CSV snapshot, forecast rows and JSON report needed to reproduce the run. The first successful external-data run is recorded in [GitHub Actions](https://github.com/prasiddhij/RealINR/actions/runs/48798396322); its artifact is retained for 90 days.

**Initial empirical result (USD/INR, 2 January 2015–10 December 2026):** the successful run used 3,058 daily reference-rate observations and 558–561 rolling origins per horizon. Historical-drift MAE versus the zero-return random-walk MAE was 0.002357 vs 0.002355 at 1 observation, 0.004943 vs 0.004962 at 5 observations, and 0.010152 vs 0.010073 at 20 observations. The paired-origin 95% bootstrap intervals for the MAE differences include zero at all three horizons; this run therefore does not establish a reliable improvement over the random-walk benchmark. The exact data snapshot, row-level forecasts, metrics and provenance are in the workflow artifact.

**Interpretation boundary:** Frankfurter and FRED rates are reference-rate observations, not executable provider quotes. The dataset does not validate RealINR's illustrative provider fees, GST assumptions or transaction execution costs. USD/INR findings do not generalise automatically to other pairs. Forecast origins overlap, so confidence intervals are descriptive and may understate serial dependence. Do not present backtest results as investment advice or a promise of future performance.


## Browser-based empirical validation workbench

The GitHub Pages application includes a dedicated **Walk-forward evidence** panel beneath the Research Studio. Upload a single-pair CSV with `date,rate` columns (at least 300 observations) to compare expanding-window historical-drift forecasts with a zero-return random-walk benchmark at 1-, 5- and 20-observation horizons. Choose a 252- or 504-observation minimum training window and the forecast-origin step. The panel reports MAE, RMSE, directional accuracy, Gaussian 90% interval coverage and a deterministic paired-origin bootstrap interval for the MAE difference. It exports a JSON report with the dataset SHA-256 and a row-level forecast CSV.

The browser workbench is an additional diagnostic; the Python workflow remains the reproducible scheduled research pipeline. Neither substitutes simulated paths for observations. The FX Risk Laboratory's seeded Monte Carlo outputs are labelled **simulated**; uploaded-data walk-forward scores are labelled **empirical**. Dataset provenance is user-supplied and not independently certified. A single pair or period does not establish generalisation, and overlapping horizons make bootstrap intervals descriptive rather than dependence-robust.


## Evidence governance and reproducibility

- `data/provider_fee_evidence.json` is the structured source-of-truth register for provider assumption values and their evidence status. Every current default is explicitly marked `unverified`; no current tariff claim is made.
- `python -m src.provider_evidence` validates that the evidence register matches the Python calculator and that any future verified entry includes a dated HTTPS source, transaction scope and reviewer.
- `docs/DATA_DICTIONARY.md` defines the meaning, units, provenance and limitations of the principal inputs and research outputs.
- CI runs the provider evidence-governance checks alongside the calculation regression tests.
- The automated USD/INR validation pipeline retains the exact downloaded CSV, SHA-256 fingerprint, source identity, retrieval timestamp, forecast rows and JSON report as a GitHub Actions artifact. It is a reference-rate experiment, not a provider execution-cost validation.

A successful metadata check does not independently authenticate a provider tariff or certify tax treatment. Provider entries must remain unverified until a reviewer checks authoritative, corridor-specific evidence.



## Operational monitoring and API smoke tests

A scheduled GitHub Actions workflow at .github/workflows/monitor-realinr.yml checks the public GitHub Pages endpoint and the Frankfurter USD/INR reference-rate endpoint once per day, and can also be run manually. It records HTTP status, response latency, basic page-content and JSON-schema checks, and the returned rate date. Reports are retained as workflow artifacts for 30 days. The default latency budget is 5 seconds and can be overridden with REALINR_MAX_LATENCY_MS.

Run the deterministic monitor tests locally:

```bash
python -m unittest discover -s tests -p 'test_monitor_realinr.py' -v
python scripts/monitor_realinr.py
```

These checks measure endpoint availability and response latency, not exchange-rate accuracy, provider pricing or financial calculation correctness. The existing unit/regression suite and empirical validation pipeline remain separate evidence streams. Provider fee evidence remains unverified until dated, corridor-specific official evidence is reviewed and recorded.


## Precision financial calculation core

REALINR now includes an isolated Decimal-based calculation primitive in [`src/financial_engine.py`](src/financial_engine.py). It returns a transparent fee and payout decomposition, uses explicit paise rounding, rejects invalid inputs and accepts provider fees and tax only as supplied inputs. It deliberately does not infer provider tariffs or calculate tax liability. The existing live calculator and Cloudflare Worker remain on their established compatibility path until the new engine has been independently reconciled and explicitly integrated.

The new arithmetic tests are in [`tests/test_financial_engine.py`](tests/test_financial_engine.py), with the calculation contract documented in [`docs/FINANCIAL_ENGINE.md`](docs/FINANCIAL_ENGINE.md). The [flagship engineering roadmap](docs/FLAGSHIP_ROADMAP.md) tracks the remaining validation, research, infrastructure and release gates. A scheduled GitHub Actions dependency audit has also been added at [`.github/workflows/dependency-audit.yml`](.github/workflows/dependency-audit.yml).

**Status boundary:** adding a precision calculation primitive does not mean it is already used by the live payout interface. Provider assumptions remain unverified unless dated, corridor-specific evidence is reviewed. Existing empirical and simulation modules retain their separate evidence classifications.


## Automated daily exchange-rate updates

A GitHub Actions workflow at `.github/workflows/daily-rates.yml` refreshes the published reference-rate snapshot every day at 03:15 UTC (08:45 India Standard Time). It requests the latest available Frankfurter/ECB reference observations, validates the response and currency coverage, converts the INR-base quotes into **INR per one unit of foreign currency**, fingerprints the rate set and commits `docs/rates/latest.json` only when the data changes. The GitHub Pages application loads this snapshot for the payout estimator and major-currency watchlist. If the snapshot is unavailable, the estimator falls back to a direct Frankfurter latest-rate request; if that also fails, it shows its explicitly labelled demonstration fallback.

Frankfurter publishes reference data on business days, so weekends and market holidays may retain the most recent available rate date even though the automation runs daily. Rates are not executable remittance quotes. The legacy BGN option is retained in the interface and remains on its labelled fallback if the source does not publish it. Run the validation tests with `python -m unittest tests.test_daily_rates -v`.


The daily refresh is scheduled for 17:15 UTC (22:45 India Standard Time), after the usual ECB reference-rate publication window. The data date remains the source publication date; weekends, holidays, and source delays can still mean the latest available date is earlier.

## Independent fee-source audit and benchmark evidence

The research and pricing evidence is now presented as two separate, auditable streams:

- **[Empirical benchmark evidence report](docs/EMPIRICAL_BENCHMARK_REPORT.md):** documents the USD/INR rolling-origin experiment, benchmark definitions, recorded MAE results, successful workflow runs, artifact reproducibility and limitations. The recorded 1-, 5- and 20-observation comparisons do not establish a reliable improvement over the random-walk benchmark.
- **[Independent provider-fee source audit](docs/INDEPENDENT_FEE_SOURCE_AUDIT.md):** records official Wise, Skydo, Payoneer and PayPal pricing-page observations reviewed on 2026-12-14, identifies mismatches with the current prototype defaults, and specifies the evidence needed for account/corridor-level verification.
- **[Provider fee assumption register](docs/PROVIDER_FEE_REGISTER.md):** retains the exact legacy calculator inputs and their unverified status.

**Important:** official-page review is not the same as an account-specific quote or independent reproduction of an actual transfer. The existing fee defaults remain illustrative and are not promoted to verified values. In particular, the current calculator cannot yet represent all provider tiers, route-specific charges and currency-dependent fixed fees. No provider ranking should be published until those structures are implemented and reconciled against dated evidence.

Reference-rate backtests validate historical forecast behaviour only. They do not validate payout-provider fees, taxes, intermediary-bank deductions or executable
settlement rates.


## Payout evidence and browser quality assurance

- **[Payout statement benchmark protocol](docs/PAYOUT_STATEMENT_BENCHMARK.md):** compares estimated net INR with anonymised, user-supplied payout outcomes. The utility rejects unexpected CSV columns to reduce the risk of personal information entering the benchmark. No real-world accuracy score is claimed until anonymised observations are supplied and separately reviewed.
- **[Browser end-to-end testing](docs/END_TO_END_TESTING.md):** Playwright tests exercise the public calculator, invalid inputs, custom fee validation, theme control and pricing disclosures. GitHub Actions runs the browser suite and retains failure diagnostics.
- Run the payout benchmark with `python scripts/benchmark_payouts.py <anonymised.csv>`. Run browser tests with `npm install && npx playwright install chromium && npm run test:e2e`.

The provider source audit remains a documented review of official public pages, not a third-party attestation or account-specific quote. Actual statement reconciliation remains pending user-supplied redacted observations and independent second-person review. Synthetic test fixtures validate the benchmark software only; they are not real payout evidence.


## Latest release update — 15 December 2026

The latest documentation and release-gate updates are published on the `main` branch:

- [Account-level provider fee reconciliation](docs/ACCOUNT_LEVEL_RECONCILIATION.md) defines the evidence needed for each provider, corridor, currency, account plan and transaction type. It separates receiving, conversion, withdrawal and intermediary charges and specifies variance and reviewer requirements.
- [GST professional review brief](docs/GST_PROFESSIONAL_REVIEW.md) prepares the evidence checklist and questions for a qualified Indian GST practitioner. Professional sign-off is still pending.
- [Provider fee register](docs/PROVIDER_FEE_REGISTER.md) retains the current evidence status. Wise, Skydo, Payoneer, PayPal and SWIFT assumptions are not promoted to verified account-level prices.
- [GST methodology](docs/GST_METHODOLOGY.md) distinguishes tax on the freelancer's underlying service from GST on provider fees and other deductions.
- [API reliability notes](docs/API_RELIABILITY.md) document timeout, response-type and schema checks with graceful failure handling.

**Release verification:** the latest GitHub Pages deployment, frontend validation and browser end-to-end workflow completed successfully for commit `166f400af8ce9d8f7a72b0411dfea865700f1d6e`.

**Outstanding evidence:** no account-specific provider fee is claimed as independently verified, and no professional GST opinion has yet been obtained. To advance those gates, supply redacted account quotes or payout records and obtain an independent reviewer/practitioner assessment. Never upload credentials, OTPs, full account numbers or unredacted personal/tax documents.


## Author

Created by **Prasiddhi B**.







## Live precision-engine integration

The GitHub Pages provider comparison now uses the shared fixed-point JavaScript engine in `docs/tiered-fee-engine.js`, rather than performing its main payout decomposition with ordinary floating-point arithmetic. Provider assumptions are passed as explicit fee rules; the existing indicative GST scenario is calculated separately and passed to the engine as an explicit INR amount. Outputs use paise rounding and retain separate invoice-currency and INR fee components.

See [Live payout engine integration](docs/LIVE_ENGINE_INTEGRATION.md) for the calculation sequence, precision policy, tests and limitations. This integration improves arithmetic consistency; it does not verify provider tariffs, establish tax treatment or validate executable settlement rates. Provider assumptions remain illustrative until route- and account-specific evidence is independently reconciled.


## Evidence-led data architecture

The [evidence-led data architecture](docs/EVIDENCE_LED_DATA_ARCHITECTURE.md) sets release gates for official corridor-specific provider evidence, anonymised payout reconciliation, controlled APIs, persistence and multi-currency/regime validation. The payout benchmark now stratifies results by exact corridor, currency, payment rail, account tier and transaction class. No actual payout observations are included, and legacy provider defaults remain unverified until suitable evidence is reviewed.


## Engineering consolidation and community development

The project now documents a staged [architecture consolidation plan](docs/ARCHITECTURE_CONSOLIDATION.md) with canonical ownership for browser/Python calculation engines, evidence data, reference rates and research workflows. The plan explicitly separates simulated FX scenarios, empirical rate evaluation and realised payout reconciliation; migration work remains gated by parity tests.

The anonymised [payout benchmark](docs/PAYOUT_STATEMENT_BENCHMARK.md) preserves each input observation in its report, records invoice and estimated/actual values, reports date coverage and exact-route metrics, and marks whether a group reaches the ten-observation preliminary reporting threshold. This threshold is not proof of statistical reliability. No actual payout observations are bundled with the repository.

The [community contribution roadmap](docs/COMMUNITY_CONTRIBUTION_ROADMAP.md) defines starter tracks, acceptance criteria and a transparent maintainer pathway. Independent maintainership remains an outstanding community milestone.
