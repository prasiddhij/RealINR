import math
import unittest
from decimal import Decimal
from src.calculations import PLATFORMS, CONTRACT, calculate_indian_forex_gst, calculate_payouts, money, validate_amount, validate_provider_assumptions, validate_rate

class DecimalRegressionTests(unittest.TestCase):
 def test_decimal_input_validation(self):
  self.assertEqual(validate_amount("1000.50"),Decimal("1000.50"))
  for x in ("abc","",0,-1,100000001,math.inf,math.nan):
   with self.subTest(x=x),self.assertRaises(ValueError): validate_amount(x)
  self.assertEqual(validate_rate("84.50000001"),Decimal("84.50000001"))
  for x in ("x",0,-1,math.inf,math.nan,1000001):
   with self.subTest(x=x),self.assertRaises(ValueError): validate_rate(x)
 def test_half_up_paise_rounding(self):
  self.assertEqual(money("1.005"),Decimal("1.01"))
  self.assertEqual(money("1.004"),Decimal("1.00"))
 def test_gst_tier_boundaries(self):
  self.assertEqual(calculate_indian_forex_gst("0"),Decimal("45.00"))
  self.assertEqual(calculate_indian_forex_gst("100000"),Decimal("180.00"))
  self.assertEqual(calculate_indian_forex_gst("100000.01"),Decimal("180.00"))
  self.assertEqual(calculate_indian_forex_gst("1000000"),Decimal("990.00"))
 def test_repeatability_and_payout_order(self):
  a,x=calculate_payouts("1000.00","84.500000")
  b,y=calculate_payouts("1000.00","84.500000")
  self.assertEqual(a,Decimal("84500.00"));self.assertEqual(x,y)
  self.assertEqual(x,sorted(x,key=lambda z:z["final_inr"],reverse=True))
  self.assertTrue(all(z["final_inr"]>=0 and z["gst"]>=0 for z in x))
 def test_fee_and_markup_monotonicity(self):
  base={"demo":{"name":"Demo","markup":"0.01","flat_fee":"2","fira_inr":"0"}}
  _,normal=calculate_payouts("1000","84.5",base)
  for changed in ({"demo":{**base["demo"],"flat_fee":"7"}},{"demo":{**base["demo"],"markup":"0.03"}}):
   _,result=calculate_payouts("1000","84.5",changed)
   self.assertLessEqual(result[0]["final_inr"],normal[0]["final_inr"])
 def test_flat_fee_larger_than_invoice_clamps_zero(self):
  _,r=calculate_payouts("10","84.5",{"demo":{"name":"Demo","markup":"0","flat_fee":"20","fira_inr":"0"}})
  self.assertEqual(r[0]["final_inr"],Decimal("0.00"))
 def test_shared_contract_loaded(self):
  self.assertEqual(CONTRACT["schema_version"],1);self.assertEqual(CONTRACT["currency"]["minor_unit"],2)
  self.assertEqual(set(PLATFORMS),{"wise","skydo","payoneer","paypal","swift"})
 def test_invalid_provider_assumptions(self):
  self.assertTrue(validate_provider_assumptions())
  with self.assertRaises(ValueError): validate_provider_assumptions({"x":{"markup":1.2,"flat_fee":0,"fira_inr":0}})
if __name__=="__main__": unittest.main()
