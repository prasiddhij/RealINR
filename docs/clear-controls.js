/* Consistent clear controls for calculation tools across REALINR. */
(function () {
  "use strict";
  const ACTION = /calculate|run (?:simulation|scenario|custom|model)|estimate|project|optimis|evaluate|reconstruct|calibrate|build scenario|update chart|refresh/i;
  const SKIP = /clear|reset|save|export|copy|print|sync|preview|add invoice|settle/i;
  const CARD = ".research-module, .exp-card, .feature-section, .quant-lab, .payout-chain, .calculator";
  const OUTPUT = /(?:output|result|summary|metric|status|chart|breakdown|rows|net|payout|forecast|diagnostic|projection|tax)/i;

  function addClearButtons(root) {
    const buttons = root.querySelectorAll("button");
    buttons.forEach((action) => {
      const label = (action.textContent || action.getAttribute("aria-label") || "").trim();
      if (!ACTION.test(label) || SKIP.test(label)) return;
      const card = action.closest(CARD);
      if (!card || card.querySelector(":scope > .realinr-clear-numbers")) return;
      if (card.id === "calculator" || card.querySelector("#clearCalculation")) return;

      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "utility-btn realinr-clear-numbers";
      clear.textContent = "Clear numbers";
      clear.setAttribute("aria-label", "Clear inputs and calculated results in this section");
      clear.addEventListener("click", () => {
        card.querySelectorAll('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea').forEach((field) => {
          if (field.readOnly || field.disabled) return;
          if (field.type === "file") field.value = "";
          else if (field.type === "checkbox" || field.type === "radio") field.checked = false;
          else field.value = "";
        });
        card.querySelectorAll("select").forEach((field) => {
          if (!field.disabled && field.options.length) field.selectedIndex = 0;
        });
        card.querySelectorAll("[id], .output, .research-output, .quant-status, .quant-calibration-status, .batch-breakdown, .route-results, .quant-metric strong, .chart-summary strong").forEach((node) => {
          if (node.matches("input, textarea, select, button, label, h1, h2, h3, p.note, p.muted")) return;
          if (node.id && OUTPUT.test(node.id) || node.matches(".output, .research-output, .quant-status, .batch-breakdown, .route-results")) {
            node.textContent = "Cleared. Enter new values and run the calculation again.";
          } else if (node.matches(".quant-metric strong, .chart-summary strong")) {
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
      action.insertAdjacentElement("afterend", clear);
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