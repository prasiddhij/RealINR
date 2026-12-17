"use strict";
(() => {
  const url = new URL("rates/latest.json?v=publication-time-20261217-2", document.baseURI);
  window.RealINRRateData = { rates: {}, date: null, retrievedAt: null, source: "Frankfurter", status: "loading" };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  window.RealINRRateData.ready = fetch(url.toString(), { cache: "no-store", signal: controller.signal })
    .then(response => {
      if (!response.ok) throw new Error("Daily rate snapshot unavailable");
      const type = response.headers.get("content-type") || "";
      if (!type.toLowerCase().includes("json")) throw new Error("Expected JSON snapshot");
      return response.json();
    })
    .then(data => {
      if (data.source !== "Frankfurter" || data.base_currency !== "INR" ||
          typeof data.rate_date !== "string" || !data.rates || typeof data.rates !== "object") {
        throw new Error("Invalid daily rate snapshot");
      }
      const clean = {};
      for (const [code, raw] of Object.entries(data.rates)) {
        const value = Number(raw);
        if (/^[A-Z]{3}$/.test(code) && Number.isFinite(value) && value > 0) clean[code] = value;
      }
      if (!Object.keys(clean).length) throw new Error("Daily snapshot contains no valid rates");
      window.RealINRRateData.rates = clean;
      window.RealINRRateData.date = data.rate_date;
      window.RealINRRateData.retrievedAt = data.retrieved_at_utc || null;
      window.RealINRRateData.status = "loaded";
      window.RealINRRateData.getRate = async code => ({
        rate: clean[code] || null,
        date: data.rate_date
      });
      return window.RealINRRateData;
    })
    .catch(() => {
      window.RealINRRateData.status = "unavailable";
      window.RealINRRateData.getRate = async () => null;
      return window.RealINRRateData;
    })
    .finally(() => clearTimeout(timeout));
})();