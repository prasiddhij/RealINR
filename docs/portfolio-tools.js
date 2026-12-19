"use strict";
(() => {
  const $ = (s) => document.querySelector(s);
  const batchInput = $("#batchInput");
  const batchOutput = $("#batchOutput");
  if (!batchInput || !batchOutput) return;
  const money = (value) => "₹" + Number(value).toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2});
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let lastBatch = null;
  let lastFeeModel = null;

  async function referenceRate(currency) {
    if (currency === "INR") return 1;
    const current = window.RealINRCurrentRate;
    if (current && current.currency === currency && Number.isFinite(Number(current.rate)) && Number(current.rate) > 0) return Number(current.rate);
    if (window.RealINRRateData?.getRate) {
      try {
        await window.RealINRRateData.ready;
        const snapshot = await window.RealINRRateData.getRate(currency);
        if (snapshot && Number.isFinite(Number(snapshot.rate)) && Number(snapshot.rate) > 0 && snapshot.date) return Number(snapshot.rate);
      } catch (_) {}
    }
    const response = await fetch("https://api.frankfurter.dev/v1/latest?base=" + encodeURIComponent(currency) + "&symbols=INR", {cache:"no-store"});
    if (!response.ok) throw new Error("Rate service returned HTTP " + response.status);
    const data = await response.json();
    const rate = Number(data?.rates?.INR);
    if (data?.base !== currency || !Number.isFinite(rate) || rate <= 0 || typeof data.date !== "string") throw new Error("No validated reference rate");
    return rate;
  }

  async function calculateBatch() {
    const lines = batchInput.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) {
      batchOutput.textContent = "Add at least one invoice line in amount,currency format.";
      $("#batchBreakdown").replaceChildren();
      lastBatch = null;
      return;
    }
    const parsed = lines.map((line, index) => {
      const parts = line.split(",").map((part) => part.trim());
      const amount = Number(parts[0]);
      const currency = (parts[1] || "").toUpperCase();
      if (parts.length !== 2 || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || !/^[A-Z]{3}$/.test(currency)) {
        return {line, index, error:"Use a positive amount and a three-letter currency code, e.g. 1200,USD."};
      }
      return {line, index, amount, currency};
    });
    const currencies = [...new Set(parsed.filter((row) => !row.error).map((row) => row.currency))];
    batchOutput.textContent = "Retrieving dated reference rates for " + currencies.join(", ") + "…";
    const rates = {};
    const rateErrors = {};
    await Promise.all(currencies.map(async (currency) => {
      try { rates[currency] = await referenceRate(currency); }
      catch (error) { rateErrors[currency] = error?.message || "Rate unavailable"; }
    }));
    const rows = parsed.map((row) => {
      if (row.error) return {...row, status:"invalid"};
      if (rateErrors[row.currency]) return {...row, status:"unavailable", error:rateErrors[row.currency]};
      return {...row, status:"ok", rate:rates[row.currency], inr:row.amount * rates[row.currency]};
    });
    const valid = rows.filter((row) => row.status === "ok");
    const total = valid.reduce((sum, row) => sum + row.inr, 0);
    const breakdown = {};
    valid.forEach((row) => {
      if (!breakdown[row.currency]) breakdown[row.currency] = {amount:0, inr:0, count:0, rate:row.rate};
      breakdown[row.currency].amount += row.amount;
      breakdown[row.currency].inr += row.inr;
      breakdown[row.currency].count += 1;
    });
    lastBatch = {rows, breakdown, total, rateDate:"Live Frankfurter reference rates", createdAt:new Date().toISOString()};
    batchOutput.innerHTML = '<strong>Combined monthly reference value: ' + money(total) + '</strong><p>' + valid.length + ' of ' + rows.length + ' invoice lines converted.</p>';
    $("#batchBreakdown").innerHTML = '<h3>Per-currency breakdown</h3>' + Object.entries(breakdown).map(([currency, item]) =>
      '<div class="batch-currency-row"><span><b>' + escapeHtml(currency) + '</b><small>' + item.count + ' invoice(s) · rate ' + item.rate.toFixed(6) + ' INR</small></span><strong>' + escapeHtml(item.amount.toLocaleString("en-IN",{maximumFractionDigits:2})) + ' ' + escapeHtml(currency) + ' <i>→ ' + money(item.inr) + '</i></strong></div>'
    ).join("") + rows.filter((row) => row.status !== "ok").map((row) =>
      '<p class="batch-warning">' + escapeHtml(row.line) + ' · ' + escapeHtml(row.error) + '</p>'
    ).join("");
    return lastBatch;
  }

  $("#batchBtn")?.addEventListener("click", (event) => {
    event.stopImmediatePropagation();
    calculateBatch();
  }, true);

  function feeModel() {
    const markup = Number($("#impactMarkup").value);
    const flat = Number($("#impactFlat").value);
    const gstRate = Number($("#impactGst").value);
    const rate = Number(window.RealINRCurrentRate?.currency === "USD" ? window.RealINRCurrentRate.rate : NaN);
    if (![markup, flat, gstRate, rate].every(Number.isFinite) || markup < 0 || markup >= 100 || flat < 0 || gstRate < 0 || gstRate > 100 || rate <= 0) {
      $("#feeImpactChart").innerHTML = '<p class="muted">Enter valid fee assumptions and load a validated USD/INR reference rate.</p>';
      return null;
    }
    const gross = 1000 * rate;
    const markupCost = gross * markup / 100;
    const flatCost = flat * rate;
    const gst = (markupCost + flatCost) * gstRate / 100;
    const net = Math.max(0, gross - markupCost - flatCost - gst);
    const parts = [{label:"FX markup", value:markupCost},{label:"Flat fee",value:flatCost},{label:"GST",value:gst}];
    const deductions = parts.reduce((sum, part) => sum + part.value, 0);
    const denominator = gross || 1;
    $("#feeImpactChart").innerHTML = '<div class="fee-impact-total"><span>Invoice reference value</span><strong>' + money(gross) + '</strong></div><div class="fee-impact-stack" aria-hidden="true">' +
      parts.map((part) => '<span style="width:' + Math.max(0, part.value / denominator * 100) + '%" title="' + part.label + ': ' + money(part.value) + '"></span>').join("") +
      '</div><div class="fee-impact-legend">' + parts.map((part) => '<div><span>' + part.label + '</span><b>' + money(part.value) + '</b><small>' + (part.value / denominator * 100).toFixed(2) + '% of invoice value</small></div>').join("") +
      '</div><div class="fee-impact-net"><span>Estimated net after modelled fees</span><strong>' + money(net) + '</strong></div>';
    $("#feeImpactNote").textContent = "USD/INR reference rate: ₹" + rate.toFixed(6) + ". GST is applied to markup plus flat fee solely as an editable illustration; confirm the correct taxable base and rate for the provider and transaction.";
    lastFeeModel = {invoice:1000,currency:"USD",rate,gross,markupPercent:markup,markupCost,flatUsd:flat,flatCost,gstRate,gst,net};
    return lastFeeModel;
  }
  ["#impactMarkup","#impactFlat","#impactGst"].forEach((selector) => $(selector)?.addEventListener("input", feeModel));
  window.addEventListener("realinr:rate-updated", feeModel);
  $("#currency")?.addEventListener("change", () => setTimeout(feeModel, 0));
  const rateNode = $("#rate");
  if (rateNode && typeof MutationObserver !== "undefined") new MutationObserver(feeModel).observe(rateNode,{childList:true,characterData:true,subtree:true});
  feeModel();

  function scenarioUrl() {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    params.set("scenarioAmount", $("#amount")?.value || "1000");
    params.set("scenarioCurrency", $("#currency")?.value || "USD");
    params.set("scenarioBatch", batchInput.value);
    params.set("scenarioMarkup", $("#impactMarkup").value);
    params.set("scenarioFlat", $("#impactFlat").value);
    params.set("scenarioGst", $("#impactGst").value);
    return url.toString();
  }
  $("#shareScenario")?.addEventListener("click", async () => {
    if (batchInput.value.length > 2500) {
      $("#shareScenario").textContent = "Shorten invoice list first";
      return;
    }
    const url = scenarioUrl();
    try {
      await navigator.clipboard.writeText(url);
      $("#shareScenario").textContent = "Scenario link copied ✓";
    } catch (_) {
      $("#shareScenario").textContent = url;
      $("#shareScenario").title = "Copy this URL";
    }
    setTimeout(() => { $("#shareScenario").textContent = "Copy shareable scenario link"; }, 2200);
  });
  function restoreScenario() {
    const params = new URLSearchParams(window.location.search);
    if (params.has("scenarioAmount") && $("#amount")) $("#amount").value = params.get("scenarioAmount");
    if (params.has("scenarioCurrency") && $("#currency")) $("#currency").value = params.get("scenarioCurrency");
    if (params.has("scenarioBatch")) batchInput.value = params.get("scenarioBatch");
    for (const [key, selector] of [["scenarioMarkup","#impactMarkup"],["scenarioFlat","#impactFlat"],["scenarioGst","#impactGst"]]) {
      if (params.has(key) && $(selector)) $(selector).value = params.get(key);
    }
    if (params.has("scenarioCurrency")) $("#currency")?.dispatchEvent(new Event("change"));
    if (params.has("scenarioBatch")) $("#batchBtn")?.click();
  }
  restoreScenario();

  function excelXml(rows) {
    const cell = (value) => '<Cell><Data ss:Type="' + (typeof value === "number" && Number.isFinite(value) ? "Number" : "String") + '">' +
      escapeHtml(value ?? "") + '</Data></Cell>';
    return '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Monthly invoices"><Table>' +
      rows.map((row) => '<Row>' + row.map(cell).join("") + '</Row>').join("") + '</Table></Worksheet></Workbook>';
  }
  function download(content, type, filename) {
    const blob = new Blob([content],{type});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = filename; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  $("#exportBatchExcel")?.addEventListener("click", async () => {
    const data = lastBatch || await calculateBatch();
    if (!data) return;
    const rows = [["REALINR · MONTHLY INVOICE SUMMARY"],["Generated",data.createdAt],["Combined monthly INR reference value",Number(data.total.toFixed(2))],[],["Currency","Invoice count","Total invoice amount","Reference rate (INR)","Converted INR"]];
    Object.entries(data.breakdown).forEach(([currency,item]) => rows.push([currency,item.count,Number(item.amount.toFixed(2)),Number(item.rate.toFixed(8)),Number(item.inr.toFixed(2))]));
    rows.push([],["Invoice line","Currency","Amount","Reference rate","Converted INR","Status"]);
    data.rows.forEach((row) => rows.push([row.line,row.currency||"",row.amount||0,row.rate||"",row.inr?Number(row.inr.toFixed(2)):0,row.status]));
    if (lastFeeModel) rows.push([],["$1,000 fee-impact illustration"],["FX markup INR",Number(lastFeeModel.markupCost.toFixed(2))],["Flat fee INR",Number(lastFeeModel.flatCost.toFixed(2))],["GST INR",Number(lastFeeModel.gst.toFixed(2))],["Estimated net INR",Number(lastFeeModel.net.toFixed(2))]);
    download(excelXml(rows),"application/vnd.ms-excel;charset=utf-8","realinr-monthly-invoice-summary.xls");
  });

  $("#exportBatchPdf")?.addEventListener("click", async () => {
    const data = lastBatch || await calculateBatch();
    if (!data) return;
    const breakdown = Object.entries(data.breakdown).map(([currency,item]) => '<tr><td>' + escapeHtml(currency) + '</td><td>' + item.count + '</td><td>' + item.amount.toFixed(2) + '</td><td>' + money(item.inr) + '</td></tr>').join("");
    const fees = lastFeeModel ? '<h2>$1,000 fee-impact illustration</h2><p>Markup: ' + money(lastFeeModel.markupCost) + ' · Flat fee: ' + money(lastFeeModel.flatCost) + ' · GST: ' + money(lastFeeModel.gst) + ' · Net: ' + money(lastFeeModel.net) + '</p>' : "";
    const win = window.open("","_blank");
    if (!win) { $("#exportBatchPdf").textContent = "Allow pop-ups to print"; return; }
    win.document.write('<!doctype html><html><head><title>REALINR monthly invoice report</title><style>body{font:14px Arial;color:#17221c;margin:36px}h1{font-size:24px}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{text-align:left;padding:10px;border-bottom:1px solid #ddd}small{color:#65746b}.total{font-size:20px;font-weight:bold;margin:20px 0}@media print{button{display:none}}</style></head><body><h1>REALINR · Monthly invoice summary</h1><small>Generated ' + escapeHtml(data.createdAt) + ' · reference-rate estimate, not a payout quote</small><p class="total">Combined monthly INR total: ' + money(data.total) + '</p><table><thead><tr><th>Currency</th><th>Invoices</th><th>Invoice total</th><th>Converted INR</th></tr></thead><tbody>' + breakdown + '</tbody></table>' + fees + '<p>Rates are reference rates, not executable provider quotes. Invalid or unavailable invoice lines are excluded from the combined total.</p><script>window.onload=()=>window.print()<\/script></body></html>');
    win.document.close();
  });
})();