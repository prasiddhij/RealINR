# Payout calculation methodology

**Scope:** the GitHub Pages estimator's deterministic browser engine in `docs/tiered-fee-engine.js`, called by `docs/app.js`.

**Important:** outputs are estimates from reference rates and model inputs. They are not provider quotes, guaranteed credits, tax determinations or financial advice.

## 1. Inputs and units

The engine accepts:
- `invoice_amount`: positive amount in the invoice currency.
- `reference_rate`: INR per one unit of invoice currency.
- `invoice_currency`: foreign currency code; INR is not accepted as the invoice currency.
- `fx_markup`: decimal fraction from 0 inclusive to less than 1. For example, `0.01` means 1%.
- `fee_rules`: optional array of fixed or percentage fee rules, denominated either in the invoice currency or INR.
- `tax_inr`: explicit non-negative INR amount. The engine does not infer legal tax liability.

Supported rule kinds are `fixed`, `percentage`, `tiered_fixed` and `tiered_percentage`. Percentage fees are fractions between zero and one and must be denominated in the invoice currency. Fixed INR deductions are represented as INR-denominated fixed rules.

## 2. Calculation sequence

Let:
- (A) = invoice amount in foreign currency.
- (R) = reference rate in INR per foreign-currency unit.
- (m) = FX markup fraction.
- (F) = sum of invoice-currency fees.
- (D) = sum of fixed INR deductions.
- (T) = explicit tax amount in INR.

The engine applies:

1. Evaluate each fee rule against the original invoice amount. Percentage rules are calculated on (A); tiered rules select the first upper bound that contains (A), with the upper bound inclusive.
2. Compute fee-adjusted invoice amount: (A' = \max(A-F,0)).
3. Compute applied rate: (R' = R(1-m)).
4. Compute gross payout: (G = \operatorname{round}_{0.01}(A'R')).
5. Compute net payout: (N = \max(G-T-D,0)).

The engine returns intermediate fields including reference gross, invoice-currency fees, fee-adjusted amount, applied rate, gross INR, INR deductions, explicit tax, net INR and total modelled cost.

## 3. Rounding and validation

The JavaScript engine uses fixed-point BigInt arithmetic with eight decimal places internally and rounds INR monetary outputs to paise using half-up rounding. It rejects non-finite or malformed decimals, unsupported fee currencies, negative fees, invalid fee tiers, non-positive amounts/rates and invalid markup values.

Fee currencies must match the invoice currency or be INR. The engine does not perform implicit conversion of a fee denominated in a third currency. Convert it explicitly before supplying the rule, recording the conversion rate and timestamp outside the engine.

## 4. Important distinction: engine versus UI tax scenario

The calculation engine accepts `tax_inr` as an explicit amount and does not calculate GST. The browser UI in `docs/app.js` currently constructs an indicative tax scenario using the configured service-tax mode/rate and provider-fee tax-rate input, with a provider-specific Skydo fee-tax assumption. This UI scenario is configurable and is not a legal tax conclusion. See [GST methodology](GST_METHODOLOGY.md).

The browser UI's provider definitions are in `docs/app.js`. Some methods are deliberately marked not rankable or require a live quote. Do not infer that all five methods have comparable, verified pricing.

## 5. Reproducible example

Given:
- Invoice amount: USD 1,000
- Reference rate: ₹85 per USD
- FX markup: 1%
- Invoice-currency fixed fee: USD 5
- Invoice-currency percentage fee: 2%
- INR deduction: ₹100
- Explicit tax: ₹150.71

The fee rules are evaluated against the original USD 1,000 amount: USD 5 + USD 20. The adjusted amount is USD 975. The applied rate is ₹84.15/USD. Gross payout is ₹82,046.25 and net payout is ₹81,795.54.

This is a deterministic example of the engine, not a provider quote or a claim about a real transaction.

## 6. Test the calculation contract

Run:
```bash
npm run test:calc
```

The tests cover deterministic arithmetic and validation cases. They do not verify current provider tariffs, FX execution prices, GST law, real payout outcomes or user savings. See [Calculation reproducibility](CALCULATION_REPRODUCIBILITY.md) for the full protocol.
