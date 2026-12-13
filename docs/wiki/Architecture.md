# Architecture

## System overview

REALINR has two separate application surfaces:

- **GitHub Pages:** a static browser application published from `docs/`.
- **Cloudflare Worker:** a separate Python application under `src/`, developed and deployed independently.

A successful Pages deployment does not deploy the Worker, and a Worker deployment does not publish the Pages site.

## GitHub Pages frontend

The frontend uses HTML5, CSS3 and vanilla JavaScript. The main entry point is `docs/index.html`; application behaviour is split across JavaScript and CSS modules for calculation, navigation, analytics, research and supporting laboratories.

The browser calls the public reference-rate API for current and historical data. Local invoice and calculation records use browser localStorage. CSV export and print workflows are initiated in the browser.

## Cloudflare Worker

The Python application is maintained under `src/` and uses the configured Python/Workers tooling. It is a distinct server-side calculator and API surface. Its deployment is managed separately through Wrangler/pywrangler and the Cloudflare workflow.

## Data flow

1. A user enters an invoice amount and currency.
2. The relevant application requests a reference rate when available.
3. The calculation layer applies configured assumptions.
4. The interface displays a scenario estimate and labels limitations or fallback data.
5. Optional records and exports are handled in the browser.

## Key boundaries

- Provider fee defaults are not automatically refreshed or verified.
- Browser-local records are not synced or backed up.
- The research modules are analytical prototypes, not live trading integrations.
- Do not place secrets or sensitive payment information in frontend code or browser storage.

See [TECHNICAL_ARCHITECTURE.md](../TECHNICAL_ARCHITECTURE.md) for the repository's detailed implementation notes.
