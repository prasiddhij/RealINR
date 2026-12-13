import json
import unittest
from unittest.mock import patch

from scripts import monitor_realinr


class OperationalMonitorTests(unittest.TestCase):
    @patch("scripts.monitor_realinr.fetch")
    def test_site_check_requires_expected_marker_and_success_status(self, fetch):
        fetch.return_value = (200, 25.0, b"<title>REALINR</title>")
        self.assertTrue(monitor_realinr.check_site()["passed"])
        fetch.return_value = (200, 25.0, b"maintenance")
        self.assertFalse(monitor_realinr.check_site()["passed"])
        fetch.return_value = (503, 25.0, b"REALINR")
        self.assertFalse(monitor_realinr.check_site()["passed"])

    @patch("scripts.monitor_realinr.fetch")
    def test_fx_check_requires_positive_rate_and_expected_base(self, fetch):
        fetch.return_value = (200, 40.0, json.dumps({"base":"USD","date":"2026-12-12","rates":{"INR":90.0}}).encode())
        self.assertTrue(monitor_realinr.check_fx_api()["passed"])
        fetch.return_value = (200, 40.0, b'{"base":"EUR","rates":{"INR":90}}')
        self.assertFalse(monitor_realinr.check_fx_api()["passed"])
        fetch.return_value = (200, 40.0, b'{"base":"USD","rates":{"INR":0}}')
        self.assertFalse(monitor_realinr.check_fx_api()["passed"])

    @patch("scripts.monitor_realinr.fetch")
    def test_latency_budget_is_enforced(self, fetch):
        fetch.return_value = (200, monitor_realinr.MAX_LATENCY_MS + 1, b"REALINR")
        self.assertFalse(monitor_realinr.check_site()["passed"])


if __name__ == "__main__":
    unittest.main()
