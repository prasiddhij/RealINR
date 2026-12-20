# RealINR quantitative validation protocol

## Evidence boundary

RealINR is an educational prototype. A passing software test establishes implementation behaviour for tested cases; it does not establish market accuracy, provider-price accuracy, tax correctness or predictive performance. No independent benchmark dataset is bundled with the repository. Empirical diagnostics require a user-supplied, documented dataset.

## Provider fee assumptions

Use the provider fee register. All current provider values are unverified placeholders. Do not describe them as live tariffs until official, corridor-specific evidence and a review date are recorded.

## Calculation regression tests

Run from the repository root:

```bash
python -m unittest discover -s tests -v
```

The suite checks input bounds, finite values, provider assumption structure, GST tier boundaries, payout ordering, non-negative results, and monotonic behaviour when a fee or markup increases. These are deterministic correctness checks of the prototype formula, not evidence that inputs match provider invoices.

## FX model calibration and holdout diagnostic

The FX Risk Laboratory accepts a CSV with these exact required columns:

```csv
date,rate
2026-01-02,85.10
2026-01-05,85.24
```

Use one positive reference rate per trading date. At least 31 observations are required. The application sorts dates, rejects duplicate dates and invalid/non-positive rates, and computes daily log returns.

- The earliest 80% of returns form the calibration sample.
- Annualised volatility is the sample standard deviation of training log returns multiplied by square root of 252.
- Annualised GBM drift is the training mean log return plus half the training variance, multiplied by 252.
- The final 20% is held out. The interface reports the fraction of holdout daily log returns inside the training-fitted Gaussian 90% interval (mean ± 1.645 standard deviations), with a nominal target of 90%, and holdout realised volatility.

Holdout coverage is a limited distributional diagnostic, not a complete forecast backtest or proof of calibration. Short samples, non-trading-day gaps, changing regimes, heavy tails, outliers, data-source errors and structural breaks can make estimates unstable. The app does not adjust for irregular calendar gaps or certify uploaded data provenance. Record source, retrieval date, currency pair, frequency and cleaning before interpreting results.

## Required research-grade follow-up

Before making performance claims, retain a reproducible evaluation package containing:
1. A named, licensed dataset and retrieval timestamp.
2. A documented train/validation/test split with no look-ahead leakage.
3. Rolling-origin evaluation across multiple forecast origins and horizons.
4. Benchmarks such as random walk / no-change and historical-volatility baselines.
5. Error and calibration metrics with confidence intervals, including tail and regime-specific diagnostics.
6. Sensitivity analysis, parameter stability checks and comparison across currency pairs.
7. A test report generated from a clean environment and the exact commit SHA.

Until this evidence exists, describe outputs as conditional scenarios and diagnostics, not forecasts or calibrated risk estimates.


## Release evidence checklist

A release should distinguish three independent evidence classes:

| Evidence class | What CI or the application can establish | What it cannot establish |
|---|---|---|
| Software correctness | Python unit/regression tests, JavaScript syntax checks, asset-link checks and deterministic seeded reruns | Correctness of external provider tariffs, tax interpretation or future market behaviour |
| Calibration diagnostic | Training-only parameter fit and chronological holdout coverage / realised-volatility comparison on the uploaded file | Out-of-sample stability across regimes, currencies or future periods |
| External empirical validation | Only a separately documented dataset, repeatable rolling-origin backtest and benchmark comparison can support this | A universal guarantee or a claim that a prototype is production-ready |

Before publishing a quantitative performance claim, attach the dataset provenance, exact sample dates, observation frequency, missing-data treatment, train/test boundaries, benchmark results, error metrics and commit SHA. Report sample size alongside every metric. Do not describe a single 80/20 holdout statistic as model validation.

### Current release statement

The repository contains deterministic calculation tests, a CSV-driven FX parameter-fit / holdout diagnostic, and a USD/INR rolling-origin benchmark workflow. The workflow artifact should be treated as the reproducibility record for that run: retain its input snapshot, SHA-256, forecast rows, JSON report and source/retrieval metadata together. The documented initial benchmark does not establish model superiority: paired-origin intervals include zero at all tested horizons. The FX model remains exploratory and execution-cost components remain user-entered illustrative assumptions. No claim of calibrated predictive performance is made.


## Rolling-origin empirical validation suite

The repository now includes `scripts/fx_empirical_validation.py` and unit tests in `tests/test_fx_validation.py`. The script retries Frankfurter's v1 time-series endpoint and falls back to the Federal Reserve Bank of St. Louis FRED DEXINUS daily USD/INR series if the primary endpoint is unavailable. It can also accept a supplied CSV. The manifest records which source actually supplied the observations; a failed primary request is never silently labelled as the fallback source. Its report records the request URL, UTC retrieval timestamp, observation dates, row count and SHA-256 of the exact dataset file.

The evaluation uses an expanding training window (minimum 252 observations), five-observation origin steps and 1-, 5- and 20-observation horizons. It compares historical-drift forecasts against a zero-return random-walk baseline using MAE and RMSE, reports directional accuracy and nominal 90% Gaussian interval coverage, and compares expanding-window volatility with a trailing-20-observation volatility baseline for horizons with enough realised observations. A deterministic paired-origin bootstrap interval is included for the mean absolute-error difference.

### Reproduction

```bash
python -m unittest tests.test_fx_validation -v
python scripts/fx_empirical_validation.py --output-dir artifacts/fx_validation
```

The scheduled/manual GitHub Actions workflow uploads the dataset snapshot, row-level forecasts and JSON report as one downloadable artifact. Use the artifact's SHA-256 to identify the exact input snapshot when comparing runs.

### Interpretation limits

This is a transparent baseline evaluation, not a claim of model superiority. Frankfurter and FRED reference rates are not executable FX quotes. USD/INR alone does not validate other pairs, provider costs, tax treatment or execution quality. Forecast horizons overlap and observations may be serially dependent; the reported bootstrap interval is descriptive rather than a dependence-robust inferential guarantee. Results should be examined across multiple data windows and regimes before any performance statement is made.


## Browser walk-forward workbench

The GitHub Pages interface adds a separate empirical walk-forward panel below Research Studio. It accepts a single-pair CSV with `date,rate` columns and at least 300 observations, rejects duplicate dates and non-positive/non-finite rates, and sorts valid observations chronologically. Users can select a 252- or 504-observation expanding training window and an origin step of 1, 5 or 10 observations. At 1-, 5- and 20-observation horizons, it compares expanding-window historical-mean log-return drift against a zero-return random-walk baseline. It reports cumulative log-return MAE/RMSE, directional accuracy, Gaussian 90% interval coverage and a deterministic paired-origin percentile bootstrap interval for the mean absolute-error difference. Exports include a JSON manifest with dataset SHA-256 and row-level forecast CSV.

This browser tool complements, rather than replaces, `scripts/fx_empirical_validation.py` and the scheduled GitHub Actions artifact pipeline. The user must record the currency pair, source, retrieval time, licence and data-cleaning decisions. Browser validation does not independently verify provenance. Forecast origins overlap at longer horizons; the bootstrap interval is descriptive and must not be presented as a dependence-robust significance test. The interface explicitly separates these observed-data diagnostics from the FX Risk Laboratory's simulated Monte Carlo outputs.


## Independent research review record

An automated run is not an independent review. Before publishing a research conclusion, create a review record containing:

- Experiment title and exact commit SHA.
- Dataset source, licence, retrieval timestamp, date range, row count and SHA-256.
- Cleaning decisions, missing-data handling and chronological split/origin configuration.
- Baseline definitions, horizon definitions, metrics and uncertainty method.
- Reproduction command and whether the reviewer reproduced the reported outputs from the retained input snapshot.
- Reviewer name/role, review date, findings, unresolved issues and any correction made.

Do not mark a result independently reviewed until a second person has actually reproduced or inspected the experiment. The current repository does not record a completed independent review of the provider tariffs, GST methodology or empirical research conclusions.

## Provider evidence gate

The provider evidence register and the pricing monitor are different controls. The monitor's latest report (2026-12-20) flags changes on four reachable pages and records two unavailable sources. These are review signals only. All five structured calculator defaults remain `unverified`. Do not promote a value based on a successful HTTP response, content hash, or a source URL alone. See [PROVIDER_FEE_REGISTER.md](PROVIDER_FEE_REGISTER.md) and [PRICING_AND_GST_AUTOMATION.md](PRICING_AND_GST_AUTOMATION.md).
