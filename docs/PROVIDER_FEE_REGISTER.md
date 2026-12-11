# Provider fee assumption register

**Status: illustrative only. No live tariff verification is claimed.**

The estimator currently uses the following prototype inputs. The figures are model parameters, not representations of current provider prices.

| Method | Markup assumption | Flat-fee assumption | Additional INR deduction | Evidence status | Last verified |
|---|---:|---:|---:|---|---|
| Wise | 0.6% | 4.14 invoice-currency units | ₹0 | No dated official tariff evidence attached | Not verified |
| Skydo | 0.0% | 19 invoice-currency units | ₹0 | No dated official tariff evidence attached | Not verified |
| Payoneer | 2.0% | 0 | ₹0 | No dated official tariff evidence attached | Not verified |
| PayPal | 4.0% | 0.30 invoice-currency units | ₹0 | No dated official tariff evidence attached | Not verified |
| Indian Bank (SWIFT) | 2.0% | 15 invoice-currency units | ₹500 | No bank-specific tariff evidence attached | Not verified |

## Evidence required before describing a fee as current

For every provider and payout corridor, record:
- Official pricing URL and the date accessed.
- Sending and receiving countries, invoice currency and payout currency.
- Account/plan type and transaction category.
- Percentage fee, fixed fee, FX conversion spread and intermediary/receiving-bank deductions separately.
- Minimums, maximums, taxes and eligibility conditions.
- Exact fee basis and reviewer/review date.

A public landing page is not sufficient evidence for a corridor-specific quote. Where pricing is account-specific or dynamically quoted, retain a dated quote supplied by an authorised account holder and state its scope.

## Product behaviour

The calculator labels these values as illustrative assumptions. Users can edit them locally, but editing does not verify them. Do not imply that the lowest modelled payout cost is a recommendation. Reconcile this register with src/calculations.py and docs/app.js whenever defaults change.
