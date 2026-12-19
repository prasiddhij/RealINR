## Summary

Describe the change and the problem it solves.

## Change type

- [ ] Bug fix
- [ ] Feature
- [ ] Documentation
- [ ] Refactor
- [ ] Security or reliability
- [ ] Research or data validation

## Technical details

- Affected modules/files:
- User-visible impact:
- API/data-contract impact:
- Deployment or migration impact:

## Validation evidence

- [ ] `python -m unittest discover -s tests -v`
- [ ] `python -m src.provider_evidence`
- [ ] `python -m compileall -q src tests scripts`
- [ ] JavaScript syntax checks
- [ ] `node --test tests/*.test.cjs`
- [ ] `npm run test:e2e` (when applicable)
- [ ] Relevant CI workflows passed

List exact commands run and results. Mark checks not run as not run; do not imply they passed.

## Financial and data integrity

- [ ] Financial arithmetic uses the established Decimal/fixed-point approach.
- [ ] Currency precision, rounding and fee order are documented.
- [ ] Provider assumptions remain labelled by evidence status.
- [ ] Data source, timestamp, provenance and limitations are recorded where relevant.
- [ ] No private customer data or secrets are included.

## Research claims

If this change reports empirical or quantitative results, provide dataset identity, licensing/provenance, sample dates, evaluation design, baselines, metrics, uncertainty and reproducibility instructions. Distinguish observed data from simulated scenarios.

## Documentation

- [ ] Documentation/data dictionary updated.
- [ ] Known limitations documented.
- [ ] Screenshots or sample output attached when useful.

## Related issues

Closes #
