# Daily provider-pricing and GST monitoring

REALINR now checks official source pages every day through GitHub Actions.

## Schedule

- Daily at 09:15 India Standard Time.
- Manual rerun is available from the GitHub Actions workflow.

## Sources checked

- Wise India receiving and business pricing pages.
- Skydo official pricing.
- Payoneer India pricing.
- PayPal India merchant fees.
- CBIC Tax Information Portal.
- GST Council website.

The monitor stores the latest check time, HTTP content fingerprint, source availability, a short page excerpt and whether a page changed since the previous successful check. The report is published at [pricing-monitor/latest.json](pricing-monitor/latest.json).

## What happens when a source changes?

A changed source is flagged for review. A page fingerprint alone cannot establish a fee amendment: websites can change navigation, layout, marketing copy or unrelated content. Similarly, a GST Council recommendation or a changed portal page is not automatically an effective legal notification.

REALINR must validate the exact tariff or legal notification, fee currency, route, account eligibility, tax base and effective date before changing calculation defaults. This prevents a daily scraper from silently inserting an incorrect fee or tax rate.

## Current calculator treatment

- **Wise:** excluded from provider ranking until a live, route-specific fee quote is supplied. Conversion fees vary by currency; Wise states GST applies to its fees.
- **Skydo:** published USD tiers and 18% GST on the transaction fee are modelled. Non-USD tiers remain illustrative.
- **Payoneer:** a 2% withdrawal scenario is shown only as an illustration within the published 1–4% range; exact account fees vary.
- **PayPal:** published 4.40% international commercial receipt fee and supported currency fixed fees are modelled. Conversion spread is excluded and must be quoted separately.
- **Indian Bank (SWIFT):** excluded from ranking until the bank, account tariff, remittance route and charge option are specified.

## Important tax distinction

GST is not a daily market rate. REALINR monitors official GST sources daily, but only a published notification/circular with an applicable scope and effective date can justify a tax-rule update. Provider GST, freelancer output GST, withholding and bank deductions remain separate items.

## Workflow

[Daily provider pricing and GST source monitor](https://github.com/prasiddhij/RealINR/actions/workflows/daily-pricing-tax-monitor.yml)


## Provider freshness dashboard and audit history

The website now includes a provider-by-provider source freshness panel and a recent monitoring audit table. The monitor retains up to 90 daily snapshots in `docs/pricing-monitor/history.json`, alongside the latest detailed report in `latest.json`.

Each source record distinguishes the time it was checked from its last successful check. If a source is blocked or unavailable, REALINR preserves the prior successful timestamp and marks the current check unavailable; it does not present the old result as fresh. Wise has separate personal receiving and business pricing source checks. Payoneer and PayPal may reject automated requests, in which case the dashboard explicitly reports the limitation. SWIFT is shown as quote-required because there is no single universal tariff.

The dashboard's “source reachable” state is not a verified live quote or proof that a published fee is unchanged for every customer. The current audit log records monitoring outcomes and content changes, not a history of independently approved fee amendments. Provider fee and GST defaults remain protected from automatic overwrites.
