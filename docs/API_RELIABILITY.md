# API reliability and failure handling

## Reference-rate data path

The GitHub Pages interface uses the daily Frankfurter snapshot when available and then attempts a direct Frankfurter request for the selected currency. The browser validates HTTP success, JSON content type, base-currency identity and a positive finite rate. Requests have an eight-second timeout and bypass intermediary caches for direct lookups.

If a request fails, the interface retains a clearly labelled fallback estimate. A fallback is never labelled live. Historical-rate requests show an unavailable state rather than fabricating a chart. The watchlist retains labelled estimates when refresh is unavailable.

## Operational controls

- Daily snapshot metadata includes source, observation date and retrieval timestamp.
- The daily-rate workflow and monitoring scripts validate availability and response shape.
- Client requests reject non-JSON responses, HTTP errors and timeout/abort failures.
- The UI distinguishes a loaded reference rate from a fallback estimate.
- Browser tests cover payout rendering and error states; the rate provider remains an external dependency.

## Limitations

A reference-rate endpoint is not a payout quote. A successful API response does not validate provider fees, bank deductions, settlement timing or tax treatment. Business-day publication delays are distinct from outages. Fallback values are static demonstration estimates and must not be used as current market data. No retry loop should turn an outage into an unbounded wait.

## Manual verification

1. Load the site with network access and confirm the source date/status beside the reference rate.
2. Block the Frankfurter endpoint and confirm a labelled fallback is shown.
3. Re-enable the endpoint and confirm the rate refreshes.
4. Load a historical chart and verify the unavailable state when the endpoint is blocked.
5. Inspect the browser console for uncaught errors.
