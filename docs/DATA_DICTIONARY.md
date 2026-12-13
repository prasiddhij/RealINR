# RealINR data dictionary and provenance

This document defines the interpretation and evidence boundary for the principal data used by the application and research workflows.

## Exchange-rate observations

| Field | Type | Meaning | Validation |
|---|---|---|---|
| date | ISO date | Date attached to a reference-rate observation | Must parse as YYYY-MM-DD; duplicates rejected |
| rate | Positive decimal | Units of INR per one unit of the base currency (USD in the automated workflow) | Finite and strictly positive |
| source | Text / URL | Provider of the observation | Recorded in the run manifest |
| retrieval_timestamp_utc | ISO timestamp | Time the automated pipeline retrieved the source snapshot | Generated at retrieval |
| dataset_sha256 | Hex digest | SHA-256 fingerprint of the exact CSV bytes | Generated from saved input bytes |

The automated empirical pipeline treats horizons as counts of observed reference-rate rows, not calendar days. Weekends and market holidays are not forward-filled. The USD/INR reference series is not an executable bid, ask or provider quote.

## Forecast and evaluation fields

| Field | Meaning |
|---|---|
| origin_date | Latest observation available to the model at forecast creation |
| target_date | Date of the realised horizon endpoint |
| horizon_days | Number of observed rows in the forecast horizon; despite the legacy field name, not calendar days |
| train_observations | Number of return observations used for estimation |
| actual_log_return | Realised cumulative log return over the horizon |
| drift_forecast | Training-window mean log return multiplied by the horizon |
| random_walk_forecast | Zero-return benchmark |
| drift_abs_error / random_walk_abs_error | Absolute forecast error in log-return units |
| interval_hit | Whether the realised return fell inside the model's nominal 90% Gaussian interval |

The evaluation script uses chronological expanding windows. Forecast origins are stepped to reduce computation; multi-observation horizons can overlap and therefore are statistically dependent. Bootstrap intervals are descriptive and should not be interpreted as dependence-robust significance tests.

## Provider assumptions

The estimator's markup, flat-fee and additional INR-deduction values are scenario parameters. Their units and scope can vary by provider, plan, corridor and transaction type. The structured register at `data/provider_fee_evidence.json` mirrors the Python calculator defaults and records the evidence status separately.

Permitted evidence states:
- `unverified`: no dated evidence is attached; this is the current state for every default.
- `verified`: an official HTTPS source, access date, corridor/account scope and reviewer are recorded.
- `account_quote`: a dated account-specific quote is recorded with its scope and reviewer.

The automated validator checks metadata completeness and consistency with calculator defaults. It does not independently authenticate a website, confirm a tariff, or determine whether a fee applies to a particular transaction. A verified label is an internal evidence-review status, not a guarantee or endorsement.

## Tax and invoice fields

GST outputs are arithmetic scenarios based on the configured assumptions. They are not a tax determination, legal interpretation or compliance certification. Invoice workspace records are drafts and browser-local data, not a statutory invoice register or backed-up financial record system.

## Reproducibility

Run:

```bash
python -m unittest discover -s tests -v
python -m src.provider_evidence
python scripts/fx_empirical_validation.py --data path/to/rates.csv --output-dir artifacts/fx_validation
```

Retain the input CSV, JSON report, forecast CSV, code revision and SHA-256 together when sharing an experiment. Never replace a failed or missing data source with fabricated observations. A generated fixture is for software tests only and must not be reported as market evidence.
The automated Python report also includes the trailing 20-observation mean log-return forecast as a third benchmark. Its MAE, RMSE and paired absolute-error comparison are calculated on the same forecast origins as the expanding-mean and random-walk references.
