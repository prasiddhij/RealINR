/* Indicative Indian forex GST calculation shared by the public payout estimator.
 * This mirrors src/calculations.py; it is a model assumption, not a tax determination.
 * Provider GST on provider fees remains a separate calculation.
 */
(function (root) {
  "use strict";

  function calculate(grossInr, gstRate = 18) {
    const gross = Number(grossInr);
    const rate = Number(gstRate);
    if (!Number.isFinite(gross) || !Number.isFinite(rate) || rate < 0 || rate > 100) {
      throw new TypeError("Gross INR and GST rate must be finite; GST rate must be from 0 to 100.");
    }
    const base = Math.max(0, gross);
    let taxableValue;
    if (base <= 100000) {
      taxableValue = Math.max(250, 0.01 * base);
    } else if (base <= 1000000) {
      taxableValue = 1000 + 0.005 * (base - 100000);
    } else {
      taxableValue = Math.min(60000, 5500 + 0.001 * (base - 1000000));
    }
    return Math.round((taxableValue * rate / 100 + Number.EPSILON) * 100) / 100;
  }

  const api = Object.freeze({ calculate });
  root.RealINRIndianForexGST = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
