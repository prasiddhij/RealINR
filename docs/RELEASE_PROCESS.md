# REALINR release process

This document defines the evidence required before publishing a tagged release. A release is not production-ready merely because a deployment succeeded.

## 1. Prepare the release

- Confirm the intended changes are merged into `main`.
- Review open issues and known limitations.
- Update the version and release notes consistently.
- Check that documentation, data dictionaries and examples match the code.
- Identify whether the release changes financial calculations, public APIs, persisted data or deployment configuration.

## 2. Run validation

From a clean checkout of the exact release commit:

```bash
python -m unittest discover -s tests -v
python -m src.provider_evidence
python -m compileall -q src tests scripts
node --test tests/*.test.cjs
npm run test:e2e
```

Also run the JavaScript syntax checks and inspect the relevant GitHub Actions workflows. Record any check that is not applicable or could not be run. Do not describe it as passing.

## 3. Review evidence boundaries

Before publishing:

- Confirm provider prices are marked verified only when dated, corridor-specific and supported by suitable evidence.
- Keep reference FX rates separate from executable payout quotes.
- Keep provider charges, FX conversion costs, taxes and intermediary deductions distinct.
- Label simulated, empirical and user-supplied results separately.
- For research claims, retain the dataset identity/hash, source, retrieval timestamp, sample period, evaluation design, benchmarks, metrics and limitations.
- Do not present software tests as proof of tax, pricing or market-model correctness.

## 4. Verify deployments

GitHub Pages is the documented public deployment surface. Verify it against the exact release commit. Legacy worker files are not evidence of a separate current production deployment.

- Confirm the workflow completed for the exact release commit.
- Open the deployed application and smoke-test its principal user journeys.
- Check browser console/network errors and fallback behaviour.
- Confirm no secrets or private test data are exposed.
- Record the deployment URL, commit SHA and verification date in the release notes.

## 5. Publish

1. Create a GitHub Release from the reviewed commit.
2. Use a semantic version tag where appropriate (for example, `v1.1.0`).
3. Summarise user-visible changes, technical changes and breaking changes.
4. Include validation evidence and known limitations.
5. Link the relevant documentation and deployment verification.

## Rollback

If a release causes a material defect, document the affected version and impact, disable or revert the faulty deployment using the relevant platform workflow, and publish a corrective release. Preserve logs and evidence needed to understand the incident without retaining personal financial data.

## Release record template

- Version:
- Commit SHA:
- Release date:
- Python test result:
- Evidence-register validation:
- JavaScript/browser test result:
- GitHub Pages deployment:
- Legacy worker deployment (only if explicitly restored as a supported release target):
- Known limitations:
- Reviewer:
