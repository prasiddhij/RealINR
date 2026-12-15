# Tiered fee modelling engine

## Status and integration boundary

`src/tiered_fee_engine.py` is an additive calculation primitive. It does not replace the current live payout estimator, legacy Python calculator, or Cloudflare Worker. The existing provider defaults remain illustrative and unverified. No provider-specific schedule is automatically loaded or treated as verified.

## Supported fee rules

Every fee rule has a name, a kind, a currency and either a value or tiers.

- `fixed`: fixed amount in the declared currency.
- `percentage`: fraction of the original invoice amount, e.g. `0.01` for 1%.
- `tiered_fixed`: fixed fee selected by invoice-amount bands.
- `tiered_percentage`: percentage selected by invoice-amount bands.

Example user-supplied scenario:

```json
{
  "invoice_currency": "USD",
  "fx_markup": "0",
  "fee_rules": [
    {
      "name": "Illustrative platform charge",
      "kind": "tiered_fixed",
      "currency": "USD",
      "tiers": [
        {"up_to": "2000", "value": "19"},
        {"up_to": "10000", "value": "29"},
        {"up_to": null, "value": "0.003"}
      ]
    },
    {
      "name": "Illustrative INR deduction",
      "kind": "fixed",
      "currency": "INR",
      "value": "0"
    }
  ]
}
```

The example above is a schema illustration only; do not copy it as a provider tariff. For a tiered percentage rule, use `kind: tiered_percentage` and ensure every tier value is a fraction from zero to one.

## Calculation order

1. Validate the invoice amount, reference rate, currency and supplied rules.
2. Select each tier using the original invoice amount; upper bounds are inclusive.
3. Calculate invoice-currency fixed and percentage fees.
4. Deduct invoice-currency fees from the invoice amount, with a zero floor.
5. Apply the explicit FX markup to the reference rate.
6. Convert the fee-adjusted amount to INR and round gross INR to paise using ROUND_HALF_UP.
7. Deduct explicit INR fee components and explicit tax in INR.
8. Floor net payout at zero and return every fee component.

Tier percentage fees are calculated on the original invoice amount, not the amount remaining after fixed fees. This is intentional and documented so that results are reproducible.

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
