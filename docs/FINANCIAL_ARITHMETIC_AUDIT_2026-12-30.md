# Financial arithmetic audit — 30 December 2026

## Status

This is a source-level audit snapshot, not a declaration that every calculation path is now precision-safe. No provider assumptions or tax conclusions were changed in this review.

## Findings

### Main browser payout estimator

- `docs/tiered-fee-engine.js` uses `BigInt` fixed-point arithmetic with eight decimal places and rounds monetary outputs to INR paise using half-up rounding.
- Fee inputs, fee tiers, invoice-currency deductions, INR deductions and explicit tax are parsed as fixed-point values.
- The engine returns formatted decimal strings. This is the clearest current monetary calculation boundary in the browser code.

### Browser GST helper

- `docs/indian-forex-gst.js` also uses `BigInt` fixed-point arithmetic for the GST slabs, provider-fee basis and summation.
- `providerFeeTax()` and `calculate()` convert final paise amounts to JavaScript `Number` values. That is a display/API boundary, not an exact decimal representation; callers must not feed those values back into further monetary arithmetic without a defined conversion/rounding rule.
- Dedicated tests should assert the final paise string or integer-paise representation at the boundary, not rely on binary floating-point equality.

### Supplementary workspace

The current `docs/expansion.js` still performs financial scenario arithmetic with JavaScript `Number` in at least these places:

- Standalone GST scenario: `value * rate / 100` and `value * rate / (100 + rate)`.
- Forecast: invoice amount × invoice count × reference rate, followed by a percentage cost deduction and subtraction.
- Currency movement and correlation modules also use floating-point statistics. Those are analytical calculations rather than currency-ledger arithmetic, but displayed currency values still need an explicit formatting policy.

The standalone GST scenario and forecast are therefore not covered by the same fixed-point contract as the main estimator. Their displayed values are formatted to two decimals, but formatting at the end does not itself prove that every intermediate calculation follows a documented rounding policy.

### Python paths

- `src/financial_engine.py` uses `Decimal` and `ROUND_HALF_UP`, but the repository documentation correctly identifies it as a separate primitive, not the live Pages engine.
- `src/calculations.py` performs its core GST arithmetic with `Decimal`, but its input validators convert values through `float`, and its legacy provider assumptions are stored as floats. It is a separate prototype and must not be treated as browser parity evidence.
- No end-to-end parity claim should be made until the same semantic fixtures are run through the active browser engine and any Python implementation intended to be equivalent.

## Required follow-up

1. Define a single money representation and rounding point for every supplementary monetary result.
2. Move the standalone GST scenario and forecast monetary arithmetic to a tested fixed-point/decimal helper, or document and test a deliberate conversion boundary.
3. Add fixtures for inclusive/exclusive GST, paise half-boundaries, tiny amounts, large amounts, and 0%/100% rates.
4. Add parity fixtures only where fee ordering, tax basis and rounding semantics are genuinely identical.
5. Keep historical return/correlation calculations in floating point, but test finite inputs, zero variance and date alignment separately.
6. Run Python unit tests, Node calculation tests and the Playwright workspace suite before marking the audit complete.

## Current conclusion

The main browser estimator and GST helper have fixed-point implementations. The supplementary GST and forecast outputs remain a precision-audit gap, and Python/browser parity is not established. Track implementation under [issue #56](https://github.com/prasiddhij/RealINR/issues/56) and the broader cross-module framework under [issue #52](https://github.com/prasiddhij/RealINR/issues/52).

No illustrative provider fee, rate fallback or tax assumption was changed by this audit.
