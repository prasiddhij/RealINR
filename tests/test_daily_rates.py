import unittest
from scripts.update_daily_rates import build_snapshot, CURRENCIES


def sample_rows():
    return [
        {"base": "INR", "quote": code, "rate": 0.01, "date": "2026-12-18"}
        for code in CURRENCIES if code != "BGN"
    ]


class DailyRateSnapshotTests(unittest.TestCase):
    def test_inverts_v2_inr_base_quotes_to_inr_per_currency(self):
        result = build_snapshot(sample_rows(), "2026-12-20T03:00:00+00:00")
        self.assertEqual(result["rates"]["USD"], 100.0)
        self.assertEqual(result["base_currency"], "INR")
        self.assertEqual(result["rate_date"], "2026-12-18")

    def test_rejects_wrong_base(self):
        rows = sample_rows()
        rows[0]["base"] = "USD"
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")

    def test_rejects_missing_required_currency(self):
        rows = [row for row in sample_rows() if row["quote"] != "USD"]
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")

    def test_skips_optional_legacy_bgn_if_unpublished(self):
        result = build_snapshot(sample_rows(), "now")
        self.assertNotIn("BGN", result["rates"])

    def test_rejects_mixed_observation_dates(self):
        rows = sample_rows()
        rows[0]["date"] = "2026-12-17"
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")


if __name__ == "__main__":
    unittest.main()
