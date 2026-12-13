# Security

## Reporting vulnerabilities

Read the repository [SECURITY.md](../../SECURITY.md) before reporting a suspected vulnerability. Do not post exploit details, credentials, personal data or financial information in public issues.

Test only systems you own or are explicitly authorised to assess. Do not perform denial-of-service testing or probe third-party provider infrastructure.

## Security advisory status

The repository's [security advisory register](../../SECURITY_ADVISORIES.md) currently states that there are no confirmed advisories published. This is not a security audit and does not mean the application is vulnerability-free.

A GitHub Security Advisory should be created only for a confirmed vulnerability, with verified affected versions, impact, severity and remediation. Do not fabricate GHSA identifiers or severity ratings.

## Data handling

- Do not enter banking credentials, payment secrets or other sensitive financial information.
- Browser-local invoice and calculation records remain in the current browser profile and are not synced or backed up.
- Treat user-supplied CSV files as untrusted input.
- Never commit API tokens or deployment credentials.
