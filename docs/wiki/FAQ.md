# Frequently asked questions

## Are the exchange rates live?

The application requests current reference rates from Frankfurter where available. These are reference observations, not executable provider quotes. Fallback estimates may be shown when the request fails and should be treated as demonstrations.

## Are provider fees accurate?

The default provider assumptions are illustrative and unverified. Confirm current pricing directly with the provider for the relevant account, corridor and currency.

## Is the GST result tax advice?

No. It is configurable arithmetic for scenario analysis and does not determine the correct legal treatment of a transaction.

## Does REALINR process payments?

No. It does not hold funds, connect to payment accounts or initiate transfers.

## Are invoice records synchronised?

No. Saved records use the current browser profile's local storage. They are not synced or backed up.

## Are the quantitative outputs forecasts?

No. The research laboratories are educational and analytical prototypes. Simulation outputs depend on assumptions; empirical backtests do not guarantee future performance.

## Why does the live website not show a recent code change?

The live site is updated only after the relevant change reaches the configured deployment branch and the GitHub Pages workflow succeeds. Cloudflare Worker deployment is separate.

## Where can I report a security issue?

Follow the private reporting instructions in [SECURITY.md](../../SECURITY.md). Avoid public disclosure of unpatched vulnerabilities.
