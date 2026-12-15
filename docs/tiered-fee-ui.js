"use strict";
(() => {
  const engine = window.RealINRTieredFeeEngine;
  if (!engine || !document.querySelector("#calculator")) return;

  const section = document.createElement("section");
  section.className = "panel feature-section tiered-fee-panel";
  section.id = "tiered-fee-workbench";
  section.innerHTML = `
    <div class="section-heading">
      <div><small>02A / ADVANCED FEE MODELLING</small><h2>Tiered fee workbench</h2></div>
      <span class="tag">USER-SUPPLIED SCHEDULE</span>
    </div>
    <p class="muted">Run a transparent payout scenario with fixed, percentage or tiered fee components. This uses the same fixed-point engine as the Python model. It does not fetch or certify provider tariffs.</p>
    <div class="tiered-grid">
      <label>SCENARIO / PROVIDER LABEL<input id="tieredProvider" maxlength="48" value="Custom tiered scenario"></label>
      <label>INVOICE AMOUNT<input id="tieredAmount" type="number" min="0.01" step="0.01" value="1000"></label>
      <label>INVOICE CURRENCY<input id="tieredCurrency" maxlength="3" value="USD" aria-label="Invoice currency code"></label>
      <label>REFERENCE RATE (INR PER UNIT)<input id="tieredRate" type="number" min="0.00000001" step="any" value="84.5"></label>
      <label>FX MARKUP (%)<input id="tieredMarkup" type="number" min="0" max="99.999999" step="0.0001" value="0"></label>
      <label>EXPLICIT TAX / OTHER INR DEDUCTION<input id="tieredTax" type="number" min="0" step="0.01" value="0"></label>
    </div>
    <label class="tiered-json-label">FEE RULES · JSON ARRAY
      <textarea id="tieredRules" rows="7" spellcheck="false">[]</textarea>
    </label>
    <p class="note">Example rule: {"name":"Illustrative tiered fixed fee","kind":"tiered_fixed","currency":"USD","tiers":[{"up_to":2000,"value":19},{"up_to":10000,"value":29},{"up_to":null,"value":0.003}]}. The example is schema guidance only; use <code>tiered_percentage</code> for a percentage tier. Do not copy it as a provider tariff. Percentage values are fractions (0.003 = 0.3%). Tier limits use the original invoice amount.</p>
    <div class="tiered-actions"><button class="primary" id="runTieredScenario" type="button">Calculate tiered scenario ↗</button><button class="secondary" id="syncTieredInputs" type="button">Use current invoice and rate</button></div>
    <div class="output tiered-output" id="tieredOutput" role="status" aria-live="polite">Enter fee rules as a JSON array, then calculate. Empty rules model zero provider fees.</div>
    <p class="note">The tax field is an explicit INR input, not an automatic GST calculation. Fee rules are assumptions supplied by the user. The result is a scenario, not a quote or tax determination.</p>`;
  document.querySelector(".dashboard-grid").after(section);

  const $ = (selector) => section.querySelector(selector);
  const sourceAmount = document.querySelector("#amount");
  const sourceCurrency = document.querySelector("#currency");
  const sourceRate = document.querySelector("#rate");

  function syncFromLive() {
    if (sourceAmount?.value) $("#tieredAmount").value = sourceAmount.value;
    if (sourceCurrency?.value) $("#tieredCurrency").value = sourceCurrency.value;
    const match = sourceRate?.textContent.match(/₹\s*([\d,]+(?:\.\d+)?)/);
    if (match) $("#tieredRate").value = match[1].replace(/,/g, "");
  }
  syncFromLive();
  sourceAmount?.addEventListener("change", syncFromLive);
  sourceCurrency?.addEventListener("change", () => {
    syncFromLive();
    $("#tieredCurrency").value = sourceCurrency.value;
  });
  if (sourceRate) {
    new MutationObserver(syncFromLive).observe(sourceRate, { childList: true, characterData: true, subtree: true });
  }
  $("#syncTieredInputs").addEventListener("click", syncFromLive);

  $("#runTieredScenario").addEventListener("click", () => {
    const output = $("#tieredOutput");
    try {
      const amount = $("#tieredAmount").value;
      const currency = $("#tieredCurrency").value.trim().toUpperCase();
      const rate = $("#tieredRate").value;
      const markup = Number($("#tieredMarkup").value);
      const tax = $("#tieredTax").value;
      if (!Number.isFinite(markup) || markup < 0 || markup >= 100) {
        throw new Error("FX markup must be at least 0% and below 100%.");
      }
      const rules = JSON.parse($("#tieredRules").value || "[]");
      if (!Array.isArray(rules)) throw new Error("Fee rules must be a JSON array.");
      const result = engine.calculateTieredPayout(amount, rate, {
        invoice_currency: currency,
        fx_markup: String(markup / 100),
        tax_inr: tax,
        fee_rules: rules
      });
      const components = result.fee_components.length
        ? result.fee_components.map((fee) => fee.name + ": " + fee.amount + " " + fee.currency).join(" · ")
        : "No fee rules supplied";
      output.textContent = [
        ($("#tieredProvider").value.trim() || "Custom scenario") + " · " + result.invoice_amount + " " + currency,
        "Applied rate: ₹" + result.applied_rate,
        "Invoice-currency fees: " + result.invoice_currency_fees + " " + currency,
        "INR fee deductions: ₹" + result.inr_fee_deductions,
        "Explicit tax / other deduction: ₹" + result.explicit_tax_inr,
        "Gross INR: ₹" + result.gross_inr,
        "Net estimated payout: ₹" + result.net_inr,
        "Fee components: " + components,
        "Evidence status: user-supplied assumptions"
      ].join("\n");
      output.classList.remove("tiered-error");
    } catch (error) {
      output.textContent = "Unable to calculate: " + (error?.message || "Check the inputs and fee-rule JSON.");
      output.classList.add("tiered-error");
    }
  });
})();