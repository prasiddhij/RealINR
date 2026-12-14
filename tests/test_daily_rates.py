import unittest
from scripts.update_daily_rates import build_snapshot, CURRENCIES

class DailyRateSnapshotTests(unittest.TestCase):
    def test_inverts_inr_base_quotes_to_inr_per_currency(self):
        payload = {"base": "INR", "date": "2026-12-14",
                   "rates": {code: 0.01 for code in CURRENCIES if code != "BGN"}}
        result = build_snapshot(payload, "2026-12-14T03:00:00+00:00")
        self.assertEqual(result["rates"]["USD"], 100.0)
        self.assertEqual(result["base_currency"], "INR")
        self.assertEqual(result["rate_date"], "2026-12-14")

    def test_rejects_wrong_base(self):
        with self.assertRaises(ValueError):
            build_snapshot({"base": "USD", "date": "2026-12-14", "rates": {}}, "now")

    def test_rejects_missing_required_currency(self):
        payload = {"base": "INR", "date": "2026-12-14", "rates": {}}
        with self.assertRaises(ValueError):
            build_snapshot(payload, "now")

    def test_skips_optional_legacy_bgn_if_unpublished(self):
        payload = {"base": "INR", "date": "2026-12-14",
                   "rates": {code: 0.01 for code in CURRENCIES if code != "BGN"}}
        result = build_snapshot(payload, "now")
        self.assertNotIn("BGN", result["rates"])

if __name__ == "__main__":
    unittest.main()
