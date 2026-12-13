# Testing and validation

## Automated software tests

Run the Python unit suite:

```bash
python -m unittest discover -s tests -v
```

GitHub Actions also runs the repository's configured validation workflows, including Python regression tests and frontend JavaScript syntax/asset checks.

A passing test suite demonstrates only the behaviour covered by those tests. It does not prove that provider fees are current, tax treatment is correct, reference data is complete or a quantitative model predicts future rates.

## Empirical FX evaluation

The repository includes a rolling-origin USD/INR evaluation that compares a historical-drift forecast with a zero-return random-walk baseline. It reports metrics including MAE, RMSE, directional accuracy and interval coverage across multiple forecast horizons.

The exact dataset snapshot, forecast rows, metrics and provenance are retained in the workflow artifact when the empirical workflow succeeds. Refer to the repository's validation protocol and workflow history for the corresponding run.

## Reproducibility checklist

For an empirical result, retain:

- The exact input dataset and its source.
- Retrieval timestamp and source URL.
- Dataset checksum.
- Model and parameter configuration.
- Chronological training and evaluation boundaries.
- Forecast rows and metric definitions.
- Software revision and workflow run.

## Interpretation

Do not claim model superiority unless the evaluation design and evidence support it. Do not conflate software regression tests with empirical validation, tariff verification or tax compliance.
