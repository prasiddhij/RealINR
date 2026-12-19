"use strict";
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const money = n => "₹" + Number(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
  const num = n => Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});
  const panel = document.createElement("section");
  panel.className = "panel feature-section execution-lab";
  panel.id = "execution-lab";
  panel.innerHTML = `
    <div class="section-heading"><div><small>17 / EXECUTION QUALITY LABORATORY</small><h2>Execution quality laboratory</h2></div><span class="tag">TRANSACTION COST ANALYSIS</span></div>
    <p class="execution-intro">Model the difference between a mid-market benchmark and an illustrative execution price. Decompose spread, size-dependent market impact, latency allowance and fixed fees, then inspect how estimated shortfall changes with order size.</p>
    <div class="execution-controls">
      <label>ORDER SIZE · FOREIGN CURRENCY<input id="execAmount" type="number" min=".01" step=".01" value="10000"></label>
      <label>MID-MARKET RATE · INR<input id="execMid" type="number" min=".000001" step=".0001" value="84.5"></label>
      <label>FULL BID–ASK SPREAD · BPS<input id="execSpread" type="number" min="0" max="1000" step=".1" value="12"></label>
      <label>IMPACT AT REFERENCE SIZE · BPS<input id="execImpact" type="number" min="0" max="1000" step=".1" value="8"></label>
      <label>REFERENCE ORDER SIZE<input id="execReference" type="number" min=".01" step=".01" value="10000"></label>
      <label>LATENCY / ADVERSE-MOVE ALLOWANCE · BPS<input id="execLatency" type="number" min="0" max="1000" step=".1" value="2"></label>
      <label>FIXED EXECUTION FEE · INR<input id="execFee" type="number" min="0" step=".01" value="250"></label>
    </div>
    <div class="execution-actions"><button class="primary" id="execRun" type="button">Run execution analysis ↗</button><button class="utility-btn" id="execReset" type="button">Reset assumptions</button><button class="utility-btn" id="execCsv" type="button">Export sensitivity CSV ↓</button></div>
    <p class="execution-status" id="execStatus" aria-live="polite">Illustrative model. Adjust assumptions and run the analysis.</p>
    <div class="execution-kpis">
      <div><small>MID-MARKET BENCHMARK</small><strong id="execBenchmark">—</strong></div>
      <div><small>MODELLED NET PROCEEDS</small><strong id="execProceeds">—</strong></div>
      <div><small>TOTAL IMPLEMENTATION SHORTFALL</small><strong id="execShortfall">—</strong></div>
      <div><small>SHORTFALL · BPS OF BENCHMARK</small><strong id="execBps">—</strong></div>
    </div>
    <div class="execution-breakdown" id="execBreakdown"></div>
    <div class="execution-table-wrap"><h3>Order-size sensitivity</h3><p class="muted">Same assumptions, varying order size. Impact scales with the square root of order size relative to the reference size.</p><div class="table-wrap"><table><thead><tr><th>ORDER SIZE</th><th>MODELLED IMPACT</th><th>ALL-IN SHORTFALL</th><th>SHORTFALL BPS</th><th>NET PROCEEDS</th></tr></thead><tbody id="execSensitivity"><tr><td colspan="5">Run the analysis to populate the sensitivity table.</td></tr></tbody></table></div></div>
    <p class="execution-footnote"><strong>Model specification:</strong> estimated adverse execution in basis points = half-spread + impact coefficient × √(order size / reference size) + user-entered latency allowance. The benchmark is order size × mid-market rate. Modelled proceeds subtract the estimated variable execution cost and fixed fee. This is a deliberately simplified transaction-cost model, not an order-book simulator or provider quote. It omits queue position, depth, nonlinear impact, volatility, routing, rebates and currency-specific market conventions. Inputs are hypothetical and are not calibrated market observations.</p>`;
  const anchor = $("#quant-lab");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(panel, anchor.nextSibling);
  else return;
  const ids = ["execAmount","execMid","execSpread","execImpact","execReference","execLatency","execFee"];
  const defaults = [10000,84.5,12,8,10000,2,250];
  const read = id => Number($("#"+id,panel).value);
  let latest = [];
  function run() {
    const [amount,mid,spread,impact,reference,latency,fee] = ids.map(read);
    if (![amount,mid,spread,impact,reference,latency,fee].every(Number.isFinite) || amount<=0 || mid<=0 || reference<=0 || [spread,impact,latency,fee].some(v=>v<0)) {
      $("#execStatus",panel).textContent = "Enter positive order, mid-rate and reference-size values; costs must be non-negative.";
      return;
    }
    const benchmark = amount*mid;
    const halfSpread = spread/2;
    const impactBps = impact*Math.sqrt(amount/reference);
    const totalBps = halfSpread+impactBps+latency;
    const variableCost = benchmark*totalBps/10000;
    const shortfall = variableCost+fee;
    const proceeds = Math.max(0,benchmark-shortfall);
    $("#execBenchmark",panel).textContent=money(benchmark);
    $("#execProceeds",panel).textContent=money(proceeds);
    $("#execShortfall",panel).textContent=money(shortfall);
    $("#execBps",panel).textContent=num(benchmark>0?shortfall/benchmark*10000:0)+" bps";
    const parts=[["Half-spread",benchmark*halfSpread/10000],["Market impact",benchmark*impactBps/10000],["Latency allowance",benchmark*latency/10000],["Fixed fee",fee]];
    $("#execBreakdown",panel).innerHTML=parts.map(([name,value])=>'<div><span>'+name+'</span><strong>'+money(value)+'</strong></div>').join("");
    latest=[.25,.5,1,2,4].map(mult=>{
      const size=amount*mult, base=size*mid, imp=impact*Math.sqrt(size/reference), bps=halfSpread+imp+latency, cost=base*bps/10000+fee;
      return {size,impact:imp,cost,bps:base>0?cost/base*10000:0,net:Math.max(0,base-cost)};
    });
    $("#execSensitivity",panel).innerHTML=latest.map(x=>'<tr><td>'+num(x.size)+'</td><td>'+num(x.impact)+' bps</td><td>'+money(x.cost)+'</td><td>'+num(x.bps)+'</td><td>'+money(x.net)+'</td></tr>').join("");
    $("#execStatus",panel).textContent="Analysis complete · deterministic scenario · no live market data used.";
  }
  $("#execRun",panel).addEventListener("click",run);
  $("#execReset",panel).addEventListener("click",()=>{ids.forEach((id,i)=>$("#"+id,panel).value=defaults[i]);run();});
  $("#execCsv",panel).addEventListener("click",()=>{
    if(!latest.length){$("#execStatus",panel).textContent="Run the analysis before exporting.";return;}
    const rows=[["Order size","Modelled impact (bps)","All-in shortfall (INR)","Shortfall (bps)","Net proceeds (INR)"],...latest.map(x=>[x.size,x.impact,x.cost,x.bps,x.net])];
    const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");
    a.href=url;a.download="realinr-execution-sensitivity.csv";a.click();URL.revokeObjectURL(url);
  });
  run();
  window.RealINRExecutionLab={version:"1.0",model:"square-root-impact"};
})();