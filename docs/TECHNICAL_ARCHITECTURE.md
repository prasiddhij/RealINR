# RealINR technical architecture and assumption register

## Deployment targets

RealINR currently has two distinct applications:

1. **GitHub Pages** serves the interactive static application in `docs/index.html`, `docs/style.css` and `docs/app.js`. This is the expanded institutional dashboard.
2. **Cloudflare Workers** runs the Python Flask-compatible application in `src/worker.py`. It remains a separate, simpler calculator deployment and does not automatically inherit the GitHub Pages dashboard features.
3. **Shared Python calculation core** lives in `src/calculations.py`. It validates amounts, rates and provider assumptions, calculates the prototype GST estimate and sorts payout estimates. Tests live in `tests/test_calculations.py`.

## GitHub Pages application modules

| Module | Responsibility |
|---|---|
| Invoice estimator | Validates amount and currency, loads a reference rate and renders provider comparisons |
| Historical analytics | Retrieves a selectable date range and renders an SVG rate chart with period summaries |
| Currency watchlist | Displays a compact set of INR reference values |
| Reverse calculator | Uses bounded binary search to estimate an invoice amount for a target net INR amount |
| Scenario model | Tests a user-entered illustrative markup and flat fee |
| Batch conversion | Parses amount,currency rows and calculates estimates |
| Invoice draft | Opens a print-ready draft in a separate browser window |
| Saved calculations | Stores up to 100 snapshots in browser localStorage |
| Exports | Creates CSV downloads and opens invoice drafts for browser printing |
| Provider configuration | Edits and stores illustrative provider assumptions locally |
| Revenue forecast | Projects monthly and annual estimated net receipts |
| Receipt goal planner | Estimates invoice count and gross invoice volume for a target |
| Invoice tracker | Stores client, reference, amount, due date and payment status locally |

All browser-side tools run locally. No login, server-side database, cloud sync or financial-account connection is implemented.

## Reference-rate data

The static application uses two distinct rate sources:

- **Primary daily conversion feed:** ExchangeRate-API open-access endpoint, `https://open.er-api.com/v6/latest/INR`. The browser requests the INR-base feed once, validates the response metadata and positive rates, then inverts each foreign-currency-units-per-INR observation into INR per one unit of foreign currency. The source refreshes daily and requires visible attribution; the site links to the provider. Rates are fetched in the browser for conversion and are not copied into a separately republished rate dataset.
- **Reference/history source:** Frankfurter v2. Latest pair: `https://api.frankfurter.dev/v2/rate/{BASE}/{QUOTE}`; historical series: `https://api.frankfurter.dev/v2/rates?from={START}&to={END}&base={CURRENCY}&quotes=INR`; currency catalogue: `https://api.frankfurter.dev/v2/currencies`.

The primary feed supplies the estimator, currency watchlist and batch conversion. The dated Frankfurter snapshot and v2 API are fallback reference sources if the primary feed is unavailable. The interface identifies the source and observation date; it does not silently substitute hard-coded demonstration rates. Missing or unsupported currencies remain unavailable. Historical charts continue to use Frankfurter time-series observations.

Neither source provides executable bank or payment-provider quotes. Daily rates can differ from intraday market prices, card-network rates and the amount ultimately received after fees. See the [ExchangeRate-API open-access documentation](https://www.exchangerate-api.com/docs/free) and [Frankfurter API overview](https://frankfurter.dev/).

## Calculation flow

For each configured provider assumption:

1. Subtract the illustrative flat fee in source-currency units.
2. Apply the assumed percentage markup to the reference rate.
3. Calculate gross INR.
4. Apply the prototype's indicative GST formula and adjustable GST percentage.
5. Subtract any configured INR deduction.
6. Clamp net payout at zero and sort the comparison by estimated net INR.

The reverse calculator solves for an approximate invoice amount by binary search over the same deterministic estimate function. It is only as reliable as the rate and assumptions supplied.

## Provider assumption register

The existing demo assumptions are mirrored in `src/calculations.py` and `docs/app.js`:

| Method | Markup assumption | Flat fee assumption | Additional INR deduction |
|---|---:|---:|---:|
| Wise | 0.6% | 4.14 source-currency units | 0 |
| Skydo | 0% | 19 source-currency units | 0 |
| Payoneer | 2% | 0 | 0 |
| PayPal | 4% | 0.30 source-currency units | 0 |
| Indian Bank (SWIFT) | 2% | 15 source-currency units | 500 |

These are illustrative prototype placeholders, not verified current provider tariffs. They may vary by account, corridor, currency, transaction type, plan and date. The custom scenario tool lets a user model a hypothetical fee; it does not verify or endorse the assumptions.

Before changing a provider assumption, record its official source URL, review date, corridor, currency, plan/account context and fee basis. Do not present a provider-specific fee as current or guaranteed without appropriate dated evidence.

## GST qualification

The existing tiered GST calculation is a prototype implementation of supplied assumptions. The frontend permits an adjustable percentage for scenario modelling. Neither the tier formula nor the percentage input determines the correct legal tax treatment of a transaction. Do not use it as a tax determination or tax advice.

## Browser storage and privacy boundaries

- Saved calculations use localStorage in the current browser profile. They are not synced or backed up.
- The invoice draft is assembled in the browser and opened in a new window for printing. It does not submit, email or register an invoice.
- Batch conversion resolves each invoice currency independently from the validated daily feed or dated reference fallback; unavailable currencies are excluded from the total and identified.
- No credentials, payment details or financial-account connections are required. Avoid collecting sensitive personal or payment information.
- Provider overrides and invoice records are browser-local and are not synced or backed up. The tracker does not issue reminders or connect to accounting software.
- Forecasts assume rates and fee settings remain unchanged; they are planning scenarios, not earnings guarantees.

## Error handling and limitations

- Validate invoice amounts as finite, positive values within the configured maximum.
- Validate rate responses before using them.
- Treat network, HTTP, JSON and schema errors as rate-source failures.
- Do not silently present fallback rates as live.
- Browser pop-up settings may prevent the invoice draft from opening.
- Browser storage may be disabled or unavailable; the UI must not claim a record was saved when persistence fails.
- The static application and Cloudflare Worker are separate implementations. A GitHub Pages deployment does not deploy the Cloudflare Worker.

## Test strategy

Run the Python calculation tests:

```bash
python -m unittest discover -s tests -v
```

The existing tests cover amount/rate validation, provider assumption shape, GST tier boundaries, payout ordering and non-negative output. These tests validate the Python calculation core, not the full browser UI, historical API availability, third-party pricing or tax treatment. Browser features should be smoke-tested on the deployed Pages site.

## Deployment

GitHub Pages publishes the `docs/` directory through `.github/workflows/deploy-pages.yml`. Cloudflare separately deploys `src/worker.py` and its configured assets through Wrangler / pywrangler.


## Advanced GitHub Pages expansion

The additional workspace is mounted into the existing `docs/index.html` and implemented as a separate `docs/expansion.js` module with `docs/expansion.css`. It adds eight client-side modules: reference-rate intelligence, illustrative payout optimisation, GST scenario arithmetic, historical currency research and daily-return correlation, receipt scenario modelling, CSV/print reporting, a browser-local freelancer invoice register and client-side diagnostics.

The expansion deliberately does not alter the original calculator's calculation path or the separate Cloudflare Worker. Its provider assumptions are demonstrative; tax calculations are mathematical scenarios only; historical correlations are descriptive rather than predictive; and locally stored invoice records are not synced or backed up.

Frontend syntax and asset-link checks run through `.github/workflows/validate-pages.yml` on changes to `docs/**`. The existing Python calculation suite remains the validation path for the shared Python calculation core.


## FX Risk Laboratory model

The static application includes a standalone quant-lab.js module. For invoice amount A, spot rate S, horizon T = days / 365, annualised drift μ and annualised volatility σ, each simulated terminal INR receipt is:

X_T = A × S × exp((μ − ½σ²)T + σ√T Z), where Z is standard normal.

A seeded pseudo-random generator makes a run reproducible. The interface reports empirical receipt quantiles, spot-relative downside probability, 95% VaR and 95% CVaR. VaR is defined as max(0, A·S − q05); CVaR is the mean of the largest 5% of non-negative spot-relative losses. The implementation is a simplified educational model, not a calibrated risk engine or forecast. It assumes constant parameters and log-normal returns, omitting jumps, fat tails, volatility clustering, execution costs and hedging.


## Execution quality laboratory

The standalone frontend module `docs/execution-lab.js` adds an educational transaction-cost analysis scenario. It defines benchmark notional as order size multiplied by the supplied mid rate. Modelled variable shortfall in basis points is half the full spread plus a square-root size-impact term and a user-entered latency allowance; a fixed INR fee is added after the variable component. The module reports net proceeds and a deterministic size-sensitivity table, with CSV export.

This is not a limit-order-book simulation, calibrated market-impact estimator or executable quote. It omits queue position, depth, routing, rebates, nonlinear impact, volatility and market-specific conventions. Inputs are hypothetical. The module is added as separate CSS and JavaScript assets and does not replace existing calculator logic or the separate Cloudflare Worker.


## Quantitative Research Studio

The browser-only research studio is implemented separately in `docs/research-studio.js` and `docs/research-studio.css`. It accepts user-supplied CSV data and does not connect to a market-data provider or fabricate missing observations.

### Price history schema

Required columns: `date,asset,close`; optional `volume`. Dates are parsed and normalised to ISO calendar dates, close values must be finite and positive, and duplicate asset/date observations are rejected.

### Research methods

- **Forecast evaluation:** chronological 80/20 split (with a minimum training window), comparing a last-value persistence baseline and an ordinary least-squares linear trend. It reports holdout MAE and directional agreement. This is a baseline exercise, not a robust forecasting model.
- **Pair diagnostics:** aligns two price series on common dates, calculates log-price differences, rolling mean and standard deviation, current spread z-score, and Pearson correlation of daily log returns. It does not estimate a hedge ratio or test cointegration.
- **Portfolio allocation:** aligns up to eight asset return series, estimates daily sample means and covariance, and applies projected-gradient optimisation over long-only fully-invested weights to minimise sample variance. It reports annualised sample return and volatility alongside equal-weight volatility. It omits transaction costs, turnover, short selling, constraints and parameter uncertainty.
- **Order-event replay:** accepts `timestamp,side,price,quantity,action`, with BID/ASK sides and ADD/REMOVE/TRADE actions. Events are replayed in file order into price-level quantities. It reports best bid/ask, spread, midpoint and top-five-level depth imbalance. Invalid removals that exceed displayed quantity invalidate the snapshot.

The module performs client-side analysis in the current page session. It does not upload the selected CSVs to a server, persist them between page loads, connect to an exchange, or provide an executable market view. Input provenance, event ordering, timestamp semantics and data cleaning remain the researcher's responsibility.


## Provider evidence and calibration controls

Provider assumptions remain illustrative and unverified; see `docs/PROVIDER_FEE_REGISTER.md` for the exact current placeholders and evidence required before any tariff is described as current. Editing a local assumption is not source verification.

The FX Risk Laboratory accepts a user CSV with `date,rate` columns. It sorts observations, rejects duplicate dates and invalid/non-positive rates, estimates GBM parameters on the earliest 80% of daily log returns, and reports the held-out fraction inside a training-fitted Gaussian 90% interval plus holdout realised volatility. This is a narrow distributional diagnostic and not a complete backtest. The split does not compensate for irregular observation gaps, regime shifts or poor data provenance. See `docs/VALIDATION_PROTOCOL.md` for the evaluation boundary and research-grade follow-up requirements.

The GitHub Actions validation workflow runs the Python unit suite, JavaScript syntax checks and asset/document presence checks. These checks are software regression evidence only; they do not establish external tariff accuracy, tax correctness or predictive performance.


## Operational monitoring and API integration smoke checks

The scheduled workflow .github/workflows/monitor-realinr.yml runs daily and on manual dispatch. scripts/monitor_realinr.py probes the deployed GitHub Pages site and Frankfurter USD/INR endpoint. It records UTC check time, HTTP status, latency, content/schema checks and the source rate date. A 5-second default latency budget is configurable with REALINR_MAX_LATENCY_MS. The JSON report is uploaded as a 30-day GitHub Actions artifact.

The monitor's unit tests mock HTTP responses to verify status, content marker, response schema, positive-rate and latency handling. The scheduled workflow separately performs live external smoke checks. These are availability/integration checks, not rate accuracy tests or a service-level guarantee. The monitor intentionally does not request provider APIs or claim to validate provider-specific fees. Provider tariff validation still requires dated official, corridor-specific evidence and account/plan context; the current evidence register marks all default assumptions unverified.


## Precision financial calculation core

A new isolated module, `src/financial_engine.py`, provides Decimal-based payout arithmetic with explicit invoice-currency fees, markup, INR deductions and caller-supplied tax amounts. It returns intermediate values for auditability and rounds INR outputs to paise using ROUND_HALF_UP. This module is not yet wired into the existing Worker or browser payout path; integration is gated on reconciliation against documented scenarios and review of currency-specific rounding requirements. It does not determine tax liability or supply provider prices.

The contract and boundaries are documented in `docs/FINANCIAL_ENGINE.md`. Its dedicated tests are in `tests/test_financial_engine.py`. The staged implementation and release gates are tracked in `docs/FLAGSHIP_ROADMAP.md`. A dependency audit workflow has been added separately from the deterministic calculation and empirical research workflows.


## Daily reference-rate publication

The Pages application loads `docs/rates/latest.json` through `docs/daily-rates.js`. The scheduled `.github/workflows/daily-rates.yml` workflow runs at 03:15 UTC daily, calls `scripts/update_daily_rates.py`, validates the Frankfurter response and supported-currency coverage, converts INR-base quotes into INR-per-foreign-currency values, and commits a timestamped, SHA-256-fingerprinted snapshot only when its content changes. The browser labels the snapshot's actual publication date. If the daily snapshot is unavailable, the payout estimator requests the Frankfurter latest endpoint directly; if both sources fail, it uses the pre-existing clearly labelled demonstration fallback.

Frankfurter reference data follows the source publication calendar, not a guaranteed 24-hour market feed. Weekend and holiday runs can therefore publish the same underlying rate date. The values are reference observations, not provider execution quotes. BGN remains a legacy interface currency and is excluded from the required source coverage when Frankfurter no longer publishes it.


The daily refresh is scheduled for 17:15 UTC (22:45 India Standard Time), after the usual ECB reference-rate publication window. The data date remains the source publication date; weekends, holidays, and source delays can still mean the latest available date is earlier.