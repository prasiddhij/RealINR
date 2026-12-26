# REALINR operations runbook

This runbook covers the GitHub Pages site and the separate Cloudflare Worker. They are independent deployment targets.

## 1. Daily FX publication

Workflow: [REALINR daily exchange-rate refresh](../.github/workflows/daily-rates.yml)

Scheduled UTC runs:
- 06:30 UTC / 12:00 IST
- 07:00 UTC / 12:30 IST
- 17:15 UTC / 22:45 IST
- 19:30 UTC / 01:00 IST (next IST day)

Manual run:
1. Open GitHub Actions in the repository.
2. Select **REALINR daily exchange-rate refresh**.
3. Choose **Run workflow** on the intended branch (production workflow targets `main`).
4. Inspect the source-fetch, JSON validation, unit-test and commit/deploy steps.
5. Confirm the resulting artifact/snapshot and Pages deployment.

If the source is unavailable or malformed, do not hand-edit a guessed rate. Preserve the last committed snapshot and its original provenance, inspect the failing log, then retry when the upstream source is available.

## 2. Inspect rate freshness

1. Open `docs/rates/latest.json` in the deployed site or repository.
2. Check `source`, `retrieved_at_utc` and the selected currency's `rate_dates[CODE]`.
3. Compare the observation date with the date displayed by the application.
4. Remember that the observation date can remain unchanged on weekends, holidays or upstream delays.

A recent retrieval timestamp with an older observation date is not necessarily a failed refresh. It can mean the latest published reference observation has not advanced.

## 3. Provider and GST source monitor

Workflow: `daily-pricing-tax-monitor.yml`.

The monitor checks official-source availability and content fingerprints. A source outage or content change creates a manual review task. It must not automatically change fee defaults or tax logic.

When a source changes:
1. Open the report at `docs/pricing-monitor/latest.json`.
2. Inspect the source URL and the changed/unavailable status.
3. Review the official page and its effective date, corridor, currency, account tier and transaction type.
4. Record evidence in the appropriate dated review and structured register.
5. Request an independent review before changing an active assumption.
6. Add/update tests for affected rules.

Do not treat HTTP reachability, a hash change or a page excerpt as a verified tariff.

## 4. GitHub Pages deployment

Workflow: `deploy-pages.yml` (confirm the current workflow filename in `.github/workflows/` if it changes).

For a release:
1. Merge the reviewed change to `main`.
2. Confirm the Pages workflow ran for that exact commit.
3. Confirm the deployment job succeeded.
4. Open the live Pages URL and perform the smoke tests in [Release checklist](RELEASE_CHECKLIST.md).

A merged commit is not proof of a successful deployment. A successful CI job is not proof that the live site renders correctly.

## 5. Cloudflare Worker deployment

The Worker in `src/worker.py` is separate from the Pages frontend. Pages deployment does not publish the Worker. Follow the repository's Wrangler/Worker configuration and the currently authorised Cloudflare deployment process. Do not claim the Worker is deployed based on a Pages workflow result.

## 6. Common incidents

| Symptom | First checks | Safe response |
|---|---|---|
| Rate label is old | Selected pair's `rate_dates`, source retrieval time, workflow run | Explain last available observation; do not invent a newer value |
| Rate request fails | Browser network error, API status/content type, timeout | Suppress estimates if no valid rate; retry later |
| Daily workflow fails | Fetch/validation/test logs and upstream availability | Keep prior snapshot with its original timestamp; fix source/schema issue |
| Provider page unavailable | Monitor report and official source | Mark current check unavailable; do not infer unchanged fees |
| Provider page changed | Fingerprint and dated official content | Manual review; never auto-overwrite fees |
| Pages deployment fails | Actions logs, artifact path, Pages settings and permissions | Fix workflow/configuration, rerun and smoke-test |
| Worker differs from Pages | Check deployment target and commit separately | Verify each target independently |

## 7. Operational evidence

For every release or incident, retain:
- repository commit SHA;
- workflow run URL and result;
- deployment URL and target;
- FX snapshot retrieval and per-pair observation dates, where relevant;
- test command/results;
- unresolved warnings and manual follow-up.

Do not put credentials, private customer data or unredacted payout records in logs or artifacts.
