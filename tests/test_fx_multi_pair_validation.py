import unittest

from scripts.fx_multi_pair_validation import metric_slice, parse_pairs


class MultiPairValidationTests(unittest.TestCase):
    def test_parse_pairs_normalises_and_deduplicates(self):
        self.assertEqual(parse_pairs("usd/inr, EUR/INR,USD/INR"),
                         [("USD", "INR"), ("EUR", "INR")])

    def test_parse_pairs_rejects_malformed_or_identical_pair(self):
        for value in ("USD", "US/INR", "USD/USD", ""):
            with self.subTest(value=value):
                with self.assertRaises(ValueError):
                    parse_pairs(value)

    def test_metric_slice_reports_baselines_and_sample_size(self):
        rows = [
            {"actual_log_return": 0.02, "drift_forecast": 0.01, "direction_hit": 1, "interval_hit": 1},
            {"actual_log_return": -0.01, "drift_forecast": 0.00, "direction_hit": 1, "interval_hit": 0},
        ]
        result = metric_slice(rows)
        self.assertEqual(result["observations"], 2)
        self.assertAlmostEqual(result["drift_mae"], 0.01)
        self.assertAlmostEqual(result["random_walk_mae"], 0.015)
        self.assertAlmostEqual(result["drift_directional_accuracy"], 1.0)

    def test_metric_slice_empty(self):
        self.assertEqual(metric_slice([]), {"observations": 0})


if __name__ == "__main__":
    unittest.main()
