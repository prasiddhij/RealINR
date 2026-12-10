# RealINR

**RealINR** is an international payout estimator for freelancers and independent professionals in India. Enter an invoice amount in a supported foreign currency to compare estimated Indian-rupee payouts across several payment methods after illustrative exchange-rate markups, transfer fees and an indicative GST calculation.

The project has two ways to publish the calculator:

- **GitHub Pages:** a static HTML, CSS and JavaScript version in `docs/`.
- **Cloudflare Workers:** a Python Flask application adapted for the Python Workers runtime in `src/worker.py`.

**Live site:** https://prasiddhij.github.io/RealINR/

## Application preview and screenshots

**[Open the live calculator](https://prasiddhij.github.io/RealINR/)** to inspect the currency input, payout comparison and estimated INR breakdown.

> **Screenshot status:** The repository does not currently contain verified application screenshot files. No illustrative mockup is presented as a real product capture. Add genuine browser captures under `docs/screenshots/` when available. Suggested captures: amount and currency input, provider comparison results and the detailed fee/tax breakdown.

## System architecture

```mermaid
flowchart TD
    U[User enters invoice amount and currency] --> UI[Static HTML interface]
    UI --> JS[docs/app.js]
    JS --> API[Frankfurter reference-rate API]
    API -->|Rate available| RATE[Validated reference rate]
    API -->|Unavailable| FALLBACK[Labelled fallback estimate]
    RATE --> CALC[Validate assumptions and calculate]
    FALLBACK --> CALC
    CALC --> OUT[Applied-rate estimate, fees, indicative GST and net INR]
    OUT --> UI
    WORKER[Cloudflare Python Worker: src/worker.py] -. Separate deployment path .-> WCFG[Worker runtime and configuration]
    TESTS[Python unit tests] -. Validate calculation behaviour .-> CALC
```

## Implementation and design decisions

- **Two deployment targets:** the `docs/` implementation is a static browser calculator for GitHub Pages; `src/worker.py` is the separate Python Flask application adapted for Cloudflare Workers.
- **Reference rates versus provider pricing:** Frankfurter supplies reference exchange rates. Provider markups and fees remain explicitly illustrative assumptions, not verified live offers.
- **Graceful degradation:** when the reference-rate request is unavailable, the calculator can use clearly labelled fallback estimates rather than silently presenting them as live rates.
- **Input and assumption validation:** invoice amounts, rate values and provider-assumption structures are validated before calculation.
- **Testable calculations:** Python unit tests check calculation behaviour and input handling. Automated tests validate implementation consistency, not the factual accuracy of third-party pricing or tax assumptions.
- **Tax qualification:** the GST figure is indicative and depends on supplied assumptions; it is not a tax determination.

## Engineering contribution

The project demonstrates a multi-target application design, external reference-rate integration, validation and fallback handling, provider-cost modelling, an indicative tax calculation, automated tests and deployment automation. The detailed technical architecture and assumption register are maintained in `docs/TECHNICAL_ARCHITECTURE.md`.

## Features

- Converts 30 supported currencies into an estimated INR value: AUD, BGN, BRL, CAD, CHF, CNY, CZK, DKK, EUR, GBP, HKD, HUF, IDR, ILS, ISK, JPY, KRW, MXN, MYR, NOK, NZD, PHP, PLN, RON, SEK, SGD, THB, TRY, USD and ZAR.
- Retrieves reference exchange rates from the Frankfurter API when available.
- Uses clearly labelled fallback estimates if the live rate service is unavailable, so the calculator can still produce an estimate.
- Validates invoice amounts, reference rates and provider assumption structure before calculating.
- Includes automated Python unit tests and technical architecture documentation.
- Compares illustrative payout assumptions for Wise, Skydo, Payoneer, PayPal and an Indian bank SWIFT transfer.
- Shows an estimated applied rate, GST amount, estimated cost and net INR payout.
- Includes dark and light themes, quick amount presets, copyable comparisons and CSV export.

## Technology

| Area | Tools |
|---|---|
| Static website | HTML5, CSS3 and vanilla JavaScript |
| Backend application | Python 3.12+ and Flask |
| Cloudflare runtime | Cloudflare Workers for Python |
| Exchange-rate data | Frankfurter API |
| Python dependency management | uv |
| Worker configuration and deployment | Wrangler / pywrangler |
| Static hosting and automation | GitHub Pages and GitHub Actions |

## Run the GitHub Pages version locally

You only need Python installed to preview the static site.

1. Clone the repository:

   ```bash
   git clone https://github.com/prasiddhij/RealINR.git
   cd RealINR
   ```

2. Start a local web server for the `docs/` folder:

   ```bash
   python -m http.server 8000 --directory docs
   ```

3. Open http://localhost:8000 in your browser.

The static calculator runs in the browser. An internet connection is needed to retrieve live Frankfurter rates; if that request is unavailable, the calculator uses its labelled fallback estimates.

## Run the Python application locally

The Python application is configured for the Cloudflare Python Workers runtime.

### Requirements

- Python 3.12 or later
- Node.js 22
- [uv](https://docs.astral.sh/uv/)

### Start the development server

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/prasiddhij/RealINR.git
   cd RealINR
   ```

2. Install the project and development dependencies:

   ```bash
   uv sync
   ```

3. Start the local Workers development server:

   ```bash
   uv run pywrangler dev
   ```

4. Open the local URL printed by the command (normally http://localhost:8787).

## Deploy

### GitHub Pages

The GitHub Actions workflow at `.github/workflows/deploy-pages.yml` publishes the contents of `docs/`.

1. Open the repository's **Settings → Pages**.
2. Set the build and deployment source to **GitHub Actions**.
3. Push changes to the `main` branch under `docs/`, or run **Deploy RealINR to GitHub Pages** manually from the **Actions** tab.
4. When the workflow succeeds, the site is available at https://prasiddhij.github.io/RealINR/.

### Cloudflare Workers

The Cloudflare workflow at `.github/workflows/deploy-cloudflare.yml` deploys the Python Worker when relevant application files change.

To deploy manually:

1. Authenticate with Cloudflare from your terminal:

   ```bash
   npx wrangler login
   ```

2. Install dependencies and deploy:

   ```bash
   uv sync
   uv run pywrangler deploy
   ```

3. Follow the CLI output for the deployed `workers.dev` address.

For GitHub Actions deployment, add these repository secrets under **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`: an API token with permission to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

Never commit API tokens or other credentials to the repository.

## Repository layout

```text
RealINR/
├── .github/
│   └── workflows/
│       ├── deploy-cloudflare.yml
│       └── deploy-pages.yml
├── docs/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── public/
│   └── style.css
├── src/
│   └── worker.py
├── pyproject.toml
├── wrangler.jsonc
└── README.md
```

## Tests and architecture

Run the automated calculation tests from the repository root:

```bash
python -m unittest discover -s tests -v
```

See [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) for the system diagram, API boundaries, error policy, test coverage and provider-assumption register.

## Important calculation notes

- Frankfurter provides reference exchange rates. These are not guaranteed bank or payment-provider execution rates.
- Fallback rates are illustrative estimates, not live quotes.
- Provider markups and flat fees in this project are illustrative prototype assumptions. Automated checks validate their format and ranges, not their factual accuracy. They are not verified current provider offers and may differ by account, country and transaction. See the assumption register before relying on them.
- The GST calculation is an indicative implementation of supplied assumptions, not a tax determination or tax advice. Confirm the applicable treatment with a qualified professional.
- The estimated payout is for comparison and planning only. Actual receipts may differ because of provider pricing, intermediary-bank charges, timing and other transaction-specific factors.

## Contributing

Issues and pull requests are welcome. Before proposing changes to rates, fees or tax logic, include the source and date of the assumptions so that estimates can be reviewed.

## Author

**By Prasiddhi B**
