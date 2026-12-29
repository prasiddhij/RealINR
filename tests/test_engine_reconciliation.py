import unittest
from decimal import Decimal

from src.calculations import calculate_indian_forex_gst, calculate_payouts
from src.tiered_fee_engine import calculate_tiered_payout


class LegacyReconciliationFixtures(unittest.TestCase):
    def test_single_fee_variations(self):
        # Both engines use the same explicit tax. The legacy path rounds at
        # the end, so use a half-cent case where both round up.
        cases = [
            # name, USD amount, USD fee, INR deduction, gross, tax, net (INR)
            ("zero fees", 1000, 0, 0, "85000.00", "153.00", "84847.00"),
            ("fixed USD fee", 1000, 4, 0, "84660.00", "152.39", "84507.61"),
            ("INR deduction", 1000, 0, 100, "85000.00", "153.00", "84747.00"),
            ("half cent", 11.375, 0, 0, "966.88", "45.00", "921.88"),
        ]
        for name, amount, fee, deduction, gross, tax, net in cases:
            with self.subTest(name=name):
                _, rows = calculate_payouts(amount, 85, {"fixture": {
                    "name": name, "markup": 0, "flat_fee": fee, "fira_inr": deduction,
                }})
                legacy = rows[0]
                rules = []
                if fee:
                    rules.append({"kind": "fixed", "currency": "USD", "value": str(fee)})
                if deduction:
                    rules.append({"kind": "fixed", "currency": "INR", "value": str(deduction)})
                result = calculate_tiered_payout(
                    str(amount), "85", invoice_currency="USD", fx_markup="0",
                    fee_rules=rules, tax_inr=str(legacy["gst"]),
                )
                self.assertEqual(result["gross_inr"], Decimal(gross))
                self.assertEqual(result["explicit_tax_inr"], Decimal(tax))
                self.assertEqual(result["net_inr"], Decimal(net))
                self.assertEqual(Decimal(str(legacy["gst"])), Decimal(tax))
                self.assertEqual(Decimal(str(legacy["final_inr"])), Decimal(net))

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
