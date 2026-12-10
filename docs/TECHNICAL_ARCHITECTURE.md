# RealINR technical architecture and assumption register

## System overview

RealINR has two independently deployed front ends that intentionally share the same product assumptions:

1. **GitHub Pages** serves `docs/index.html`, `docs/style.css` and `docs/app.js`. The browser validates the invoice input, renders an immediate estimate using a labelled fallback rate, then requests a reference rate from Frankfurter.
2. **Cloudflare Workers** runs the Flask-compatible Python application in `src/worker.py`. The Worker renders the comparison server-side and fetches the Frankfurter reference rate through the Workers runtime.
3. **Calculation core** lives in `src/calculations.py`. It validates invoice amounts, exchange rates and provider assumption shapes, then calculates GST estimates and sorted payouts. Unit tests in `tests/test_calculations.py` exercise this deterministic layer.

```mermaid
flowchart TD
  A[Browser] --> B[GitHub Pages: docs]
  A --> C[Cloudflare Worker: Flask adapter]
  B --> D[Frankfurter API]
  C --> D
  C --> E[Shared Python calculation core]
  E --> F[Input and assumption validation]
  G[Unit tests] --> E
```

## Calculation flow

- Validate invoice amount: finite numeric value, greater than zero, no more than ₹-equivalent source amount limit of 100,000,000 units.
- Validate reference rate: finite, positive and within a defensive upper bound.
- For each provider assumption: subtract the illustrative flat fee in source currency, apply the illustrative markup to the reference rate, calculate the gross INR estimate, apply the project's indicative GST formula and subtract any configured INR deduction.
- Clamp net payout at zero and sort methods by estimated payout.

The GST function is a software implementation of the prototype's supplied tiers. It is not a legal interpretation or tax determination.

## Exchange-rate data and failure policy

Frankfurter is used as a reference-rate source, not as a provider execution quote. The response must contain a positive finite `rates.INR` value. Non-success HTTP responses, malformed JSON, missing fields, invalid values and network failures fall back to a labelled static estimate. Fallback rates are demonstration values and are not suitable for settlement or financial decisions.

## Provider assumption register

The current demo assumptions are maintained in `src/calculations.py` and mirrored in `docs/app.js`:

| Method | Markup assumption | Flat fee assumption | Additional INR deduction |
|---|---:|---:|---:|
| Wise | 0.6% | 4.14 source-currency units | 0 |
| Skydo | 0% | 19 source-currency units | 0 |
| Payoneer | 2% | 0 | 0 |
| PayPal | 4% | 0.30 source-currency units | 0 |
| Indian Bank (SWIFT) | 2% | 15 source-currency units | 500 |

**Validation finding:** these values are structurally validated (finite, non-negative fees and a markup from 0% inclusive to below 100%). They are not verified current provider tariffs. Provider pricing varies by account, corridor, currency, payment method, plan and date. No provider-specific fee should be represented as current or guaranteed until supported by a dated official pricing source and the relevant transaction context. The current values remain illustrative placeholders.

Before changing an assumption, record the official source URL, access/review date, currency/corridor, account or plan context, fee basis, and whether the fee is fixed or percentage-based. If that evidence is unavailable, retain an explicit illustrative label rather than asserting accuracy.

## Error handling and API boundaries

- Keep exchange-rate transport separate from deterministic payout calculations.
- Treat network, HTTP, JSON and schema errors as rate-source failures; never accept an invalid rate.
- Preserve a working estimate with a visible fallback warning when possible.
- Do not silently interpret malformed invoice input as a successful user calculation.
- Do not expose credentials in browser code. The public Frankfurter endpoint currently requires no application secret.
- The browser client ignores stale rate responses when the selected currency changes while a request is in flight.

## Test strategy

Run the deterministic Python suite with:

```bash
python -m unittest discover -s tests -v
```

Tests cover amount/rate validation, provider assumption shape, GST tier boundaries, payout ordering and non-negative output. These tests validate implementation behaviour, not the factual accuracy of provider tariffs or tax treatment.

## Deployment

GitHub Pages deploys the static `docs/` directory. Cloudflare deploys `src/worker.py` and its Python dependencies via Wrangler/pywrangler. The two targets are separate deployments; a successful Pages workflow does not prove that the Cloudflare Worker has deployed.
