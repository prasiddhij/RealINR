"use strict";
(() => {
  const main = document.querySelector("main.shell");
  if (!main) return;

  const orderedIds = [
    "calculator",
    "provider-evidence-status",
    "calculation-methodology",
    "tiered-fee-workbench",
    "quick-insight",
    "analytics",
    "reverse-calculator",
    "custom-scenario",
    "batch-conversion",
    "fee-impact",
    "invoice-workspace",
    "saved-calculations",
    "fee-configuration",
    "income-projection",
    "receipt-goal",
    "invoice-tracker",
    "quant-lab",
    "execution-lab",
    "research-studio",
    "empirical-validation",
    "evidence-centre",
    "provider-monitor",
    "payout-reconciliation",
    "payout-chain",
    "export-tax"
  ];

  const stack = document.createElement("div");
  stack.id = "realinr-section-stack";
  stack.className = "realinr-section-stack";

  const anchor = document.getElementById("evidence-status") || main.querySelector(".dashboard-grid");
  if (anchor) anchor.insertAdjacentElement("afterend", stack);
  else main.append(stack);

  for (const id of orderedIds) {
    const section = document.getElementById(id);
    if (section) stack.append(section);
  }

  // Keep the eight-tool workspace available without disrupting the numbered sequence.
  const extended = document.getElementById("realinr-expansion");
  if (extended) {
    const label = extended.querySelector(".section-heading small");
    if (label) label.textContent = "SUPPLEMENTARY / EXTENDED WORKSPACE";
    stack.append(extended);
  }

  const evidenceLabel = document.querySelector("#evidence-centre .section-heading small");
  if (evidenceLabel) evidenceLabel.textContent = "20 / EVIDENCE & VALIDATION";

  const providerLabel = document.querySelector("#provider-monitor .section-heading small");
  if (providerLabel) providerLabel.textContent = "21 / PROVIDER DATA GOVERNANCE";

  const payoutLabel = document.querySelector("#payout-reconciliation .section-heading small");
  if (payoutLabel) payoutLabel.textContent = "22 / PAYOUT RECONCILIATION";

  const payoutChainLabel = document.querySelector("#payout-chain .section-heading small");
  if (payoutChainLabel) payoutChainLabel.textContent = "23 / PLATFORM-TO-BANK ROUTE";

  const exportTaxLabel = document.querySelector("#export-tax .section-heading small");
  if (exportTaxLabel) exportTaxLabel.textContent = "24 / EXPORT-INVOICE TAX NOTES";

  // Remove the now-empty legacy layout wrappers.
  main.querySelectorAll(".dashboard-grid, .feature-grid").forEach(wrapper => {
    if (!wrapper.querySelector("section, aside, article")) wrapper.remove();
  });

  const style = document.createElement("style");
  style.textContent = `
    .realinr-section-stack{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin:18px 0 0}
    .realinr-section-stack>section,.realinr-section-stack>aside{width:100%;min-width:0;max-width:none}
    .realinr-section-stack>.feature-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
    .realinr-section-stack #quick-insight{display:block}
    .realinr-section-stack #realinr-expansion{margin-top:8px}
    @media(max-width:700px){.realinr-section-stack{gap:14px;margin-top:14px}}
  `;
  document.head.append(style);
  document.documentElement.classList.add("realinr-layout-normalized");
})();