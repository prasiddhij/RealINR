"use strict";
(() => {
  const currencies = ["AUD","BRL","CAD","CHF","CNY","CZK","DKK","EUR","GBP","HKD","HUF","IDR","ILS","ISK","JPY","KRW","MXN","MYR","NOK","NZD","PHP","PLN","RON","SEK","SGD","THB","TRY","USD","ZAR"];
  const endpoint = "https://api.frankfurter.dev/v2/rates?base=INR&quotes=" + currencies.join(",");
  const state = window.RealINRRateData = {
    rates: {}, date: null, retrievedAt: null, source: "Frankfurter", status: "loading"
  };
  state.ready = fetch(endpoint, { cache: "no-store", headers: { "Accept": "application/json" } })
    .then(response => {
      if (!response.ok) throw new Error("Frankfurter HTTP " + response.status);
      const type = response.headers.get("content-type") || "";
      if (!type.toLowerCase().includes("json")) throw new Error("Frankfurter did not return JSON");
      return response.json();
    })
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) throw new Error("Frankfurter returned no observations");
      const dates = new Set();
      const rates = {};
      for (const row of rows) {
        if (!row || row.base !== "INR" || !currencies.includes(row.quote) || typeof row.date !== "string") {
          throw new Error("Invalid Frankfurter observation");
        }
        const unitsPerInr = Number(row.rate);
        if (!Number.isFinite(unitsPerInr) || unitsPerInr <= 0) throw new Error("Invalid Frankfurter rate");
        dates.add(row.date);
        rates[row.quote] = 1 / unitsPerInr;
      }
      if (dates.size !== 1) throw new Error("Frankfurter returned inconsistent observation dates");
      if (currencies.some(code => !Number.isFinite(rates[code]))) {
        throw new Error("Frankfurter response is missing one or more requested currencies");
      }
      state.rates = rates;
      state.date = [...dates][0];
      state.retrievedAt = new Date().toISOString();
      state.status = "loaded";
      state.getRate = async code => ({ rate: rates[code] || null, date: state.date, source: "Frankfurter" });
      return state;
    })
    .catch(error => {
      state.status = "unavailable";
      state.error = String(error && error.message || error);
      state.getRate = async () => null;
      return state;
    });
})();