/* Indicative Indian forex GST calculation shared by the public payout estimator.
 * The forex GST tiers mirror src/calculations.py; provider-fee tax is a separate
 * user-configured assumption. Both are model assumptions, not tax determinations.
 * Uses fixed-point BigInt arithmetic and ROUND_HALF_UP paise rounding, like the
 * tiered fee engine.
 */
(function (root) {
  "use strict";

  const SCALE = 100000000n; // inputs carry up to 8 decimal places
  const PAISE_SCALE = 1000000n; // 1e-8 INR units per paise
  const BASIS_SCALE = 10000000000000000n; // 1e16: fees (1e-8) * rate (1e-8)
  const DECIMAL_PATTERN = /^-?(?:0|[1-9]\d*)(?:\.\d{1,8})?$/;
  const BASIS_PATTERN = /^-?(?:0|[1-9]\d*)(?:\.\d{1,16})?$/;

  // Strings must already be plain decimals; finite numbers are fixed to 8 places so
  // values like 1e-7 or 18.123456789 from settings inputs stay usable.
  function scaledDecimal(value, field, places, pattern) {
    const text = typeof value === "number" ? (Number.isFinite(value) ? value.toFixed(8) : "")
      : typeof value === "string" ? value.trim() : "";
    if (!pattern.test(text)) {
      throw new TypeError(field + " must be a finite decimal with at most " + places + " places.");
    }
    const scale = 10n ** BigInt(places);
    const negative = text.startsWith("-");
    const [whole, fraction = ""] = (negative ? text.slice(1) : text).split(".");
    const scaled = BigInt(whole) * scale + BigInt(fraction.padEnd(places, "0"));
    return negative ? -scaled : scaled;
  }

  function decimal(value, field) {
    return scaledDecimal(value, field, 8, DECIMAL_PATTERN);
  }

  function roundHalfUp(numerator, divisor) {
    const negative = numerator < 0n;
    const absolute = negative ? -numerator : numerator;
    let quotient = absolute / divisor;
    if ((absolute % divisor) * 2n >= divisor) quotient += 1n;
    return negative ? -quotient : quotient;
  }

  function formatPaise(cents) {
    const negative = cents < 0n;
    const absolute = negative ? -cents : cents;
    const whole = absolute / 100n;
    const fraction = String(absolute % 100n).padStart(2, "0");
    return (negative ? "-" : "") + whole.toString() + "." + fraction;
  }

  function formatExact(value, places) {
    const negative = value < 0n;
    const absolute = negative ? -value : value;
    const scale = 10n ** BigInt(places);
    const whole = absolute / scale;
    const fraction = String(absolute % scale).padStart(places, "0").replace(/0+$/, "");
    return (negative ? "-" : "") + whole.toString() + (fraction ? "." + fraction : "");
  }

  // Provider-fee tax basis in INR: invoice-currency fees converted at the
  // reference rate plus INR deductions. The exact fixed-point basis is kept
  // unrounded; only the resulting provider-fee tax is rounded to paise HALF_UP.
  function providerFeeBasis(invoiceCurrencyFees, referenceRate, inrFeeDeductions = 0) {
    const fees = decimal(invoiceCurrencyFees, "Invoice-currency fees");
    const rate = decimal(referenceRate, "Reference rate");
    const deductions = decimal(inrFeeDeductions, "INR fee deductions");
    if (fees < 0n || rate < 0n || deductions < 0n) {
      throw new TypeError("Fee basis inputs must not be negative.");
    }
    // fees * rate is INR at 1e-16; deductions scaled by 1e8 match that scale.
    const exact = fees * rate + deductions * SCALE;
    return formatExact(exact, 16);
  }

  // Provider-fee tax in INR paise, rounded HALF_UP. feeBasis is the exact
  // fixed-point INR basis returned by providerFeeBasis (up to 16 decimals).
  function providerFeeTax(feeBasis, rate = 0) {
    const basis = scaledDecimal(feeBasis, "Provider fee basis", 16, BASIS_PATTERN);
    const providerRate = decimal(rate, "Provider-fee tax rate");
    if (providerRate < 0n || providerRate > 100n * SCALE) {
      throw new TypeError("Provider-fee tax rate must be from 0 to 100.");
    }
    const base = basis > 0n ? basis : 0n;
    // basis (1e-16 INR) * rate (1e-8 percent) gives tax INR at 1e-24; paise
    // counts are the product divided by 1e24 with HALF_UP rounding.
    const cents = roundHalfUp(base * providerRate, BASIS_SCALE * SCALE);
    return Number(cents) / 100;
  }

  // Exact sum of INR amounts, formatted as a 2-decimal string for engine inputs.
  function sumInr(...amounts) {
    let total = 0n;
    for (const amount of amounts) total += decimal(amount, "Tax amount");
    return formatPaise(roundHalfUp(total, PAISE_SCALE));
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

  const api = Object.freeze({ calculate, providerFeeBasis, providerFeeTax, sumInr });
  root.RealINRIndianForexGST = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
