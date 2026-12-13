import math
import tempfile
import unittest
from pathlib import Path

from scripts.fx_empirical_validation import (
    bootstrap_mean_ci, evaluate, load_csv, parse_rows, run,
)


def sample_rows(n=620):
    rows = []
    value = 80.0
    # Deterministic non-constant sequence for test coverage only, not market evidence.
    for i in range(n):
        change = 0.00015 + 0.004 * math.sin(i * 0.37) + 0.002 * math.cos(i * 0.11)
        value *= math.exp(change)
        rows.append({"date": f"{2020 + i // 365:04d}-{(i // 28) % 12 + 1:02d}-{(i % 28) + 1:02d}", "rate": value})
    # Make dates strictly increasing without relying on calendar arithmetic in fixture.
    from datetime import date, timedelta
    start = date(2020, 1, 1)
    return [{"date": (start + timedelta(days=i)).isoformat(), "rate": r["rate"]} for i, r in enumerate(rows)]


class EmpiricalValidationTests(unittest.TestCase):
    def test_rejects_duplicate_dates_and_invalid_rates(self):
        with self.assertRaises(ValueError):
            parse_rows([{"date": "2024-01-01", "rate": 83}, {"date": "2024-01-01", "rate": 84}])
        for value in (0, -1, float("nan"), float("inf")):
            with self.subTest(value=value), self.assertRaises(ValueError):
                parse_rows([{"date": "2024-01-01", "rate": value}])

    def test_requires_minimum_training_history(self):
        with self.assertRaises(ValueError):
            parse_rows([{"date": f"2024-01-{i:02d}", "rate": 80+i} for i in range(1, 10)])

    def test_bootstrap_interval_is_reproducible(self):
        a = bootstrap_mean_ci([1.0, 2.0, -1.0, 0.5])
        b = bootstrap_mean_ci([1.0, 2.0, -1.0, 0.5])
        self.assertEqual(a, b)
        self.assertLessEqual(a["lower_95"], a["upper_95"])

    def test_rolling_evaluation_has_all_horizons_and_benchmarks(self):
        evaluated = evaluate(parse_rows(sample_rows()))
        self.assertEqual([x["metrics"]["horizon_trading_observations"] for x in evaluated], [1, 5, 20])
        for item in evaluated:
            metrics = item["metrics"]
            self.assertGreater(metrics["origins"], 0)
            self.assertIn("random_walk_mae_log_return", metrics)
            self.assertIn("trailing_20_return_mean_mae_log_return", metrics)
            self.assertIn("paired_mae_difference_drift_minus_trailing_20_mean_95pct_ci", metrics)
            self.assertTrue(all("trailing_20_return_mean_forecast" in row for row in item["forecasts"]))
            self.assertIn("drift_mae_log_return", metrics)
            self.assertGreaterEqual(metrics["drift_90pct_interval_coverage"], 0)
            self.assertLessEqual(metrics["drift_90pct_interval_coverage"], 1)

    def test_run_writes_hash_manifest_and_forecasts(self):
        rows = parse_rows(sample_rows())
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            data = root / "fixture.csv"
            data.write_text("date,rate\n" + "".join(f"{d},{r}\n" for d, r in rows), encoding="utf-8")
            metadata, forecasts, report = run(data, root / "out")
            self.assertEqual(metadata["observations"], len(rows))
            self.assertEqual(len(metadata["dataset_sha256"]), 64)
            self.assertTrue(forecasts.exists())
            self.assertTrue(report.exists())


if __name__ == "__main__":
    unittest.main()
