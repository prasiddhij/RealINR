"""Shared, deterministic calculation and input-validation functions for RealINR.

Provider values are demo assumptions, not verified live tariffs. Keep provenance
and review dates in docs/TECHNICAL_ARCHITECTURE.md before changing them.
"""
from math import isfinite

PLATFORMS = {
    "wise": {"name": "Wise", "markup": 0.006, "flat_fee": 4.14, "fira_inr": 0},
    "skydo": {"name": "Skydo", "markup": 0.000, "flat_fee": 19.00, "fira_inr": 0},
    "payoneer": {"name": "Payoneer", "markup": 0.020, "flat_fee": 0.00, "fira_inr": 0},
    "paypal": {"name": "PayPal", "markup": 0.040, "flat_fee": 0.30, "fira_inr": 0},
    "swift": {"name": "Indian Bank (SWIFT)", "markup": 0.020, "flat_fee": 15.00, "fira_inr": 500},
}
MAX_AMOUNT = 100_000_000


def validate_amount(value):
    try:
        amount = float(value)
    except (TypeError, ValueError):
        raise ValueError("Enter a valid invoice amount.") from None
    if not isfinite(amount) or not 0 < amount <= MAX_AMOUNT:
        raise ValueError(f"Enter an amount greater than 0 and no more than {MAX_AMOUNT:,}.")
    return amount


def validate_rate(value):
    try:
        rate = float(value)
    except (TypeError, ValueError):
        raise ValueError("Exchange rate must be numeric.") from None
    if not isfinite(rate) or rate <= 0 or rate > 1_000_000:
        raise ValueError("Exchange rate is outside the accepted range.")
    return rate


def validate_provider_assumptions(platforms=None):
    """Fail fast on malformed assumptions; this does not certify market accuracy."""
    for key, item in (platforms or PLATFORMS).items():
        markup = item.get("markup")
        flat = item.get("flat_fee")
        fira = item.get("fira_inr")
        if not isinstance(markup, (int, float)) or not isfinite(markup) or not 0 <= markup < 1:
            raise ValueError(f"{key}: markup must be between 0 (inclusive) and 1 (exclusive).")
        if not isinstance(flat, (int, float)) or not isfinite(flat) or flat < 0:
            raise ValueError(f"{key}: flat fee must be finite and non-negative.")
        if not isinstance(fira, (int, float)) or not isfinite(fira) or fira < 0:
            raise ValueError(f"{key}: INR deduction must be finite and non-negative.")
    return True


def calculate_indian_forex_gst(gross_inr):
    gross = max(0.0, float(gross_inr))
    if gross <= 100_000:
        taxable_value = max(250, 0.01 * gross)
    elif gross <= 1_000_000:
        taxable_value = 1_000 + 0.005 * (gross - 100_000)
    else:
        taxable_value = min(60_000, 5_500 + 0.001 * (gross - 1_000_000))
    return round(taxable_value * 0.18, 2)


def calculate_payouts(amount, mid_rate, platforms=None):
    amount = validate_amount(amount)
    mid_rate = validate_rate(mid_rate)
    assumptions = platforms or PLATFORMS
    validate_provider_assumptions(assumptions)
    ideal_inr = round(amount * mid_rate, 2)
    results = []
    for platform in assumptions.values():
        net_foreign = max(0.0, amount - platform["flat_fee"])
        effective_rate = mid_rate * (1 - platform["markup"])
        gross_inr = net_foreign * effective_rate
        gst_inr = calculate_indian_forex_gst(gross_inr)
        final_inr = round(max(0.0, gross_inr - gst_inr - platform["fira_inr"]), 2)
        results.append({
            "name": platform["name"], "effective_rate": effective_rate,
            "gst": gst_inr, "lost": round(max(0.0, ideal_inr - final_inr), 2),
            "final_inr": final_inr,
        })
    return ideal_inr, sorted(results, key=lambda item: item["final_inr"], reverse=True)


validate_provider_assumptions()
