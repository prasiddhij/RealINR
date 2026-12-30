# Deployment guide

## Deployment targets

REALINR has separate deployment surfaces. Always identify the target before interpreting a build or status check.

| Target | Source / configuration | What it publishes |
|---|---|---|
| GitHub Pages | `docs/` and Pages workflows under `.github/workflows/` | Static browser application |
| Local preview | Local static server | No production deployment |

## GitHub Pages

The repository README describes Pages as publishing the `docs/` directory through GitHub Actions. The daily-rate workflow also uploads and deploys a Pages artifact after refreshing the snapshot.

Before release:

1. Confirm the intended commit is on the target branch.
2. Inspect the workflow run associated with that commit.
3. Confirm build, artifact upload and deployment jobs succeeded.
4. Confirm the Pages deployment points to the intended artifact/commit.
5. Open the public URL: https://prasiddhij.github.io/RealINR/
6. Smoke-test the main calculator, reference-rate source/date, navigation, responsive layout and key browser workflows.
7. Record the deployed commit and verification time.

Repository settings must use GitHub Actions as the Pages build and deployment source when required by the workflow.

## Daily reference-rate publication

The scheduled workflow `.github/workflows/daily-rates.yml` fetches and validates the Frankfurter snapshot, tests the updater, commits a changed JSON snapshot and deploys the Pages artifact. A successful scheduled run may find no data change; that is not necessarily an error. Inspect the workflow logs and snapshot observation dates.

Do not assume a Vercel status check represents GitHub Pages production deployment. Identify the exact check provider, project and target. A failed preview build is not the same as a failed Pages production deployment.

## Rollback and incident handling

For a faulty Pages release, use the repository's established Git revert process or redeploy a known-good commit through the configured Pages workflow. Do not overwrite data snapshots or evidence history to hide a failed deployment.

After rollback, verify the public endpoint and record the incident, affected commit, reason, recovery commit and any remaining risk.

## Release evidence

A release record should include:

- repository and branch;
- commit SHA;
- deployment target;
- workflow run URL and result;
- deployed URL;
- smoke-test date and outcome;
- known limitations and rollback reference.

A merge, a green unrelated workflow or a bot comment is not proof that the intended production target was deployed.
