(() => {
"use strict";
const root = document.querySelector("#provider-monitor");
if (!root) return;
const reportUrl = "pricing-monitor/latest.json";
const historyUrl = "pricing-monitor/history.json";
const providerMap = [
  {name:"Wise", keys:["wise_india_receive","wise_india_business"], note:"Live route quote still required for calculator ranking."},
  {name:"Skydo", keys:["skydo"], note:"Published USD schedule monitored; non-USD assumptions remain illustrative."},
  {name:"Payoneer", keys:["payoneer_india"], note:"Official page may block automated checks; account-specific fee confirmation required."},
  {name:"PayPal", keys:["paypal_india"], note:"Merchant fee page monitored; FX conversion spread requires separate verification."},
  {name:"SWIFT / bank", keys:[], note:"No universal SWIFT tariff. Bank, account, corridor and charge option must be quoted."}
];
const byId = id => document.getElementById(id);
const el = (tag, cls, value) => { const node=document.createElement(tag); if(cls) node.className=cls; if(value!==undefined) node.textContent=value; return node; };
function dateLabel(value) {
  if (!value) return "No successful check recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}) + " IST";
}
function sourceState(keys, sources) {
  if (!keys.length) return {state:"quote-required",label:"Quote required",checked:null,changed:false};
  const items=keys.map(k=>sources?.[k]).filter(Boolean);
  if (!items.length) return {state:"unknown",label:"No monitor record",checked:null,changed:false};
  const ok=items.filter(x=>x.status==="reachable");
  const changed=items.some(x=>x.changed_since_previous_check);
  const checked=items.map(x=>x.last_successful_check_utc||x.checked_at_utc).filter(Boolean).sort().pop()||null;
  if (ok.length===items.length) return {state:changed?"review":"current",label:changed?"Change detected · review":"Source reachable",checked,changed};
  if (ok.length) return {state:"partial",label:"Partially reachable",checked,changed};
  return {state:"unavailable",label:"Source unavailable",checked,changed};
}
function renderProviders(report) {
  const grid=byId("provider-freshness-grid"); grid.replaceChildren();
  for (const p of providerMap) {
    const status=sourceState(p.keys,report.sources);
    const card=el("article","monitor-card");
    const top=el("div","monitor-card-top");
    top.append(el("strong","",p.name),el("span","monitor-state "+status.state,status.label));
    card.append(top,el("p","monitor-note",p.note),el("small","monitor-date","Last successful source check: "+dateLabel(status.checked)));
    if (status.changed) card.append(el("p","monitor-alert","Source content changed. Review the official page before changing model assumptions."));
    grid.append(card);
  }
}
function renderHistory(history) {
  const body=byId("provider-audit-rows"); body.replaceChildren();
  (Array.isArray(history)?history:[]).slice(0,12).forEach(run=>{
    const tr=document.createElement("tr");
    const values=[dateLabel(run.checked_at_utc),String(run.summary?.sources_checked??0),String((run.summary?.sources_unavailable||[]).length),String((run.summary?.source_changes_detected||[]).length),run.summary?.manual_review_required?"Review required":"No review flag"];
    values.forEach((v,i)=>{const td=el("td","",v); if(i===4) td.className=run.summary?.manual_review_required?"audit-review":"audit-clear"; tr.append(td);});
    body.append(tr);
  });
  if (!body.children.length) { const tr=document.createElement("tr"); tr.append(el("td","","No audit runs recorded yet.")); tr.firstChild.colSpan=5; body.append(tr); }
}
async function load() {
  const status=byId("provider-monitor-status");
  try {
    const [r,h]=await Promise.all([fetch(reportUrl+"?v="+Date.now(),{cache:"no-store"}),fetch(historyUrl+"?v="+Date.now(),{cache:"no-store"})]);
    if(!r.ok) throw new Error("Latest report unavailable");
    const report=await r.json();
    const history=h.ok?await h.json():[];
    renderProviders(report); renderHistory(history);
    status.textContent="Last monitor run: "+dateLabel(report.checked_at_utc)+". Daily checks detect source-page changes; they do not automatically alter fee or tax assumptions.";
  } catch (_) {
    status.textContent="Monitoring report could not be loaded. Existing calculator assumptions have not been changed.";
    byId("provider-freshness-grid").replaceChildren(el("p","monitor-note","No verified freshness data is available."));
  }
}
load();
})();