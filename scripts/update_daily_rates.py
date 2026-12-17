"""Fetch and validate the daily INR-base reference-rate snapshot for the Pages app.

Frankfurter rates are reference observations, not executable remittance quotes.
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
# BGN is retained in the interface for legacy invoices; ECB reference data may
# no longer publish it after Bulgaria's euro adoption. It remains a labelled
# fallback when absent from the source.
OPTIONAL_CURRENCIES = {"BGN"}
API = "https://api.frankfurter.dev/v1/latest?base=INR&symbols=" + ",".join(
    code for code in CURRENCIES if code not in OPTIONAL_CURRENCIES
)
OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "rates" / "latest.json"


def build_snapshot(payload: dict, retrieved_at: str) -> dict:
    if payload.get("base") != "INR" or not isinstance(payload.get("date"), str):
        raise ValueError("Unexpected Frankfurter response metadata")
    source_rates = payload.get("rates")
    if not isinstance(source_rates, dict):
        raise ValueError("Frankfurter response has no rates object")
    rates: dict[str, float] = {}
    missing = []
    for code in CURRENCIES:
        quoted = source_rates.get(code)
        if quoted is None and code in OPTIONAL_CURRENCIES:
            continue
        try:
            units_per_inr = Decimal(str(quoted))
            if not units_per_inr.is_finite() or units_per_inr <= 0:
                raise InvalidOperation
            rates[code] = float(Decimal("1") / units_per_inr)
        except (InvalidOperation, TypeError, ValueError, ZeroDivisionError):
            missing.append(code)
    if missing:
        raise ValueError("Missing or invalid source rates: " + ", ".join(missing))
    if len(rates) < len(CURRENCIES) - len(OPTIONAL_CURRENCIES):
        raise ValueError("Insufficient currency coverage")
    canonical = json.dumps(rates, sort_keys=True, separators=(",", ":")).encode()
    return {
        "source": "Frankfurter",
        "source_url": API,
        "base_currency": "INR",
        "quote_convention": "INR per one unit of foreign currency",
        "rate_date": payload["date"],
        "retrieved_at_utc": retrieved_at,
        "rates": rates,
        "rates_sha256": hashlib.sha256(canonical).hexdigest(),
        "limitations": "Daily ECB reference rates; not live executable provider quotes. Weekend and holiday dates use the latest available publication."
    }


def main() -> None:
    request = Request(API, headers={"User-Agent": "REALINR-daily-reference-rate-refresh/1.0"})
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Frankfurter returned HTTP {response.status}")
        payload = json.loads(response.read().decode("utf-8"))
    retrieved = datetime.now(timezone.utc).isoformat()
    snapshot = build_snapshot(payload, retrieved)
    if OUTPUT.exists():
        try:
            previous = json.loads(OUTPUT.read_text(encoding="utf-8"))
            previous_date = previous.get("rate_date")
            if isinstance(previous_date, str) and previous_date > snapshot["rate_date"]:
                print("Keeping newer stored rate date {}; source returned {}".format(previous_date, snapshot["rate_date"]))
                return
        except (OSError, json.JSONDecodeError):
            pass
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    temporary = OUTPUT.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")
    temporary.replace(OUTPUT)
    print(f"Updated {OUTPUT} for {snapshot['rate_date']} with {len(snapshot['rates'])} currencies")


if __name__ == "__main__":
    main()
