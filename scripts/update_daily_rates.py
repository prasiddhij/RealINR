"""Build the published INR reference-rate snapshot from a daily FX feed.

Primary: ExchangeRate-API open-access daily INR-base feed.
Fallback: Frankfurter v2 daily central-bank reference observations.
Rates are indicative references, not executable payout quotes.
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
PRIMARY_API = "https://open.er-api.com/v6/latest/INR"
FRANKFURTER_API = "https://api.frankfurter.dev/v2/rates?base=INR&quotes=" + ",".join(
    code for code in CURRENCIES if code not in OPTIONAL_CURRENCIES
)
OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "rates" / "latest.json"


def _validated_rates(raw_rates: dict) -> dict[str, float]:
    rates: dict[str, float] = {}
    for code in CURRENCIES:
        if code in OPTIONAL_CURRENCIES and code not in raw_rates:
            continue
        try:
            units_per_inr = Decimal(str(raw_rates[code]))
            if not units_per_inr.is_finite() or units_per_inr <= 0:
                raise InvalidOperation
            rates[code] = float(Decimal("1") / units_per_inr)
        except (InvalidOperation, TypeError, ValueError, ZeroDivisionError, KeyError):
            raise ValueError(f"Missing or invalid source rate for {code}") from None
    if len(rates) < len(CURRENCIES) - len(OPTIONAL_CURRENCIES):
        raise ValueError("Insufficient currency coverage")
    return rates


def build_snapshot(payload, retrieved_at: str) -> dict:
    if isinstance(payload, dict):
        if payload.get("result") != "success" or payload.get("base_code") != "INR":
            raise ValueError("Unexpected ExchangeRate-API response metadata")
        raw_rates = payload.get("rates")
        if not isinstance(raw_rates, dict):
            raise ValueError("ExchangeRate-API response has no rates object")
        rates = _validated_rates(raw_rates)
        timestamp = payload.get("time_last_update_unix")
        if not isinstance(timestamp, (int, float)) or timestamp <= 0:
            raise ValueError("ExchangeRate-API response has no valid update timestamp")
        rate_date = datetime.fromtimestamp(timestamp, timezone.utc).date().isoformat()
        source = "ExchangeRate-API"
        source_url = PRIMARY_API
        source_updated_at = payload.get("time_last_update_utc")
    elif isinstance(payload, list) and payload:
        raw_rates: dict[str, float] = {}
        dates: set[str] = set()
        for row in payload:
            if not isinstance(row, dict) or row.get("base") != "INR":
                raise ValueError("Unexpected Frankfurter v2 base currency")
            date, quote = row.get("date"), row.get("quote")
            if not isinstance(date, str) or not isinstance(quote, str):
                raise ValueError("Frankfurter row is missing date or quote")
            dates.add(date)
            try:
                value = Decimal(str(row.get("rate")))
                if not value.is_finite() or value <= 0:
                    raise InvalidOperation
                raw_rates[quote] = float(value)
            except (InvalidOperation, TypeError, ValueError):
                raise ValueError(f"Invalid Frankfurter rate for {quote}") from None
        if len(dates) != 1:
            raise ValueError("Frankfurter response contains mixed observation dates")
        rates = _validated_rates(raw_rates)
        rate_date = next(iter(dates))
        source = "Frankfurter"
        source_url = FRANKFURTER_API
        source_updated_at = None
    else:
        raise ValueError("Unsupported or empty daily FX response")

    canonical = json.dumps(rates, sort_keys=True, separators=(",", ":")).encode()
    return {
        "source": source,
        "source_url": source_url,
        "base_currency": "INR",
        "quote_convention": "INR per one unit of foreign currency",
        "rate_date": rate_date,
        "source_updated_at": source_updated_at,
        "retrieved_at_utc": retrieved_at,
        "rates": rates,
        "rates_sha256": hashlib.sha256(canonical).hexdigest(),
        "limitations": "Daily indicative reference rates, not executable bank or payment-provider quotes. Dates reflect the provider's last update or latest published reference observation."
    }


def _fetch_json(url: str):
    request = Request(url, headers={"User-Agent": "REALINR-daily-reference-rate-refresh/2.0"})
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Rate source returned HTTP {response.status}")
        return json.loads(response.read().decode("utf-8"))


def main() -> None:
    retrieved = datetime.now(timezone.utc).isoformat()
    try:
        snapshot = build_snapshot(_fetch_json(PRIMARY_API), retrieved)
        print("Using primary ExchangeRate-API daily feed")
    except Exception as primary_error:
        print(f"Primary daily feed unavailable ({primary_error}); trying Frankfurter fallback")
        snapshot = build_snapshot(_fetch_json(FRANKFURTER_API), retrieved)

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
    temporary.write_text(json.dumps(snapshot, indent=2) + chr(10), encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Updated {OUTPUT} from {snapshot['source']} for {snapshot['rate_date']} with {len(snapshot['rates'])} currencies")


if __name__ == "__main__":
    main()
