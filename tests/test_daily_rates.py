import unittest
from datetime import datetime, timezone
from scripts.update_daily_rates import build_snapshot, CURRENCIES


def primary_payload():
    return {
        "result": "success",
        "base_code": "INR",
        "time_last_update_unix": 1797638400,
        "time_last_update_utc": "Sat, 19 Dec 2026 00:00:00 +0000",
        "rates": {code: 0.01 for code in CURRENCIES if code != "BGN"},
    }


def frankfurter_payload():
    return [
        {"base": "INR", "quote": code, "rate": 0.01, "date": "2026-12-18"}
        for code in CURRENCIES if code != "BGN"
    ]


class DailyRateSnapshotTests(unittest.TestCase):
    def test_primary_feed_inverts_inr_base_quotes(self):
        result = build_snapshot(primary_payload(), "2026-12-20T03:00:00+00:00")
        self.assertEqual(result["rates"]["USD"], 100.0)
        self.assertEqual(result["base_currency"], "INR")
        self.assertEqual(result["source"], "ExchangeRate-API")
        self.assertEqual(result["rate_date"], datetime.fromtimestamp(1797638400, timezone.utc).date().isoformat())

    def test_frankfurter_fallback_inverts_reference_quotes(self):
        result = build_snapshot(frankfurter_payload(), "now")
        self.assertEqual(result["rates"]["USD"], 100.0)
        self.assertEqual(result["source"], "Frankfurter")
        self.assertEqual(result["rate_date"], "2026-12-18")

    def test_rejects_wrong_primary_base(self):
        payload = primary_payload()
        payload["base_code"] = "USD"
        with self.assertRaises(ValueError):
            build_snapshot(payload, "now")

    def test_rejects_missing_required_primary_currency(self):
        payload = primary_payload()
        del payload["rates"]["USD"]
        with self.assertRaises(ValueError):
            build_snapshot(payload, "now")

    def test_rejects_invalid_primary_rate(self):
        payload = primary_payload()
        payload["rates"]["USD"] = 0
        with self.assertRaises(ValueError):
            build_snapshot(payload, "now")

    def test_skips_optional_legacy_bgn(self):
        result = build_snapshot(primary_payload(), "now")
        self.assertNotIn("BGN", result["rates"])

    def test_rejects_mixed_frankfurter_dates(self):
        rows = frankfurter_payload()
        rows[0]["date"] = "2026-12-17"
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")


if __name__ == "__main__":
    unittest.main()
