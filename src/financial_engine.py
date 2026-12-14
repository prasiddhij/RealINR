"""Precision payout arithmetic for REALINR.

This module is deliberately independent of provider pricing and tax law.
Callers must supply fee assumptions and any tax amount explicitly. Decimal
inputs should be passed as strings (or Decimal instances), never binary floats
when exact decimal intent matters.
"""
from __future__ import annotations

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any

PAISE = Decimal("0.01")
ZERO = Decimal("0")
ONE = Decimal("1")


def _decimal(value: Any, field: str) -> Decimal:
    if isinstance(value, bool):
        raise ValueError(f"{field} must be a finite decimal number.")
    try:
        number = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(f"{field} must be a finite decimal number.") from None
    if not number.is_finite():
        raise ValueError(f"{field} must be a finite decimal number.")
    return number


def _non_negative(value: Any, field: str) -> Decimal:
    number = _decimal(value, field)
    if number < ZERO:
        raise ValueError(f"{field} cannot be negative.")
    return number


def _money(value: Decimal) -> Decimal:
    return value.quantize(PAISE, rounding=ROUND_HALF_UP)


def calculate_payout(
    invoice_amount: Any,
    reference_rate: Any,
    *,
    markup: Any = ZERO,
    flat_fee_foreign: Any = ZERO,
    deduction_inr: Any = ZERO,
    tax_inr: Any = ZERO,
) -> dict[str, Decimal]:
    """Return a transparent INR payout decomposition using Decimal arithmetic.

    The flat fee is denominated in the invoice currency. Markup is a fraction
    (0.01 means 1%). Tax is supplied by the caller as an explicit INR amount;
    this function does not determine tax liability or apply a tax schedule.
    """
    amount = _decimal(invoice_amount, "invoice_amount")
    rate = _decimal(reference_rate, "reference_rate")
    margin = _non_negative(markup, "markup")
    flat_fee = _non_negative(flat_fee_foreign, "flat_fee_foreign")
    deduction = _non_negative(deduction_inr, "deduction_inr")
    tax = _non_negative(tax_inr, "tax_inr")

    if amount <= ZERO:
        raise ValueError("invoice_amount must be greater than zero.")
    if rate <= ZERO:
        raise ValueError("reference_rate must be greater than zero.")
    if margin >= ONE:
        raise ValueError("markup must be less than 1 (100%).")

    fee_adjusted_foreign = max(ZERO, amount - flat_fee)
    applied_rate = rate * (ONE - margin)
    reference_gross = _money(amount * rate)
    gross_inr = _money(fee_adjusted_foreign * applied_rate)
    net_before_floor = gross_inr - _money(tax) - _money(deduction)
    net_inr = max(ZERO, _money(net_before_floor))

    return {
        "invoice_amount": amount,
        "reference_rate": rate,
        "markup": margin,
        "flat_fee_foreign": flat_fee,
        "fee_adjusted_foreign": fee_adjusted_foreign,
        "applied_rate": applied_rate,
        "reference_gross_inr": reference_gross,
        "gross_inr": gross_inr,
        "tax_inr": _money(tax),
        "deduction_inr": _money(deduction),
        "net_inr": net_inr,
        "total_cost_inr": _money(reference_gross - net_inr),
    }
