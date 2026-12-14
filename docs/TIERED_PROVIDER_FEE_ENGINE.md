# Tiered provider-fee engine

## Status

The additive Decimal-based engine is implemented in `src/tiered_fees.py`. It is not yet wired into the production Pages calculator or Cloudflare Worker. Existing calculator defaults and user experience remain unchanged until the legacy and new engines are reconciled.

## Schedule contract

A caller supplies a schedule with:

- Provider name and three-letter fee currency.
- Explicit evidence status: `unverified`, `public_source_reviewed` or `account_quote`.
- Ordered amount tiers. Each tier has an inclusive `up_to` amount (the last tier must use null), a fixed fee and a percentage fee.
- FX markup as a separate fraction.
- Optional explicit tax rate and tax basis (`none` or `provider_fee`).
- Optional additional INR deduction.

The engine selects one tier based on the full invoice amount. It does not accumulate progressive marginal bands. This matches common published flat tier structures; do not use it for marginal tax brackets or schedules that charge multiple bands cumulatively.

## Calculation order

1. Select tier using invoice amount and fee currency.
2. Calculate fixed and percentage provider fees in the configured fee currency.
3. Subtract provider fee from invoice amount, floored at zero.
4. Apply FX markup separately to the reference rate.
5. Convert the remaining amount to INR and round to paise (half-up).
6. Apply only the explicitly configured tax basis and rate.
7. Subtract separately supplied INR deductions and floor net payout at zero.

Tax settings are scenario inputs, not tax determinations. A tax rate must not be configured without a reviewed legal/accounting basis for the specific transaction.

## Important limitations

- No provider tariff is embedded as a verified default.
- No live quote, login, account statement or account-specific pricing schedule is fetched.
- Currency conversion spreads, receiving fees, withdrawal fees, intermediary bank charges and taxes must be represented as separate schedule components when applicable. The current generic tier schema supports a single tiered provider fee plus a separate FX markup and INR deduction; more complex corridors require an expanded schema before comparison.
- Fee currency must match the schedule. Do not silently convert a fixed fee in a different currency.
- `public_source_reviewed` means a reviewer has checked a public source, not that an account-specific quote is verified.
- `account_quote` must only be assigned after a dated account-specific quote is reviewed and its corridor scope recorded outside this calculation function.

## Run tests

```bash
python -m unittest tests.test_tiered_fees -v
python -m unittest discover -s tests -v
```

## Integration gate

Before replacing legacy calculations, add provider-specific schedule fixtures sourced from dated evidence, reconcile identical test vectors against the current frontend and Worker, add currency-specific minor-unit handling, and obtain an independent review. Do not show a provider ranking from mixed or incomplete schedules.
