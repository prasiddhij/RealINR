"""Deterministic REALINR calculation engine using Decimal and a shared contract."""
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP, getcontext
import json
from pathlib import Path

getcontext().prec = 28
CONTRACT_PATH = Path(__file__).resolve().parents[1] / "docs" / "calculation-contract.json"
CONTRACT = json.loads(CONTRACT_PATH.read_text(encoding="utf-8"))
PAISE = Decimal("0.01")
ZERO = Decimal("0")
MAX_AMOUNT = Decimal("100000000")

def D(value):
    try:
        result = value if isinstance(value, Decimal) else Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError("Value must be a valid decimal number.") from None
    if not result.is_finite():
        raise ValueError("Value must be finite.")
    return result

def money(value):
    return D(value).quantize(PAISE, rounding=ROUND_HALF_UP)

PLATFORMS = {
 "wise":{"name":"Wise","markup":D("0.006"),"flat_fee":D("4.14"),"fira_inr":D("0")},
 "skydo":{"name":"Skydo","markup":D("0.000"),"flat_fee":D("19.00"),"fira_inr":D("0")},
 "payoneer":{"name":"Payoneer","markup":D("0.020"),"flat_fee":D("0.00"),"fira_inr":D("0")},
 "paypal":{"name":"PayPal","markup":D("0.040"),"flat_fee":D("0.30"),"fira_inr":D("0")},
 "swift":{"name":"Indian Bank (SWIFT)","markup":D("0.020"),"flat_fee":D("15.00"),"fira_inr":D("500")}
}

def validate_amount(value):
    amount=D(value)
    if not ZERO < amount <= MAX_AMOUNT:
        raise ValueError(f"Enter an amount greater than 0 and no more than {MAX_AMOUNT:,}.")
    return amount

def validate_rate(value):
    rate=D(value)
    if not ZERO < rate <= Decimal("1000000"):
        raise ValueError("Exchange rate is outside the accepted range.")
    return rate

def validate_provider_assumptions(platforms=None):
    for key,item in (platforms or PLATFORMS).items():
        markup,flat,fira=D(item.get("markup")),D(item.get("flat_fee")),D(item.get("fira_inr"))
        if not ZERO <= markup < 1: raise ValueError(f"{key}: invalid markup.")
        if flat < ZERO: raise ValueError(f"{key}: flat fee must be non-negative.")
        if fira < ZERO: raise ValueError(f"{key}: INR deduction must be non-negative.")
    return True

def calculate_indian_forex_gst(gross_inr):
    gross=max(ZERO,D(gross_inr)); tiers=CONTRACT["gst"]["tiers"]
    if gross <= D(tiers[0]["upper_bound"]):
        taxable=max(D(tiers[0]["minimum_taxable_value"]),gross*D(tiers[0]["percentage"]))
    elif gross <= D(tiers[1]["upper_bound"]):
        taxable=D(tiers[1]["base_taxable_value"])+(gross-D(tiers[1]["base_threshold"]))*D(tiers[1]["marginal_percentage"])
    else:
        taxable=min(D(tiers[2]["maximum_taxable_value"]),D(tiers[2]["base_taxable_value"])+(gross-D(tiers[2]["base_threshold"]))*D(tiers[2]["marginal_percentage"]))
    return money(taxable*D(CONTRACT["gst"]["rate"]))

def calculate_payouts(amount,mid_rate,platforms=None):
    amount,mid_rate=validate_amount(amount),validate_rate(mid_rate)
    assumptions=platforms or PLATFORMS
    validate_provider_assumptions(assumptions)
    ideal=money(amount*mid_rate); results=[]
    for p in assumptions.values():
        foreign_net=max(ZERO,amount-D(p["flat_fee"]))
        effective=mid_rate*(1-D(p["markup"]))
        gross=foreign_net*effective
        tax=calculate_indian_forex_gst(gross)
        final=money(max(ZERO,gross-tax-D(p["fira_inr"])))
        results.append({"name":p["name"],"effective_rate":effective,"gst":tax,"lost":money(max(ZERO,ideal-final)),"final_inr":final})
    return ideal,sorted(results,key=lambda x:x["final_inr"],reverse=True)

validate_provider_assumptions()
