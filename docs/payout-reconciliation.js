(() => {
"use strict";
const input=document.getElementById("payoutEvidenceFile"),status=document.getElementById("payoutEvidenceStatus"),summary=document.getElementById("payoutEvidenceSummary"),body=document.getElementById("payoutEvidenceRows");
if(!input||!status||!summary||!body)return;
const required=["provider","sender_country","beneficiary_country","invoice_currency","payout_currency","payment_rail","transaction_date","invoice_amount","expected_net_amount","net_credited_amount","redacted_evidence_ref"];
const MAX_BYTES=2*1024*1024,MAX_ROWS=5000;
function parseCSV(source){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i],n=source[i+1];
  if(quoted){if(c==='"'&&n==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
  else if(c==='"'){if(cell.length)throw Error("Unexpected quote in an unquoted field.");quoted=true;}
  else if(c===","){row.push(cell);cell="";}
  else if(c==="\n"){row.push(cell);rows.push(row);row=[];cell="";if(rows.length>MAX_ROWS+1)throw Error("CSV exceeds the 5,000-row limit.");}
  else if(c!=="\r")cell+=c;
 }
 if(quoted)throw Error("CSV contains an unclosed quoted field.");
 if(cell.length||row.length){row.push(cell);rows.push(row);}
 if(!rows.length)throw Error("CSV is empty.");
 const headers=rows.shift().map(x=>x.trim().toLowerCase());
 if(new Set(headers).size!==headers.length)throw Error("CSV contains duplicate column names.");
 const absent=required.filter(k=>!headers.includes(k));
 if(absent.length)throw Error("Missing required columns: "+absent.join(", ")+".");
 return rows.filter(r=>r.some(x=>x.trim())).map((r,i)=>{
  if(r.length!==headers.length)throw Error("Row "+(i+2)+" has "+r.length+" fields; expected "+headers.length+".");
  return Object.fromEntries(headers.map((h,j)=>[h,r[j].trim()]));
 });
}
function validDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
function money(n){return Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});}
function render(records){
 body.replaceChildren();let valid=0,totalAbs=0,totalPct=0,providerSet=new Set(),invalid=[];
 records.forEach((r,index)=>{
  const missing=required.filter(k=>!r[k]);
  const expected=Number(r.expected_net_amount),actual=Number(r.net_credited_amount),invoice=Number(r.invoice_amount);
  const goodDate=validDate(r.transaction_date);
  const goodAmounts=[invoice,expected,actual].every(Number.isFinite)&&invoice>0&&expected>0&&actual>=0;
  if(missing.length||!goodDate||!goodAmounts){invalid.push("Row "+(index+2)+": "+(missing.length?"missing "+missing.join(", "):!goodDate?"transaction_date must be a real YYYY-MM-DD date":"invoice and payout amounts must be valid positive/non-negative numbers"));return;}
  valid++;providerSet.add(r.provider);
  const variance=actual-expected,abs=Math.abs(variance),pct=abs/expected*100;totalAbs+=abs;totalPct+=pct;
  const tr=document.createElement("tr");
  [r.provider,r.invoice_currency+" → "+r.payout_currency,r.payment_rail,r.transaction_date,money(expected),money(actual),(variance>=0?"+":"−")+money(abs),pct.toFixed(2)+"%"].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td);});
  body.append(tr);
 });
 summary.textContent=valid+" valid payout observation(s) · "+providerSet.size+" provider(s) · mean absolute variance "+(valid?money(totalAbs/valid):"—")+" · mean absolute percentage variance "+(valid?(totalPct/valid).toFixed(2)+"%":"—")+".";
 if(!valid){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=8;td.textContent="No valid observations found. Check required fields, dates and numeric payout amounts.";tr.append(td);body.append(tr);}
 status.textContent=invalid.length?invalid.length+" row(s) rejected. "+invalid.slice(0,5).join(" · ")+(invalid.length>5?" · Further row errors omitted.":"")+" Data is processed locally in this browser and is not uploaded.":"All rows passed basic format checks. This is a screening result, not independent verification.";
}
input.addEventListener("change",async()=>{
 const file=input.files&&input.files[0];if(!file)return;
 body.replaceChildren();summary.textContent="";
 if(file.size>MAX_BYTES){status.textContent="File exceeds the 2 MB local-audit limit. Choose a smaller CSV.";input.value="";return;}
 if(!/\.csv$/i.test(file.name)&&file.type!=="text/csv"){status.textContent="Choose a CSV file (.csv).";input.value="";return;}
 try{const text=await file.text();if(text.length>MAX_BYTES)throw Error("Decoded CSV exceeds the 2 MB limit.");const rows=parseCSV(text);if(!rows.length)throw Error("No data rows found.");render(rows);}
 catch(e){status.textContent="CSV validation failed: "+e.message;summary.textContent="No results were calculated.";body.replaceChildren();input.value="";}
});
})();