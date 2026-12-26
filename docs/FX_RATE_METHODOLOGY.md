# FX reference-rate methodology

## Purpose and scope

The GitHub Pages rate snapshot is built by `scripts/update_daily_rates.py` from the Frankfurter v2 API and published at `docs/rates/latest.json`. The browser application may also request the latest available rates directly. These are reference observations for analysis, not executable bank, card, remittance or payment-provider quotes.

## Source and quote convention

- Source: [Frankfurter](https://frankfurter.dev/).
- Upstream endpoint: `https://api.frankfurter.dev/v2/rates`.
- Snapshot base: INR.
- Display convention: INR per one unit of foreign currency.
- The updater requests the configured set of 29 foreign currencies listed in `scripts/update_daily_rates.py`.

The upstream response expresses rates in its own base/quote convention. The updater inverts the INR-base observations to produce the application's documented INR-per-foreign-currency convention. Review the code and tests before changing this transformation.

## Refresh and publication

The scheduled workflow is `.github/workflows/daily-rates.yml`. It has four UTC cron entries intended to cover several daily publication windows and a manual dispatch option. It fetches the upstream response, validates and writes the snapshot, runs the daily-rate tests, commits a changed snapshot to `main`, and publishes the Pages artifact.

The browser also has a live-rate request path. A scheduled snapshot and a browser request are separate mechanisms; neither guarantees a newly published observation on every request.

## Dates and freshness

The snapshot records:

- `source` and `source_url`;
- `rate_date` and per-currency `rate_dates`;
- `retrieved_at_utc`;
- `base_currency` and `quote_convention`;
- `rates` and a canonical `rates_sha256`;
- a limitations note.

Retrieval time is not the same as the upstream observation date. Frankfurter follows the publication calendar of its underlying reference data. Weekends, public holidays and upstream publication delays can leave the latest observation unchanged even when the updater runs successfully. Per-currency observation dates should be retained when interpreting mixed-date snapshots.

## Validation and failure behaviour

The updater rejects an empty or malformed response, unexpected base currencies, unsupported quote codes, invalid or non-positive rates and missing usable observations. It writes through a temporary file before replacing the snapshot. The workflow separately validates JSON syntax and executes the daily-rate tests.

If the upstream request fails, the scheduled workflow should fail rather than publish a fabricated new rate. The browser's fallback behaviour is a separate user-interface concern; a demonstration fallback must remain visibly distinguished from a fetched reference observation.

## Interpretation

A reference rate does not include or prove:

- a provider's conversion spread or execution rate;
- a bank's exchange rate;
- correspondent/intermediary deductions;
- provider receiving, withdrawal or payout fees;
- settlement timing or guaranteed INR credit;
- any tax liability.

A payout estimate must state its rate source and observation date alongside its fee assumptions. A rate can be current as a reference observation while the provider fee model remains illustrative or unverified.

## Reproduction

From the repository root:

```bash
python scripts/update_daily_rates.py
python -m unittest discover -s tests -p 'test_daily_rates.py' -v
python -m json.tool docs/rates/latest.json
```

The updater makes a live network request. Unit tests should use deterministic fixtures and must not require an upstream service. For broader operational checks, see [API reliability](API_RELIABILITY.md) and [testing](TESTING.md).
