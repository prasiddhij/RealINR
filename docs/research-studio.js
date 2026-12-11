"use strict";
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const panel = document.createElement("section");
  panel.className = "panel feature-section research-studio";
  panel.id = "research-studio";
  panel.innerHTML = `
  <div class="section-heading"><div><small>16 / QUANTITATIVE RESEARCH STUDIO</small><h2>Research, test, interrogate</h2></div><span class="tag">DATA-DRIVEN WORKBENCH</span></div>
  <p class="research-lead">Import your own historical observations to run reproducible, transparent analyses. No market feed or synthetic prices are silently substituted for missing data.</p>
  <div class="research-upload-grid">
    <label class="research-upload">PRICE HISTORY CSV<input id="researchPrices" type="file" accept=".csv,text/csv"><small>Required columns: date, asset, close. Optional: volume. One row per asset per date.</small></label>
    <label class="research-upload">ORDER EVENTS CSV<input id="researchBook" type="file" accept=".csv,text/csv"><small>Optional: timestamp, side (BID/ASK), price, quantity, action (ADD/REMOVE/TRADE).</small></label>
  </div>
  <div class="research-actions"><button class="primary" id="researchLoad" type="button">Load and validate datasets ↗</button><button class="utility-btn" id="researchClear" type="button">Clear datasets</button><span id="researchStatus" class="research-status" aria-live="polite">Awaiting user-supplied CSV data.</span></div>
  <div class="research-tabs">
    <section class="research-module"><small>01 / OUT-OF-SAMPLE FORECAST EVALUATION</small><h3>Time-series baseline comparison</h3><p>Chronological holdout evaluation compares a last-value baseline with a linear-trend model. MAE and directional accuracy are calculated only on the held-out observations.</p><label>ASSET<select id="forecastAsset"><option value="">Load price history first</option></select></label><button class="secondary" id="forecastEvaluate" type="button">Evaluate forecast models</button><div class="research-output" id="forecastResults">Upload a price-history CSV to begin.</div></section>
    <section class="research-module"><small>02 / PAIR RELATIONSHIPS</small><h3>Spread and z-score diagnostics</h3><p>Inspect log-price spread behaviour and rolling standardised deviations. This is descriptive diagnostics, not a profitable-trading signal.</p><div class="two-col"><label>ASSET A<select id="pairA"><option value="">—</option></select></label><label>ASSET B<select id="pairB"><option value="">—</option></select></label></div><button class="secondary" id="pairEvaluate" type="button">Calculate pair diagnostics</button><div class="research-output" id="pairResults">Load at least two assets with overlapping dates.</div></section>
    <section class="research-module"><small>03 / PORTFOLIO RISK</small><h3>Long-only minimum-variance allocation</h3><p>Estimate sample covariance from aligned daily returns and solve a constrained minimum-variance allocation. Equal-weight and optimised portfolios are compared using annualised sample statistics.</p><button class="secondary" id="portfolioEvaluate" type="button">Optimise available assets</button><div class="research-output" id="portfolioResults">Load at least two assets with overlapping dates.</div></section>
    <section class="research-module"><small>04 / MARKET MICROSTRUCTURE</small><h3>Order-book event reconstruction</h3><p>Replay your supplied ADD, REMOVE and TRADE events in file order, aggregate remaining displayed quantity by price level, and inspect top-of-book spread and depth imbalance.</p><button class="secondary" id="bookEvaluate" type="button">Reconstruct order book</button><div class="research-output" id="bookResults">Upload an order-events CSV to begin.</div></section>
  </div>
  <p class="research-method-note"><strong>Research protocol and limitations:</strong> use clean, consistently timestamped observations from a source you are permitted to use. The forecast split is chronological; no random shuffle is used. Pair diagnostics use a simple log-price difference without hedge-ratio estimation or costs. The portfolio optimiser uses historical sample covariance and long-only weights; it is sensitive to the observation window and is not a return-maximising strategy. The order-book replay assumes each row is a valid event and that REMOVE / TRADE quantities do not exceed displayed quantity. These educational tools do not establish predictive performance, execution quality or investment suitability.</p>`;
  const anchor = document.getElementById("execution-lab");
  if (!anchor || !anchor.parentNode) return;
  anchor.parentNode.insertBefore(panel, anchor.nextSibling);
  let prices = [], bookEvents = [];
  const fmt = n => Number(n).toLocaleString("en-IN",{maximumFractionDigits:4});
  const pct = n => (n*100).toFixed(2)+"%";
  const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function parseCSV(text) {
    const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
    if(lines.length<2) throw Error("CSV needs a header and at least one data row.");
    const split=line=>{const out=[];let cur="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){cur+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===","&&!quoted){out.push(cur.trim());cur="";}else cur+=c;}out.push(cur.trim());return out;};
    const headers=split(lines[0]).map(x=>x.toLowerCase());
    return lines.slice(1).map((line,i)=>{const cells=split(line);const row={};headers.forEach((h,j)=>row[h]=cells[j]??"");return row;});
  }
  function readPriceRows(rows) {
    if(!["date","asset","close"].every(k=>Object.keys(rows[0]).includes(k))) throw Error("Price CSV must contain date, asset, close columns.");
    const out=rows.map((r,i)=>{const date=new Date(r.date),close=Number(r.close),asset=String(r.asset).trim();if(!asset||!Number.isFinite(date.getTime())||!Number.isFinite(close)||close<=0)throw Error("Invalid date, asset or positive close value on data row "+(i+2)+".");return {date:date.toISOString().slice(0,10),asset,close};});
    out.sort((a,b)=>a.date.localeCompare(b.date)||a.asset.localeCompare(b.asset));
    const seen=new Set();for(const r of out){const k=r.date+"|"+r.asset;if(seen.has(k))throw Error("Duplicate asset/date observation: "+k);seen.add(k);}
    return out;
  }
  function readBookRows(rows) {
    if(!["timestamp","side","price","quantity","action"].every(k=>Object.keys(rows[0]).includes(k)))throw Error("Order-events CSV must contain timestamp, side, price, quantity, action columns.");
    return rows.map((r,i)=>{const side=r.side.toUpperCase(),action=r.action.toUpperCase(),price=Number(r.price),quantity=Number(r.quantity);if(!r.timestamp||!["BID","ASK"].includes(side)||!["ADD","REMOVE","TRADE"].includes(action)||!Number.isFinite(price)||price<=0||!Number.isFinite(quantity)||quantity<=0)throw Error("Invalid order event on data row "+(i+2)+".");return {timestamp:r.timestamp,side,price,quantity,action};});
  }
  function assets(){return [...new Set(prices.map(x=>x.asset))].sort();}
  function series(asset){return prices.filter(x=>x.asset===asset).sort((a,b)=>a.date.localeCompare(b.date));}
  function fillSelect(id,values){const el=$("#"+id,panel);el.replaceChildren();values.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;el.append(o);});}
  function setAssets(){const a=assets();["forecastAsset"].forEach(id=>fillSelect(id,a));["pairA","pairB"].forEach(id=>fillSelect(id,a));if(a.length>1)$("#pairB",panel).selectedIndex=1;}
  function mean(a){return a.reduce((s,x)=>s+x,0)/a.length;}
  function regression(xs,ys){const mx=mean(xs),my=mean(ys),den=xs.reduce((s,x)=>s+(x-mx)**2,0);const b=den?xs.reduce((s,x,i)=>s+(x-mx)*(ys[i]-my),0)/den:0;return {b,a:my-b*mx};}
  function evaluateForecast(){
    const data=series($("#forecastAsset",panel).value),out=$("#forecastResults",panel);
    if(data.length<12){out.textContent="At least 12 observations are required for a chronological holdout evaluation.";return;}
    const cut=Math.max(8,Math.floor(data.length*.8)),train=data.slice(0,cut),test=data.slice(cut),fit=regression(train.map((_,i)=>i),train.map(x=>x.close));
    const baseMAE=mean(test.map((x,i)=>Math.abs(x.close-train[train.length-1].close)));
    const trendMAE=mean(test.map((x,i)=>Math.abs(x.close-(fit.a+fit.b*(cut+i)))));
    const baseDir=test.slice(1).map((x,i)=>{const prior=i===0?train[train.length-1]:test[i-1];return Math.sign(x.close-test[i].close)===Math.sign(test[i].close-prior.close)?1:0;});
    const trendDir=test.slice(1).map((x,i)=>Math.sign((fit.a+fit.b*(cut+i+1))-(fit.a+fit.b*(cut+i)))===Math.sign(x.close-test[i].close)?1:0);
    const lastIndex=data.length-1,forecast=fit.a+fit.b*lastIndex;
    out.innerHTML='<div class="research-stat-grid"><div><small>TRAIN / TEST</small><strong>'+train.length+' / '+test.length+'</strong></div><div><small>LAST-VALUE MAE</small><strong>'+fmt(baseMAE)+'</strong></div><div><small>TREND MAE</small><strong>'+fmt(trendMAE)+'</strong></div><div><small>TREND SLOPE / OBS.</small><strong>'+fmt(fit.b)+'</strong></div></div><p>Linear extrapolation at next index: <strong>'+fmt(forecast)+'</strong>. Directional agreement on test-period changes: baseline '+(baseDir.length?pct(mean(baseDir)):"n/a")+'; trend '+(trendDir.length?pct(mean(trendDir)):"n/a")+'.</p><p class="research-muted">Lower MAE is better within this holdout only. The forecast is not validated for live use.</p>';
  }
  function aligned(){
    const all=assets();if(all.length<2)return null;
    const maps=all.map(a=>new Map(series(a).map(x=>[x.date,x.close]))),dates=[...maps[0].keys()].filter(d=>maps.every(m=>m.has(d))).sort();
    if(dates.length<10)return null;
    const values=maps.map(m=>dates.map(d=>m.get(d))),rets=values.map(v=>v.slice(1).map((x,i)=>Math.log(x/v[i])));
    return {all,dates,values,rets};
  }
  function evaluatePair(){
    const a=$("#pairA",panel).value,b=$("#pairB",panel).value,out=$("#pairResults",panel);
    if(!a||!b||a===b){out.textContent="Choose two different assets.";return;}
    const x=new Map(series(a).map(r=>[r.date,r.close])),y=new Map(series(b).map(r=>[r.date,r.close])),dates=[...x.keys()].filter(d=>y.has(d)).sort();
    if(dates.length<10){out.textContent="The selected assets need at least 10 overlapping observations.";return;}
    const spread=dates.map(d=>Math.log(x.get(d))-Math.log(y.get(d))),window=Math.min(30,Math.max(5,Math.floor(spread.length/3))),tail=spread.slice(-window),mu=mean(tail),sd=Math.sqrt(mean(tail.map(v=>(v-mu)**2))),z=sd?(spread[spread.length-1]-mu)/sd:0;
    const corrR=dates.slice(1).map((_,i)=>[Math.log(x.get(dates[i+1])/x.get(dates[i])),Math.log(y.get(dates[i+1])/y.get(dates[i]))]),mx=mean(corrR.map(v=>v[0])),my=mean(corrR.map(v=>v[1]));
    const cov=mean(corrR.map(v=>(v[0]-mx)*(v[1]-my))),sx=Math.sqrt(mean(corrR.map(v=>(v[0]-mx)**2))),sy=Math.sqrt(mean(corrR.map(v=>(v[1]-my)**2))),corr=sx&&sy?cov/(sx*sy):0;
    out.innerHTML='<div class="research-stat-grid"><div><small>OVERLAPPING OBS.</small><strong>'+dates.length+'</strong></div><div><small>ROLLING SPREAD Z</small><strong>'+fmt(z)+'</strong></div><div><small>RETURN CORRELATION</small><strong>'+fmt(corr)+'</strong></div><div><small>ROLLING WINDOW</small><strong>'+window+' obs.</strong></div></div><p>Latest log-price spread: <strong>'+fmt(spread[spread.length-1])+'</strong>; rolling mean: <strong>'+fmt(mu)+'</strong>; rolling standard deviation: <strong>'+fmt(sd)+'</strong>.</p><p class="research-muted">A high absolute z-score is a statistical observation, not evidence of cointegration or a trading opportunity. No hedge ratio, costs or execution constraints are estimated.</p>';
  }
  function evaluatePortfolio(){
    const d=aligned(),out=$("#portfolioResults",panel);if(!d){out.textContent="Need at least two assets and 10 shared price dates.";return;}
    const n=d.all.length;if(n>8){out.textContent="For browser performance, select at most eight assets in the CSV before optimisation.";return;}
    const R=d.rets,N=R[0].length,mu=R.map(mean),cov=R.map((r,i)=>R.map((_,j)=>mean(r.map((v,k)=>(v-mu[i])*(R[j][k]-mu[j])))));
    let w=Array(n).fill(1/n),L=Math.max(...cov.map(row=>row.reduce((s,v)=>s+Math.abs(v),0)),1e-9),step=.8/L;
    for(let t=0;t<3500;t++){const g=cov.map(row=>2*row.reduce((s,v,j)=>s+v*w[j],0));let next=w.map((v,i)=>Math.max(0,v-step*g[i]));const sum=next.reduce((s,v)=>s+v,0);if(!sum)next=Array(n).fill(1/n);else next=next.map(v=>v/sum);w=next;}
    const ew=Array(n).fill(1/n),stats=weights=>{const daily=weights.reduce((s,v,i)=>s+v*mu[i],0),variance=weights.reduce((s,wi,i)=>s+weights.reduce((q,wj,j)=>q+wi*wj*cov[i][j],0),0);return {ret:daily*252,vol:Math.sqrt(Math.max(0,variance*252)),sharpe:Math.sqrt(252)*daily/(Math.sqrt(Math.max(0,variance))+1e-12)};};
    const opt=stats(w),equal=stats(ew);
    out.innerHTML='<div class="research-stat-grid"><div><small>ASSETS / RETURN OBS.</small><strong>'+n+' / '+N+'</strong></div><div><small>MIN-VAR VOLATILITY</small><strong>'+pct(opt.vol)+'</strong></div><div><small>EQUAL-WEIGHT VOLATILITY</small><strong>'+pct(equal.vol)+'</strong></div><div><small>MIN-VAR SAMPLE RETURN</small><strong>'+pct(opt.ret)+'</strong></div></div><div class="research-weight-list">'+d.all.map((a,i)=>'<div><span>'+esc(a)+'</span><strong>'+pct(w[i])+'</strong></div>').join("")+'</div><p class="research-muted">Annualised using 252 observations per year. Sample means and covariances are in-sample estimates; no turnover, transaction costs, constraints beyond long-only fully-invested weights, or estimation uncertainty are included.</p>';
  }
  function evaluateBook(){
    const out=$("#bookResults",panel);if(!bookEvents.length){out.textContent="Upload and load a valid order-events CSV first.";return;}
    const levels={BID:new Map(),ASK:new Map()};let errors=0;
    bookEvents.forEach(e=>{const m=levels[e.side],old=m.get(e.price)||0,next=e.action==="ADD"?old+e.quantity:old-e.quantity;if(next< -1e-9){errors++;return;}if(next<=1e-9)m.delete(e.price);else m.set(e.price,next);});
    if(errors){out.textContent=errors+" event(s) attempted to remove more displayed quantity than available. Correct the event stream; no book snapshot is reported.";return;}
    const bids=[...levels.BID.entries()].sort((a,b)=>b[0]-a[0]),asks=[...levels.ASK.entries()].sort((a,b)=>a[0]-b[0]);
    if(!bids.length||!asks.length){out.textContent="The replay did not produce both a bid and an ask. Check event sequence and sides.";return;}
    const bid=bids[0][0],ask=asks[0][0],mid=(bid+ask)/2,bidDepth=bids.slice(0,5).reduce((s,x)=>s+x[1],0),askDepth=asks.slice(0,5).reduce((s,x)=>s+x[1],0),imb=(bidDepth+askDepth)?(bidDepth-askDepth)/(bidDepth+askDepth):0;
    const rows=(arr)=>arr.slice(0,5).map(([p,q])=>'<tr><td>'+fmt(p)+'</td><td>'+fmt(q)+'</td></tr>').join("");
    out.innerHTML='<div class="research-stat-grid"><div><small>BEST BID</small><strong>'+fmt(bid)+'</strong></div><div><small>BEST ASK</small><strong>'+fmt(ask)+'</strong></div><div><small>SPREAD</small><strong>'+fmt(ask-bid)+'</strong></div><div><small>TOP-5 DEPTH IMBALANCE</small><strong>'+pct(imb)+'</strong></div></div><div class="research-book-grid"><div><b>BIDS</b><table><thead><tr><th>PRICE</th><th>QTY</th></tr></thead><tbody>'+rows(bids)+'</tbody></table></div><div><b>ASKS</b><table><thead><tr><th>PRICE</th><th>QTY</th></tr></thead><tbody>'+rows(asks)+'</tbody></table></div></div><p class="research-muted">Replayed '+bookEvents.length+' events in file order. Midpoint: '+fmt(mid)+'. This is a reconstructed snapshot from the supplied event log, not a live order book.</p>';
  }
  $("#researchLoad",panel).addEventListener("click",async()=>{
    try{
      const pf=$("#researchPrices",panel).files[0],bf=$("#researchBook",panel).files[0];if(!pf&&!bf)throw Error("Choose at least one CSV file.");
      if(pf)prices=readPriceRows(parseCSV(await pf.text()));
      if(bf)bookEvents=readBookRows(parseCSV(await bf.text()));
      if(pf)setAssets();
      $("#researchStatus",panel).textContent="Loaded "+prices.length+" price observations across "+assets().length+" assets; "+bookEvents.length+" order events.";
      if(!pf&&prices.length)$("#researchStatus",panel).textContent+=" Existing price dataset retained.";
    }catch(e){$("#researchStatus",panel).textContent=e.message;}
  });
  $("#researchClear",panel).addEventListener("click",()=>{prices=[];bookEvents=[];["forecastAsset","pairA","pairB"].forEach(id=>fillSelect(id,[]));["forecastResults","pairResults","portfolioResults","bookResults"].forEach(id=>$("#"+id,panel).textContent="Dataset cleared.");$("#researchPrices",panel).value="";$("#researchBook",panel).value="";$("#researchStatus",panel).textContent="Datasets cleared from this page session.";});
  $("#forecastEvaluate",panel).addEventListener("click",evaluateForecast);
  $("#pairEvaluate",panel).addEventListener("click",evaluatePair);
  $("#portfolioEvaluate",panel).addEventListener("click",evaluatePortfolio);
  $("#bookEvaluate",panel).addEventListener("click",evaluateBook);
})();