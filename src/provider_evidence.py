"""Provider tariff evidence governance for RealINR.

This validates provenance metadata; it does not verify that a provider's price is
accurate or current. No provider is marked verified by default.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

from src.calculations import PLATFORMS, D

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
            if D(entry.get(field)) != assumption[field]:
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
            raise ValueError(f"{key}: verified evidence requires a reviewer.")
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
