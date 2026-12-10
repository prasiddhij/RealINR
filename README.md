# RealINR

A Flask-powered international payout estimator for incoming USD, EUR, GBP and SGD amounts, configured for Cloudflare Workers Python.

## Run locally

Install [uv](https://docs.astral.sh/uv/) and Node.js, then:

```bash
uv sync
uv run pywrangler dev
```

Open http://localhost:8787.

## Deploy to Cloudflare Workers

1. Sign in to the Cloudflare dashboard and open Workers & Pages.
2. Install `uv` and Node.js on your computer if not already installed.
3. From this project directory run:

```bash
uv sync
uv run pywrangler deploy
```

4. Follow the browser authentication prompt and confirm the deployment.
5. Cloudflare will display the public `*.workers.dev` URL.

## Calculation caveats

- Frankfurter supplies reference rates, not guaranteed bank execution rates.
- Static fallback rates are estimates and are labelled as such.
- Provider fees/markups in this prototype are illustrative assumptions, not verified current offers.
- Flat fees are subtracted in the selected source currency for demonstration.
- GST logic is only an indicative calculation based on the supplied assumptions, not a tax determination or tax advice. Verify provider schedules and GST treatment before relying on outputs.

## Production checklist

- Confirm current fee schedules and tax treatment with qualified sources.
- Add automated tests and error monitoring.
- Review rate-provider availability and caching.
- Consider a privacy notice and terms before collecting user data.
