# Reproducible calculation protocol

**Purpose:** make the browser payout arithmetic independently repeatable without depending on live exchange-rate or provider services.

## Calculation boundary

The GitHub Pages estimator uses `docs/tiered-fee-engine.js`. It is a deterministic fixed-point engine based on integer arithmetic and paise rounding. The caller supplies the reference rate, FX markup, fee rules and explicit tax amount. The engine does not fetch rates, discover provider tariffs or decide tax liability.

The Python `src/financial_engine.py` is a separate Decimal-based calculation primitive. It is not the live Pages calculation path. The older `src/calculations.py` prototype and its `PLATFORMS` defaults must not be treated as the active browser schedule.

## Reproduce the browser engine tests

Requirements: Node.js with the built-in `node:test` runner.

```bash
npm run test:calc
```

The tests exercise:
- fixed, percentage and INR-denominated deductions;
- inclusive fee-tier boundaries and open-ended tiers;
- invalid fee currencies and malformed tiers;
- non-negative payout floors;
- deterministic example calculations using explicit assumptions.

The test suite uses no network calls and no live provider pricing.

## Reproduce one calculation manually

Example inputs:

| Input | Value |
|---|---:|
| Invoice amount | USD 1,000.00 |
| Reference rate | 85.00 INR/USD |
| FX markup | 1% |
| Fixed fee | USD 5.00 |
| Percentage fee | 2% of original invoice |
| INR deduction | ₹100.00 |
| Explicit tax | ₹150.71 |

The engine applies the USD fees to the invoice amount, converts the remaining amount at the marked-up reference rate, rounds monetary outputs to paise, subtracts explicit tax and INR deductions, and floors the net payout at zero. The test fixture asserts gross INR ₹82,046.25 and net INR ₹81,795.54.

## Required record for every published estimate

A reproducible estimate must retain:
1. Invoice amount and currency.
2. Reference rate, source and observation date.
3. FX markup as a fraction.
4. Every fee rule, including fee currency, type, amount and tier boundaries.
5. Explicit tax input and its rationale, or zero if not modelled.
6. Engine version / commit SHA.
7. Gross INR, each deduction, net INR and rounding convention.

The CSV export is a result export, not by itself a complete reproducibility record. Do not imply that a result can be independently reconstructed unless its inputs and rate observation are retained.

## Independent validation

The browser engine tests are the primary repeatable tests for the Pages estimator. The Python Decimal engine has its own unit tests and is intentionally separate. A future parity test should compare both engines only after matching fee/tax semantics and rounding order; superficially similar formulas are not sufficient.

A passing test suite proves implementation behaviour for the tested cases. It does not prove that an input tariff is current, route-appropriate or legally applicable.
