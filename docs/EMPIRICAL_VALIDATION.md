# REALINR empirical validation workbench

## Purpose

This browser workbench provides a reproducible, CSV-driven chronological evaluation of simple FX return forecasts. It is deliberately separate from the stochastic FX Risk Laboratory: uploaded observations are used for empirical scoring, while seeded Monte Carlo paths remain simulations.

## Input contract

Upload one CSV containing at least 300 observations and these columns:

```csv
date,rate
2025-01-02,85.10
2025-01-03,85.24
```

Use one positive finite reference rate per observation date, consistently sampled for a single currency pair. Duplicate dates, invalid dates, non-positive rates and non-finite values are rejected. Dates are sorted chronologically. Record pair identity, source, retrieval timestamp, licence and any cleaning outside the CSV; the application records the file name and SHA-256 but does not independently verify source provenance.

## Evaluation design

- Expanding-window training with a selectable minimum of 252 or 504 observations.
- Forecast origins step by 1, 5 or 10 observations.
- Forecast horizons of 1, 5 and 20 observations.
- Candidate: historical mean daily log-return drift multiplied by the horizon.
- Benchmark: zero cumulative log-return (random walk / no change).
- Metrics: cumulative log-return MAE and RMSE, directional accuracy, Gaussian 90% interval coverage and paired-origin mean absolute-error difference.
- Uncertainty diagnostic: 2,000-repetition deterministic paired-origin percentile bootstrap, seed 20261213.
- Exports: JSON report with dataset SHA-256, method and limitations; row-level forecast CSV.

Negative paired MAE difference favours the historical-drift candidate; positive favours the random-walk baseline. An interval spanning zero does not establish a reliable difference. The reported bootstrap interval is descriptive because overlapping multi-observation horizons create dependence.

## Evidence classification

| Output | Classification | Interpretation |
|---|---|---|
| Walk-forward scores on uploaded rates | Empirical diagnostic | Historical out-of-sample scoring for the supplied pair and period only |
| Seeded GBM paths, VaR/CVaR and hypothetical shocks | Simulation | Conditional model scenarios, not observed outcomes or forecasts |
| Provider markups, flat fees and deductions | Unverified assumptions | Not validated by reference-rate data |
| Indicative GST and payout estimates | Formula outputs | Not a tax determination or provider execution quote |

## Reproduction and limitations

For the repository-level USD/INR pipeline, run:

```bash
python -m unittest discover -s tests -v
python scripts/fx_empirical_validation.py --output-dir artifacts/fx_validation
```

The Python pipeline saves the exact source snapshot, SHA-256, forecast rows and JSON report. The browser panel is useful for additional user-supplied datasets. Do not pool results from different currency pairs without an explicit cross-sectional design. Repeat evaluation over distinct regimes and non-overlapping test windows before making generalisation claims. Reference rates are not executable bid/ask quotes and cannot validate provider fees, GST or execution quality.

## Prospective forecast ledger

The browser panel also provides a manual prospective ledger. Record the forecast origin date, target date, spot rate and forecast rate before the target observation is known. After the target date, enter the observed reference rate to settle the record and calculate absolute rate error. Records are stored in browser local storage only and remain under the user's control. This is a record-keeping mechanism, not an automatic forecasting model: the user supplies the forecast, spot and realised rate. Export and retain records externally if they are needed for a longer audit trail; clearing browser storage may remove them.

## Benchmark set

The automated Python pipeline reports three return-forecast references on identical chronological origins: a zero-return random walk, an expanding historical-mean log-return forecast, and a trailing 20-observation mean log-return forecast. MAE and RMSE are reported for each. Paired-origin bootstrap intervals compare the expanding-mean absolute error with both the random walk and trailing-mean baseline. These intervals remain descriptive: overlapping horizons and serial dependence mean they are not dependence-robust hypothesis tests. The benchmark set is intentionally simple and should be expanded only with documented model specifications and leakage-safe tuning.
