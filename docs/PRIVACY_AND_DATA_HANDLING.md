# Privacy and data handling

**Scope:** the current GitHub Pages browser application. This document describes repository implementation boundaries, not a legal privacy notice or a guarantee about every third-party service.

## 1. Browser-local records

The application stores selected settings and workspace records in the browser's `localStorage`, including saved calculations, invoice tracker records, watchlists and user-configured tax/scenario settings where those modules are enabled. These records:
- remain in the current browser profile and origin;
- are not synced to a REALINR account or cloud database;
- are not automatically backed up;
- may be removed when the user clears browser site data;
- may be accessible to other people who can use the same unlocked browser profile.

Do not enter passwords, OTPs, bank credentials, full account numbers, tax identifiers, client confidential data or other sensitive financial information. Use fictional or redacted details for demonstrations.

## 2. Analytics

The page includes Google Analytics 4 using measurement ID configured in `docs/index.html`. The application code comments specify that custom REALINR visit events do not send invoice values, selected currencies, provider choices, client details, saved records or persistent user identifiers. Analytics providers may still process standard technical and usage data according to their own products, configuration and policies. Do not interpret the code comment as a guarantee that no data is processed by Google Analytics.

The app stores a small visit timestamp in localStorage to distinguish first-observed and returning visits within its configured lookback. This is a local browser value, not a REALINR account identity.

## 3. External requests

The browser contacts Frankfurter for reference-rate observations and reads the published source-monitor report. Other browser resources may be loaded from configured third-party hosts, including analytics. Those services receive ordinary network request metadata such as IP address, user agent and requested resource as part of internet communication. Review each provider's own privacy terms.

REALINR does not currently connect to provider accounts or submit transfer instructions to payment providers.

## 4. Sharing and exports

A shareable calculator URL can include the invoice amount and currency in its query string. Anyone receiving that URL can see those values. Do not place private client or transaction information in a share URL.

CSV exports and printable invoice drafts are generated in the browser. Once downloaded, copied, printed or shared, those files are outside REALINR's control. Check exports before sending them to another person.

## 5. Security and retention

- Use a current browser and keep the device profile protected.
- Do not use shared/public computers for sensitive records.
- Clear local site data if you want to remove locally stored workspace records from that browser.
- Never commit real payout statements, credentials, tokens or personal data to the repository.
- Redact evidence before any voluntary submission for fee reconciliation.

See the repository [Security Policy](../SECURITY.md). Security reports should be sent privately using the process described there.

## 6. Future changes

If authentication, cloud storage, account integrations, additional analytics events, cookies or server-side processing are introduced, update this document before release. Document the categories collected, purpose, legal basis where applicable, retention, access controls, deletion process, processors and user controls. Do not claim a feature is local-only unless the implementation has been checked.
