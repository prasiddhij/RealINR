import unittest
from decimal import Decimal

from src.tiered_fees import calculate_tiered_payout, validate_schedule


BASE = {
    "provider": "Test Provider",
    "fee_currency": "USD",
    "evidence_status": "unverified",
    "fx_markup": "0",
    "deduction_inr": "0",
    "tax_rate": "0",
    "tax_basis": "none",
    "tiers": [
        {"up_to": "2000", "fixed_fee": "19", "percentage": "0"},
        {"up_to": "10000", "fixed_fee": "29", "percentage": "0"},
        {"up_to": None, "fixed_fee": "0", "percentage": "0.003"},
    ],
}


class TieredProviderFeeTests(unittest.TestCase):
    def test_selects_first_tier_at_inclusive_boundary(self):
        result = calculate_tiered_payout("2000", "85", BASE)
        self.assertEqual(result["selected_tier"]["fixed_fee"], Decimal("19"))
        self.assertEqual(result["provider_fee_total"], Decimal("19"))

    def test_selects_next_tier_above_boundary(self):
        result = calculate_tiered_payout("2000.01", "85", BASE)
        self.assertEqual(result["selected_tier"]["fixed_fee"], Decimal("29"))

    def test_selects_percentage_tier_above_second_boundary(self):
        result = calculate_tiered_payout("10000.01", "85", BASE)
        self.assertEqual(result["provider_percentage_fee"], Decimal("30.00003"))
        self.assertEqual(result["provider_fee_total"], Decimal("30.00003"))

    def test_applies_markup_separately_from_provider_fee(self):
        schedule = {**BASE, "fx_markup": "0.01"}
        result = calculate_tiered_payout("1000", "85", schedule)
        self.assertEqual(result["applied_rate"], Decimal("84.15"))
        self.assertEqual(result["provider_fee_total"], Decimal("19"))

    def test_tax_is_explicit_and_only_on_configured_basis(self):
        schedule = {**BASE, "tax_rate": "0.18", "tax_basis": "provider_fee"}
        result = calculate_tiered_payout("1000", "85", schedule)
        self.assertEqual(result["tax_inr"], Decimal("290.70"))

    def test_inr_deduction_is_separate(self):
        schedule = {**BASE, "deduction_inr": "125"}
        result = calculate_tiered_payout("1000", "85", schedule)
        self.assertEqual(result["deduction_inr"], Decimal("125.00"))
        self.assertEqual(result["net_inr"], Decimal("72760.00"))

    def test_large_fee_cannot_create_negative_net(self):
        schedule = {**BASE, "tiers": [{"up_to": None, "fixed_fee": "5000", "percentage": "0"}]}
        result = calculate_tiered_payout("100", "85", schedule)
        self.assertEqual(result["net_inr"], Decimal("0.00"))

    def test_rejects_missing_unlimited_final_tier(self):
        schedule = {**BASE, "tiers": [{"up_to": "100", "fixed_fee": "1", "percentage": "0"}]}
        with self.assertRaises(ValueError):
            validate_schedule(schedule)

    def test_rejects_non_increasing_tier_bounds(self):
        schedule = {**BASE, "tiers": [
            {"up_to": "100", "fixed_fee": "1", "percentage": "0"},
            {"up_to": "90", "fixed_fee": "2", "percentage": "0"},
            {"up_to": None, "fixed_fee": "0", "percentage": "0"},
        ]}
        with self.assertRaises(ValueError):
            validate_schedule(schedule)

    def test_rejects_unlabelled_evidence_status(self):
        with self.assertRaises(ValueError):
            validate_schedule({**BASE, "evidence_status": None})

    def test_rejects_negative_and_invalid_rates(self):
        for schedule in ({**BASE, "fx_markup": "-0.1"}, {**BASE, "tax_rate": "1.0"}):
            with self.subTest(schedule=schedule), self.assertRaises(ValueError):
                validate_schedule(schedule)
        with self.assertRaises(ValueError):
            calculate_tiered_payout("100", "0", BASE)


if __name__ == "__main__":
    unittest.main()
