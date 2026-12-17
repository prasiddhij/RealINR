# Live payout engine integration

## Status

The GitHub Pages provider comparison now calls the shared fixed-point JavaScript engine in `docs/tiered-fee-engine.js`. The engine uses scaled integer arithmetic and explicit paise rounding for the payout decomposition.

## Calculation sequence

For each illustrative provider assumption, the browser:

1. Reads the invoice amount, invoice currency and current reference rate.
2. Supplies the provider's configured FX markup, invoice-currency fixed fee and INR deduction as explicit fee rules.
3. Calculates a pre-tax gross payout using the shared engine.
4. Applies the existing configurable indicative GST scenario formula to that gross amount.
5. Passes the resulting tax amount explicitly back to the engine.
6. Displays applied rate, explicit tax, net INR and total cost from the engine result.

This makes the main comparison use the same arithmetic implementation as the tiered-fee workbench. It does **not** make the provider assumptions verified, determine tax liability, or turn a reference rate into an executable quote.

## Precision and rounding

- Decimal inputs are parsed into an eight-decimal fixed-point integer representation.
- INR outputs are rounded to two decimal places using half-up rounding.
- Fee components remain separated by currency.
- The engine floors net payout at zero when supplied fees and deductions exceed gross proceeds.
- Inputs remain assumptions; the engine does not infer missing fees or taxes.

## Validation

Run:

```bash
node --test tests/tiered-fee-engine.test.cjs
```

The Node test suite includes fee-rule validation, tier boundary checks, Python/JavaScript fixture parity and coverage of the five illustrative provider assumption shapes.

The Python calculation regression suite remains separate:

```bash
python -m unittest discover -s tests -v
```

A successful test run establishes software behaviour for the tested fixtures. It does not independently validate provider tariffs, GST treatment, reference-rate quality or real-world payout accuracy.
