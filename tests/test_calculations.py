import math
import unittest

from src.calculations import (
    PLATFORMS, calculate_indian_forex_gst, calculate_payouts,
    validate_amount, validate_provider_assumptions, validate_rate,
)


class ValidationTests(unittest.TestCase):
    def test_amount_bounds_and_numeric_input(self):
        self.assertEqual(validate_amount("1000.50"), 1000.50)
        for value in ("abc", "", 0, -1, 100_000_001, math.inf, math.nan):
            with self.subTest(value=value), self.assertRaises(ValueError):
                validate_amount(value)

    def test_rate_must_be_positive_finite_and_bounded(self):
        self.assertEqual(validate_rate("84.5"), 84.5)
        for value in ("x", 0, -1, math.inf, math.nan, 1_000_001):
            with self.subTest(value=value), self.assertRaises(ValueError):
                validate_rate(value)

    def test_provider_assumptions_are_well_formed(self):
        self.assertTrue(validate_provider_assumptions())
        bad = {"bad": {"name": "Bad", "markup": 1.2, "flat_fee": 0, "fira_inr": 0}}
        with self.assertRaises(ValueError):
            validate_provider_assumptions(bad)

    def test_negative_and_non_finite_fees_are_rejected(self):
        for field in ("flat_fee", "fira_inr"):
            bad = {"bad": {"name": "Bad", "markup": 0, "flat_fee": 0, "fira_inr": 0}}
            bad["bad"][field] = -1
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate_provider_assumptions(bad)


class CalculationTests(unittest.TestCase):
    def test_gst_tier_boundaries(self):
        self.assertEqual(calculate_indian_forex_gst(0), 45.0)
        self.assertEqual(calculate_indian_forex_gst(100_000), 180.0)
        self.assertEqual(calculate_indian_forex_gst(1_000_000), 990.0)

    def test_gst_rounds_exact_half_paise_up(self):
        # 29,025.00 -> 290.25 taxable -> 52.245 GST; float arithmetic gave 52.24.
        cases = {29_025: 52.25, 161_950: 235.76, 247_250: 312.53, 2_356_250: 1234.13}
        for gross, expected in cases.items():
            with self.subTest(gross=gross):
                self.assertEqual(calculate_indian_forex_gst(gross), expected)
                self.assertEqual(calculate_indian_forex_gst(f"{gross}.00"), expected)

    def test_gst_rejects_non_numeric_and_non_finite_gross(self):
        for value in (None, "abc", math.nan, math.inf):
            with self.subTest(value=value), self.assertRaises(ValueError):
                calculate_indian_forex_gst(value)

    def test_payout_uses_half_up_gst_at_paise_boundary(self):
        assumptions = {"demo": {"name": "Demo", "markup": 0, "flat_fee": 0, "fira_inr": 0}}
        _, results = calculate_payouts(29_025, 1, assumptions)
        self.assertEqual(results[0]["gst"], 52.25)
        self.assertEqual(results[0]["final_inr"], 28972.75)

    def test_two_percent_markup_example_matches_forex_gst_tier(self):
        assumptions = {"demo": {"name": "Demo", "markup": 0.02, "flat_fee": 0, "fira_inr": 0}}
        _, results = calculate_payouts(1000, 85, assumptions)
        self.assertEqual(results[0]["gst"], 149.94)
        self.assertEqual(results[0]["final_inr"], 83150.06)

    def test_payout_order_and_non_negative_results(self):
        ideal, results = calculate_payouts(1000, 84.5)
        self.assertEqual(ideal, 84500.0)
        self.assertEqual(results, sorted(results, key=lambda x: x["final_inr"], reverse=True))
        self.assertTrue(all(r["final_inr"] >= 0 and r["gst"] >= 0 for r in results))

    def test_zero_after_flat_fee_never_creates_negative_payout(self):
        _, results = calculate_payouts(1, 84.5)
        self.assertTrue(all(r["final_inr"] >= 0 for r in results))

    def test_default_provider_set_is_explicit(self):
        self.assertEqual(set(PLATFORMS), {"wise", "skydo", "payoneer", "paypal", "swift"})

    def test_higher_flat_fee_cannot_increase_same_provider_payout(self):
        base = {"demo": {"name": "Demo", "markup": 0.01, "flat_fee": 2, "fira_inr": 0}}
        higher_fee = {"demo": {**base["demo"], "flat_fee": 7}}
        _, baseline = calculate_payouts(1000, 84.5, base)
        _, changed = calculate_payouts(1000, 84.5, higher_fee)
        self.assertLessEqual(changed[0]["final_inr"], baseline[0]["final_inr"])

    def test_higher_markup_cannot_increase_same_provider_payout(self):
        base = {"demo": {"name": "Demo", "markup": 0.01, "flat_fee": 2, "fira_inr": 0}}
        higher_markup = {"demo": {**base["demo"], "markup": 0.03}}
        _, baseline = calculate_payouts(1000, 84.5, base)
        _, changed = calculate_payouts(1000, 84.5, higher_markup)
        self.assertLessEqual(changed[0]["final_inr"], baseline[0]["final_inr"])

    def test_zero_markup_and_zero_fees_match_gross_reference_value_before_gst(self):
        assumptions = {"demo": {"name": "Demo", "markup": 0, "flat_fee": 0, "fira_inr": 0}}
        ideal, results = calculate_payouts(1000, 84.5, assumptions)
        self.assertEqual(ideal, 84500.0)
        self.assertEqual(results[0]["effective_rate"], 84.5)
        self.assertEqual(results[0]["lost"], results[0]["gst"])

    def test_larger_invoice_does_not_reduce_same_provider_gross_before_tax(self):
        assumptions = {"demo": {"name": "Demo", "markup": 0.01, "flat_fee": 2, "fira_inr": 0}}
        _, small = calculate_payouts(1000, 84.5, assumptions)
        _, large = calculate_payouts(2000, 84.5, assumptions)
        self.assertGreater(large[0]["final_inr"], small[0]["final_inr"])

    def test_payout_is_zero_when_flat_fee_exceeds_invoice(self):
        assumptions = {"demo": {"name": "Demo", "markup": 0, "flat_fee": 20, "fira_inr": 0}}
        _, results = calculate_payouts(10, 84.5, assumptions)
        self.assertEqual(results[0]["final_inr"], 0)

    def test_payouts_are_rounded_to_paise_and_sorted(self):
        _, results = calculate_payouts(1234.56, 91.234)
        self.assertTrue(all(round(item["final_inr"], 2) == item["final_inr"] for item in results))
        self.assertEqual(
            [item["final_inr"] for item in results],
            sorted((item["final_inr"] for item in results), reverse=True),
        )


if __name__ == "__main__":
    unittest.main()
