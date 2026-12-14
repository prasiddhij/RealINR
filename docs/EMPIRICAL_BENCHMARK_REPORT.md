# Empirical benchmark evidence report

**Research snapshot:** USD/INR daily reference rates  
**Recorded run:** 2026-12-13  
**Pipeline:** `.github/workflows/fx-empirical-validation.yml`

## Research design

The automated pipeline uses chronological rolling-origin evaluation with a 252-observation expanding training window and five-observation origin step. It compares:

1. Zero cumulative log-return (random-walk / no-change benchmark).
2. Expanding-window historical-mean daily log-return drift.
3. Trailing-20-observation mean log-return drift.

Forecast horizons are 1, 5 and 20 observations. Metrics include MAE, RMSE, directional accuracy and Gaussian 90% interval coverage. Paired-origin bootstrap intervals compare the historical-drift candidate with the random-walk benchmark. Exact input data, SHA-256, source identity, retrieval timestamp, forecast rows and metrics are retained in the workflow artifact.

## Recorded empirical result

The successful recorded run covered **2015-01-02 to 2026-12-10**, with **3,058 daily reference-rate observations** and **558–561 rolling origins per horizon**.

| Horizon | Historical-drift MAE | Random-walk MAE | Difference (drift − random walk) |
|---:|---:|---:|---:|
| 1 observation | 0.002357 | 0.002355 | +0.000002 |
| 5 observations | 0.004943 | 0.004962 | −0.000019 |
| 20 observations | 0.010152 | 0.010073 | +0.000079 |

The paired-origin 95% bootstrap intervals for the MAE differences include zero at all three horizons. The observed differences are small and do not establish a reliable improvement over the random-walk benchmark. The result is useful precisely because it does not manufacture a model-superiority claim.

## Reproducibility

- [Recorded successful workflow run](https://github.com/prasiddhij/RealINR/actions/runs/48798396322)
- [Subsequent successful validation run](https://github.com/prasiddhij/RealINR/actions/runs/49110343824)
- [Second successful validation run](https://github.com/prasiddhij/RealINR/actions/runs/49110336892)

The later runs each produced a downloadable GitHub Actions artifact. Artifacts contain the downloaded dataset snapshot, forecast rows and JSON metrics/provenance report. Artifacts are time-limited by GitHub retention settings; preserve them externally if long-term auditability is required.

Reproduce locally:

```bash
python -m unittest discover -s tests -v
python scripts/fx_empirical_validation.py --output-dir artifacts/fx_validation
```

## Interpretation and limitations

- Frankfurter/FRED observations are reference rates, not executable bid/ask prices or provider settlement rates.
- The sample covers one currency pair; results do not automatically generalise to other currencies or future regimes.
- Forecast origins overlap. The percentile bootstrap intervals are descriptive and are not dependence-robust hypothesis tests.
- Directional accuracy and interval coverage should be interpreted alongside error metrics and sample size, not in isolation.
- A successful workflow proves that the pipeline ran and produced an artifact; it does not establish forecast superiority.
- This experiment does not validate provider fees, GST, bank deductions, payout timing or execution quality.

## Evidence separation

| Evidence stream | What it can support | What it cannot support |
|---|---|---|
| Rolling-origin FX benchmark | Historical forecast error on the stated pair/sample | Guaranteed future performance or cross-pair superiority |
| Reference-rate history | Historical reference-rate analysis | Executable provider quote or remittance rate |
| Official provider tariff pages | Published pricing terms within the page's stated scope | Account-specific quote or actual transfer outcome |
| Unit/regression tests | Tested software and arithmetic behaviour | Market accuracy, tariff correctness or tax compliance |
| Monte Carlo / scenario modules | Conditional outcomes under stated assumptions | Empirical forecast results |

The provider source review is documented separately in [INDEPENDENT_FEE_SOURCE_AUDIT.md](INDEPENDENT_FEE_SOURCE_AUDIT.md). The current calculator defaults remain illustrative until the fee engine supports the actual tiered and route-specific terms and an independent reviewer reconciles account-level evidence.
