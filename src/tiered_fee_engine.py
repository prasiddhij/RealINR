"""Evidence-neutral tiered fee modelling for REALINR.

This engine evaluates explicitly supplied fee schedules. It does not contain
provider defaults, fetch prices, infer tax, or convert fee currencies. Every
fee must be denominated in either the invoice currency or INR; other fee
currencies are rejected until an explicit, dated conversion input is supplied.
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


def _validate_currency(currency: str, invoice_currency: str) -> str:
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
    previous = ZERO
    for index, tier in enumerate(tiers):
        if not isinstance(tier, Mapping) or "up_to" not in tier or "value" not in tier:
            raise ValueError("each tier requires up_to and value.")
        upper = dec(tier["up_to"], f"tiers[{index}].up_to")
        value = dec(tier["value"], f"tiers[{index}].value")
        if upper <= previous or value < ZERO:
            raise ValueError("tier limits must increase and values cannot be negative.")
        if invoice_amount <= upper:
            return value
        previous = upper
    last = tiers[-1]
    if last["up_to"] is not None:
        # A finite last tier is not an implicit catch-all.
        raise ValueError("the final tier must use up_to: null as an open-ended band.")
    return dec(last["value"], "final tier value")


def evaluate_fee_rule(
    rule: Mapping[str, Any], invoice_amount: Decimal, invoice_currency: str
) -> tuple[Decimal, Decimal]:
    """Return (foreign-currency fee, INR deduction) for one fee rule."""
    if not isinstance(rule, Mapping):
        raise ValueError("each fee rule must be an object.")
    kind = rule.get("kind")
    currency = _validate_currency(rule.get("currency"), invoice_currency)
    if kind not in {"fixed", "percentage", "tiered_fixed", "tiered_percentage"}:
        raise ValueError("fee kind must be fixed, percentage, tiered_fixed or tiered_percentage.")

    if kind.startswith("tiered_"):
        raw = _tier_value(rule, invoice_amount)
    else:
        raw = dec(rule.get("value"), "fee value")
    if raw < ZERO:
        raise ValueError("fee values cannot be negative.")

    if kind.endswith("percentage"):
        if raw > ONE:
            raise ValueError("percentage fee must be a fraction from 0 to 1.")
        amount = invoice_amount * raw
    else:
        amount = raw

    return (amount, ZERO) if currency == invoice_currency else (ZERO, amount)


def calculate_tiered_payout(
    invoice_amount: Any,
    reference_rate: Any,
    *,
    invoice_currency: str,
    fx_markup: Any = ZERO,
    fee_rules: Sequence[Mapping[str, Any]] = (),
    tax_inr: Any = ZERO,
) -> dict[str, Any]:
    """Calculate payout with explicit fee rules and transparent components.

    Tier thresholds and percentage fee bases use the original invoice amount.
    Invoice-currency fees are deducted before conversion. FX markup adjusts the
    reference rate. INR fees and explicit INR tax are deducted after conversion.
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
        components.append({
            "name": str(rule.get("name") or f"Fee {index + 1}"),
            "kind": rule["kind"],
            "currency": str(rule["currency"]).upper(),
            "amount": money(foreign if rule["currency"].upper() == currency else inr),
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
