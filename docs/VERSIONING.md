# Versioning and compatibility policy

## Current release model

The repository's package metadata and release workflows are the source of truth for executable package versions and release automation. This document describes a proposed compatibility discipline for REALINR's application, data formats and documentation; it does not claim that every component currently has an independently versioned release.

## What should be versioned

Version changes should be considered separately for:

- the overall application release;
- calculation-engine contracts;
- provider evidence schema;
- FX snapshot schema;
- any future public API;
- exported data formats.

A change to one does not automatically imply that all others changed.

## Compatibility expectations

- **Patch:** backward-compatible fixes that do not intentionally change documented input/output contracts.
- **Minor:** backward-compatible features or optional fields.
- **Major:** breaking changes to documented calculation, data or integration contracts.

If the project has not yet adopted formal release tags for a component, describe its version as unversioned rather than inventing a release number.

## Data schema changes

For JSON or CSV contract changes:

1. Update the data dictionary and schema documentation.
2. Add fixtures for old and new formats where migration is needed.
3. Define whether readers accept the previous format.
4. Document defaulting and missing-field behaviour.
5. Preserve provenance and historical evidence.
6. Test import/export compatibility.

## Calculation changes

A calculation change must identify the old and new fee order, currency basis, rounding behaviour and impact on representative fixtures. Record the calculation engine version or commit SHA with reproducibility evidence. Never silently rewrite historical results as if they used the new engine.

## Deprecation

Document the affected interface, replacement, migration steps and earliest removal release. Avoid removing an integration or data field without checking its consumers and tests.
