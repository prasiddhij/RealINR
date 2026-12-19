(() => {
"use strict";
const input=document.getElementById("payoutEvidenceFile");
const status=document.getElementById("payoutEvidenceStatus");
const summary=document.getElementById("payoutEvidenceSummary");
const body=document.getElementById("payoutEvidenceRows");
if(!input||!status||!summary||!body)return;
const required=["provider","sender_country","beneficiary_country","invoice_currency","payout_currency","payment_rail","transaction_date","invoice_amount","expected_net_amount","net_credited_amount","redacted_evidence_ref"];
function parseCSV(text){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(quoted){if(c==='"'&&n==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
  else if(c==='"')quoted=true;else if(c===","){row.push(cell);cell="";}
  else if(c==="\n"){row.push(cell);rows.push(row);row=[];cell="";}
  else if(c!=="\r")cell+=c;
 }
 if(cell.length||row.length){row.push(cell);rows.push(row);}
 const headers=(rows.shift()||[]).map(x=>x.trim());
 return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||"").trim()])));
}
function money(n){return Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});}
function render(records){
 body.replaceChildren();let valid=0,totalAbs=0,totalPct=0,providerSet=new Set(),missing=0;
 records.forEach((r,index)=>{
  const missingFields=required.filter(k=>!r[k]);
  const expected=Number(r.expected_net_amount),actual=Number(r.net_credited_amount);
  const ok=!missingFields.length&&Number.isFinite(expected)&&Number.isFinite(actual)&&expected>0&&actual>=0;
  if(!ok){missing++;return;}
  valid++;providerSet.add(r.provider);
  const variance=actual-expected,abs=Math.abs(variance),pct=abs/expected*100;
  totalAbs+=abs;totalPct+=pct;
  const tr=document.createElement("tr");
  [r.provider,r.invoice_currency+" → "+r.payout_currency,r.payment_rail,r.transaction_date,money(expected),money(actual),(variance>=0?"+":"−")+money(abs),pct.toFixed(2)+"%"].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td);});
  body.append(tr);
 });
 summary.textContent=valid+" valid payout observation(s) · "+providerSet.size+" provider(s) · mean absolute variance "+(valid?money(totalAbs/valid):"—")+" · mean absolute percentage variance "+(valid?(totalPct/valid).toFixed(2)+"%":"—")+".";
 if(!valid){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=8;td.textContent="No valid observations found. Check required fields and numeric payout amounts.";tr.append(td);body.append(tr);}
 status.textContent=missing?missing+" row(s) excluded because required fields or numeric amounts were missing. Data is processed locally in this browser and is not uploaded.":"All parsed rows passed basic completeness checks. This is a screening result, not independent verification.";
}
input.addEventListener("change",async()=>{
 const file=input.files&&input.files[0];if(!file)return;
 if(file.size>2*1024*1024){status.textContent="File exceeds the 2 MB local-audit limit.";return;}
 try{const rows=parseCSV(await file.text());if(!rows.length)throw new Error("No data rows found.");render(rows);}
 catch(e){status.textContent="Could not parse the CSV: "+e.message;summary.textContent="";body.replaceChildren();}
});
})();