"use strict";
(() => {
  const anchor=document.getElementById("research-studio");
  if(!anchor||!anchor.parentNode)return;
  const panel=document.createElement("section");
  panel.className="panel feature-section empirical-validation";
  panel.id="empirical-validation";
  panel.innerHTML='<div class="section-heading"><div><small>17 / EMPIRICAL MODEL VALIDATION</small><h2>Walk-forward evidence</h2></div><span class="tag">OBSERVED DATA ONLY</span></div><p class="ev-lead">Evaluate a dated FX reference-rate CSV using chronological forecast origins. Each model sees only observations available at its origin. Future observations are reserved for scoring. These are empirical diagnostics, not claims of future predictive performance.</p><div class="ev-upload"><label>HISTORICAL FX CSV<input id="evFile" type="file" accept=".csv,text/csv"><small>Required columns: date,rate. One positive reference rate per date. At least 300 observations.</small></label><div class="ev-controls"><label>MINIMUM TRAINING WINDOW<select id="evWindow"><option value="252">252 observations</option><option value="504">504 observations</option></select></label><label>ORIGIN STEP<select id="evStep"><option value="1">Every observation</option><option value="5" selected>Every 5 observations</option><option value="10">Every 10 observations</option></select></label></div><div class="ev-actions"><button class="primary" id="evRun" type="button">Run walk-forward test ↗</button><button class="utility-btn" id="evExport" type="button" disabled>Export results ↓</button></div><p id="evStatus" class="ev-status" aria-live="polite">Awaiting user-supplied data. No synthetic observations will be substituted.</p></div><div id="evResults" class="ev-results"><p class="research-muted">Compare historical-drift forecasts with a zero-return random-walk benchmark at 1-, 5- and 20-observation horizons.</p></div><div class="ev-boundary"><strong>Evidence classification</strong><div><span>EMPIRICAL</span> Rolling-origin errors, directional accuracy, interval coverage and volatility diagnostics calculated from uploaded observations.</div><div><span>SIMULATED</span> Seeded Monte Carlo paths and hypothetical shocks in the FX Risk Laboratory. These are not historical observations or backtest results.</div><div><span>NOT VALIDATED</span> Provider tariffs, execution prices, tax treatment and performance on pairs absent from the dataset.</div></div><p class="research-method-note">Method: expanding-window estimation, chronological forecast origins, 1/5/20-observation cumulative log-return horizons, random-walk and historical-drift benchmarks, MAE/RMSE, directional accuracy, Gaussian 90% interval coverage and a deterministic paired-origin bootstrap interval for the MAE difference. Multi-observation horizons overlap, so bootstrap intervals are descriptive and not dependence-robust significance tests. Repeat across periods, regimes and currency pairs.</p>';
  anchor.parentNode.insertBefore(panel,anchor.nextSibling);
  const $=id=>document.getElementById(id),mean=a=>a.reduce((s,x)=>s+x,0)/a.length,rmse=a=>Math.sqrt(mean(a.map(x=>x*x)));
  let report=null,rowsOut=[];
  function csvRows(text){
    const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
    if(lines.length<301)throw Error("At least 300 observations plus a header are required.");
    const headers=lines[0].split(",").map(x=>x.trim().toLowerCase()),di=headers.indexOf("date"),ri=headers.indexOf("rate");
    if(di<0||ri<0)throw Error("CSV headers must include date,rate.");
    const seen=new Set(),rows=lines.slice(1).map((line,i)=>{const c=line.split(","),date=c[di]?.trim(),rate=Number(c[ri]);if(!date||!Number.isFinite(Date.parse(date))||!Number.isFinite(rate)||rate<=0)throw Error("Invalid date or positive rate on row "+(i+2)+".");const day=new Date(date).toISOString().slice(0,10);if(seen.has(day))throw Error("Duplicate observation date: "+day);seen.add(day);return{date:day,rate};}).sort((a,b)=>a.date.localeCompare(b.date));
    if(rows.length<300)throw Error("At least 300 valid observations are required.");
    return rows;
  }
  function random(seed){let a=seed>>>0;return()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296;};}
  function ci(values){const r=random(20261213),means=[],n=values.length;for(let b=0;b<2000;b++){let s=0;for(let i=0;i<n;i++)s+=values[Math.floor(r()*n)];means.push(s/n);}means.sort((a,b)=>a-b);return{lower:means[49],upper:means[1949],repetitions:2000,seed:20261213};}
  function evaluate(rows,minTrain,step){
    const dates=rows.map(x=>x.date),rates=rows.map(x=>x.rate),rets=rates.slice(1).map((x,i)=>Math.log(x/rates[i])),metrics=[],forecasts=[];
    for(const h of [1,5,20]){
      const rec=[];
      for(let o=minTrain;o+h<rates.length;o+=step){
        const train=rets.slice(0,o),future=rets.slice(o,o+h),mu=mean(train),v=train.reduce((s,x)=>s+(x-mu)**2,0)/(train.length-1),sd=Math.sqrt(v),actual=future.reduce((s,x)=>s+x,0),drift=mu*h,lo=drift-1.6448536269514722*sd*Math.sqrt(h),hi=drift+1.6448536269514722*sd*Math.sqrt(h);
        const x={origin_date:dates[o],target_date:dates[o+h],horizon:h,train_observations:o,actual_log_return:actual,drift_forecast:drift,random_walk_forecast:0,drift_abs_error:Math.abs(actual-drift),random_walk_abs_error:Math.abs(actual),direction_hit:Number((drift>=0)===(actual>=0)),interval_hit:Number(actual>=lo&&actual<=hi)};
        rec.push(x);forecasts.push(x);
      }
      if(!rec.length)throw Error("Not enough observations for horizon "+h+".");
      const diff=rec.map(x=>x.drift_abs_error-x.random_walk_abs_error),d=rec.map(x=>x.actual_log_return-x.drift_forecast),r=rec.map(x=>x.actual_log_return);
      metrics.push({horizon:h,origins:rec.length,drift_mae:mean(rec.map(x=>x.drift_abs_error)),random_walk_mae:mean(rec.map(x=>x.random_walk_abs_error)),drift_rmse:rmse(d),random_walk_rmse:rmse(r),directional_accuracy:mean(rec.map(x=>x.direction_hit)),interval_coverage_90:mean(rec.map(x=>x.interval_hit)),paired_mae_difference:mean(diff),paired_mae_ci_95:ci(diff)});
    }
    return{metrics,forecasts};
  }
  function render(result,rows,minTrain,step){
    const cards=result.metrics.map(m=>'<div class="ev-card"><small>'+m.horizon+'-OBSERVATION HORIZON · '+m.origins+' ORIGINS</small>'+[['Historical drift MAE',m.drift_mae],['Random-walk MAE',m.random_walk_mae],['Drift RMSE',m.drift_rmse],['Random-walk RMSE',m.random_walk_rmse],['Directional accuracy',m.directional_accuracy*100+'%'],['90% interval coverage',m.interval_coverage_90*100+'%'],['Paired MAE difference · drift − RW',m.paired_mae_difference]].map(x=>'<div class="ev-metric-row"><span>'+x[0]+'</span><strong>'+ (typeof x[1]==="number"?x[1].toFixed(6):x[1])+'</strong></div>').join('')+'<p class="research-muted">Descriptive 95% bootstrap interval: ['+m.paired_mae_ci_95.lower.toFixed(6)+', '+m.paired_mae_ci_95.upper.toFixed(6)+']. Negative favours drift; positive favours random walk.</p></div>').join('');
    $("evResults").innerHTML='<div class="ev-summary"><div><small>DATASET</small><strong>'+rows.length+' observations</strong></div><div><small>PERIOD</small><strong>'+rows[0].date+' → '+rows[rows.length-1].date+'</strong></div><div><small>TRAIN / STEP</small><strong>'+minTrain+' / '+step+'</strong></div><div><small>EVIDENCE TYPE</small><strong>Empirical · supplied CSV</strong></div></div><div class="ev-card-grid">'+cards+'</div><p class="research-muted">Errors are cumulative log-return units. Lower MAE/RMSE is better. One pair and sample period do not establish cross-market or future-regime generalisation.</p>';
  }
  $("evRun").addEventListener("click",async()=>{
    try{
      const file=$("evFile").files[0];if(!file)throw Error("Choose a CSV file first.");
      $("evStatus").textContent="Reading and validating observations…";
      const rows=csvRows(await file.text()),minTrain=Number($("evWindow").value),step=Number($("evStep").value);
      if(rows.length<=minTrain+20)throw Error("Dataset is too short for the selected training window and 20-observation horizon.");
      const result=evaluate(rows,minTrain,step),bytes=await file.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))).map(x=>x.toString(16).padStart(2,"0")).join("");
      report={project:"REALINR walk-forward FX validation",rate_type:"User-supplied reference observations; not executable provider quotes",dataset:{filename:file.name,sha256:digest,observations:rows.length,first_date:rows[0].date,last_date:rows[rows.length-1].date},method:{training_window:minTrain,origin_step:step,horizons:[1,5,20],benchmark:"zero-return random walk",candidate:"expanding-window historical mean log-return drift",interval:"Gaussian 90% cumulative-return interval",bootstrap:"paired-origin percentile bootstrap",bootstrap_seed:20261213,bootstrap_repetitions:2000},metrics:result.metrics,limitations:["Dataset source and pair identity must be documented by the user; provenance is not independently verified.","One pair and sample period do not establish generalisation.","Overlapping horizons induce dependence; bootstrap intervals are descriptive.","Reference rates are not executable provider quotes.","This does not validate provider fees, GST or execution costs."]};
      rowsOut=result.forecasts;render(result,rows,minTrain,step);$("evExport").disabled=false;$("evStatus").textContent="Completed. Dataset SHA-256: "+digest+". Export the report and row-level forecasts to retain the evidence snapshot.";
    }catch(e){$("evStatus").textContent="Validation not run: "+e.message;$("evExport").disabled=true;report=null;rowsOut=[];}
  });
  $("evExport").addEventListener("click",()=>{
    if(!report)return;
    const save=(name,content,type)=>{const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);};
    save("realinr-walk-forward-validation.json",JSON.stringify(report,null,2),"application/json");
    const keys=Object.keys(rowsOut[0]),csv=[keys.join(","),...rowsOut.map(r=>keys.map(k=>r[k]).join(","))].join("\n");
    save("realinr-walk-forward-forecasts.csv",csv,"text/csv");
  });
})();