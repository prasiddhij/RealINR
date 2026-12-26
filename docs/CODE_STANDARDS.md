# Code standards

## Financial correctness

- Use the established fixed-point JavaScript fee engine for the browser payout path.
- Use Python `Decimal` for new Python financial calculations.
- Do not introduce binary floating-point arithmetic into money calculations.
- Make amount units, fee currency, conversion direction, fee order and rounding mode explicit.
- Keep provider charges, FX spread, intermediary deductions, taxes and bank charges separate.
- Add deterministic fixtures for tier boundaries, zero floors, invalid inputs and rounding.

## Data provenance

- Keep source URL, source observation/effective date and retrieval timestamp distinct.
- Record corridor, currency pair, payment rail, transaction type, account/plan scope and fee components where relevant.
- Preserve unknown or unavailable fields as unknown. Do not invent values.
- Never promote a provider assumption because a URL is reachable or a monitor detects no page change.
- Do not mix simulated scenarios, historical market observations and realised payout evidence.

## External inputs and resilience

- Validate HTTP status, content type, payload shape, required fields, value ranges and dates.
- Set bounded network timeouts.
- Handle unavailable sources explicitly.
- Keep demonstration fallback data visibly labelled and separate from current observations.
- Avoid unbounded retry loops and silent data substitution.

## JavaScript and browser code

- Keep calculation logic separate from UI rendering and event orchestration.
- Prefer small, testable functions with explicit inputs and outputs.
- Preserve accessibility semantics, keyboard operation and responsive behaviour.
- Avoid unsafe HTML insertion for user-supplied content.
- Validate and sanitise imported CSV data before rendering or exporting it.

## Python code

- Add type annotations to new shared functions.
- Keep I/O at clear boundaries and isolate pure calculation logic.
- Use deterministic tests and fixtures.
- Avoid coupling core calculations to network calls or environment-specific configuration.

## Documentation and review

- Update the relevant methodology, data dictionary and limitation documents when behaviour or data contracts change.
- State which tests were actually run.
- Describe user-visible effects, deployment target and rollback implications in pull requests.
- Do not claim independent review, real payout reconciliation, tax compliance or verified provider pricing without supporting evidence.

These standards complement, and do not replace, the repository's [contribution guidelines](../CONTRIBUTING.md).
