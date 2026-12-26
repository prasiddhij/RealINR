# Research methodology

## Purpose

REALINR contains quantitative research and scenario-analysis tools. This document defines how results should be described and evaluated so that illustrative simulations are not confused with empirical findings or realised payout evidence.

## Evidence classes

Keep these classes separate:

1. **Illustrative scenario:** a hypothetical input set used to explore possible outcomes.
2. **Reference market observation:** an externally sourced FX observation with source and observation date.
3. **Historical empirical dataset:** a named dataset with documented collection method, period, fields and limitations.
4. **Provider tariff evidence:** an official price schedule or account-specific quote with route and plan scope.
5. **Realised payout observation:** an anonymised transaction outcome with enough provenance to reconcile the fee and conversion path.
6. **Independent review:** a second reviewer records a reproducible assessment of a defined claim or dataset.

A scenario is not an observation. A backtest is not a live forecast. A public tariff is not an account quote. A payout sample does not establish universal provider behaviour.

## Dataset record

Every empirical study should record:

- dataset name, version and source URL;
- retrieval date and observation period;
- collection and filtering method;
- currency pairs, units and frequency;
- missing values, duplicates and outlier handling;
- train/test or calibration/evaluation boundaries;
- transformations and code version;
- sample size and exclusions;
- metrics, uncertainty and limitations;
- reproducible command and output location.

Do not publish personal or account-identifying financial records. Use consented, minimised and appropriately anonymised data.

## Time-series evaluation

For time-dependent data, preserve chronological order. Do not randomly shuffle observations across time when this would leak future information into training. Use rolling-origin or walk-forward evaluation where appropriate, compare against simple baselines and report the exact test period and sample count.

Report error metrics with units and definitions. Explain whether the target is a reference rate, an indicative model output or an observed payout. Do not compare metrics across different datasets or target definitions as if they were directly equivalent.

## Scenario and simulation studies

State the model assumptions, random seed where applicable, number of simulations, distributions, parameter ranges and sensitivity analysis. Label outputs as simulated. VaR, CVaR, percentiles and downside probabilities describe the specified model and inputs; they are not guarantees about future receipts.

## Provider comparisons

Only compare like-for-like routes. Specify sender and recipient countries, invoice and payout currencies, payment rail, transaction category, account/plan, amount tier, conversion method and fee scope. Include intermediary and receiving-bank deductions where evidenced. Explain missing or incomparable values rather than forcing a ranking.

## Reproducibility checklist

A research result is ready for review when another developer can identify the source dataset, reproduce the transformations, run the stated command, obtain the reported metrics within a stated tolerance and understand the limitations. See [validation protocol](VALIDATION_PROTOCOL.md), [calculation reproducibility](CALCULATION_REPRODUCIBILITY.md) and [payout reconciliation](ACCOUNT_LEVEL_RECONCILIATION.md).
