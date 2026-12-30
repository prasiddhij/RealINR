# Getting started

## Requirements

- Git
- Python 3
- A modern browser
- Internet access for current and historical reference-rate requests

## Run the GitHub Pages application locally

Clone the repository and serve the `docs/` directory:

```bash
git clone https://github.com/prasiddhij/RealINR.git
cd RealINR
python -m http.server 8000 --directory docs
```

Open [http://localhost:8000](http://localhost:8000).

A local static server is recommended because browser security rules can restrict some functionality when opening HTML files directly from disk.

## Run the Python tests

From the repository root:

```bash
python -m unittest discover -s tests -v
```

## Troubleshooting

- If reference-rate requests fail, check network access and the upstream API status. The payout estimator may display labelled fallback estimates.
- If historical charts cannot retrieve observations, the interface should show an availability message rather than fabricate observations.
- If invoice printing does not open, check browser pop-up permissions.
- Browser-local saved records are tied to the current browser profile and may be unavailable in another browser or device.
