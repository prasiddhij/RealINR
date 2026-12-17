"""Daily monitor for official provider-pricing and Indian GST source changes.

The monitor records source fingerprints and change flags. It deliberately does not
rewrite fee assumptions or tax rules from arbitrary page text: source changes require
structured parsing and review before the calculator can safely apply them.
"""
from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "pricing-monitor" / "latest.json"
HISTORY = ROOT / "docs" / "pricing-monitor" / "history.json"
HISTORY_LIMIT = 90
SOURCES = {
    "wise_india_receive": ("provider", "https://wise.com/in/pricing/receive"),
    "wise_india_business": ("provider", "https://wise.com/in/pricing/business/"),
    "skydo": ("provider", "https://www.skydo.com/pricing"),
    "payoneer_india": ("provider", "https://www.payoneer.com/en-in/about/pricing/"),
    "paypal_india": ("provider", "https://www.paypal.com/in/business/paypal-business-fees"),
    "cbic_tax_information": ("gst", "https://taxinformation.cbic.gov.in/"),
    "gst_council": ("gst", "https://gstcouncil.gov.in/"),
}


def fetch(url: str) -> bytes:
    request = Request(url, headers={"User-Agent": "REALINR-pricing-and-tax-source-monitor/1.0"})
    with urlopen(request, timeout=25) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}")
        return response.read()


def page_text(raw: bytes) -> str:
    decoded = raw.decode("utf-8", errors="replace")
    decoded = re.sub(r"(?is)<(?:script|style)[^>]*>.*?</(?:script|style)>", " ", decoded)
    decoded = re.sub(r"(?s)<[^>]+>", " ", decoded)
    return re.sub(r"\s+", " ", unescape(decoded)).strip()


def build_report(previous: dict | None = None, checked_at: str | None = None) -> dict:
    previous_sources = (previous or {}).get("sources", {})
    checked_at = checked_at or datetime.now(timezone.utc).isoformat()
    sources = {}
    for key, (kind, url) in SOURCES.items():
        old = previous_sources.get(key, {})
        try:
            raw = fetch(url)
            text = page_text(raw)
            digest = hashlib.sha256(raw).hexdigest()
            changed = bool(old.get("http_content_sha256") and old["http_content_sha256"] != digest)
            sources[key] = {
                "kind": kind, "url": url, "status": "reachable",
                "http_content_sha256": digest, "changed_since_previous_check": changed,
                "checked_at_utc": checked_at,
                "last_successful_check_utc": checked_at,
                "change_action": "review_required" if changed else "no_change_detected",
                "page_excerpt": text[:500],
            }
        except (OSError, URLError, TimeoutError, RuntimeError) as exc:
            sources[key] = {
                "kind": kind, "url": url, "status": "unavailable",
                "checked_at_utc": checked_at,
                "last_successful_check_utc": old.get("last_successful_check_utc") or (old.get("checked_at_utc") if old.get("status") == "reachable" else None),
                "http_content_sha256": old.get("http_content_sha256"),
                "error": f"{type(exc).__name__}: {exc}",
                "change_action": "retry_required",
            }
    changed = [key for key, value in sources.items() if value.get("changed_since_previous_check")]
    failed = [key for key, value in sources.items() if value["status"] != "reachable"]
    return {
        "schema_version": 1,
        "checked_at_utc": checked_at,
        "schedule": "daily",
        "summary": {
            "sources_checked": len(sources), "sources_unavailable": failed,
            "source_changes_detected": changed,
            "manual_review_required": bool(changed or failed),
        },
        "automation_policy": {
            "provider_fees_auto_overwritten": False,
            "gst_rules_auto_overwritten": False,
            "reason": "A changed webpage is not a validated tariff or legal amendment. Only structured, dated, scope-matched evidence may change calculation defaults. GST amendments require notification-level review and effective-date validation.",
        },
        "sources": sources,
    }


def main() -> None:
    previous = None
    if OUTPUT.exists():
        try:
            previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            previous = None
    report = build_report(previous)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    history = []
    if HISTORY.exists():
        try:
            history = json.loads(HISTORY.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            history = []
    history.insert(0, {
        "checked_at_utc": report["checked_at_utc"],
        "summary": report["summary"],
        "sources": {
            key: {
                "status": value["status"],
                "checked_at_utc": value["checked_at_utc"],
                "last_successful_check_utc": value.get("last_successful_check_utc"),
                "changed_since_previous_check": value.get("changed_since_previous_check", False),
                "change_action": value["change_action"],
                "url": value["url"],
            }
            for key, value in report["sources"].items()
        },
    })
    HISTORY.write_text(json.dumps(history[:HISTORY_LIMIT], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report["summary"], indent=2))


if __name__ == "__main__":
    main()
