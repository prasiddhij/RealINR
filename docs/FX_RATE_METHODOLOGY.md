# FX rate methodology and freshness

## Source and scope

The project uses [Frankfurter](https://frankfurter.dev/) reference-rate data. The automated INR-base request is built by `scripts/update_daily_rates.py` and targets:

```text
https://api.frankfurter.dev/v2/rates?base=INR&quotes=AUD,BRL,CAD,CHF,CNY,CZK,DKK,EUR,GBP,HKD,HUF,IDR,ILS,ISK,JPY,KRW,MXN,MYR,NOK,NZD,PHP,PLN,RON,SEK,SGD,THB,TRY,USD,ZAR
```

The configured quote set contains 29 foreign currencies. Frankfurter returns the number of quote-currency units per one INR. REALINR inverts each positive observation to express the rate as INR per one unit of foreign currency.

## Published snapshot

The updater writes `docs/rates/latest.json`. The snapshot records:
- source name and request URL;
- base currency and quote convention;
- latest observation date across the returned currencies;
- an observation date for each currency;
- retrieval timestamp in UTC;
- the rate map;
- a SHA-256 fingerprint of the canonical rate/date data;
- a limitation statement.

A currency's observation date can differ from another currency's date. Do not treat the overall `rate_date` as proof that every pair was observed on that same date; use `rate_dates[CODE]` for the selected pair.

## Scheduled publication

The workflow `.github/workflows/daily-rates.yml` schedules four runs:
- 06:30 UTC (12:00 IST)
- 07:00 UTC (12:30 IST)
- 17:15 UTC (22:45 IST)
- 19:30 UTC (01:00 IST on the following IST calendar day)

It can also be started manually. It fetches and validates source data, validates JSON, runs `tests/test_daily_rates.py`, commits a changed snapshot to `main`, then uploads and deploys the `docs/` directory to GitHub Pages. A run with no data change does not need to create a new snapshot commit.

The browser loader in `docs/daily-rates.js` also requests the latest available Frankfurter observations on page load, refreshes every six hours while the page remains open and rechecks after a tab has been hidden for more than 30 minutes. This browser refresh is distinct from the scheduled snapshot workflow.

## Freshness semantics

- **Retrieval time** says when REALINR fetched a response.
- **Observation date** says which date the source data describes.
- **Scheduled run time** says when automation attempted a refresh.
- **Deployment time** says when a changed snapshot was published to Pages.

These timestamps are not interchangeable. Weekends, public holidays, upstream publication delays, API outages or rate limits may leave the latest available observation date unchanged. A successful fetch does not mean a new market observation was published that day.

## Fallback and failure behaviour

The updater validates the response structure, INR base, supported quote codes, ISO-like date shape and positive finite rates. It fails the run on invalid/empty responses rather than fabricating observations. The browser loader exposes unavailable state if it has no usable observations; the main application suppresses payout estimates when it has no validated rate. Check the live UI's source and observation-date labels.

Do not use an old cached observation as if it were current. If an older snapshot remains published after a failed scheduled run, its recorded observation and retrieval timestamps remain the provenance for that snapshot.

## Interpretation limits

Frankfurter reference rates are not:
- a provider's executable conversion quote;
- a bank's buy/sell rate;
- a card-network settlement rate;
- a guarantee of the final INR amount;
- an intraday tick or bid/ask spread.

Provider fees, FX spreads, intermediary deductions and bank charges must be modelled separately. See [Calculation methodology](CALCULATION_METHODOLOGY.md) and [Provider evidence reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md).

## Reproduce and validate

```bash
python scripts/update_daily_rates.py
python -m unittest discover -s tests -p 'test_daily_rates.py' -v
python -m json.tool docs/rates/latest.json > /dev/null
```

The script contacts the live Frankfurter API. Unit tests should use fixed fixtures and must not be reported as live-source verification.
