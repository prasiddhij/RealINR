"""Operational smoke checks for the public RealINR site and FX reference API.

This checks availability, response shape and request latency. It does not certify
rate accuracy, provider pricing, tax treatment or financial calculation correctness.
"""
from __future__ import annotations

import json
import os
import sys
import time
from datetime import datetime, timezone
from urllib.error import URLError
from urllib.request import Request, urlopen

SITE_URL = os.getenv("REALINR_SITE_URL", "https://prasiddhij.github.io/RealINR/")
FX_URL = os.getenv("REALINR_FX_URL", "https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR")
MAX_LATENCY_MS = float(os.getenv("REALINR_MAX_LATENCY_MS", "5000"))


def fetch(url: str) -> tuple[int, float, bytes]:
    request = Request(url, headers={"User-Agent": "REALINR-availability-monitor/1.0"})
    started = time.perf_counter()
    with urlopen(request, timeout=15) as response:
        body = response.read()
        return response.status, (time.perf_counter() - started) * 1000, body


def check_site() -> dict:
    status, latency, body = fetch(SITE_URL)
    text = body.decode("utf-8", errors="replace")
    passed = status == 200 and "REALINR" in text
    return {"check": "pages_site", "url": SITE_URL, "http_status": status,
            "latency_ms": round(latency, 2), "content_marker": "REALINR" in text,
            "passed": passed and latency <= MAX_LATENCY_MS}


def check_fx_api() -> dict:
    status, latency, body = fetch(FX_URL)
    payload = json.loads(body)
    rate = payload.get("rates", {}).get("INR")
    valid = (status == 200 and payload.get("base") == "USD"
             and isinstance(rate, (int, float)) and rate > 0)
    return {"check": "frankfurter_api", "url": FX_URL, "http_status": status,
            "latency_ms": round(latency, 2), "base": payload.get("base"),
            "inr_rate_present": valid, "rate_date": payload.get("date"),
            "passed": valid and latency <= MAX_LATENCY_MS}


def main() -> int:
    checks = []
    for check in (check_site, check_fx_api):
        try:
            checks.append(check())
        except (OSError, URLError, TimeoutError, ValueError, KeyError) as exc:
            checks.append({"check": check.__name__, "passed": False,
                           "error": f"{type(exc).__name__}: {exc}"})
    report = {"checked_at": datetime.now(timezone.utc).isoformat(),
              "max_latency_ms": MAX_LATENCY_MS, "checks": checks,
              "passed": all(item["passed"] for item in checks)}
    print(json.dumps(report, indent=2))
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
