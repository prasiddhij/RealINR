# Deployment and operations

## GitHub Pages

The Pages workflow publishes the `docs/` directory.

1. Open repository **Settings → Pages**.
2. Set the source to **GitHub Actions**.
3. Push relevant changes to `main` or run the Pages deployment workflow manually.
4. Confirm the deployment workflow succeeds.
5. Verify the published site: [https://prasiddhij.github.io/RealINR/](https://prasiddhij.github.io/RealINR/).

The live site may lag behind an unmerged branch or a failed deployment.

## Cloudflare Worker

The Worker is deployed separately. Local commands:

```bash
npx wrangler login
uv sync
uv run pywrangler deploy
```

For automated deployment, configure the required Cloudflare account and API token as repository Actions secrets. Never commit credentials to the repository.

## Monitoring

The scheduled monitoring workflow checks the deployed Pages site and the configured reference-rate endpoint for basic availability, response structure and latency. Its reports are operational smoke checks, not an SLA or a validation of provider prices.

## Operational hygiene

- Check the Actions tab after pushes and manual deployments.
- Keep secrets in repository/environment secret storage.
- Review dependency updates and workflow permissions.
- Distinguish the deployed commit from the latest source branch.
