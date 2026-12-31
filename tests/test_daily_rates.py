import unittest
from datetime import datetime, timezone
from unittest.mock import patch

from scripts.update_daily_rates import build_snapshot, CURRENCIES


def frankfurter_payload():
    return [
        {"base": "INR", "quote": code, "rate": 0.01, "date": "2026-12-18"}
        for code in CURRENCIES
    ]


class DailyRateSnapshotTests(unittest.TestCase):
    def test_frankfurter_inverts_inr_base_reference_quotes(self):
        result = build_snapshot(frankfurter_payload(), "2026-12-20T03:00:00+00:00")
        self.assertEqual(result["rates"]["USD"], 100.0)
        self.assertEqual(result["base_currency"], "INR")
        self.assertEqual(result["source"], "Frankfurter")
        self.assertEqual(result["rate_date"], "2026-12-18")
        self.assertEqual(result["rate_dates"]["USD"], "2026-12-18")

    def test_keeps_currency_specific_observation_dates(self):
        rows = frankfurter_payload()
        rows[0]["date"] = "2026-12-19"
        result = build_snapshot(rows, "2026-12-20T03:00:00+00:00")
        self.assertEqual(result["rate_dates"]["AUD"], "2026-12-19")
        self.assertEqual(result["rate_dates"]["USD"], "2026-12-18")
        self.assertEqual(result["rate_date"], "2026-12-19")

    def test_keeps_newest_duplicate_observation_per_currency(self):
        rows = frankfurter_payload()
        rows.append({"base": "INR", "quote": "USD", "rate": 0.02, "date": "2026-12-19"})
        result = build_snapshot(rows, "now")
        self.assertEqual(result["rate_dates"]["USD"], "2026-12-19")
        self.assertEqual(result["rates"]["USD"], 50.0)

    def test_rejects_partial_currency_coverage(self):
        with self.assertRaisesRegex(ValueError, "missing required currencies"):
            build_snapshot(frankfurter_payload()[:-1], "now")

    def test_rejects_invalid_observation_date(self):
        rows = frankfurter_payload()
        rows[0]["date"] = "not-a-date"
        with self.assertRaisesRegex(ValueError, "Invalid Frankfurter observation date"):
            build_snapshot(rows, "now")

    @patch("scripts.update_daily_rates.datetime")
    def test_accepts_today_but_rejects_tomorrow_utc(self, clock):
        now = datetime(2026, 12, 31, 23, 59, tzinfo=timezone.utc)
        clock.now.return_value = now
        rows = frankfurter_payload()
        rows[0]["date"] = "2026-12-31"
        result = build_snapshot(rows, now.isoformat())
        self.assertEqual(result["rate_dates"][rows[0]["quote"]], "2026-12-31")

        rows[0]["date"] = "2027-01-01"
        with self.assertRaisesRegex(ValueError, "observation date is in the future"):
            build_snapshot(rows, now.isoformat())

    def test_rejects_non_object_row_even_with_complete_coverage(self):
        rows = frankfurter_payload()
        rows.append(None)
        with self.assertRaisesRegex(ValueError, "Unexpected Frankfurter base currency"):
            build_snapshot(rows, "now")

    def test_rejects_invalid_observation_field_types(self):
        for field, value, message in (
            ("date", 20261218, "invalid date or quote"),
            ("quote", ["AUD"], "invalid date or quote"),
            ("rate", None, "Invalid Frankfurter rate"),
        ):
            with self.subTest(field=field, value=value):
                rows = frankfurter_payload()
                rows[0][field] = value
                with self.assertRaisesRegex(ValueError, message):
                    build_snapshot(rows, "now")

    def test_rejects_wrong_base(self):
        rows = frankfurter_payload()
        rows[0]["base"] = "USD"
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")

    def test_rejects_invalid_rate(self):
        rows = frankfurter_payload()
        rows[0]["rate"] = 0
        with self.assertRaises(ValueError):
            build_snapshot(rows, "now")


if __name__ == "__main__":
    unittest.main()
