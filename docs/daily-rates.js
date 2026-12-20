"use strict";
(() => {
  const snapshotUrl = new URL("rates/latest.json?v=reference-fallback-20261220-2", document.baseURI);
  const state = window.RealINRRateData = {
    rates: {}, date: null, retrievedAt: null, source: null, status: "loading"
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const cleanRates = raw => {
    const clean = {};
    for (const [code, value] of Object.entries(raw || {})) {
      const n = Number(value);
      if (/^[A-Z]{3}$/.test(code) && Number.isFinite(n) && n > 0) clean[code] = n;
    }
    return clean;
  };
  const apply = (rates, date, source, retrievedAt = null) => {
    const valid = cleanRates(rates);
    if (!Object.keys(valid).length || typeof date !== "string") throw new Error("No valid exchange rates");
    state.rates = valid;
    state.date = date;
    state.retrievedAt = retrievedAt;
    state.source = source;
    state.status = "loaded";
    state.getRate = async code => ({ rate: valid[code] || null, date, source });
    return state;
  };
  const loadDailyMarketFeed = async () => {
    const response = await fetch("https://open.er-api.com/v6/latest/INR", {
      cache: "no-store", signal: controller.signal
    });
    if (!response.ok) throw new Error("Daily FX provider returned HTTP " + response.status);
    const data = await response.json();
    if (data.result !== "success" || data.base_code !== "INR" ||
        !data.rates || typeof data.rates !== "object" ||
        !Number.isFinite(Number(data.time_last_update_unix))) {
      throw new Error("Invalid daily FX provider payload");
    }
    const rates = {};
    for (const [code, raw] of Object.entries(data.rates)) {
      const unitsPerInr = Number(raw);
      if (/^[A-Z]{3}$/.test(code) && Number.isFinite(unitsPerInr) && unitsPerInr > 0) {
        rates[code] = 1 / unitsPerInr;
      }
    }
    const date = new Date(Number(data.time_last_update_unix) * 1000).toISOString().slice(0, 10);
    return apply(rates, date, "ExchangeRate-API daily open-access feed", data.time_last_update_utc || null);
  };
  const loadFrankfurterFallback = async () => {
    const response = await fetch(snapshotUrl.toString(), {
      cache: "no-store", signal: controller.signal
    });
    if (!response.ok) throw new Error("Reference snapshot unavailable");
    const data = await response.json();
    if (data.source !== "Frankfurter" || data.base_currency !== "INR" ||
        typeof data.rate_date !== "string" || !data.rates || typeof data.rates !== "object") {
      throw new Error("Invalid Frankfurter reference snapshot");
    }
    return apply(data.rates, data.rate_date, "Frankfurter ECB reference-rate fallback", data.retrieved_at_utc || null);
  };
  state.ready = loadDailyMarketFeed()
    .catch(() => loadFrankfurterFallback())
    .catch(async () => {
      const response = await fetch("https://api.frankfurter.dev/v2/rates?base=INR", {
        cache: "no-store", signal: controller.signal
      });
      if (!response.ok) throw new Error("Frankfurter fallback unavailable");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.length) throw new Error("Invalid Frankfurter v2 response");
      const rates = {};
      let date = null;
      for (const row of rows) {
        const code = String(row.quote || "").toUpperCase();
        const value = Number(row.rate);
        if (row.base === "INR" && /^[A-Z]{3}$/.test(code) && Number.isFinite(value) && value > 0) {
          rates[code] = 1 / value;
          if (typeof row.date === "string" && (!date || row.date > date)) date = row.date;
        }
      }
      return apply(rates, date, "Frankfurter ECB reference-rate fallback", new Date().toISOString());
    })
    .catch(() => {
      state.status = "unavailable";
      state.getRate = async () => null;
      return state;
    })
    .finally(() => clearTimeout(timeout));
})();
