"""Provider tariff evidence governance for RealINR.

This enforces provenance and independent-reconciliation metadata. It cannot authenticate
source records or establish that a human review actually occurred. No provider is marked verified by default.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

from src.calculations import PLATFORMS

ALLOWED_STATUSES = {"unverified", "verified", "account_quote"}


def validate_evidence_register(path: str | Path) -> dict:
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    if payload.get("schema_version") != 1:
        raise ValueError("Unsupported provider evidence schema_version.")
    providers = payload.get("providers")
    if not isinstance(providers, dict) or set(providers) != set(PLATFORMS):
        raise ValueError("Evidence register providers must match the calculator provider keys.")

    for key, assumption in PLATFORMS.items():
        entry = providers[key]
        for field in ("markup", "flat_fee", "fira_inr"):
            if entry.get(field) != assumption[field]:
                raise ValueError(f"{key}: {field} differs from src.calculations.PLATFORMS.")
        status = entry.get("status")
        if status not in ALLOWED_STATUSES:
            raise ValueError(f"{key}: unsupported evidence status.")
        url, accessed, scope = (entry.get("source_url"), entry.get("accessed_on"), entry.get("scope"))
        if status == "unverified":
            if any((url, accessed, scope)):
                raise ValueError(f"{key}: unverified entries must not imply attached evidence.")
            continue
        parsed = urlparse(url or "")
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError(f"{key}: verified evidence requires an HTTPS source URL.")
        try:
            date.fromisoformat(accessed or "")
        except ValueError:
            raise ValueError(f"{key}: verified evidence requires accessed_on in YYYY-MM-DD format.") from None
        if not isinstance(scope, str) or len(scope.strip()) < 12:
            raise ValueError(f"{key}: verified evidence requires a meaningful corridor and account scope.")
        if not isinstance(entry.get("reviewer"), str) or not entry["reviewer"].strip():
            raise ValueError(f"{key}: verified evidence requires a primary reviewer.")
        reconciliation = entry.get("reconciliation")
        if not isinstance(reconciliation, dict):
            raise ValueError(f"{key}: verified evidence requires independent real-payout reconciliation.")
        if reconciliation.get("result") != "pass":
            raise ValueError(f"{key}: reconciliation must have a passing result.")
        count = reconciliation.get("real_observation_count")
        if not isinstance(count, int) or count < 1:
            raise ValueError(f"{key}: at least one real payout observation is required.")
        if reconciliation.get("reconciled_observation_count") != count:
            raise ValueError(f"{key}: every real payout observation must be reconciled.")
        independent = reconciliation.get("independent_reviewer")
        if not isinstance(independent, str) or not independent.strip() or independent.strip() == entry["reviewer"].strip():
            raise ValueError(f"{key}: a different independent reviewer is required.")
        try:
            date.fromisoformat(reconciliation.get("reconciled_on", ""))
        except (TypeError, ValueError):
            raise ValueError(f"{key}: reconciliation requires reconciled_on in YYYY-MM-DD format.") from None
        reference = reconciliation.get("evidence_reference")
        if not isinstance(reference, str) or len(reference.strip()) < 8:
            raise ValueError(f"{key}: a durable redacted evidence reference is required.")
        explanation = reconciliation.get("variance_explanation")
        if not isinstance(explanation, str) or len(explanation.strip()) < 12:
            raise ValueError(f"{key}: reconciliation variance explanation is required.")
    return payload


def main() -> int:
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", default="data/provider_fee_evidence.json")
    args = parser.parse_args()
    payload = validate_evidence_register(args.path)
    counts = {status: sum(p["status"] == status for p in payload["providers"].values())
              for status in sorted(ALLOWED_STATUSES)}
    print(json.dumps({"providers": len(payload["providers"]), "evidence_status": counts}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
