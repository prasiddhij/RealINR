"""Build the published INR reference-rate snapshot from Frankfurter v2."""
from __future__ import annotations

import hashlib
import json
from datetime import date as date_type, datetime, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.request import Request, urlopen

CURRENCIES = (
    "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP",
    "HKD", "HUF", "IDR", "ILS", "ISK", "JPY", "KRW", "MXN", "MYR",
    "NOK", "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY",
    "USD", "ZAR",
)
FRANKFURTER_API = "https://api.frankfurter.dev/v2/rates?base=INR&quotes=" + ",".join(CURRENCIES)
OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "rates" / "latest.json"


def build_snapshot(payload, retrieved_at: str) -> dict:
    if not isinstance(payload, list) or not payload:
        raise ValueError("Frankfurter returned an empty or invalid response")
    raw_rates: dict[str, Decimal] = {}
    dates: dict[str, str] = {}
    for row in payload:
        if not isinstance(row, dict) or row.get("base") != "INR":
            raise ValueError("Unexpected Frankfurter base currency")
        date, quote = row.get("date"), row.get("quote")
        if not isinstance(date, str) or quote not in CURRENCIES:
            raise ValueError("Frankfurter row has an invalid date or quote")
        try:
            observation_date = date_type.fromisoformat(date)
        except (TypeError, ValueError):
            raise ValueError(f"Invalid Frankfurter observation date for {quote}") from None
        if observation_date > datetime.now(timezone.utc).date():
            raise ValueError(f"Frankfurter observation date is in the future for {quote}")
        try:
            value = Decimal(str(row.get("rate")))
            if not value.is_finite() or value <= 0:
                raise InvalidOperation
        except (InvalidOperation, TypeError, ValueError):
            raise ValueError(f"Invalid Frankfurter rate for {quote}") from None
        if quote not in dates or date > dates[quote]:
            dates[quote] = date
            raw_rates[quote] = value
    missing = sorted(set(CURRENCIES) - set(raw_rates))
    if missing:
        raise ValueError("Frankfurter response is missing required currencies: " + ", ".join(missing))
    if not raw_rates:
        raise ValueError("Frankfurter returned no usable currency observations")
    rates = {code: float(Decimal("1") / value) for code, value in raw_rates.items()}
    latest_date = max(dates.values())
    canonical = json.dumps(
        {"rates": rates, "dates": dates}, sort_keys=True, separators=(",", ":")
    ).encode()
    return {
        "source": "Frankfurter",
        "source_url": FRANKFURTER_API,
        "base_currency": "INR",
        "quote_convention": "INR per one unit of foreign currency",
        "rate_date": latest_date,
        "rate_dates": dates,
        "source_updated_at": None,
        "retrieved_at_utc": retrieved_at,
        "rates": rates,
        "rates_sha256": hashlib.sha256(canonical).hexdigest(),
        "limitations": "Frankfurter daily reference rates, not executable bank or payment-provider quotes. Each currency uses its own latest published observation date; retrieval time is recorded separately."
    }


def main() -> None:
    request = Request(FRANKFURTER_API, headers={"User-Agent": "REALINR-Frankfurter-reference-refresh/4.0"})
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Frankfurter returned HTTP {response.status}")
        payload = json.loads(response.read().decode("utf-8"))
    snapshot = build_snapshot(payload, datetime.now(timezone.utc).isoformat())
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(snapshot, indent=2) + chr(10), encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Published {len(snapshot['rates'])} Frankfurter INR reference rates; latest observation {snapshot['rate_date']}")


if __name__ == "__main__":
    main()
