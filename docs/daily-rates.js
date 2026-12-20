"use strict";
(() => {
  const url = new URL("rates/latest.json?v=frankfurter-fallback-20261217-4", document.baseURI);
  window.RealINRRateData = { rates: {}, date: null, retrievedAt: null, source: "Frankfurter", status: "loading" };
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
  const apply = (rates, date, retrievedAt = null) => {
    if (!Object.keys(rates).length || typeof date !== "string") throw new Error("No valid Frankfurter rates");
    window.RealINRRateData.rates = rates;
    window.RealINRRateData.date = date;
    window.RealINRRateData.retrievedAt = retrievedAt;
    window.RealINRRateData.status = "loaded";
    window.RealINRRateData.getRate = async code => ({
      rate: rates[code] || null,
      date
    });
    return window.RealINRRateData;
  };
  window.RealINRRateData.ready = fetch(url.toString(), { cache: "no-store", signal: controller.signal })
    .then(response => {
      if (!response.ok) throw new Error("Daily snapshot unavailable");
      const type = response.headers.get("content-type") || "";
      if (!type.toLowerCase().includes("json")) throw new Error("Expected JSON snapshot");
      return response.json();
    })
    .then(data => {
      if (data.source !== "Frankfurter" || data.base_currency !== "INR" ||
          typeof data.rate_date !== "string" || !data.rates || typeof data.rates !== "object") {
        throw new Error("Invalid daily snapshot");
      }
      return apply(cleanRates(data.rates), data.rate_date, data.retrieved_at_utc || null);
    })
    .catch(async () => {
      // Recover directly from Frankfurter if the published static snapshot is unavailable.
      const response = await fetch("https://api.frankfurter.dev/v2/rates?base=INR", {
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error("Frankfurter latest-rate request failed");
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.length) throw new Error("Invalid Frankfurter v2 response");
      const rates = {};
      let rateDate = null;
      for (const row of rows) {
        const code = String(row.quote || "").toUpperCase();
        const unitsPerInr = Number(row.rate);
        if (row.base === "INR" && /^[A-Z]{3}$/.test(code) && Number.isFinite(unitsPerInr) && unitsPerInr > 0) {
          rates[code] = 1 / unitsPerInr;
          if (typeof row.date === "string" && (!rateDate || row.date > rateDate)) rateDate = row.date;
        }
      }
      return apply(rates, rateDate, new Date().toISOString());
    })
    .catch(() => {
      window.RealINRRateData.status = "unavailable";
      window.RealINRRateData.getRate = async () => null;
      return window.RealINRRateData;
    })
    .finally(() => clearTimeout(timeout));
})();