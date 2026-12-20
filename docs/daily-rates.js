"use strict";
(() => {
  const currencies = ["AUD","BRL","CAD","CHF","CNY","CZK","DKK","EUR","GBP","HKD","HUF","IDR","ILS","ISK","JPY","KRW","MXN","MYR","NOK","NZD","PHP","PLN","RON","SEK","SGD","THB","TRY","USD","ZAR"];
  const endpoint = "https://api.frankfurter.dev/v2/rates?base=INR&quotes=" + currencies.join(",");
  const state = window.RealINRRateData = {
    rates: {}, dates: {}, date: null, retrievedAt: null, source: "Frankfurter", status: "loading"
  };
  const refresh = () => fetch(endpoint, { cache: "no-store", headers: { "Accept": "application/json" } })
    .then(response => {
      if (!response.ok) throw new Error("Frankfurter HTTP " + response.status);
      const type = response.headers.get("content-type") || "";
      if (!type.toLowerCase().includes("json")) throw new Error("Frankfurter did not return JSON");
      return response.json();
    })
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) throw new Error("Frankfurter returned no observations");
      const rates = {}, dates = {};
      for (const row of rows) {
        if (!row || row.base !== "INR" || !currencies.includes(row.quote) ||
            typeof row.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
          throw new Error("Invalid Frankfurter observation");
        }
        const unitsPerInr = Number(row.rate);
        if (!Number.isFinite(unitsPerInr) || unitsPerInr <= 0) throw new Error("Invalid Frankfurter rate");
        // Frankfurter's latest response is pair-specific: each quote carries its own
        // latest observation date. Keep the newest row for each currency.
        if (!dates[row.quote] || row.date > dates[row.quote]) {
          dates[row.quote] = row.date;
          rates[row.quote] = 1 / unitsPerInr;
        }
      }
      if (!Object.keys(rates).length) throw new Error("Frankfurter returned no usable currency observations");
      state.rates = rates;
      state.dates = dates;
      state.date = Object.values(dates).sort().at(-1) || null;
      state.retrievedAt = new Date().toISOString();
      state.status = "loaded";
      state.lastError = null;
      window.dispatchEvent(new CustomEvent("realinr:daily-rates-refreshed", { detail: { retrievedAt: state.retrievedAt, date: state.date } }));
      state.getRate = async code => Number.isFinite(rates[code])
        ? ({ rate: rates[code], date: dates[code], source: "Frankfurter" }) : null;
      return state;
    })
    .catch(error => {
      state.lastError = String(error && error.message || error);
      if (!Object.keys(state.rates).length) {
        state.status = "unavailable";
        state.error = state.lastError;
        state.getRate = async () => null;
      }
      return state;
    });

  // Load the newest reference observations on every visit, then refresh every
  // six hours while open. Recheck on return to the tab after a 30-minute gap.
  state.ready = refresh();
  setInterval(() => { refresh(); }, 6 * 60 * 60 * 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.retrievedAt && Date.now() - Date.parse(state.retrievedAt) > 30 * 60 * 1000) refresh();
  });
})();