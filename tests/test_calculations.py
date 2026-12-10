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


if __name__ == "__main__":
    unittest.main()
