"use strict";
(() => {
  const snapshotUrl = new URL("rates/latest.json?v=published-daily-snapshot-20261220-3", document.baseURI);
  const state = window.RealINRRateData = {
    rates: {}, date: null, retrievedAt: null, source: null, status: "loading"
  };
  state.ready = fetch(snapshotUrl.toString(), { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("Daily rate snapshot unavailable: HTTP " + response.status);
      const type = response.headers.get("content-type") || "";
      if (!type.toLowerCase().includes("json")) throw new Error("Expected JSON daily rate snapshot");
      return response.json();
    })
    .then(data => {
      if (!["ExchangeRate-API", "Frankfurter"].includes(data.source) ||
          data.base_currency !== "INR" || typeof data.rate_date !== "string" ||
          !data.rates || typeof data.rates !== "object") {
        throw new Error("Invalid daily rate snapshot metadata");
      }
      const rates = {};
      for (const [code, raw] of Object.entries(data.rates)) {
        const value = Number(raw);
        if (/^[A-Z]{3}$/.test(code) && Number.isFinite(value) && value > 0) rates[code] = value;
      }
      if (!Object.keys(rates).length) throw new Error("Daily rate snapshot contains no valid rates");
      state.rates = rates;
      state.date = data.rate_date;
      state.retrievedAt = data.retrieved_at_utc || null;
      state.source = data.source;
      state.sourceUpdatedAt = data.source_updated_at || null;
      state.status = "loaded";
      state.getRate = async code => ({ rate: rates[code] || null, date: state.date, source: state.source });
      return state;
    })
    .catch(() => {
      state.status = "unavailable";
      state.getRate = async () => null;
      return state;
    });
})();
