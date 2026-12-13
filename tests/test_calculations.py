import math, unittest
from decimal import Decimal
from src.calculations import PLATFORMS, CONTRACT, calculate_indian_forex_gst, calculate_payouts, money, validate_amount, validate_provider_assumptions, validate_rate
class DecimalRegressionTests(unittest.TestCase):
 def test_validation(self):
  self.assertEqual(validate_amount("1000.50"),Decimal("1000.50"))
  for x in ("abc","",0,-1,100000001,math.inf,math.nan):
   with self.subTest(x=x),self.assertRaises(ValueError):validate_amount(x)
  self.assertEqual(validate_rate("84.50000001"),Decimal("84.50000001"))
  for x in ("x",0,-1,math.inf,math.nan,1000001):
   with self.subTest(x=x),self.assertRaises(ValueError):validate_rate(x)
 def test_rounding_half_up(self):
  self.assertEqual(money("1.005"),Decimal("1.01"));self.assertEqual(money("1.004"),Decimal("1.00"))
 def test_gst_boundaries(self):
  self.assertEqual(calculate_indian_forex_gst("0"),Decimal("45.00"));self.assertEqual(calculate_indian_forex_gst("100000"),Decimal("180.00"));self.assertEqual(calculate_indian_forex_gst("100000.01"),Decimal("180.00"));self.assertEqual(calculate_indian_forex_gst("1000000"),Decimal("990.00"))
 def test_repeatable_sorted_nonnegative(self):
  x,a=calculate_payouts("1000","84.5");y,b=calculate_payouts("1000","84.5");self.assertEqual(x,Decimal("84500.00"));self.assertEqual(a,b);self.assertEqual(a,sorted(a,key=lambda z:z["final_inr"],reverse=True));self.assertTrue(all(z["final_inr"]>=0 for z in a))
 def test_monotonicity(self):
  base={"x":{"name":"X","markup":"0.01","flat_fee":"2","fira_inr":"0"}};_,a=calculate_payouts("1000","84.5",base)
  for p in ({"x":{**base["x"],"markup":"0.03"}},{"x":{**base["x"],"flat_fee":"7"}}):
   _,b=calculate_payouts("1000","84.5",p);self.assertLessEqual(b[0]["final_inr"],a[0]["final_inr"])
 def test_zero_floor(self):
  _,a=calculate_payouts("10","84.5",{"x":{"name":"X","markup":"0","flat_fee":"20","fira_inr":"0"}});self.assertEqual(a[0]["final_inr"],Decimal("0.00"))
 def test_contract(self):
  self.assertEqual(CONTRACT["schema_version"],1);self.assertEqual(CONTRACT["currency"]["minor_unit"],2);self.assertEqual(set(PLATFORMS),{"wise","skydo","payoneer","paypal","swift"});self.assertTrue(validate_provider_assumptions())
if __name__=="__main__":unittest.main()
