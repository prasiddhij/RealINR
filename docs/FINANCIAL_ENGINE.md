# Precision financial calculation engine

## Purpose

`src/financial_engine.py` provides a deterministic Decimal-based payout calculation primitive. It is intentionally separate from the existing compatibility calculator in `src/calculations.py`, so the current Cloudflare Worker and GitHub Pages application are not silently changed by a new arithmetic implementation.

## Calculation contract

Inputs are:

- Invoice amount in the invoice currency.
- Reference exchange rate in INR per one unit of invoice currency.
- Markup as a fraction (for example, `0.01` means one percent).
- Flat fee in invoice-currency units.
- Explicit tax amount in INR.
- Additional deduction in INR.

The calculation is:

1. Subtract the flat foreign-currency fee, floored at zero.
2. Apply the reference rate after the supplied markup.
3. Round gross INR to paise using decimal `ROUND_HALF_UP`.
4. Subtract the explicitly supplied tax and INR deduction.
5. Floor the net payout at zero.

The function returns each intermediate component so a caller can explain and audit the estimate.

## Important boundaries

- Decimal values should be passed as strings or `Decimal` instances. Passing a binary float may preserve its already-rounded binary representation.
- The engine does not contain provider tariffs. All fees are explicit inputs supplied by the caller.
- The engine does not calculate GST or determine tax liability. Tax is an explicit input, and any tax rule must be separately sourced, reviewed and documented before use.
- Reference rates are not executable payment-provider quotes.
- Currency-specific minor-unit rules may differ. The current helper deliberately rounds INR outputs to two decimal places and should not be treated as a universal multi-currency rounding library.

## Verification

Run:

```bash
python -m unittest discover -s tests -v
```

The dedicated tests cover arithmetic decomposition, paise rounding, zero floors, invalid inputs, negative fees, and markup boundaries.
