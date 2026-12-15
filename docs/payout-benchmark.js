(() => {
  const fileInput = document.getElementById('payoutBenchmarkFile');
  const runButton = document.getElementById('runPayoutBenchmark');
  const status = document.getElementById('payoutBenchmarkStatus');
  const required = ['provider','invoice_amount','currency','estimated_net_inr','actual_net_inr','quote_date','payout_date'];
  const byId = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
  function parseCSV(text) {
    const lines = text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    if (lines.length < 2) throw new Error('The CSV must contain a header and at least one observation.');
    const headers = lines[0].split(',').map(x=>x.trim());
    if (headers.length !== required.length || required.some(x=>!headers.includes(x))) throw new Error('CSV columns must match the documented seven-column anonymised schema exactly.');
    return lines.slice(1).filter(Boolean).map((line,i)=>{
      const cells=line.split(',');
      if(cells.length!==headers.length) throw new Error('Malformed CSV row '+(i+2)+'. Use simple comma-separated values without embedded commas.');
      const row=Object.fromEntries(headers.map((h,j)=>[h,cells[j].trim()]));
      const invoice=Number(row.invoice_amount), estimate=Number(row.estimated_net_inr), actual=Number(row.actual_net_inr);
      if(!row.provider || row.currency.length!==3 || ![invoice,estimate,actual].every(Number.isFinite) || invoice<=0 || estimate<0 || actual<0) throw new Error('Invalid provider, currency or numeric amount on row '+(i+2)+'.');
      return {provider:row.provider,currency:row.currency.toUpperCase(),invoice,estimate,actual,error:estimate-actual};
    });
  }
  runButton.addEventListener('click', async ()=>{
    const file=fileInput.files && fileInput.files[0];
    if(!file){status.textContent='Select an anonymised CSV file first.';return;}
    try {
      const rows=parseCSV(await file.text());
      const abs=rows.map(r=>Math.abs(r.error));
      const mae=abs.reduce((a,b)=>a+b,0)/rows.length;
      const bias=rows.reduce((a,r)=>a+r.error,0)/rows.length;
      const valid=rows.filter(r=>r.actual>0);
      const mape=valid.length?valid.reduce((a,r)=>a+Math.abs(r.error)/r.actual,0)/valid.length*100:null;
      byId('pbCount').textContent=String(rows.length);
      byId('pbMae').textContent=money(mae);
      byId('pbBias').textContent=(bias>0?'+':'')+money(bias);
      byId('pbMape').textContent=mape===null?'N/A':mape.toFixed(2)+'%';
      const groups={};
      rows.forEach(r=>{(groups[r.provider]??=[]).push(r.error);});
      byId('payoutBenchmarkRows').replaceChildren(...Object.entries(groups).sort(([a],[b])=>a.localeCompare(b)).map(([name,errors])=>{
        const tr=document.createElement('tr');
        [name,String(errors.length),money(errors.reduce((a,e)=>a+Math.abs(e),0)/errors.length),money(errors.reduce((a,e)=>a+e,0)/errors.length)].forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.appendChild(td);});
        return tr;
      }));
      status.textContent='Benchmark complete for '+rows.length+' supplied observations. Results describe only this dataset; they do not independently verify provider tariffs or establish future accuracy. Synthetic fixtures are not empirical evidence.';
    } catch(error) {status.textContent='Could not run benchmark: '+error.message;}
  });
})();