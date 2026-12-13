# REALINR Security Advisories

This file describes how confirmed security issues are documented and disclosed for REALINR.

**There are currently no confirmed security advisories published in this repository.** This statement is not a security audit or a claim that the application is vulnerability-free.

## Where official advisories are published

For a confirmed vulnerability affecting a supported REALINR release:

1. Investigate and validate the report privately.
2. Determine affected components, versions and impact.
3. Prepare and test a fix.
4. Use GitHub's repository **Security → Advisories** workflow to create a draft security advisory.
5. Coordinate disclosure with the reporter and affected users.
6. Publish the advisory when the fix and disclosure plan are ready.

Use GitHub's official Security Advisory record for the canonical GHSA identifier, affected version ranges, patched versions, severity/CVSS, CWE, credits and references. Do not invent identifiers, severity scores, affected versions or patch versions.

## Advisory scope

Advisories may cover vulnerabilities in:

- The GitHub Pages client application.
- The Cloudflare Worker application.
- Build, CI and deployment workflows.
- Dependencies and integrations where a demonstrable vulnerability affects REALINR.

Financial-model limitations, illustrative provider fees, exchange-rate discrepancies and tax assumptions are not security vulnerabilities unless they create a demonstrable security impact.

## Advisory record template

Use this structure when preparing a verified advisory. Replace every placeholder with validated information; remove fields that do not apply.

### [GHSA-XXXX-XXXX-XXXX] — [Concise vulnerability title]

- **Status:** Draft / Published / Withdrawn
- **Severity:** To be assessed
- **CWE:** To be identified
- **Affected component:** Pages / Worker / CI-CD / Dependency
- **Affected versions:** To be verified
- **Patched versions:** To be verified
- **Reported:** YYYY-MM-DD
- **Published:** YYYY-MM-DD
- **Credit:** Reporter name or anonymous, with permission

#### Summary

Describe the vulnerability and its security impact in clear, non-speculative language.

#### Impact

Explain which users, data or systems may be affected. Distinguish demonstrated impact from theoretical possibilities.

#### Affected configurations

List the deployment surfaces, configuration conditions and version ranges confirmed to be affected.

#### Remediation

Identify the fixed version or mitigation steps. Include upgrade instructions and any required configuration changes.

#### Workarounds

Document temporary mitigations only when they have been tested.

#### References

Link to the official GitHub Security Advisory, fixing commits, relevant release notes and any applicable upstream advisories.

## Responsible disclosure

Please report suspected vulnerabilities privately as described in [SECURITY.md](../SECURITY.md). Do not publish exploit details or sensitive user data in this file, public issues or pull requests.

Security advisories must be based on verified findings. Do not create a public advisory merely to announce that a security policy or security feature has been added.
