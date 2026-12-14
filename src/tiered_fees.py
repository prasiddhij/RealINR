"""Configurable tiered provider-fee calculation for REALINR.

This module evaluates supplied fee schedules. It does not fetch tariffs, infer
account eligibility, calculate tax liability, or certify that a schedule is
current. Callers must supply an explicit evidence status and tax treatment.
"""
from __future__ import annotations

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any

PAISE = Decimal("0.01")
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
    return value.quantize(PAISE, rounding=ROUND_HALF_UP)


def validate_schedule(schedule: dict) -> None:
    if not isinstance(schedule, dict):
        raise ValueError("schedule must be an object.")
    if not isinstance(schedule.get("provider"), str) or not schedule["provider"].strip():
        raise ValueError("provider is required.")
    currency = schedule.get("fee_currency")
    if not isinstance(currency, str) or len(currency) != 3 or not currency.isalpha():
        raise ValueError("fee_currency must be a three-letter currency code.")
    if schedule.get("evidence_status") not in {"unverified", "public_source_reviewed", "account_quote"}:
        raise ValueError("evidence_status must be explicit.")
    tiers = schedule.get("tiers")
    if not isinstance(tiers, list) or not tiers:
        raise ValueError("at least one fee tier is required.")
    previous = ZERO
    for index, tier in enumerate(tiers):
        upper = tier.get("up_to")
        if upper is not None:
            upper = dec(upper, f"tiers[{index}].up_to")
            if upper <= previous:
                raise ValueError("tier upper bounds must be strictly increasing.")
            previous = upper
        elif index != len(tiers) - 1:
            raise ValueError("only the final tier may have an unlimited upper bound.")
        fixed = dec(tier.get("fixed_fee", "0"), f"tiers[{index}].fixed_fee")
        pct = dec(tier.get("percentage", "0"), f"tiers[{index}].percentage")
        if fixed < ZERO or pct < ZERO or pct >= ONE:
            raise ValueError("tier fees must be non-negative and percentage must be below 1.")
    if tiers[-1].get("up_to") is not None:
        raise ValueError("the final tier must have up_to=null.")
    markup = dec(schedule.get("fx_markup", "0"), "fx_markup")
    if markup < ZERO or markup >= ONE:
        raise ValueError("fx_markup must be between 0 and 1.")
    for field in ("deduction_inr", "tax_rate"):
        value = dec(schedule.get(field, "0"), field)
        if value < ZERO or (field == "tax_rate" and value >= ONE):
            raise ValueError(f"{field} is outside the accepted range.")
    tax_basis = schedule.get("tax_basis", "none")
    if tax_basis not in {"none", "provider_fee"}:
        raise ValueError("tax_basis must be 'none' or 'provider_fee'.")


def calculate_tiered_payout(
    invoice_amount: Any,
    reference_rate: Any,
    schedule: dict,
) -> dict[str, Any]:
    """Calculate a tier-selected fee and transparent INR payout components.

    Tiers are selected by the total invoice amount, not marginally accumulated.
    Percentage and fixed fees are both charged in fee_currency. FX markup is
    applied to the remaining foreign-currency amount. Tax, if configured,
    applies only to provider_fee and is an explicit scenario input in schedule.
    """
    validate_schedule(schedule)
    amount = dec(invoice_amount, "invoice_amount")
    rate = dec(reference_rate, "reference_rate")
    if amount <= ZERO or rate <= ZERO:
        raise ValueError("invoice_amount and reference_rate must be greater than zero.")

    chosen = None
    for tier in schedule["tiers"]:
        upper = tier.get("up_to")
        if upper is None or amount <= dec(upper, "tier.up_to"):
            chosen = tier
            break
    assert chosen is not None

    fixed = dec(chosen.get("fixed_fee", "0"), "fixed_fee")
    pct = dec(chosen.get("percentage", "0"), "percentage")
    percentage_fee = amount * pct
    provider_fee = fixed + percentage_fee
    remaining = max(ZERO, amount - provider_fee)
    markup = dec(schedule.get("fx_markup", "0"), "fx_markup")
    applied_rate = rate * (ONE - markup)
    gross_inr = money(remaining * applied_rate)
    reference_gross = money(amount * rate)
    tax_rate = dec(schedule.get("tax_rate", "0"), "tax_rate")
    tax_base = provider_fee if schedule.get("tax_basis", "none") == "provider_fee" else ZERO
    tax_foreign = tax_base * tax_rate
    tax_inr = money(tax_foreign * rate)
    deduction = money(dec(schedule.get("deduction_inr", "0"), "deduction_inr"))
    net = max(ZERO, money(gross_inr - tax_inr - deduction))
    return {
        "provider": schedule["provider"],
        "fee_currency": schedule["fee_currency"].upper(),
        "evidence_status": schedule["evidence_status"],
        "selected_tier": {
            "up_to": chosen.get("up_to"),
            "fixed_fee": fixed,
            "percentage": pct,
        },
        "invoice_amount": amount,
        "provider_fixed_fee": fixed,
        "provider_percentage_fee": percentage_fee,
        "provider_fee_total": provider_fee,
        "foreign_amount_after_provider_fee": remaining,
        "fx_markup": markup,
        "applied_rate": applied_rate,
        "reference_gross_inr": reference_gross,
        "gross_inr_before_tax_and_deductions": gross_inr,
        "tax_rate": tax_rate,
        "tax_basis": schedule.get("tax_basis", "none"),
        "tax_inr": tax_inr,
        "deduction_inr": deduction,
        "net_inr": net,
        "total_cost_inr": money(reference_gross - net),
    }
