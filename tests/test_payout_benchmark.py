import csv
import tempfile
import unittest
from pathlib import Path

from scripts.benchmark_payouts import REQUIRED, benchmark


class PayoutBenchmarkTests(unittest.TestCase):
    def write_csv(self, fields, rows):
        temp = tempfile.NamedTemporaryFile(mode="w", newline="", encoding="utf-8", delete=False)
        writer = csv.DictWriter(temp, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
        temp.close()
        self.addCleanup(Path(temp.name).unlink, missing_ok=True)
        return temp.name

    def row(self, **overrides):
        values = {
            "provider": "ExampleProvider", "invoice_amount": "1000", "currency": "USD",
            "estimated_net_inr": "82000", "actual_net_inr": "81800",
            "quote_date": "2026-12-01", "payout_date": "2026-12-03",
        }
        values.update(overrides)
        return values

    def test_calculates_error_metrics(self):
        result = benchmark(self.write_csv(sorted(REQUIRED), [self.row()]))
        self.assertEqual(result["observations"], 1)
        self.assertEqual(result["mae_inr"], 200.0)
        self.assertEqual(result["mean_signed_error_inr"], 200.0)
        self.assertEqual(result["mape_percent"], round(200 / 81800 * 100, 4))

    def test_rejects_extra_columns_that_could_contain_personal_data(self):
        fields = sorted(REQUIRED | {"account_number"})
        with self.assertRaisesRegex(ValueError, "Extra columns"):
            benchmark(self.write_csv(fields, [self.row(account_number="123456")]))

    def test_rejects_negative_payout(self):
        with self.assertRaisesRegex(ValueError, "Out-of-range"):
            benchmark(self.write_csv(sorted(REQUIRED), [self.row(actual_net_inr="-1")]))

    def test_groups_results_by_provider(self):
        rows = [self.row(), self.row(provider="SecondProvider", estimated_net_inr="81000")]
        result = benchmark(self.write_csv(sorted(REQUIRED), rows))
        self.assertEqual(set(result["by_provider"]), {"ExampleProvider", "SecondProvider"})


if __name__ == "__main__":
    unittest.main()
