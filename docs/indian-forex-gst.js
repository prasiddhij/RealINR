/* Indicative Indian forex GST calculation shared by the public payout estimator.
 * This mirrors src/calculations.py; it is a model assumption, not a tax determination.
 * Uses fixed-point BigInt arithmetic and ROUND_HALF_UP paise rounding, like the
 * tiered fee engine. Provider GST on provider fees remains a separate calculation.
 */
(function (root) {
  "use strict";

  const SCALE = 100000000n; // inputs carry up to 8 decimal places

  // Strings must already be plain decimals; finite numbers are fixed to 8 places so
  // values like 1e-7 or 18.123456789 from settings inputs stay usable.
  function decimal(value, field) {
    const text = typeof value === "number" ? (Number.isFinite(value) ? value.toFixed(8) : "")
      : typeof value === "string" ? value.trim() : "";
    if (!/^-?(?:0|[1-9]\d*)(?:\.\d{1,8})?$/.test(text)) {
      throw new TypeError(field + " must be a finite decimal with at most 8 places.");
    }
    const negative = text.startsWith("-");
    const [whole, fraction = ""] = (negative ? text.slice(1) : text).split(".");
    const scaled = BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, "0"));
    return negative ? -scaled : scaled;
  }

  function calculate(grossInr, gstRate = 18) {
    const gross = decimal(grossInr, "Gross INR");
    const rate = decimal(gstRate, "GST rate");
    if (rate < 0n || rate > 100n * SCALE) {
      throw new TypeError("GST rate must be from 0 to 100.");
    }
    const base = gross > 0n ? gross : 0n;
    // Taxable value in units of 1e-11 INR: gross (1e-8) times the 0.01/0.005/0.001 slab rates.
    const unit = 1000n * SCALE;
    let taxable;
    if (base <= 100000n * SCALE) {
      const percent = base * 10n;
      taxable = percent > 250n * unit ? percent : 250n * unit;
    } else if (base <= 1000000n * SCALE) {
      taxable = 1000n * unit + (base - 100000n * SCALE) * 5n;
    } else {
      const tiered = 5500n * unit + (base - 1000000n * SCALE);
      taxable = tiered < 60000n * unit ? tiered : 60000n * unit;
    }
    // GST in paise = taxable (1e-11) * rate (1e-8 percent) / 100 * 100 paise = taxable * rate / 1e19.
    const divisor = 10000000000000000000n;
    const product = taxable * rate;
    let paise = product / divisor;
    if ((product % divisor) * 2n >= divisor) paise += 1n;
    return Number(paise) / 100;
  }

  const api = Object.freeze({ calculate });
  root.RealINRIndianForexGST = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
