# Browser end-to-end testing

REALINR uses Playwright to exercise the published GitHub Pages frontend in Chromium. The tests cover initial rendering, payout calculation, invalid amount handling, custom-fee validation, theme switching and the visible illustrative-pricing disclosure.

## Run locally

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

The Playwright web server serves the `docs/` directory locally. No provider accounts, payout statements, API keys or live financial transactions are used by these tests.

## Continuous integration

The workflow `.github/workflows/e2e.yml` runs on relevant pushes, pull requests and manual dispatch. It installs Chromium, runs the browser suite and uploads the Playwright report and failure diagnostics as a 14-day artifact.

A green run means the covered browser journeys passed in the CI environment. It does not prove every device/browser combination, validate provider tariffs, or independently verify payout accuracy. The separate Python regression/evidence-governance workflow remains in place.
