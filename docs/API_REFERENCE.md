# API and external data reference

REALINR is primarily a static browser application. It does not expose a public server-side payout API or connect to provider accounts. This document describes the external data contracts used by the application and its scheduled jobs.

## 1. Frankfurter reference rates

**Base endpoint used by the daily updater**

```text
GET https://api.frankfurter.dev/v2/rates?base=INR&quotes={comma-separated-currency-codes}
Accept: application/json
```

The response is an array of observations. Each row is expected to include:
- `base`: `INR`;
- `quote`: one of the configured currency codes;
- `date`: observation date in `YYYY-MM-DD` form;
- `rate`: positive finite decimal, expressed as quote-currency units per INR.

The updater in `scripts/update_daily_rates.py` inverts the rate and stores INR per one unit of the quote currency. See [FX rate methodology](FX_RATE_METHODOLOGY.md).

**Browser use:** `docs/daily-rates.js` calls the same endpoint and performs the same inversion. `docs/app.js` also uses JSON requests for the published provider-monitor report and other data resources. Requests use JSON content validation; the main app's generic JSON helper uses an eight-second timeout.

## 2. Published snapshot schema

File: `docs/rates/latest.json`

| Field | Meaning |
|---|---|
| `source` | Reference-rate provider name |
| `source_url` | Request URL used to build the snapshot |
| `base_currency` | `INR` |
| `quote_convention` | `INR per one unit of foreign currency` |
| `rate_date` | Latest observation date across returned pairs |
| `rate_dates` | Per-currency observation date |
| `source_updated_at` | Upstream publication timestamp when available; currently null in updater output |
| `retrieved_at_utc` | Time the updater retrieved the response |
| `rates` | Map of currency code to INR per one foreign-currency unit |
| `rates_sha256` | SHA-256 digest of canonical rates and dates |
| `limitations` | Human-readable scope warning |

Consumers should check the selected currency's `rate_dates` entry and must not interpret `retrieved_at_utc` as the observation date.

## 3. Provider source-monitor report

The browser reads `docs/pricing-monitor/latest.json` to display source reachability and review flags. The report is produced by `scripts/monitor_provider_pricing.py` and the scheduled workflow `.github/workflows/daily-pricing-tax-monitor.yml`.

The monitor report is a source-status record. It is not a machine-readable provider fee tariff. A reachable page means content was retrieved; a changed fingerprint means content changed; neither establishes a price, effective date, account eligibility or applicability to a particular payout.

## 4. Provider fee evidence register

Structured evidence is stored in `data/provider_fee_evidence.json`. Validation is performed by `src/provider_evidence.py`. The validator checks required fields and consistency; it does not authenticate source documents or the truth of a reviewer declaration. Follow [Provider evidence reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md) before changing a provider status or active model.

## 5. No provider quote API

REALINR does not currently authenticate with Wise, Skydo, Payoneer, PayPal or a bank to obtain a personalised executable quote. Do not describe the app as having real-time provider quotes or account-connected pricing. For an actual transfer, use the provider's own authenticated quote and final confirmation.

## 6. Local calculation interface

The deterministic browser calculation module is `window.RealINRTieredFeeEngine.calculateTieredPayout(invoiceAmount, referenceRate, options)`, exported from `docs/tiered-fee-engine.js` and usable from Node tests. It accepts explicit fee/tax assumptions and returns a component breakdown. It is a local JavaScript function, not an HTTP endpoint. See [Calculation methodology](CALCULATION_METHODOLOGY.md).
