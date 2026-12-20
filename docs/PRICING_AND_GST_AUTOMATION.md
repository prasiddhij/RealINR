# Daily provider-pricing and GST source monitoring

The GitHub Actions workflow `.github/workflows/daily-pricing-tax-monitor.yml` is scheduled daily at 09:15 India Standard Time and can be run manually. It checks official provider pricing and GST source pages and publishes a report at [pricing-monitor/latest.json](pricing-monitor/latest.json).

## Latest monitor result

The latest committed report is timestamped **2026-12-20 09:45 UTC**. It records seven source checks:

- Reachable: Wise receiving, Wise Business, Skydo, PayPal India and GST Council.
- Unavailable: Payoneer India (HTTP 403) and CBIC Tax Information Portal (TLS certificate verification failure).
- Content changes flagged for manual review: Wise receiving, Wise Business, PayPal India and GST Council.
- No provider fee or GST rule was automatically overwritten.

A reachable page means only that the monitor retrieved page content. A content hash change does not prove a tariff change. An unavailable page means the current check could not verify reachability; it must not be described as unchanged or fresh. The exact timestamp, hashes, excerpts and errors are recorded in the JSON report.

## What monitoring can and cannot establish

The monitor detects source availability and content changes. It does not extract a complete applicable tariff, verify an account's eligibility, identify the effective date of every fee, reconcile a provider quote, or provide legal review of a GST notification.

A changed source creates a manual-review requirement. It must not automatically change a calculator input. A reviewer must inspect the primary source, determine whether the changed content affects the exact transaction corridor and record dated evidence in `data/provider_fee_evidence.json` before a provider assumption can be promoted.

## Current calculator treatment

The structured evidence register currently marks all five provider defaults **unverified**. Public source URLs are research leads only. In particular:

- Wise and Indian Bank (SWIFT) remain excluded from a ranked recommendation until a route-specific quote and complete fee scope are available.
- Skydo's public USD fee schedule is not evidence that the current model's default is correct for every currency or route.
- Payoneer's page was unavailable to the latest monitor run, so its current tariff could not be checked by that run.
- PayPal's page was reachable but changed; the latest report requires manual review before any fee claim is updated.

See [Provider fee assumption register](PROVIDER_FEE_REGISTER.md) for the actual calculator inputs and their evidence status.

## GST review boundary

GST monitoring is not tax determination. A changed GST Council page is not automatically an effective legal amendment. Any tax-rule change requires review of the applicable notification/circular, jurisdiction, service classification, tax base and effective date. Provider GST, freelancer output GST, withholding and bank deductions must remain separate.

## Workflow and local tests

[Daily provider pricing and GST source monitor](https://github.com/prasiddhij/RealINR/actions/workflows/daily-pricing-tax-monitor.yml)

```bash
python -m unittest discover -s tests -p 'test_monitor_provider_pricing.py' -v
python scripts/monitor_provider_pricing.py
```

Monitoring evidence is an operational signal, not independent provider-price validation. Keep fee defaults unverified until the evidence and review gates in [Provider evidence and payout reconciliation](PROVIDER_EVIDENCE_RECONCILIATION.md) are satisfied.
