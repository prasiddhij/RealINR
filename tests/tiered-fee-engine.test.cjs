const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateTieredPayout } = require("../docs/tiered-fee-engine.js");
const { calculate: calculateIndianForexGST } = require("../docs/indian-forex-gst.js");

test("fixed, percentage and INR fees reconcile with Python fixture", () => {
  const result = calculateTieredPayout("1000", "85", {
    invoice_currency: "USD",
    fx_markup: "0.01",
    fee_rules: [
      { name: "receiving", kind: "fixed", currency: "USD", value: "5" },
      { name: "withdrawal", kind: "percentage", currency: "USD", value: "0.02" },
      { name: "bank deduction", kind: "fixed", currency: "INR", value: "100" }
    ],
    tax_inr: "150.71"
  });
  assert.equal(result.gross_inr, "82046.25");
  assert.equal(result.net_inr, "81795.54");
  assert.equal(result.invoice_currency_fees, "25.00");
});

test("tiered fixed fee selects inclusive upper bounds", () => {
  const fee_rules = [{ kind: "tiered_fixed", currency: "USD", tiers: [
    { up_to: "2000", value: "19" },
    { up_to: "10000", value: "29" },
    { up_to: null, value: "35" }
  ]}];
  assert.equal(calculateTieredPayout("2000", "85", { invoice_currency: "USD", fee_rules }).invoice_currency_fees, "19.00");
  assert.equal(calculateTieredPayout("2000.01", "85", { invoice_currency: "USD", fee_rules }).invoice_currency_fees, "29.00");
  assert.equal(calculateTieredPayout("10000.01", "85", { invoice_currency: "USD", fee_rules }).invoice_currency_fees, "35.00");
});

test("tiered percentage fee uses original invoice amount", () => {
  const result = calculateTieredPayout("12000", "85", {
    invoice_currency: "USD",
    fee_rules: [{ kind: "tiered_percentage", currency: "USD", tiers: [
      { up_to: "2000", value: "0" },
      { up_to: "10000", value: "0.01" },
      { up_to: null, value: "0.003" }
    ]}]
  });
  assert.equal(result.invoice_currency_fees, "36.00");
});

test("rejects unsupported fee currencies and INR percentage basis", () => {
  assert.throws(() => calculateTieredPayout("100", "85", {
    invoice_currency: "USD",
    fee_rules: [{ kind: "fixed", currency: "EUR", value: "2" }]
  }), /explicit conversion/);
  assert.throws(() => calculateTieredPayout("100", "85", {
    invoice_currency: "USD",
    fee_rules: [{ kind: "percentage", currency: "INR", value: "0.01" }]
  }), /invoice currency/);
});

test("rejects malformed tier schedules and floors negative net at zero", () => {
  assert.throws(() => calculateTieredPayout("100", "85", {
    invoice_currency: "USD",
    fee_rules: [{ kind: "tiered_fixed", currency: "USD", tiers: [
      { up_to: "1000", value: "5" }
    ]}]
  }), /final tier/);
  assert.equal(calculateTieredPayout("10", "85", {
    invoice_currency: "USD", tax_inr: "999999"
  }).net_inr, "0.00");
});

test("live provider assumptions use the fixed-point engine with explicit tax", () => {
  const providers = [
    { name: "Wise", markup: "0.006", flat: "4.14", inr: "0" },
    { name: "Skydo", markup: "0", flat: "19", inr: "0" },
    { name: "Payoneer", markup: "0.02", flat: "0", inr: "0" },
    { name: "PayPal", markup: "0.04", flat: "0.30", inr: "0" },
    { name: "Indian Bank (SWIFT)", markup: "0.02", flat: "15", inr: "500" }
  ];
  for (const provider of providers) {
    const options = {
      invoice_currency: "USD",
      fx_markup: provider.markup,
      fee_rules: [
        { name: "Illustrative fixed fee", kind: "fixed", currency: "USD", value: provider.flat },
        { name: "Illustrative INR deduction", kind: "fixed", currency: "INR", value: provider.inr }
      ]
    };
    const preTax = calculateTieredPayout("1000.00", "85.00", options);
    const gross = Number(preTax.gross_inr);
    const illustrativeTax = (gross <= 100000
      ? Math.max(250, gross * 0.01)
      : gross <= 1000000
        ? 1000 + (gross - 100000) * 0.005
        : Math.min(60000, 5500 + (gross - 1000000) * 0.001)) * 0.18;
    const result = calculateTieredPayout("1000.00", "85.00", {
      ...options,
      tax_inr: illustrativeTax.toFixed(2)
    });
    assert.equal(result.evidence_status, "user_supplied_assumptions");
    assert.equal(Number(result.net_inr) >= 0, true);
    assert.equal(Number(result.total_cost_inr) >= 0, true);
    assert.equal(Number(result.explicit_tax_inr), Number(illustrativeTax.toFixed(2)));
  }
});


test("public GST helper matches Python forex tier for 1,000 USD at 85 with 2% markup", () => {
  const options = { invoice_currency: "USD", fx_markup: "0.02", fee_rules: [] };
  const beforeTax = calculateTieredPayout("1000", "85", options);
  const gst = calculateIndianForexGST(beforeTax.gross_inr, 18);
  const result = calculateTieredPayout("1000", "85", {
    ...options,
    tax_inr: gst.toFixed(2)
  });
  assert.equal(beforeTax.gross_inr, "83300.00");
  assert.equal(gst, 149.94);
  assert.equal(result.net_inr, "83150.06");
});

test("Indian forex GST helper preserves Python tier boundaries", () => {
  assert.equal(calculateIndianForexGST(0), 45);
  assert.equal(calculateIndianForexGST(100000), 180);
  assert.equal(calculateIndianForexGST(1000000), 990);
});

test("Indian forex GST helper rounds exact half paise up, matching Python", () => {
  // 29,025.00 -> 290.25 taxable -> 52.245 GST; float arithmetic gave 52.24 in Python.
  const cases = { "29025.00": 52.25, "161950.00": 235.76, "247250.00": 312.53, "2356250.00": 1234.13 };
  for (const [gross, expected] of Object.entries(cases)) {
    assert.equal(calculateIndianForexGST(gross), expected);
    assert.equal(calculateIndianForexGST(Number(gross)), expected);
  }
});

test("Indian forex GST helper rejects non-decimal inputs and out-of-range rates", () => {
  assert.throws(() => calculateIndianForexGST(Number.NaN), TypeError);
  assert.throws(() => calculateIndianForexGST("1000", 101), TypeError);
  assert.throws(() => calculateIndianForexGST("1000", -1), TypeError);
  assert.equal(calculateIndianForexGST("-5"), 45);
  assert.equal(calculateIndianForexGST("100000", 0), 0);
});

test("Indian forex GST helper accepts any finite numeric rate the settings UI can store", () => {
  assert.equal(calculateIndianForexGST("29025.00", 18.123456789), 52.6);
  assert.equal(calculateIndianForexGST("29025.00", 1e-7), 0);
  assert.equal(calculateIndianForexGST(83729.24999999999, 18), 150.71);
  assert.throws(() => calculateIndianForexGST("29025.00", "1e-7"), TypeError);
});
