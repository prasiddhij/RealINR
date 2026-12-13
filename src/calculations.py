"""Decimal-based calculation engine driven by the shared JSON contract."""
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP, getcontext
import json
from pathlib import Path
getcontext().prec=28
CONTRACT_PATH=Path(__file__).resolve().parents[1]/"docs"/"calculation-contract.json"
CONTRACT=json.loads(CONTRACT_PATH.read_text(encoding="utf-8"))
PAISE=Decimal("0.01");ZERO=Decimal("0");MAX_AMOUNT=Decimal("100000000")
def D(v):
 try:r=v if isinstance(v,Decimal) else Decimal(str(v))
 except (InvalidOperation,TypeError,ValueError):raise ValueError("Value must be a valid decimal number.") from None
 if not r.is_finite():raise ValueError("Value must be finite.")
 return r
def money(v):return D(v).quantize(PAISE,rounding=ROUND_HALF_UP)
PLATFORMS={"wise":{"name":"Wise","markup":D("0.006"),"flat_fee":D("4.14"),"fira_inr":D("0")},"skydo":{"name":"Skydo","markup":D("0"),"flat_fee":D("19.00"),"fira_inr":D("0")},"payoneer":{"name":"Payoneer","markup":D("0.020"),"flat_fee":D("0"),"fira_inr":D("0")},"paypal":{"name":"PayPal","markup":D("0.040"),"flat_fee":D("0.30"),"fira_inr":D("0")},"swift":{"name":"Indian Bank (SWIFT)","markup":D("0.020"),"flat_fee":D("15.00"),"fira_inr":D("500")}}
def validate_amount(v):
 a=D(v)
 if not ZERO<a<=MAX_AMOUNT:raise ValueError(f"Enter an amount greater than 0 and no more than {MAX_AMOUNT:,}.")
 return a
def validate_rate(v):
 r=D(v)
 if not ZERO<r<=Decimal("1000000"):raise ValueError("Exchange rate is outside the accepted range.")
 return r
def validate_provider_assumptions(platforms=None):
 for k,p in (platforms or PLATFORMS).items():
  m,f,i=D(p.get("markup")),D(p.get("flat_fee")),D(p.get("fira_inr"))
  if not ZERO<=m<1:raise ValueError(f"{k}: invalid markup.")
  if f<ZERO:raise ValueError(f"{k}: flat fee must be non-negative.")
  if i<ZERO:raise ValueError(f"{k}: INR deduction must be non-negative.")
 return True
def calculate_indian_forex_gst(gross_inr):
 g=max(ZERO,D(gross_inr));t=CONTRACT["gst"]["tiers"]
 if g<=D(t[0]["upper_bound"]):taxable=max(D(t[0]["minimum_taxable_value"]),g*D(t[0]["percentage"]))
 elif g<=D(t[1]["upper_bound"]):taxable=D(t[1]["base_taxable_value"])+(g-D(t[1]["base_threshold"]))*D(t[1]["marginal_percentage"])
 else:taxable=min(D(t[2]["maximum_taxable_value"]),D(t[2]["base_taxable_value"])+(g-D(t[2]["base_threshold"]))*D(t[2]["marginal_percentage"]))
 return money(taxable*D(CONTRACT["gst"]["rate"]))
def calculate_payouts(amount,mid_rate,platforms=None):
 a,r=validate_amount(amount),validate_rate(mid_rate);ps=platforms or PLATFORMS;validate_provider_assumptions(ps);ideal=money(a*r);out=[]
 for p in ps.values():
  foreign=max(ZERO,a-D(p["flat_fee"]));applied=r*(1-D(p["markup"]));gross=foreign*applied;tax=calculate_indian_forex_gst(gross);net=money(max(ZERO,gross-tax-D(p["fira_inr"])))
  out.append({"name":p["name"],"effective_rate":applied,"gst":tax,"lost":money(max(ZERO,ideal-net)),"final_inr":net})
 return ideal,sorted(out,key=lambda x:x["final_inr"],reverse=True)
validate_provider_assumptions()
