# Security Policy

## Supported versions

Security fixes are applied to the latest code on the `main` branch. Older commits, forks and unreleased development branches may not receive security updates. Users should upgrade to the latest published version where a fix is available.

REALINR is an experimental financial-technology project. It provides reference-rate information and illustrative calculations; it is not a payment processor, bank, custodian, tax service or source of executable provider quotes. Do not submit real payment credentials, banking details, API secrets or other sensitive financial information through the application or issue tracker.

## Reporting a vulnerability

Please do **not** report suspected vulnerabilities in public GitHub issues, pull requests, discussions or social media.

Use GitHub's **Report a vulnerability** / private vulnerability reporting feature on this repository's **Security** tab, if it is available.

If private reporting is not enabled or available, contact the repository maintainer through the contact method listed on the maintainer's GitHub profile. In the initial message, provide only enough information to establish the issue and request a private channel. Do not publish exploit details while arranging private disclosure.

A useful report includes, where safe:

- A concise description of the affected component and the potential impact.
- The affected version, commit, deployment surface (GitHub Pages or Cloudflare Worker), and relevant environment.
- Reproduction steps or a minimal proof of concept that does not access, alter or expose another person's data.
- Any logs, screenshots or request samples with tokens, personal information and financial data removed.
- Your suggested severity and whether the issue may be actively exploited.

Do not access, modify, delete or retain data that is not yours. Do not perform denial-of-service testing, social engineering, physical attacks, or tests against third-party providers or infrastructure. Test only against systems you own or have explicit permission to assess.

## What is in scope

Please report security issues in code and configuration maintained in this repository, including:

- The GitHub Pages application and its client-side JavaScript, HTML and CSS.
- The Cloudflare Worker application and its server-side code.
- Repository workflows, build and deployment configuration.
- Dependencies and application integrations, where the issue creates a demonstrable risk to REALINR users or maintainers.

Examples of relevant findings include cross-site scripting, injection, authentication or access-control weaknesses, sensitive information exposure, unsafe handling of user-supplied files or data, dependency vulnerabilities with a demonstrable impact, and workflow or deployment permission weaknesses.

## Out of scope

The following are generally out of scope unless you can demonstrate a security impact caused by REALINR:

- Incorrect, stale or unavailable exchange-rate data.
- Differences between illustrative provider-fee assumptions and actual provider tariffs.
- Financial, tax, investment or other model assumptions that are not security vulnerabilities.
- Issues in third-party services or provider systems that are not caused by REALINR.
- Reports based solely on automated scanner output without a reproducible security impact.
- Social engineering, phishing, spam, denial-of-service, or physical attacks.

Please report a vulnerable third-party dependency if it affects REALINR, but do not test or exploit the third party's service.

## Response and coordinated disclosure

The maintainer will make a reasonable effort to acknowledge a valid report within **five business days** and to provide updates as the issue is assessed. This is a target, not a guaranteed service level.

Please allow time for investigation, a fix and a coordinated release before disclosing details publicly. The maintainer may ask for clarification or a safer reproduction. Once a fix is available, the maintainer will coordinate an appropriate public notice and credit the reporter if they wish to be credited.

Thank you for helping keep REALINR and its users safer.
