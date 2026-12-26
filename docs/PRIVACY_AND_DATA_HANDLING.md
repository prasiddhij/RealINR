# Privacy and data handling

## Scope

This document describes the repository's documented browser-local data model and gives safe handling guidance. It is not a legal privacy notice or a claim that every browser module has undergone a complete privacy audit.

## Browser-local workspace data

Some freelancer workspace features use browser localStorage. This means the data is stored in the current browser profile on the current device. It is not, by itself, an authenticated cloud account, server-side database, cross-device sync or guaranteed backup.

Users should assume that browser data may be lost if site data is cleared, the browser profile is removed or the device becomes unavailable. Exported files may contain the information entered by the user and should be stored securely.

## Data minimisation

Do not enter or upload:

- passwords, API keys, OTPs or authentication tokens;
- full bank or payment account numbers;
- card credentials;
- unredacted payout statements or identity documents;
- sensitive personal information that is not required for a calculation.

Use fictional or appropriately anonymised examples for testing and support requests.

## Imported and exported data

Treat imported CSV files as untrusted input. Validate headers, row sizes, numeric values and expected formats. Avoid rendering raw imported strings as HTML. Before sharing an export, inspect it for personal information, account identifiers and hidden spreadsheet content.

## External services

The application may request external reference-rate data from Frankfurter and may load other configured external resources. A request to an external service can disclose normal network metadata such as IP address and request timing to that service. Review the current code and each service's privacy terms before making claims about data flows.

This document does not assert that user-entered invoice or payout data is transmitted to Frankfurter. It also does not claim that no data is ever sent to third parties. Verify each integration and network request before making a stronger statement.

## Analytics

If analytics are enabled in a deployment, document the provider, events, retention, consent/notice behaviour and data transmitted. Do not infer that a page view or returning session represents a completed payment or verified user.

## Maintainer responsibilities

- Do not request sensitive financial documents in public issues or discussions.
- Redact logs, screenshots and test fixtures.
- Keep secrets in supported secret stores, never in source control.
- Limit collection to the minimum needed for a documented purpose.
- Document retention and deletion behaviour before introducing server-side storage.
- Review privacy and security implications when adding a new external integration.

For vulnerability reporting, see [SECURITY.md](../SECURITY.md). For known storage limitations, see [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).
