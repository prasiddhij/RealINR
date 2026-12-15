import unittest
from decimal import Decimal

from src.calculations import calculate_indian_forex_gst, calculate_payouts
from src.tiered_fee_engine import calculate_tiered_payout


class LegacyReconciliationFixtures(unittest.TestCase):
    def test_decimal_engine_reconciles_legacy_single_fee_case(self):
        """Compare both engines with the same explicit inputs and tax amount."""
        amount = 1000
        reference_rate = 85
        markup = 0.01
        flat_fee = 5
        inr_deduction = 100

        legacy_gross = (amount - flat_fee) * reference_rate * (1 - markup)
        explicit_tax = calculate_indian_forex_gst(legacy_gross)
        _, legacy_rows = calculate_payouts(
            amount,
            reference_rate,
            {"fixture": {
                "name": "Fixture",
                "markup": markup,
                "flat_fee": flat_fee,
                "fira_inr": inr_deduction,
            }},
        )
        decimal_result = calculate_tiered_payout(
            str(amount),
            str(reference_rate),
            invoice_currency="USD",
            fx_markup=str(markup),
            fee_rules=[
                {"kind": "fixed", "currency": "USD", "value": str(flat_fee)},
                {"kind": "fixed", "currency": "INR", "value": str(inr_deduction)},
            ],
            tax_inr=str(explicit_tax),
        )

        self.assertEqual(decimal_result["gross_inr"], Decimal("83729.25"))
        self.assertEqual(decimal_result["explicit_tax_inr"], Decimal("150.71"))
        self.assertEqual(decimal_result["net_inr"], Decimal(str(legacy_rows[0]["final_inr"])))
        self.assertEqual(decimal_result["net_inr"], Decimal("83478.54"))


if __name__ == "__main__":
    unittest.main()
