"""Fetch and validate Frankfurter v2 daily INR reference-rate observations.

These are published reference observations, not executable remittance quotes.
"""
from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.request import Request, urlopen

CURRENCIES = (
    "AUD", "BGN", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR",
    "GBP", "HKD", "HUF", "IDR", "ILS", "ISK", "JPY", "KRW", "MXN",
    "MYR", "NOK", "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB",
    "TRY", "USD", "ZAR",
)
OPTIONAL_CURRENCIES = {"BGN"}
QUOTES = ",".join(code for code in CURRENCIES if code not in OPTIONAL_CURRENCIES)
API = f"https://api.frankfurter.dev/v2/rates?base=INR&quotes={QUOTES}"
OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "rates" / "latest.json"


def build_snapshot(payload: list[dict], retrieved_at: str) -> dict:
    if not isinstance(payload, list) or not payload:
        raise ValueError("Unexpected Frankfurter v2 response: expected rate rows")

    rates: dict[str, float] = {}
    dates: set[str] = set()
    for row in payload:
        if not isinstance(row, dict) or row.get("base") != "INR":
            raise ValueError("Unexpected Frankfurter v2 base currency")
        date = row.get("date")
        quote = row.get("quote")
        if not isinstance(date, str) or not isinstance(quote, str):
            raise ValueError("Frankfurter v2 row is missing date or quote")
        dates.add(date)
        try:
            units_per_inr = Decimal(str(row.get("rate")))
            if not units_per_inr.is_finite() or units_per_inr <= 0:
                raise InvalidOperation
            rates[quote] = float(Decimal("1") / units_per_inr)
        except (InvalidOperation, TypeError, ValueError, ZeroDivisionError):
            raise ValueError(f"Invalid source rate for {quote}") from None

    if len(dates) != 1:
        raise ValueError("Frankfurter v2 response contains mixed observation dates")
    missing = set(CURRENCIES) - OPTIONAL_CURRENCIES - set(rates)
    if missing:
        raise ValueError("Missing required source rates: " + ", ".join(sorted(missing)))
    if any(code not in CURRENCIES for code in rates):
        raise ValueError("Frankfurter returned an unexpected currency")

    canonical = json.dumps(rates, sort_keys=True, separators=(",", ":")).encode()
    return {
        "source": "Frankfurter",
        "source_url": API,
        "base_currency": "INR",
        "quote_convention": "INR per one unit of foreign currency",
        "rate_date": next(iter(dates)),
        "retrieved_at_utc": retrieved_at,
        "rates": rates,
        "rates_sha256": hashlib.sha256(canonical).hexdigest(),
        "limitations": "Daily ECB reference rates; not live executable provider quotes. Weekend and holiday dates use the latest available publication."
    }


def main() -> None:
    request = Request(API, headers={"User-Agent": "REALINR-daily-reference-rate-refresh/2.0"})
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Frankfurter returned HTTP {response.status}")
        payload = json.loads(response.read().decode("utf-8"))
    snapshot = build_snapshot(payload, datetime.now(timezone.utc).isoformat())

    if OUTPUT.exists():
        try:
            previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
            previous_date = previous.get("rate_date")
            if isinstance(previous_date, str) and previous_date > snapshot["rate_date"]:
                print(f"Keeping newer stored rate date {previous_date}; source returned {snapshot['rate_date']}")
                return
        except (OSError, json.JSONDecodeError):
            pass

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(snapshot, indent=2) + "\\n", encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Updated {OUTPUT} for {snapshot['rate_date']} with {len(snapshot['rates'])} currencies")


if __name__ == "__main__":
    main()
