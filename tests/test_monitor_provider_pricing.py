import hashlib
import unittest
from unittest.mock import patch

from scripts.monitor_provider_pricing import SOURCES, build_report, page_text


class ProviderPricingMonitorTests(unittest.TestCase):
    def test_page_text_removes_markup_and_normalizes_whitespace(self):
        self.assertEqual(page_text(b"<html><script>ignore</script><p>Fee   18%</p></html>"), "Fee 18%")

    def test_first_check_does_not_report_a_change(self):
        with patch("scripts.monitor_provider_pricing.fetch", return_value=b"<p>pricing</p>"):
            report = build_report(checked_at="2026-12-17T00:00:00+00:00")
        self.assertEqual(report["summary"]["sources_checked"], len(SOURCES))
        self.assertEqual(report["summary"]["source_changes_detected"], [])

    def test_changed_official_page_requires_review_not_auto_overwrite(self):
        previous = {"sources": {"skydo": {"http_content_sha256": hashlib.sha256(b"old").hexdigest()}}}
        def fake_fetch(url):
            return b"new pricing page"
        with patch("scripts.monitor_provider_pricing.fetch", side_effect=fake_fetch):
            report = build_report(previous, checked_at="2026-12-17T00:00:00+00:00")
        self.assertIn("skydo", report["summary"]["source_changes_detected"])
        self.assertTrue(report["summary"]["manual_review_required"])
        self.assertFalse(report["automation_policy"]["provider_fees_auto_overwritten"])
        self.assertFalse(report["automation_policy"]["gst_rules_auto_overwritten"])

    def test_unavailable_source_preserves_last_successful_check(self):
        from urllib.error import URLError
        previous = {"sources": {"paypal_india": {
            "last_successful_check_utc": "2026-12-16T03:45:00+00:00",
            "http_content_sha256": "prior-hash"
        }}}
        with patch("scripts.monitor_provider_pricing.fetch", side_effect=URLError("blocked")):
            report = build_report(previous, checked_at="2026-12-17T03:45:00+00:00")
        source = report["sources"]["paypal_india"]
        self.assertEqual(source["last_successful_check_utc"], "2026-12-16T03:45:00+00:00")
        self.assertEqual(source["http_content_sha256"], "prior-hash")

    def test_unavailable_source_is_flagged_for_retry(self):
        from urllib.error import URLError
        with patch("scripts.monitor_provider_pricing.fetch", side_effect=URLError("offline")):
            report = build_report(checked_at="2026-12-17T00:00:00+00:00")
        self.assertEqual(len(report["summary"]["sources_unavailable"]), len(SOURCES))
        self.assertTrue(report["summary"]["manual_review_required"])


if __name__ == "__main__":
    unittest.main()
