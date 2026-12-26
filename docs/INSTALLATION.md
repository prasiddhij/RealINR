# Installation and local development

## Scope

REALINR has multiple deployment and execution surfaces. The primary public interface is a static GitHub Pages application served from `docs/`. The repository also contains Python calculation and research code and a separate Cloudflare Worker target. Running the Pages site locally does not start or deploy the Worker.

## Requirements

Check `CONTRIBUTING.md`, `package.json` and `pyproject.toml` for the current supported versions and dependencies. The documented development baseline is:

- Python 3.12 or later.
- Node.js 22 or later for JavaScript tests and browser automation.
- Git.
- An internet connection for live external reference-rate requests.
- Playwright browser binaries for end-to-end tests.

## Clone the repository

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
```

## Run the static Pages application

Python's standard library is sufficient for a local static server:

```bash
python -m http.server 8000 --directory docs
```

Open http://localhost:8000.

The site uses external reference-rate services. A local page load does not guarantee that external services are reachable. Check the source, observation date and fallback label shown by the application.

## Set up Python development

Create and activate a virtual environment:

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e .
```

Optional Worker dependencies and deployment requirements are defined by the repository's Python project configuration and Cloudflare documentation. Do not assume the Pages preview requires Worker credentials.

## Set up JavaScript and browser tests

```bash
npm install
npx playwright install chromium
```

Run the deterministic fee-engine tests:

```bash
npm run test:calc
```

Run browser end-to-end tests:

```bash
npm run test:e2e
```

## Run Python tests and evidence validation

```bash
python -m unittest discover -s tests -v
python -m src.provider_evidence
python -m compileall -q src tests scripts
```

## Working safely

- Never commit API tokens, credentials, private payout statements or unredacted customer data.
- Do not use real bank or provider credentials in local test fixtures.
- Use synthetic or appropriately anonymised test data.
- Do not treat local success as proof of production deployment.
- Do not treat passing tests as verification of provider fees, tax treatment or a live quote.

For contribution workflow and code review expectations, see [CONTRIBUTING.md](../CONTRIBUTING.md).
