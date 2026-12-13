# Research laboratories

## FX Risk Laboratory

The FX Risk Laboratory uses a seeded Monte Carlo simulation based on geometric Brownian motion to generate illustrative terminal-rate scenarios. It reports receipt quantiles and downside-risk summaries such as VaR and CVaR relative to the spot-value baseline.

The model assumes constant drift and volatility and log-normal returns. It does not model jumps, fat tails, volatility clustering, hedging or execution costs. A reproducible simulation is not a forecast.

## Execution Quality Laboratory

The execution-cost module decomposes a hypothetical implementation-shortfall estimate into configurable spread, size-impact, latency and fixed-fee components. It can produce a deterministic order-size sensitivity table.

It is not connected to an order book or execution venue and is not a calibrated market-impact model. Inputs are user-supplied assumptions.

## Quantitative Research Studio

The CSV-driven studio includes:

- Chronological forecast-baseline comparisons.
- Pair diagnostics using overlapping price histories.
- Long-only, fully invested minimum-variance portfolio scenarios.
- Order-book event replay from user-supplied ADD, REMOVE and TRADE events.

The module analyses uploaded data in the browser. It does not connect to a live exchange or invent missing market observations.

## Walk-forward validation

The empirical FX validation workflow compares historical-drift forecasts with a zero-return random-walk benchmark over chronological rolling origins and multiple horizons. It records source provenance and preserves the input snapshot and row-level forecasts for reproducibility.

The initial USD/INR evaluation did not establish a reliable improvement over the random-walk benchmark. Results are specific to the evaluated data, pair, period and protocol; they should not be generalised to other currencies or treated as investment guidance.

See [VALIDATION_PROTOCOL.md](../VALIDATION_PROTOCOL.md) and the validation reports for methodology and limitations.
