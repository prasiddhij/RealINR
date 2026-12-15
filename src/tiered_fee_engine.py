"""Evidence-neutral tiered fee modelling for REALINR.

Evaluates explicit user-supplied schedules only. It does not fetch provider
prices, infer tax, or convert fee currencies. Fees must be in the invoice
currency or INR; other currencies require an explicit conversion input.
"""
from __future__ import annotations

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any, Mapping, Sequence

CENT = Decimal("0.01")
ZERO = Decimal("0")
ONE = Decimal("1")


def dec(value: Any, field: str) -> Decimal:
    if isinstance(value, bool):
        raise ValueError(f"{field} must be a finite decimal.")
    try:
        result = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(f"{field} must be a finite decimal.") from None
    if not result.is_finite():
        raise ValueError(f"{field} must be a finite decimal.")
    return result


def money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def _validate_currency(currency: Any, invoice_currency: str) -> str:
    if not isinstance(currency, str) or not currency.strip():
        raise ValueError("fee currency must be a non-empty currency code.")
    code = currency.strip().upper()
    if code not in {invoice_currency, "INR"}:
        raise ValueError(
            f"Unsupported fee currency {code}; provide an explicit conversion "
            "before evaluating this schedule."
        )
    return code


def _tier_value(rule: Mapping[str, Any], invoice_amount: Decimal) -> Decimal:
    tiers = rule.get("tiers")
    if not isinstance(tiers, list) or not tiers:
        raise ValueError("tiered fee rules require a non-empty tiers list.")
    parsed = []
    previous = ZERO
    for index, tier in enumerate(tiers):
        if not isinstance(tier, Mapping) or "up_to" not in tier or "value" not in tier:
            raise ValueError("each tier requires up_to and value.")
        upper_raw = tier["up_to"]
        upper = None if upper_raw is None else dec(upper_raw, f"tiers[{index}].up_to")
        value = dec(tier["value"], f"tiers[{index}].value")
        if value < ZERO:
            raise ValueError("tier values cannot be negative.")
        if upper is None:
            if index != len(tiers) - 1:
                raise ValueError("only the final tier may use up_to: null.")
        elif upper <= previous:
            raise ValueError("tier limits must increase.")
        else:
            previous = upper
        parsed.append((upper, value))
    if parsed[-1][0] is not None:
        raise ValueError("the final tier must use up_to: null as an open-ended band.")
    for upper, value in parsed:
        if upper is None or invoice_amount <= upper:
            return value
    raise AssertionError("validated tier schedule did not select a tier")


def evaluate_fee_rule(
    rule: Mapping[str, Any], invoice_amount: Decimal, invoice_currency: str
) -> tuple[Decimal, Decimal]:
    """Return (invoice-currency fee, INR deduction) for one fee rule."""
    if not isinstance(rule, Mapping):
        raise ValueError("each fee rule must be an object.")
    kind = rule.get("kind")
    currency = _validate_currency(rule.get("currency"), invoice_currency)
    if kind not in {"fixed", "percentage", "tiered_fixed", "tiered_percentage"}:
        raise ValueError("fee kind must be fixed, percentage, tiered_fixed or tiered_percentage.")
    if kind.endswith("percentage") and currency == "INR":
        raise ValueError("percentage fees must be denominated in the invoice currency.")
    raw = _tier_value(rule, invoice_amount) if kind.startswith("tiered_") else dec(rule.get("value"), "fee value")
    if raw < ZERO:
        raise ValueError("fee values cannot be negative.")
    if kind.endswith("percentage"):
        if raw > ONE:
            raise ValueError("percentage fee must be a fraction from 0 to 1.")
        fee_amount = invoice_amount * raw
    else:
        fee_amount = raw
    return (fee_amount, ZERO) if currency == invoice_currency else (ZERO, fee_amount)


def calculate_tiered_payout(
    invoice_amount: Any,
    reference_rate: Any,
    *,
    invoice_currency: str,
    fx_markup: Any = ZERO,
    fee_rules: Sequence[Mapping[str, Any]] = (),
    tax_inr: Any = ZERO,
) -> dict[str, Any]:
    """Calculate a transparent payout from explicit fee and tax assumptions.

    Tier thresholds and percentage-fee bases use the original invoice amount.
    Invoice-currency fees are deducted before conversion. FX markup adjusts
    the reference rate. INR fees and explicit INR tax are deducted afterwards.
    """
    amount = dec(invoice_amount, "invoice_amount")
    rate = dec(reference_rate, "reference_rate")
    markup = dec(fx_markup, "fx_markup")
    tax = dec(tax_inr, "tax_inr")
    if amount <= ZERO or rate <= ZERO:
        raise ValueError("invoice amount and reference rate must be positive.")
    if markup < ZERO or markup >= ONE:
        raise ValueError("fx_markup must be from 0 inclusive to 1 exclusive.")
    if tax < ZERO:
        raise ValueError("tax_inr cannot be negative.")
    if not isinstance(invoice_currency, str) or not invoice_currency.strip():
        raise ValueError("invoice_currency must be a currency code.")
    currency = invoice_currency.strip().upper()
    if currency == "INR":
        raise ValueError("invoice_currency must be a foreign currency for INR payout modelling.")
    if not isinstance(fee_rules, Sequence) or isinstance(fee_rules, (str, bytes)):
        raise ValueError("fee_rules must be a sequence of fee-rule objects.")

    foreign_fees = ZERO
    inr_fees = ZERO
    components = []
    for index, rule in enumerate(fee_rules):
        foreign, inr = evaluate_fee_rule(rule, amount, currency)
        foreign_fees += foreign
        inr_fees += inr
        fee_currency = _validate_currency(rule.get("currency"), currency)
        components.append({
            "name": str(rule.get("name") or f"Fee {index + 1}"),
            "kind": rule["kind"],
            "currency": fee_currency,
            "amount": money(foreign if fee_currency == currency else inr),
        })

    fee_adjusted = max(ZERO, amount - foreign_fees)
    applied_rate = rate * (ONE - markup)
    reference_gross = money(amount * rate)
    gross = money(fee_adjusted * applied_rate)
    tax_amount = money(tax)
    inr_fee_amount = money(inr_fees)
    net = max(ZERO, money(gross - tax_amount - inr_fee_amount))
    return {
        "invoice_currency": currency,
        "payout_currency": "INR",
        "invoice_amount": amount,
        "reference_rate": rate,
        "fx_markup": markup,
        "applied_rate": applied_rate,
        "reference_gross_inr": reference_gross,
        "invoice_currency_fees": money(foreign_fees),
        "fee_adjusted_invoice_amount": money(fee_adjusted),
        "gross_inr": gross,
        "inr_fee_deductions": inr_fee_amount,
        "explicit_tax_inr": tax_amount,
        "net_inr": net,
        "total_cost_inr": money(reference_gross - net),
        "fee_components": components,
        "evidence_status": "user_supplied_assumptions",
    }
