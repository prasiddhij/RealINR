"use strict";
(() => {
  const providers = [
    {name:"Wise", markup:0.006, flat:4.14, fira:0},
    {name:"Skydo", markup:0, flat:19, fira:0},
    {name:"Payoneer", markup:0.02, flat:0, fira:0},
    {name:"PayPal", markup:0.04, flat:0.30, fira:0},
    {name:"Indian Bank (SWIFT)", markup:0.02, flat:15, fira:500}
  ];
  const fallback = {"AUD":55,"BGN":50,"BRL":15,"CAD":62,"CHF":105,"CNY":12,"CZK":3.8,"DKK":12.2,"EUR":91.2,"GBP":107.8,"HKD":10.8,"HUF":0.23,"IDR":0.0052,"ILS":23,"ISK":0.62,"JPY":0.57,"KRW":0.061,"MXN":4.9,"MYR":19.5,"NOK":7.8,"NZD":50,"PHP":1.5,"PLN":21,"RON":18.3,"SEK":8.2,"SGD":63.1,"THB":2.4,"TRY":2,"USD":84.5,"ZAR":4.5};
  let midRate = fallback.USD;
  let rateIsLive = false;
  const $ = selector => document.querySelector(selector);
  const fmt = value => "₹" + Number(value).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
  const gst = gross => {
    let taxable;
    if (gross <= 100000) taxable = Math.max(250, gross * 0.01);
    else if (gross <= 1000000) taxable = 1000 + (gross - 100000) * 0.005;
    else taxable = Math.min(60000, 5500 + (gross - 1000000) * 0.001);
    return taxable * 0.18;
  };
  function calculate() {
    const amountInput = $("#amount");
    const currency = $("#currency").value;
    const amount = Number(amountInput.value);
    $("#currencyMark").textContent = currency;
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
      $("#status").textContent = "Please enter an amount greater than 0 and no more than 100,000,000.";
      $("#rows").innerHTML = '<tr><td colspan="5">Enter a valid invoice amount to see your comparison.</td></tr>';
      $("#ideal").textContent = "—";
      return;
    }
    const ideal = amount * midRate;
    $("#ideal").textContent = fmt(ideal);
    const results = providers.map(provider => {
      const afterFlatFee = Math.max(0, amount - provider.flat);
      const appliedRate = midRate * (1 - provider.markup);
      const grossInr = afterFlatFee * appliedRate;
      const tax = gst(grossInr);
      const payout = Math.max(0, grossInr - tax - provider.fira);
      return {...provider, appliedRate, tax, payout, cost:Math.max(0, ideal - payout)};
    }).sort((a,b) => b.payout - a.payout);
    $("#rows").innerHTML = results.map((r,i) => `<tr class="${i===0?"best":""}">
      <td><strong>${r.name}</strong>${i===0?'<small>HIGHEST ESTIMATED PAYOUT</small>':""}</td>
      <td>${fmt(r.appliedRate)}</td><td>${fmt(r.tax)}</td>
      <td class="cost">−${fmt(r.cost)}</td><td><strong>${fmt(r.payout)}</strong></td>
    </tr>`).join("");
    $("#rate").textContent = "1 " + currency + " → " + fmt(midRate);
    $("#rateNote").textContent = rateIsLive ? "Live Frankfurter reference rate" : "Illustrative fallback rate; live rate unavailable";
    $("#status").textContent = rateIsLive ? "Calculation updated using a live reference rate." : "Calculation ready using an indicative fallback rate.";
  }
  // Rate transport is isolated from the deterministic calculation/rendering path.
  let rateRequestId = 0;
  async function refreshRate() {
    const currency = $("#currency").value;
    const requestId = ++rateRequestId;
    rateIsLive = false;
    midRate = fallback[currency];
    calculate(); // Render immediately; never block on a third-party service.
    $("#status").textContent = "Loading reference rate; showing fallback estimate temporarily.";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const url = "https://api.frankfurter.dev/v1/latest?base="+encodeURIComponent(currency)+"&symbols=INR";
      const response = await fetch(url, {headers:{Accept:"application/json"}, signal:controller.signal});
      if (!response.ok) throw new Error("Rate service returned HTTP "+response.status);
      const data = await response.json();
      if (!data || data.base !== currency || !data.rates || !Object.prototype.hasOwnProperty.call(data.rates,"INR")) {
        throw new Error("Rate response did not match the requested currency.");
      }
      const rate = Number(data.rates.INR);
      if (!Number.isFinite(rate) || rate <= 0 || rate > 1000000) throw new Error("Rate response contained an invalid INR value.");
      if (requestId !== rateRequestId) return; // Ignore stale responses after a currency change.
      midRate = rate;
      rateIsLive = true;
    } catch (error) {
      if (requestId === rateRequestId) {
        $("#status").textContent = "Live reference rate unavailable ("+(error.name==="AbortError"?"request timed out": "service/network error")+
          "). Showing the labelled fallback estimate.";
      }
    } finally {
      clearTimeout(timeout);
      if (requestId === rateRequestId) calculate();
    }
  }
  $("#calc").addEventListener("submit", event => { event.preventDefault(); calculate(); });
  $("#amount").addEventListener("input", calculate);
  $("#currency").addEventListener("change", refreshRate);
  document.querySelectorAll("[data-amount]").forEach(button => button.addEventListener("click", () => {
    $("#amount").value = button.dataset.amount; calculate();
  }));
  const themeButton = $("#themeToggle");
  function applyTheme(theme) {
    document.body.classList.toggle("light", theme === "light");
    themeButton.textContent = theme === "light" ? "☾ Dark mode" : "☼ Light mode";
    themeButton.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
  }
  let savedTheme = "dark";
  try { savedTheme = localStorage.getItem("realinr-theme") || "dark"; } catch (_) {}
  applyTheme(savedTheme);
  themeButton.addEventListener("click", () => {
    const next = document.body.classList.contains("light") ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem("realinr-theme", next); } catch (_) {}
  });
  function csvCell(value) { return '"'+String(value).replace(/"/g,'""')+'"'; }
  $("#exportCsv").addEventListener("click", () => {
    const rows = [["Provider","Applied rate INR","Estimated GST INR","Estimated cost INR","Net payout INR"],
      ...Array.from($("#rows").querySelectorAll("tr"), tr => Array.from(tr.querySelectorAll("td"), td => td.innerText.trim()))];
    const blob = new Blob([rows.map(row => row.map(csvCell).join(",")).join("\n")], {type:"text/csv;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href=url; link.download="realinr-payout-comparison.csv"; link.click();
    URL.revokeObjectURL(url);
  });
  $("#copyResults").addEventListener("click", async () => {
    const text = "RealINR payout comparison\n" + $("#rate").innerText + "\n" +
      Array.from($("#rows").querySelectorAll("tr"), tr => Array.from(tr.querySelectorAll("td"), td => td.innerText.trim()).join(" | ")).join("\n");
    try { await navigator.clipboard.writeText(text); $("#copyResults").textContent="Copied ✓"; }
    catch (_) { $("#copyResults").textContent="Copy unavailable"; }
    setTimeout(() => $("#copyResults").textContent="Copy comparison", 1800);
  });
  refreshRate();
})();