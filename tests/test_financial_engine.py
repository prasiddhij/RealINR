import unittest
from decimal import Decimal

from src.financial_engine import calculate_payout


class PrecisionFinancialEngineTests(unittest.TestCase):
    def test_calculation_decomposes_payout(self):
        result = calculate_payout(
            "1000.00", "84.50", markup="0.01",
            flat_fee_foreign="2.00", deduction_inr="10.00",
            tax_inr="45.00",
        )
        self.assertEqual(result["fee_adjusted_foreign"], Decimal("998.00"))
        self.assertEqual(result["applied_rate"], Decimal("83.6550"))
        self.assertEqual(result["gross_inr"], Decimal("83487.69"))
        self.assertEqual(result["net_inr"], Decimal("83432.69"))
        self.assertEqual(result["total_cost_inr"], Decimal("1067.31"))

    def test_rounds_half_up_to_paise(self):
        result = calculate_payout("1", "1.005")
        self.assertEqual(result["reference_gross_inr"], Decimal("1.01"))

    def test_flat_fee_cannot_create_negative_foreign_amount(self):
        result = calculate_payout("5", "80", flat_fee_foreign="9")
        self.assertEqual(result["fee_adjusted_foreign"], Decimal("0"))
        self.assertEqual(result["net_inr"], Decimal("0"))

    def test_deductions_cannot_create_negative_net_payout(self):
        result = calculate_payout("10", "80", deduction_inr="9999")
        self.assertEqual(result["net_inr"], Decimal("0"))

    def test_zero_fee_case_matches_reference_gross(self):
        result = calculate_payout("100", "85")
        self.assertEqual(result["gross_inr"], result["reference_gross_inr"])
        self.assertEqual(result["total_cost_inr"], Decimal("0.00"))

    def test_rejects_non_positive_invoice_and_rate(self):
        for amount, rate in [("0", "80"), ("-1", "80"), ("1", "0"), ("1", "-2")]:
            with self.subTest(amount=amount, rate=rate), self.assertRaises(ValueError):
                calculate_payout(amount, rate)

    def test_rejects_non_finite_and_non_numeric_values(self):
        for value in ("NaN", "Infinity", "not-a-number"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                calculate_payout(value, "80")

    def test_rejects_negative_fees_tax_and_deductions(self):
        for field in ("markup", "flat_fee_foreign", "deduction_inr", "tax_inr"):
            with self.subTest(field=field), self.assertRaises(ValueError):
                calculate_payout("100", "80", **{field: "-0.01"})

    def test_rejects_markup_of_one_hundred_percent_or_more(self):
        with self.assertRaises(ValueError):
            calculate_payout("100", "80", markup="1")
        with self.assertRaises(ValueError):
            calculate_payout("100", "80", markup="1.2")

    def test_rejects_boolean_values(self):
        with self.assertRaises(ValueError):
            calculate_payout(True, "80")


if __name__ == "__main__":
    unittest.main()
