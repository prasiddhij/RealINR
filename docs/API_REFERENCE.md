# API and integration reference

## Public API status

REALINR is primarily a static browser application. This repository documentation does not define a supported, versioned public REST API for third-party consumers. Do not assume internal JavaScript functions, Worker routes or upstream data endpoints are stable public contracts.

Before integrating another application, confirm the exact deployment target, route, authentication requirements, request/response schema, rate limits, versioning and support policy from the implementation and current deployment configuration.

## External data integration: Frankfurter

The documented exchange-rate source is Frankfurter v2:

- Base endpoint: `https://api.frankfurter.dev/v2/rates`
- The scheduled updater requests INR as the base and the configured currency codes as quotes.
- The updater validates the response and inverts rates to the application's INR-per-foreign-currency convention.
- Published snapshot: [rates/latest.json](rates/latest.json)

Refer to [FX rate methodology](FX_RATE_METHODOLOGY.md) for source, date, freshness and limitations. Frankfurter reference data is not an executable provider quote.

## Repository data contracts

The following repository files are internal data contracts, not automatically public APIs:

| Resource | Purpose |
|---|---|
| `docs/rates/latest.json` | Published FX reference-rate snapshot |
| `data/provider_fee_evidence.json` | Provider evidence and review-state register |
| `docs/payout-observations-template.csv` | Template for structured payout observations |
| `docs/data dictionary` | Field definitions and data semantics |

Consult [DATA_DICTIONARY.md](DATA_DICTIONARY.md) and the relevant schema/tests before consuming or changing these resources.

## Browser-local storage

Some workspace functions use browser-local storage. This is local to the browser profile and is not a server-side account database, cross-device sync service or guaranteed backup. Users should not enter credentials or sensitive payment information. See [privacy and data handling](PRIVACY_AND_DATA_HANDLING.md).

## Change policy

If a supported external API is introduced, document it before announcing it. At minimum specify:

- base URL and environment;
- authentication and permissions;
- endpoints, methods and schemas;
- error format and retry semantics;
- rate limits and availability expectations;
- data retention and privacy;
- versioning and deprecation;
- security contact and support boundary;
- executable contract tests.

Until those details are implemented and tested, describe the integration as internal or experimental rather than a stable public API.
