/* REALINR tiered fee engine: browser/Node parity implementation.
 * Uses fixed-point BigInt arithmetic (8 decimal places) and paise rounding.
 * Inputs are explicit assumptions; no provider prices or tax rules are embedded.
 */
(function (root) {
  "use strict";
  const SCALE = 100000000n;
  const CENT_SCALE = 1000000n;
  const ZERO = 0n;

  function decimal(value, field) {
    if (typeof value === "boolean" || value === null || value === undefined) {
      throw new TypeError(field + " must be a finite decimal string or number.");
    }
    const text = String(value).trim();
    if (!/^-?(?:0|[1-9]\d*)(?:\.\d{1,8})?$/.test(text)) {
      throw new TypeError(field + " must be a finite decimal with at most 8 places.");
    }
    const negative = text.startsWith("-");
    const unsigned = negative ? text.slice(1) : text;
    const parts = unsigned.split(".");
    const fraction = (parts[1] || "").padEnd(8, "0");
    const result = BigInt(parts[0]) * SCALE + BigInt(fraction || "0");
    return negative ? -result : result;
  }

  function multiply(a, b) {
    return (a * b) / SCALE;
  }

  function roundPaise(value) {
    const negative = value < ZERO;
    const absolute = negative ? -value : value;
    let cents = absolute / CENT_SCALE;
    if (absolute % CENT_SCALE >= CENT_SCALE / 2n) cents += 1n;
    const rounded = cents * CENT_SCALE;
    return negative ? -rounded : rounded;
  }

  function format(value) {
    const negative = value < ZERO;
    const absolute = negative ? -value : value;
    const cents = roundPaise(absolute) / CENT_SCALE;
    const whole = cents / 100n;
    const fraction = String(cents % 100n).padStart(2, "0");
    return (negative ? "-" : "") + whole.toString() + "." + fraction;
  }

  function currencyCode(value, invoiceCurrency) {
    if (typeof value !== "string" || !value.trim()) {
      throw new TypeError("fee currency must be a non-empty currency code.");
    }
    const code = value.trim().toUpperCase();
    if (code !== invoiceCurrency && code !== "INR") {
      throw new RangeError("Unsupported fee currency " + code + "; provide an explicit conversion.");
    }
    return code;
  }

  function tierValue(rule, amount) {
    if (!Array.isArray(rule.tiers) || rule.tiers.length === 0) {
      throw new TypeError("tiered fee rules require a non-empty tiers list.");
    }
    let previous = ZERO;
    const parsed = rule.tiers.map((tier, index) => {
      if (!tier || typeof tier !== "object" || !("up_to" in tier) || !("value" in tier)) {
        throw new TypeError("each tier requires up_to and value.");
      }
      const upper = tier.up_to === null ? null : decimal(tier.up_to, "tiers[" + index + "].up_to");
      const value = decimal(tier.value, "tiers[" + index + "].value");
      if (value < ZERO) throw new RangeError("tier values cannot be negative.");
      if (upper === null) {
        if (index !== rule.tiers.length - 1) throw new RangeError("only the final tier may be open-ended.");
      } else {
        if (upper <= previous) throw new RangeError("tier limits must increase.");
        previous = upper;
      }
      return { upper, value };
    });
    if (parsed[parsed.length - 1].upper !== null) {
      throw new RangeError("the final tier must use up_to: null as an open-ended band.");
    }
    for (const tier of parsed) {
      if (tier.upper === null || amount <= tier.upper) return tier.value;
    }
    throw new Error("validated tier schedule did not select a tier.");
  }

  function evaluateRule(rule, amount, invoiceCurrency) {
    if (!rule || typeof rule !== "object") throw new TypeError("each fee rule must be an object.");
    const kind = rule.kind;
    const currency = currencyCode(rule.currency, invoiceCurrency);
    if (!["fixed", "percentage", "tiered_fixed", "tiered_percentage"].includes(kind)) {
      throw new TypeError("unsupported fee kind.");
    }
    if (kind.endsWith("percentage") && currency === "INR") {
      throw new RangeError("percentage fees must be denominated in the invoice currency.");
    }
    const value = kind.startsWith("tiered_") ? tierValue(rule, amount) : decimal(rule.value, "fee value");
    if (value < ZERO) throw new RangeError("fee values cannot be negative.");
    if (kind.endsWith("percentage")) {
      if (value > SCALE) throw new RangeError("percentage fee must be a fraction from 0 to 1.");
      return { foreign: multiply(amount, value), inr: ZERO, currency };
    }
    return { foreign: currency === invoiceCurrency ? value : ZERO,
      inr: currency === "INR" ? value : ZERO, currency };
  }

  function calculateTieredPayout(invoiceAmount, referenceRate, options) {
    const opts = options || {};
    const amount = decimal(invoiceAmount, "invoice_amount");
    const rate = decimal(referenceRate, "reference_rate");
    const markup = decimal(opts.fx_markup === undefined ? "0" : opts.fx_markup, "fx_markup");
    const tax = decimal(opts.tax_inr === undefined ? "0" : opts.tax_inr, "tax_inr");
    if (amount <= ZERO || rate <= ZERO) throw new RangeError("invoice amount and reference rate must be positive.");
    if (markup < ZERO || markup >= SCALE) throw new RangeError("fx_markup must be from 0 inclusive to 1 exclusive.");
    if (tax < ZERO) throw new RangeError("tax_inr cannot be negative.");
    if (typeof opts.invoice_currency !== "string" || !opts.invoice_currency.trim()) {
      throw new TypeError("invoice_currency must be a currency code.");
    }
    const currency = opts.invoice_currency.trim().toUpperCase();
    if (currency === "INR") throw new RangeError("invoice_currency must be a foreign currency.");
    const rules = opts.fee_rules === undefined ? [] : opts.fee_rules;
    if (!Array.isArray(rules)) throw new TypeError("fee_rules must be an array.");

    let foreignFees = ZERO;
    let inrFees = ZERO;
    const components = rules.map((rule, index) => {
      const fee = evaluateRule(rule, amount, currency);
      foreignFees += fee.foreign;
      inrFees += fee.inr;
      return {
        name: String(rule.name || "Fee " + (index + 1)),
        kind: rule.kind,
        currency: fee.currency,
        amount: format(roundPaise(fee.currency === currency ? fee.foreign : fee.inr))
      };
    });
    const adjusted = amount - foreignFees > ZERO ? amount - foreignFees : ZERO;
    // Keep both scale factors until conversion. Truncating the marked-up
    // rate first can push gross INR below a half-paisa boundary.
    const rateProduct = rate * (SCALE - markup);
    const referenceGross = roundPaise(multiply(amount, rate));
    const gross = roundPaise((adjusted * rateProduct) / (SCALE * SCALE));
    const taxAmount = roundPaise(tax);
    const inrDeduction = roundPaise(inrFees);
    const netBeforeFloor = gross - taxAmount - inrDeduction;
    const net = netBeforeFloor > ZERO ? netBeforeFloor : ZERO;

    return {
      invoice_currency: currency,
      payout_currency: "INR",
      invoice_amount: format(amount),
      reference_rate: format(rate),
      fx_markup: format(markup),
      applied_rate: format(rateProduct / SCALE),
      reference_gross_inr: format(referenceGross),
      invoice_currency_fees: format(roundPaise(foreignFees)),
      fee_adjusted_invoice_amount: format(roundPaise(adjusted)),
      gross_inr: format(gross),
      inr_fee_deductions: format(inrDeduction),
      explicit_tax_inr: format(taxAmount),
      net_inr: format(net),
      total_cost_inr: format(roundPaise(referenceGross - net)),
      fee_components: components,
      evidence_status: "user_supplied_assumptions"
    };
  }

  const api = Object.freeze({ calculateTieredPayout });
  root.RealINRTieredFeeEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
