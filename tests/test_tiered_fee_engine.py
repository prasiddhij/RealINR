import json
import unittest
from decimal import Decimal
from pathlib import Path

from src.tiered_fee_engine import calculate_tiered_payout


class TieredFeeEngineTests(unittest.TestCase):
    def test_fx_markup_rounding(self):
        fixture = Path(__file__).parent / "fixtures" / "fx_markup_rounding.json"
        for case in json.loads(fixture.read_text(encoding="utf-8")):
            with self.subTest(case=case["name"]):
                result = calculate_tiered_payout(
                    case["invoice_amount"], case["reference_rate"], **case["options"]
                )
                for field, expected in case["expected"].items():
                    self.assertEqual(result[field], Decimal(expected), field)

    def test_fixed_and_percentage_fees_are_separated_by_currency(self):
        result = calculate_tiered_payout(
            "1000", "85", invoice_currency="USD", fx_markup="0.01",
            fee_rules=[
                {"name": "receiving", "kind": "fixed", "currency": "USD", "value": "5"},
                {"name": "withdrawal", "kind": "percentage", "currency": "USD", "value": "0.02"},
                {"name": "bank deduction", "kind": "fixed", "currency": "INR", "value": "100"},
            ],
            tax_inr="50",
        )
        self.assertEqual(result["invoice_currency_fees"], Decimal("25.00"))
        self.assertEqual(result["fee_adjusted_invoice_amount"], Decimal("975.00"))
        self.assertEqual(result["gross_inr"], Decimal("82046.25"))
        self.assertEqual(result["inr_fee_deductions"], Decimal("100.00"))
        self.assertEqual(result["net_inr"], Decimal("81896.25"))
        self.assertEqual(result["evidence_status"], "user_supplied_assumptions")

    def test_tiered_fixed_fee_uses_first_matching_upper_bound(self):
        rules = [{"name": "platform", "kind": "tiered_fixed", "currency": "USD", "tiers": [
            {"up_to": "2000", "value": "19"}, {"up_to": "10000", "value": "29"},
            {"up_to": None, "value": "35"},
        ]}]
        low = calculate_tiered_payout("2000", "85", invoice_currency="USD", fee_rules=rules)
        middle = calculate_tiered_payout("2000.01", "85", invoice_currency="USD", fee_rules=rules)
        high = calculate_tiered_payout("10000.01", "85", invoice_currency="USD", fee_rules=rules)
        self.assertEqual(low["invoice_currency_fees"], Decimal("19.00"))
        self.assertEqual(middle["invoice_currency_fees"], Decimal("29.00"))
        self.assertEqual(high["invoice_currency_fees"], Decimal("35.00"))

    def test_tiered_percentage_fee(self):
        result = calculate_tiered_payout(
            "12000", "85", invoice_currency="USD",
            fee_rules=[{"kind": "tiered_percentage", "currency": "USD", "tiers": [
                {"up_to": "2000", "value": "0"}, {"up_to": "10000", "value": "0.01"},
                {"up_to": None, "value": "0.003"},
            ]}],
        )
        self.assertEqual(result["invoice_currency_fees"], Decimal("36.00"))

    def test_rejects_unknown_fee_currency_instead_of_converting_silently(self):
        with self.assertRaisesRegex(ValueError, "explicit conversion"):
            calculate_tiered_payout("1000", "85", invoice_currency="USD",
                fee_rules=[{"kind": "fixed", "currency": "EUR", "value": "2"}])

    def test_rejects_percentage_fee_denominated_in_inr(self):
        with self.assertRaisesRegex(ValueError, "invoice currency"):
            calculate_tiered_payout("1000", "85", invoice_currency="USD",
                fee_rules=[{"kind": "percentage", "currency": "INR", "value": "0.01"}])

    def test_rejects_invalid_percentage_and_negative_values(self):
        for value in ("-0.01", "1.01"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                calculate_tiered_payout("1000", "85", invoice_currency="USD",
                    fee_rules=[{"kind": "percentage", "currency": "USD", "value": value}])

    def test_requires_open_ended_last_tier_even_when_amount_fits_first_tier(self):
        with self.assertRaisesRegex(ValueError, "final tier"):
            calculate_tiered_payout("100", "85", invoice_currency="USD",
                fee_rules=[{"kind": "tiered_fixed", "currency": "USD",
                            "tiers": [{"up_to": "10000", "value": "10"}]}])

    def test_floors_net_payout_at_zero(self):
        result = calculate_tiered_payout("10", "85", invoice_currency="USD", tax_inr="999999")
        self.assertEqual(result["net_inr"], Decimal("0.00"))

    def test_rejects_invalid_markup_and_currency(self):
        with self.assertRaises(ValueError):
            calculate_tiered_payout("100", "85", invoice_currency="USD", fx_markup="1")
        with self.assertRaises(ValueError):
            calculate_tiered_payout("100", "85", invoice_currency="INR")


if __name__ == "__main__":
    unittest.main()
