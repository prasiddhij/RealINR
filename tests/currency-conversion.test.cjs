const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { calculateTieredPayout } = require("../docs/tiered-fee-engine.js");

const appSource = fs.readFileSync(path.join(__dirname, "../docs/app.js"), "utf8");
const currencyMatch = appSource.match(/const currencies=\[([^\]]+)\]/);
assert.ok(currencyMatch, "Could not read supported currency list from docs/app.js");
const supportedCurrencies = [...currencyMatch[1].matchAll(/"([A-Z]{3})"/g)].map(match => match[1]);
const expansionSource = fs.readFileSync(path.join(__dirname, "../docs/expansion.js"), "utf8");
const workspaceCurrencyMatch = expansionSource.match(/const supportedCurrencies=\\[([^\\]]+)\\]/);
assert.ok(workspaceCurrencyMatch, "Could not read supplementary workspace currency list");
const workspaceCurrencies = [...workspaceCurrencyMatch[1].matchAll(/"([A-Z]{3})"/g)].map(match => match[1]);
const rateScript = fs.readFileSync(path.join(__dirname, "../scripts/update_daily_rates.py"), "utf8");
const rateMatch = rateScript.match(/CURRENCIES = \(([\s\S]*?)\n\)/);
assert.ok(rateMatch, "Could not read published FX currency list from scripts/update_daily_rates.py");
const rateCurrencies = [...rateMatch[1].matchAll(/"([A-Z]{3})"/g)].map(match => match[1]);

test("every UI-supported currency can be calculated by the shared payout engine", () => {
  assert.ok(supportedCurrencies.length > 0);
  assert.equal(new Set(supportedCurrencies).size, supportedCurrencies.length);
  assert.deepEqual([...supportedCurrencies].sort(), [...rateCurrencies].sort(), "UI currencies must exactly match currencies with a scheduled Frankfurter rate feed");
  assert.deepEqual([...workspaceCurrencies].sort(), [...rateCurrencies].sort(), "Supplementary workspace currencies must match the scheduled Frankfurter rate feed");
  for (const currency of supportedCurrencies) {
    const result = calculateTieredPayout("100.00", "1.25", {
      invoice_currency: currency,
      fx_markup: "0.01",
      fee_rules: [{ name: "test fixed fee", kind: "fixed", currency, value: "0.25" }]
    });
    assert.equal(result.invoice_currency, currency);
    assert.equal(result.payout_currency, "INR");
    assert.equal(result.invoice_currency_fees, "0.25");
    assert.equal(result.gross_inr, "123.44");
    assert.equal(result.net_inr, "123.44");
  }
});

test("same recorded inputs produce byte-for-byte equivalent results", () => {
  const options = {
    invoice_currency: "USD",
    fx_markup: "0.006",
    fee_rules: [
      { name: "receiving", kind: "fixed", currency: "USD", value: "4.14" },
      { name: "bank deduction", kind: "fixed", currency: "INR", value: "25" }
    ],
    tax_inr: "10.25"
  };
  const first = calculateTieredPayout("1000.00", "92.50", options);
  const second = calculateTieredPayout("1000.00", "92.50", options);
  assert.deepEqual(second, first);
});

test("unsupported foreign fee currencies are rejected rather than silently converted", () => {
  assert.throws(() => calculateTieredPayout("100", "92.5", {
    invoice_currency: "USD",
    fee_rules: [{ kind: "fixed", currency: "EUR", value: "1" }]
  }), /explicit conversion/);
});
