# Tiered fee modelling engine

## Status and integration boundary

`src/tiered_fee_engine.py` and `docs/tiered-fee-engine.js` are additive calculation primitives. The browser/Node implementation uses fixed-point BigInt arithmetic with eight decimal places and explicit paise rounding; its API and fixture tests are kept separate from the existing live application. It does not replace the current live payout estimator, legacy Python calculator or Cloudflare Worker. Existing provider defaults remain illustrative and unverified. No provider-specific schedule is automatically loaded or treated as verified.

## Supported fee rules

Each rule has a name, kind, currency and either a value or tier bands.

- `fixed`: fixed amount in the declared currency.
- `percentage`: fraction of the original invoice amount, e.g. `0.01` for 1%.
- `tiered_fixed`: fixed fee selected by invoice-amount bands.
- `tiered_percentage`: percentage selected by invoice-amount bands.

Tier bands use inclusive `up_to` limits, must be strictly increasing, and must end with an open-ended `{"up_to": null, ...}` band. Percentage values are fractions from zero to one. Tier selection and percentage bases use the original invoice amount.

Example user-supplied scenario (illustrative only, not a provider tariff):

```json
{
  "invoice_currency": "USD",
  "fx_markup": "0",
  "fee_rules": [
    {
      "name": "Platform fee scenario",
      "kind": "tiered_fixed",
      "currency": "USD",
      "tiers": [
        {"up_to": "2000", "value": "19"},
        {"up_to": "10000", "value": "29"},
        {"up_to": null, "value": "35"}
      ]
    },
    {
      "name": "Bank deduction scenario",
      "kind": "fixed",
      "currency": "INR",
      "value": "0"
    }
  ]
}
```

## Calculation order

1. Validate invoice amount, reference rate, currency and supplied rules.
2. Select each tier using the original invoice amount.
3. Calculate invoice-currency fixed and percentage fees.
4. Deduct invoice-currency fees from the invoice amount, floored at zero.
5. Apply the explicit FX markup to the reference rate.
6. Convert the fee-adjusted amount to INR and round gross INR to paise using ROUND_HALF_UP.
7. Deduct explicit INR fee components and explicit tax in INR.
8. Floor net payout at zero and return every fee component.

Tier percentage fees are calculated on the original invoice amount, not the amount remaining after fixed fees. This is intentional and documented for reproducibility.

## Currency and evidence controls

The engine accepts fee currencies only when they match the invoice currency or are INR. It rejects other currencies rather than silently applying an invented conversion. A future integration must supply a separately sourced, dated conversion rate and disclose its effect.

The returned `evidence_status` is `user_supplied_assumptions`. It is not an evidence verification status. A fee schedule must not be described as current, official, account-specific or verified merely because it can be evaluated.

## Verification

Run:

```bash
python -m unittest tests.test_tiered_fee_engine -v
python -m unittest discover -s tests -v
```

These tests validate arithmetic behaviour and input rejection. They do not validate provider pricing, tax treatment, remittance execution or exchange-rate accuracy.
