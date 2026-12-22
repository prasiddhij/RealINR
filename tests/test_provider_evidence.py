import json
import tempfile
import unittest
from pathlib import Path

from src.provider_evidence import validate_evidence_register


REGISTER = Path("data/provider_fee_evidence.json")


class ProviderEvidenceTests(unittest.TestCase):
    def test_current_register_is_explicitly_unverified_and_matches_calculator(self):
        payload = validate_evidence_register(REGISTER)
        self.assertEqual(len(payload["providers"]), 5)
        self.assertTrue(all(p["status"] == "unverified" for p in payload["providers"].values()))

    def test_verified_entry_requires_independent_real_payout_reconciliation(self):
        payload = json.loads(REGISTER.read_text(encoding="utf-8"))
        payload["providers"]["wise"].update({
            "status": "verified",
            "source_url": "https://example.com/pricing",
            "accessed_on": "2026-12-13",
            "scope": "USD invoice paid to an Indian individual account",
            "reviewer": "Primary reviewer",
            "reconciliation": {
                "result": "pass",
                "real_observation_count": 2,
                "reconciled_observation_count": 2,
                "independent_reviewer": "Second reviewer",
                "reconciled_on": "2026-12-22",
                "evidence_reference": "private-audit-2026-001",
                "variance_explanation": "All observed fee components reconcile to credited net amounts."
            }
        })
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "register.json"
            path.write_text(json.dumps(payload), encoding="utf-8")
            self.assertEqual(validate_evidence_register(path)["providers"]["wise"]["status"], "verified")

    def test_verified_entry_without_independent_reconciliation_is_rejected(self):
        payload = json.loads(REGISTER.read_text(encoding="utf-8"))
        payload["providers"]["wise"].update({
            "status": "verified", "source_url": "https://example.com/pricing",
            "accessed_on": "2026-12-22", "scope": "USD invoice to Indian business account",
            "reviewer": "Primary reviewer"
        })
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "register.json"
            path.write_text(json.dumps(payload), encoding="utf-8")
            with self.assertRaises(ValueError):
                validate_evidence_register(path)

    def test_verified_entry_without_source_is_rejected(self):
        payload = json.loads(REGISTER.read_text(encoding="utf-8"))
        payload["providers"]["wise"]["status"] = "verified"
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "register.json"
            path.write_text(json.dumps(payload), encoding="utf-8")
            with self.assertRaises(ValueError):
                validate_evidence_register(path)

    def test_assumption_drift_between_register_and_calculator_is_rejected(self):
        payload = json.loads(REGISTER.read_text(encoding="utf-8"))
        payload["providers"]["wise"]["markup"] = 0.99
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "register.json"
            path.write_text(json.dumps(payload), encoding="utf-8")
            with self.assertRaises(ValueError):
                validate_evidence_register(path)


if __name__ == "__main__":
    unittest.main()
