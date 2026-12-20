/* Consistent clear controls for calculation tools across REALINR. */
(function () {
  "use strict";
  const ACTION = /calculate|run (?:simulation|scenario|custom|model)|estimate|project|optimis|evaluate|reconstruct|calibrate|build scenario|update chart|refresh/i;
  const SKIP = /clear|reset|save|export|copy|print|sync|preview|add invoice|settle/i;
  const CARD = ".research-module, .exp-card, .feature-section, .quant-lab, .payout-chain, .calculator";
  const OUTPUT = /(?:output|result|summary|metric|status|chart|breakdown|rows|net|payout|forecast|diagnostic|projection|tax)/i;

  function addClearButtons(root) {
    const cards = new Set(root.matches && root.matches(CARD) ? [root] : []);
    root.querySelectorAll(CARD).forEach((card) => cards.add(card));
    root.querySelectorAll("button").forEach((action) => {
      const label = (action.textContent || action.getAttribute("aria-label") || "").trim();
      if (ACTION.test(label) && !SKIP.test(label)) {
        const card = action.closest(CARD);
        if (card) cards.add(card);
      }
    });
    cards.forEach((card) => {
      const hasCalculationAction = Array.from(card.querySelectorAll("button")).some((button) => {
        const label = (button.textContent || button.getAttribute("aria-label") || "").trim();
        return ACTION.test(label) && !SKIP.test(label);
      });
      const autoCalculationPanel = ["payout-chain", "fee-impact", "fee-configuration"].includes(card.id);
      if ((!hasCalculationAction && !autoCalculationPanel) || card.dataset.realinrClearAdded === "true") return;
      if (card.id === "calculator" || card.querySelector("#clearCalculation")) return;

      card.dataset.realinrClearAdded = "true";
      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "utility-btn realinr-clear-numbers";
      clear.textContent = "Clear numbers";
      clear.setAttribute("aria-label", "Clear inputs and calculated results in this section");
      clear.addEventListener("click", () => {
        card.querySelectorAll('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea').forEach((field) => {
          if (field.readOnly || field.disabled) return;
          field.value = "";
        });
        card.querySelectorAll("[id], .output, .research-output, .quant-status, .batch-breakdown, .route-results, .quant-metric strong, .chart-summary strong").forEach((node) => {
          if (node.matches("input, textarea, select, button, label, h1, h2, h3, p.note, p.muted")) return;
          if ((node.id && OUTPUT.test(node.id)) || node.matches(".output, .research-output, .quant-status, .batch-breakdown")) {
            node.textContent = "Cleared. Enter new values and run the calculation again.";
          } else if (node.matches(".quant-metric strong, .chart-summary strong, .route-results strong")) {
            node.textContent = "—";
          } else if (node.matches(".chart, .quant-chart-wrap, .fee-impact-chart")) {
            node.replaceChildren();
          }
        });
        card.querySelectorAll("canvas, svg").forEach((graphic) => {
          const parent = graphic.parentElement;
          if (parent && parent.matches(".chart, .quant-chart-wrap, .fee-impact-chart")) parent.replaceChildren();
        });
        clear.focus();
      });
      const action = Array.from(card.querySelectorAll("button")).find((button) => {
        const label = (button.textContent || button.getAttribute("aria-label") || "").trim();
        return ACTION.test(label) && !SKIP.test(label);
      });
      if (action) action.insertAdjacentElement("afterend", clear);
      else card.appendChild(clear);
    });
  }

  function start() {
    addClearButtons(document);
    const observer = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) addClearButtons(node);
      }));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();