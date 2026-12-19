import csv
import tempfile
import unittest
from pathlib import Path

from scripts.benchmark_payouts import REQUIRED, benchmark


class PayoutBenchmarkTests(unittest.TestCase):
    def write_csv(self, fields, rows):
        temp = tempfile.NamedTemporaryFile(
            mode="w", newline="", encoding="utf-8", delete=False
        )
        writer = csv.DictWriter(temp, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
        temp.close()
        self.addCleanup(Path(temp.name).unlink, missing_ok=True)
        return temp.name

    def row(self, **overrides):
        values = {
            "provider": "ExampleProvider", "sender_country": "US",
            "beneficiary_country": "IN", "invoice_amount": "1000",
            "currency": "USD", "payout_currency": "INR",
            "payment_rail": "local", "account_tier": "standard",
            "transaction_type": "commercial_receipt",
            "estimated_net_inr": "82000", "actual_net_inr": "81800",
            "quote_date": "2026-12-01", "payout_date": "2026-12-03",
        }
        values.update(overrides)
        return values

    def test_calculates_metrics_and_preserves_observation_values(self):
        result = benchmark(self.write_csv(sorted(REQUIRED), [self.row()]))
        self.assertEqual(result["observation_count"], 1)
        self.assertEqual(result["mae_inr"], 200.0)
        self.assertEqual(result["mean_signed_error_inr"], 200.0)
        self.assertFalse(result["preliminary_pattern_threshold_met"])
        self.assertEqual(result["observation_records"][0]["invoice_amount"], 1000.0)
        self.assertEqual(result["observation_records"][0]["estimated_net_inr"], 82000.0)
        self.assertEqual(len(result["by_exact_route_and_transaction_class"]), 1)

    def test_does_not_pool_different_routes_or_tiers(self):
        result = benchmark(self.write_csv(sorted(REQUIRED), [
            self.row(), self.row(payment_rail="swift", account_tier="business")
        ]))
        self.assertEqual(len(result["by_exact_route_and_transaction_class"]), 2)

    def test_marks_ten_observations_as_preliminary_threshold_only(self):
        result = benchmark(self.write_csv(sorted(REQUIRED), [self.row()] * 10))
        self.assertTrue(result["preliminary_pattern_threshold_met"])
        self.assertEqual(result["observation_count"], 10)
        self.assertIn("preliminary threshold is a reporting guardrail", result["limitations"][4])

    def test_rejects_extra_personal_data_columns(self):
        fields = sorted(REQUIRED | {"account_number"})
        with self.assertRaisesRegex(ValueError, "Extra columns"):
            benchmark(self.write_csv(fields, [self.row(account_number="123456")]))

    def test_rejects_negative_payout(self):
        with self.assertRaisesRegex(ValueError, "Out-of-range"):
            benchmark(self.write_csv(sorted(REQUIRED), [self.row(actual_net_inr="-1")]))

    def test_rejects_invalid_dates_and_reverse_chronology(self):
        with self.assertRaisesRegex(ValueError, "Invalid quote_date"):
            benchmark(self.write_csv(sorted(REQUIRED), [self.row(quote_date="not-a-date")]))
        with self.assertRaisesRegex(ValueError, "precedes"):
            benchmark(self.write_csv(sorted(REQUIRED), [
                self.row(quote_date="2026-12-05", payout_date="2026-12-03")
            ]))

    def test_rejects_non_ascii_currency_code(self):
        with self.assertRaisesRegex(ValueError, "Invalid currency"):
            benchmark(self.write_csv(sorted(REQUIRED), [self.row(currency="US€")]))


if __name__ == "__main__":
    unittest.main()
