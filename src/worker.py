from flask import Flask, Response, render_template_string, request
from workers import wsgi
from pyodide.ffi import run_sync
from js import fetch

app = Flask(__name__)

# Illustrative comparison assumptions only. Verify providers' current pricing.
PLATFORMS = {
    "wise": {"name": "Wise", "markup": 0.006, "flat_fee": 4.14, "fira_inr": 0},
    "skydo": {"name": "Skydo", "markup": 0.000, "flat_fee": 19.00, "fira_inr": 0},
    "payoneer": {"name": "Payoneer", "markup": 0.020, "flat_fee": 0.00, "fira_inr": 0},
    "paypal": {"name": "PayPal", "markup": 0.040, "flat_fee": 0.30, "fira_inr": 0},
    "swift": {"name": "Indian Bank (SWIFT)", "markup": 0.020, "flat_fee": 15.00, "fira_inr": 500},
}
CURRENCY_NAMES = {
    "AUD": "Australian Dollar",
    "BGN": "Bulgarian Lev",
    "BRL": "Brazilian Real",
    "CAD": "Canadian Dollar",
    "CHF": "Swiss Franc",
    "CNY": "Chinese Yuan",
    "CZK": "Czech Koruna",
    "DKK": "Danish Krone",
    "EUR": "Euro",
    "GBP": "British Pound",
    "HKD": "Hong Kong Dollar",
    "HUF": "Hungarian Forint",
    "IDR": "Indonesian Rupiah",
    "ILS": "Israeli New Shekel",
    "ISK": "Icelandic Króna",
    "JPY": "Japanese Yen",
    "KRW": "South Korean Won",
    "MXN": "Mexican Peso",
    "MYR": "Malaysian Ringgit",
    "NOK": "Norwegian Krone",
    "NZD": "New Zealand Dollar",
    "PHP": "Philippine Peso",
    "PLN": "Polish Złoty",
    "RON": "Romanian Leu",
    "SEK": "Swedish Krona",
    "SGD": "Singapore Dollar",
    "THB": "Thai Baht",
    "TRY": "Turkish Lira",
    "USD": "US Dollar",
    "ZAR": "South African Rand"
}
CURRENCIES = set(CURRENCY_NAMES)
FALLBACK_RATES = {
    "AUD": 55,
    "BGN": 50,
    "BRL": 15,
    "CAD": 62,
    "CHF": 105,
    "CNY": 12,
    "CZK": 3.8,
    "DKK": 12.2,
    "EUR": 91.2,
    "GBP": 107.8,
    "HKD": 10.8,
    "HUF": 0.23,
    "IDR": 0.0052,
    "ILS": 23,
    "ISK": 0.62,
    "JPY": 0.57,
    "KRW": 0.061,
    "MXN": 4.9,
    "MYR": 19.5,
    "NOK": 7.8,
    "NZD": 50,
    "PHP": 1.5,
    "PLN": 21,
    "RON": 18.3,
    "SEK": 8.2,
    "SGD": 63.1,
    "THB": 2.4,
    "TRY": 2,
    "USD": 84.5,
    "ZAR": 4.5
}

def get_live_rate(currency):
    try:
        url = f"https://api.frankfurter.dev/v1/latest?base={currency}&symbols=INR"
        response = run_sync(fetch(url))
        if not response.ok:
            raise ValueError("Rate service unavailable")
        payload = run_sync(response.json())
        return float(payload["rates"]["INR"]), "Live reference rate from Frankfurter"
    except Exception:
        return FALLBACK_RATES[currency], "Fallback estimate; live rate unavailable"

def calculate_indian_forex_gst(gross_inr):
    # Indicative estimate based on the assumptions supplied for this prototype.
    if gross_inr <= 100_000:
        taxable_value = max(250, 0.01 * gross_inr)
    elif gross_inr <= 1_000_000:
        taxable_value = 1_000 + 0.005 * (gross_inr - 100_000)
    else:
        taxable_value = min(60_000, 5_500 + 0.001 * (gross_inr - 1_000_000))
    return round(taxable_value * 0.18, 2)

HTML = r"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Estimate international freelancer payouts in Indian rupees.">
  <title>RealINR — International Payout Estimator</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
<div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
<main class="shell">
  <nav class="topbar"><a class="brand" href="/"><span class="brand-mark">R</span><span>real<span class="brand-accent">INR</span></span></a><div class="nav-actions"><span class="nav-note">INTERNATIONAL PAYOUT INTELLIGENCE</span><button type="button" id="themeToggle" class="theme-toggle">☼ Light mode</button></div></nav>
  <section class="hero"><div class="eyebrow"><span class="pulse"></span> THE FREELANCER'S EXCHANGE DESK</div>
    <h1>Know what lands<br><em>in your account.</em></h1>
    <p class="hero-copy">Compare estimated Indian-rupee payouts after transfer fees, exchange-rate markups and an indicative GST calculation.</p>
  </section>
  <section class="calculator panel">
    <div class="section-heading"><div><div class="kicker">01 / INPUT</div><h2>Set your invoice</h2></div><span class="live-tag"><span class="pulse"></span> RATE LOOKUP</span></div>
    {% if error %}<div class="error">{{ error }}</div>{% endif %}
    <form method="POST" class="form-grid">
      <label class="field amount-field"><span>INVOICE AMOUNT</span><div class="input-wrap"><input type="number" name="amount" min="0.01" max="100000000" step="0.01" value="{{ amount }}" required><span class="input-hint">{{ currency }}</span></div></label>
      <label class="field"><span>YOU'RE RECEIVING</span><select name="currency">{% for curr in currencies %}<option value="{{ curr }}" {% if currency == curr %}selected{% endif %}>{{ curr }} · {{ currency_names[curr] }}</option>{% endfor %}</select></label>
      <button class="calculate" type="submit">Calculate payout <span>↗</span></button>
    </form><div class="quick-amounts"><span>QUICK AMOUNTS</span><button type="button" data-amount="500">500</button><button type="button" data-amount="1000">1,000</button><button type="button" data-amount="2500">2,500</button><button type="button" data-amount="5000">5,000</button></div>
  </section>
  <section class="rate-strip">
    <div><span class="kicker">REFERENCE EXCHANGE RATE</span><strong>1 {{ currency }} <b>→</b> ₹{{ "%.4f"|format(mid_rate) }}</strong><small>{{ rate_note }}</small></div>
    <div class="ideal"><span class="kicker">THEORETICAL VALUE · ZERO FEES</span><strong>₹{{ "{:,.2f}".format(ideal_inr) }}</strong><small>Before provider and tax costs</small></div>
  </section>
  <section class="results-section"><div class="section-heading results-heading"><div><div class="kicker">02 / COMPARISON</div><h2>Estimated payout</h2></div><span class="result-count">{{ results|length }} METHODS</span></div>
    <div class="table-actions"><button type="button" id="copyResults" class="utility-btn">Copy comparison</button><button type="button" id="exportCsv" class="utility-btn">Export CSV ↓</button></div><div class="table-wrap panel"><table><thead><tr><th>PLATFORM / METHOD</th><th>APPLIED RATE</th><th>GST EST.</th><th>EST. COST</th><th class="right">NET PAYOUT</th></tr></thead><tbody>
    {% for r in results %}<tr class="{% if loop.first %}best-row{% endif %}"><td><div class="provider"><span class="provider-icon">{{ r.name[0] }}</span><span>{{ r.name }}{% if loop.first %}<small class="best-label">HIGHEST ESTIMATED PAYOUT</small>{% endif %}</span></div></td><td>₹{{ "%.4f"|format(r.effective_rate) }}</td><td>₹{{ "{:,.2f}".format(r.gst) }}</td><td class="cost">−₹{{ "{:,.2f}".format(r.lost) }}</td><td class="right payout">₹{{ "{:,.2f}".format(r.final_inr) }}</td></tr>{% endfor %}
    </tbody></table></div><p class="footnote">Ranked by estimated net payout, using the assumptions configured in this demo.</p>
  </section>
  <section class="disclaimer panel"><div class="info-icon">i</div><div><strong>Important: estimates, not quotes or tax advice.</strong><p>Provider pricing, intermediary-bank deductions, exchange rates and GST treatment can change by account, transaction type and date. Fees shown are illustrative and subtracted in the selected source currency. The GST calculation is an indicative implementation of supplied assumptions, not a confirmation that Rule 32 applies to your transaction. Verify provider fees and tax treatment before relying on these estimates.</p></div></section>
  <footer><span>REALINR <span class="footer-dot">●</span> BUILT FOR CLEARER CROSS-BORDER PAYOUTS</span><span class="creator-credit">By Prasiddhi B <i>·</i> Reference rates only.</span></footer>
</main><script>const tb=document.querySelector("#themeToggle");function theme(t){document.body.classList.toggle("light",t==="light");tb.textContent=t==="light"?"☾ Dark mode":"☼ Light mode"}let st="dark";try{st=localStorage.getItem("realinr-theme")||"dark"}catch{}theme(st);tb.onclick=()=>{st=document.body.classList.contains("light")?"dark":"light";theme(st);try{localStorage.setItem("realinr-theme",st)}catch{}};document.querySelectorAll("[data-amount]").forEach(b=>b.onclick=()=>{document.querySelector("[name=amount]").value=b.dataset.amount});function rows(){return Array.from(document.querySelectorAll("tbody tr"),tr=>Array.from(tr.querySelectorAll("td"),td=>td.innerText.trim()).join(" | ")).join("\\n")}document.querySelector("#copyResults").onclick=async()=>{try{await navigator.clipboard.writeText("RealINR payout comparison\\n"+rows());document.querySelector("#copyResults").textContent="Copied ✓"}catch{document.querySelector("#copyResults").textContent="Copy unavailable"}};document.querySelector("#exportCsv").onclick=()=>{const lines=[["Provider","Applied rate","GST","Estimated cost","Net payout"],...Array.from(document.querySelectorAll("tbody tr"),tr=>Array.from(tr.querySelectorAll("td"),td=>td.innerText.trim()))];const csv=lines.map(r=>r.map(v=>\x27"\x27+v.replace(/"/g,\x27""\x27)+\x27"\x27).join(",")).join("\\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="realinr-comparison.csv";a.click()};</script></body></html>"""

@app.route("/", methods=["GET", "POST"])
def index():
    error = None
    try:
        amount = float(request.form.get("amount", "1000"))
        currency = request.form.get("currency", "USD").upper()
        if not (0 < amount <= 100_000_000):
            raise ValueError("Enter an amount greater than 0 and no more than 100,000,000.")
        if currency not in CURRENCIES:
            raise ValueError("Choose a supported currency.")
    except (TypeError, ValueError) as exc:
        amount, currency = 1000.0, "USD"
        error = str(exc) or "Please enter a valid amount."

    mid_rate, rate_note = get_live_rate(currency)
    ideal_inr = round(amount * mid_rate, 2)
    results = []
    for platform in PLATFORMS.values():
        net_foreign = max(0, amount - platform["flat_fee"])
        effective_rate = mid_rate * (1 - platform["markup"])
        gross_inr = net_foreign * effective_rate
        gst_inr = calculate_indian_forex_gst(gross_inr)
        final_inr = round(max(0, gross_inr - gst_inr - platform["fira_inr"]), 2)
        results.append({
            "name": platform["name"], "effective_rate": effective_rate,
            "gst": gst_inr, "lost": round(max(0, ideal_inr - final_inr), 2),
            "final_inr": final_inr
        })
    results.sort(key=lambda item: item["final_inr"], reverse=True)
    return render_template_string(HTML, amount=amount, currency=currency,
        mid_rate=mid_rate, ideal_inr=ideal_inr, rate_note=rate_note,
        results=results, error=error, currencies=sorted(CURRENCIES), currency_names=CURRENCY_NAMES)

@app.route("/<path:path>", methods=["GET"])
def assets(path):
    env = request.environ["workers.env"]
    asset_response = run_sync(env.ASSETS.fetch(f"https://assets.local/{path}"))
    body = run_sync(asset_response.bytes())
    return Response(body, status=asset_response.status, headers=asset_response.headers)

Default = wsgi.entrypoint(app)
