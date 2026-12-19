"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const fmt = n => "₹" + Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});
  const pct = n => (n*100).toFixed(2) + "%";
  const quantile = (sorted,q) => sorted[Math.min(sorted.length-1,Math.floor(q*(sorted.length-1)))];
  function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
  function normal(random){const u=Math.max(random(),1e-12),v=random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
  function histogram(values,bins=28){const lo=Math.min(...values),hi=Math.max(...values),span=Math.max(hi-lo,1e-9),counts=Array(bins).fill(0);values.forEach(v=>counts[Math.min(bins-1,Math.floor((v-lo)/span*bins))]++);return{lo,hi,counts};}
  function draw(values,spot){const {lo,hi,counts}=histogram(values),max=Math.max(...counts),w=760,h=210,p=28,bw=(w-2*p)/counts.length;const bars=counts.map((c,i)=>{const bh=(c/max)*(h-2*p);return'<rect x="'+(p+i*bw).toFixed(1)+'" y="'+(h-p-bh).toFixed(1)+'" width="'+Math.max(1,bw-2).toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2" />';}).join("");const x=p+(spot-lo)/(hi-lo||1)*(w-2*p);$("quantChart").innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Simulated terminal INR receipt distribution"><line x1="'+p+'" y1="'+(h-p)+'" x2="'+(w-p)+'" y2="'+(h-p)+'" class="q-axis"/>'+bars+'<line x1="'+x.toFixed(1)+'" y1="'+p+'" x2="'+x.toFixed(1)+'" y2="'+(h-p)+'" class="q-spot"/><text x="'+p+'" y="'+(h-5)+'" class="q-label">'+fmt(lo)+'</text><text x="'+(w-p)+'" y="'+(h-5)+'" text-anchor="end" class="q-label">'+fmt(hi)+'</text><text x="'+Math.min(w-p-4,Math.max(p+4,x)).toFixed(1)+'" y="17" text-anchor="middle" class="q-label">SPOT</text></svg>';}
  let activeReference=null;
  function syncReferenceRate(detail){
    if(!detail||!Number.isFinite(Number(detail.rate))||Number(detail.rate)<=0)return;
    activeReference={currency:detail.currency,rate:Number(detail.rate),date:detail.date,source:detail.source||"Latest available reference"};
    $("quantSpot").value=activeReference.rate.toFixed(6);
    $("quantSpot").readOnly=true;
    $("quantRateSource").textContent="Synced with section 01 · "+activeReference.currency+" / INR · "+activeReference.source+" · "+activeReference.date;
    run();
  }
  window.addEventListener("realinr:rate-updated",event=>syncReferenceRate(event.detail));
  if(window.RealINRCurrentRate)syncReferenceRate(window.RealINRCurrentRate);

  function run(){
    const amount=Number($("quantAmount").value),spot=Number($("quantSpot").value),days=Number($("quantDays").value),vol=Number($("quantVol").value)/100,drift=Number($("quantDrift").value)/100,paths=Number($("quantPaths").value),seed=Number($("quantSeed").value);
    if(!activeReference){$("quantStatus").textContent="Waiting for the latest available reference rate from section 01.";return;}
    if(![amount,spot,days,vol,drift,paths,seed].every(Number.isFinite)||amount<=0||spot<=0||days<1||days>365||vol<0||vol>2||drift< -1||drift>1||paths<500||paths>20000||!Number.isInteger(paths)||seed<1||seed>4294967295){$("quantStatus").textContent="Check inputs: amount and spot must be positive; horizon 1–365 days; paths 500–20,000; seed 1–4,294,967,295.";return;}
    const random=rng(seed),dt=days/365,mu=drift,terminal=new Array(paths),spotValue=amount*spot,step= Math.sqrt(dt);
    for(let i=0;i<paths;i++){const z=normal(random);terminal[i]=amount*spot*Math.exp((mu-.5*vol*vol)*dt+vol*step*z);}
    terminal.sort((a,b)=>a-b);
    const p05=quantile(terminal,.05),p50=quantile(terminal,.50),p95=quantile(terminal,.95),losses=terminal.map(v=>Math.max(0,spotValue-v)).sort((a,b)=>b-a),tail=losses.slice(0,Math.max(1,Math.ceil(paths*.05))),cvar=tail.reduce((s,v)=>s+v,0)/tail.length,prob=terminal.filter(v=>v<spotValue).length/paths;
    $("qP05").textContent=fmt(p05);$("qP50").textContent=fmt(p50);$("qP95").textContent=fmt(p95);$("qVaR").textContent=fmt(Math.max(0,spotValue-p05));$("qCVaR").textContent=fmt(cvar);$("qProb").textContent=pct(prob);draw(terminal,spotValue);
    $("quantStatus").textContent=paths.toLocaleString("en-IN")+" reproducible paths · seed "+seed+" · "+days+" calendar days. Model outputs are conditional scenarios, not forecasts.";
  }

  function calibrateFromCsv(){
    const file=$("quantHistoryFile").files[0],status=$("quantCalibrationStatus");
    if(!file){status.textContent="Choose a CSV file first.";return;}
    if(file.size>2*1024*1024){status.textContent="CSV exceeds the 2 MB upload limit.";return;}
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        if(file.size>2*1024*1024)throw new Error("CSV exceeds the 2 MB upload limit.");
        const lines=String(reader.result).trim().split(/\r?\n/);
        if(lines.length<32)throw new Error("At least 31 dated observations are required.");
        if(lines.length>5002)throw new Error("CSV exceeds the 5,000-row limit.");
        const headers=lines[0].split(",").map(x=>x.trim().toLowerCase());
        if(new Set(headers).size!==headers.length)throw new Error("Duplicate CSV column names are not allowed.");
        const di=headers.indexOf("date"),ri=headers.indexOf("rate");
        if(di<0||ri<0)throw new Error("CSV headers must include date,rate.");
        const seen=new Set(),rows=lines.slice(1).filter(Boolean).map((line,index)=>{
          const cells=line.split(",");
          if(cells.length!==headers.length)throw new Error("Row "+(index+2)+" has the wrong number of columns.");
          const date=cells[di]?.trim(),rate=Number(cells[ri]);
          const parsed=new Date(date+"T00:00:00Z");
          if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||!Number.isFinite(rate)||rate<=0)throw new Error("Row "+(index+2)+" needs a real YYYY-MM-DD date and positive numeric rate.");
          if(seen.has(date))throw new Error("Duplicate date "+date+" is not allowed.");
          seen.add(date);return{date,rate};
        }).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
        if(rows.length<31)throw new Error("At least 31 valid observations are required.");
        const returns=rows.slice(1).map((r,i)=>Math.log(r.rate/rows[i].rate));
        const split=Math.floor(returns.length*.8),train=returns.slice(0,split),test=returns.slice(split);
        if(train.length<20||test.length<5)throw new Error("Not enough observations after the chronological 80/20 split.");
        const mean=train.reduce((a,b)=>a+b,0)/train.length;
        const variance=train.reduce((a,b)=>a+(b-mean)**2,0)/(train.length-1);
        const sd=Math.sqrt(variance);
        if(!(sd>0))throw new Error("Training returns have zero variance; volatility cannot be calibrated.");
        const coverage=test.filter(x=>x>=mean-1.645*sd&&x<=mean+1.645*sd).length/test.length;
        const holdMean=test.reduce((a,b)=>a+b,0)/test.length;
        const holdSd=Math.sqrt(test.reduce((a,b)=>a+(b-holdMean)**2,0)/(test.length-1));
        $("quantDrift").value=((mean+.5*variance)*252*100).toFixed(3);
        $("quantVol").value=(sd*Math.sqrt(252)*100).toFixed(3);
        const holdoutMae=test.reduce((s,x)=>s+Math.abs(x),0)/test.length,holdoutMeanBias=holdMean;
        status.textContent="Calibration applied from "+train.length+" training returns; "+test.length+" holdout returns. Annualised drift: "+((mean+.5*variance)*252*100).toFixed(2)+"%; volatility: "+(sd*Math.sqrt(252)*100).toFixed(2)+"%. Holdout 90% interval coverage: "+(coverage*100).toFixed(1)+"% (nominal target 90%). Holdout realised volatility: "+(holdSd*Math.sqrt(252)*100).toFixed(2)+"%. Holdout mean log-return: "+(holdoutMeanBias*100).toFixed(4)+"% per observation; zero-return benchmark MAE: "+(holdoutMae*100).toFixed(4)+"% per observation. Parameters were fitted on training data only. Compare these diagnostics across multiple chronological windows before drawing conclusions; a single holdout is not validation of future performance.";
        run();
      }catch(e){status.textContent="Calibration not applied: "+e.message;}
    };
    reader.onerror=()=>{status.textContent="Could not read the selected CSV file.";};
    reader.readAsText(file);
  }
  $("quantCalibrate").addEventListener("click",calibrateFromCsv);
  $("quantRun").addEventListener("click",run);$("quantReset").addEventListener("click",()=>{$("quantAmount").value=1000;if(activeReference)$("quantSpot").value=activeReference.rate.toFixed(6);$("quantDays").value=30;$("quantVol").value=8;$("quantDrift").value=0;$("quantPaths").value=5000;$("quantSeed").value=20261211;run();});
  if(activeReference)run();
})();