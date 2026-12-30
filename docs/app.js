"use strict";
(() => {
const currencies=["AUD","BRL","CAD","CHF","CNY","CZK","DKK","EUR","GBP","HKD","HUF","IDR","ILS","ISK","JPY","KRW","MXN","MYR","NOK","NZD","PHP","PLN","RON","SEK","SGD","THB","TRY","USD","ZAR"];
const currencyNames={AUD:"Australian Dollar",BRL:"Brazilian Real",CAD:"Canadian Dollar",CHF:"Swiss Franc",CNY:"Chinese Yuan",CZK:"Czech Koruna",DKK:"Danish Krone",EUR:"Euro",GBP:"British Pound Sterling",HKD:"Hong Kong Dollar",HUF:"Hungarian Forint",IDR:"Indonesian Rupiah",ILS:"Israeli New Shekel",ISK:"Icelandic Krona",JPY:"Japanese Yen",KRW:"South Korean Won",MXN:"Mexican Peso",MYR:"Malaysian Ringgit",NOK:"Norwegian Krone",NZD:"New Zealand Dollar",PHP:"Philippine Peso",PLN:"Polish Zloty",RON:"Romanian Leu",SEK:"Swedish Krona",SGD:"Singapore Dollar",THB:"Thai Baht",TRY:"Turkish Lira",USD:"United States Dollar",ZAR:"South African Rand"};

const providers=[
{name:"Wise",markup:0,flat:0,fira:0,evidenceLabel:"Not ranked · live Wise quote required · conversion fee varies · GST on Wise fees",rankable:false,feeRules:()=>[]},
{name:"Skydo",markup:0,flat:0,fira:0,providerFeeTaxRate:18,evidenceLabel:"Published USD tiers · 18% GST on transaction fee",feeRules:(currency)=>currency==="USD"?[
{name:"Skydo transaction fee",kind:"tiered_fixed",currency:"USD",tiers:[{up_to:2000,value:19},{up_to:10000,value:29},{up_to:null,value:0}]},
{name:"Skydo fee above USD 10,000",kind:"tiered_percentage",currency:"USD",tiers:[{up_to:10000,value:0},{up_to:null,value:.003}]}
]:[{name:"Non-USD illustrative fee",kind:"fixed",currency,value:19}]},
{name:"Payoneer",markup:0,flat:0,fira:0,evidenceLabel:"Illustrative 2% withdrawal scenario · published range 1–4%",feeRules:(currency)=>[{name:"Illustrative withdrawal scenario",kind:"percentage",currency,value:.02}]},
{name:"PayPal",markup:0,flat:0,fira:0,evidenceLabel:"Published 4.40% international receipt fee + currency fixed fee · FX spread excluded",feeRules:(currency)=>{const fixed={AUD:.30,BRL:.60,CAD:.30,CZK:10,DKK:2.60,EUR:.35,HKD:2.35,HUF:90,ILS:1.20,JPY:40,MYR:2,MXN:4,NZD:.45,NOK:2.80,PHP:15,PLN:1.35,SGD:.50,SEK:3.25,CHF:.55,THB:11,GBP:.20,USD:.30};return [{name:"International commercial receipt fee",kind:"percentage",currency,value:.044},...(fixed[currency]===undefined?[]:[{name:"PayPal fixed commercial fee",kind:"fixed",currency,value:fixed[currency]}])];}},
{name:"Indian Bank (SWIFT)",markup:0,flat:0,fira:0,evidenceLabel:"Not ranked · bank-specific tariff and FX spread required",rankable:false,feeRules:()=>[]}
];
const $=s=>document.querySelector(s), fmt=n=>"₹"+Number(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}), nfmt=n=>Number(n).toLocaleString("en-IN",{maximumFractionDigits:4});
 // Privacy-minimised product analytics: no invoice values, currencies, provider choices,
 // client details, saved records or persistent user identifiers are transmitted.
 function trackRealINREvent(name, params={}) {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
 }
 try {
  const key="realinr-visit-ledger-v1";
  const now=Date.now();
  const previous=Number(localStorage.getItem(key)||0);
  const returning=Number.isFinite(previous)&&previous>0&&now-previous<90*24*60*60*1000;
  localStorage.setItem(key,String(now));
  trackRealINREvent("realinr_visit",{visit_type:returning?"returning":"first_observed"});
 } catch (_) {}

async function fetchJson(url,timeoutMs=8000){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);try{const response=await fetch(url,{signal:controller.signal,cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);const type=response.headers.get("content-type")||"";if(!type.toLowerCase().includes("json"))throw Error("Expected JSON response");return await response.json();}finally{clearTimeout(timer);}}
let rate=NaN,live=false,results=[],ideal=0,latestRates={},providerSourceReport=null,taxSettings={serviceMode:"taxable",serviceRate:18,providerFeeRate:0};
const providerSourceKeys={"Wise":["wise_india_receive","wise_india_business"],"Skydo":["skydo"],"Payoneer":["payoneer_india"],"PayPal":["paypal_india"],"Indian Bank (SWIFT)":[]};
const providerSourceUrls={"Wise":"https://wise.com/in/pricing/receive","Skydo":"https://www.skydo.com/pricing","Payoneer":"https://www.payoneer.com/en-in/about/pricing/","PayPal":"https://www.paypal.com/in/business/paypal-business-fees"};
function providerEvidence(name){const keys=providerSourceKeys[name]||[],sources=providerSourceReport?.sources||{};if(!keys.length)return "No universal bank tariff · quote required";const items=keys.map(k=>sources[k]).filter(Boolean);if(!items.length)return "Source date unavailable";const checked=items.map(x=>x.last_successful_check_utc||x.checked_at_utc).filter(Boolean).sort().pop();const date=checked?new Date(checked).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}):"date unavailable";const allReachable=items.every(x=>x.status==="reachable");const changed=items.some(x=>x.changed_since_previous_check);const status=allReachable?(changed?"change flagged · review":"source reachable"):(items.some(x=>x.status==="reachable")?"partially reachable":"source unavailable");const url=providerSourceUrls[name];const label=(url?"Official source":"Source monitor")+" · "+status+" · checked "+date+" IST";return url?'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':label;}
async function loadProviderEvidence(){try{providerSourceReport=await fetchJson("pricing-monitor/latest.json?v="+Date.now());calculate();}catch(_){providerSourceReport=null;}}
try{const saved=JSON.parse(localStorage.getItem("realinr-gst-settings")||"null");if(saved&&["not_modelled","taxable","export_zero_rated"].includes(saved.serviceMode)&&Number.isFinite(Number(saved.serviceRate))&&Number(saved.serviceRate)>=0&&Number(saved.serviceRate)<=100&&Number.isFinite(Number(saved.providerFeeRate))&&Number(saved.providerFeeRate)>=0&&Number(saved.providerFeeRate)<=100)taxSettings={...taxSettings,...saved};}catch(_){}
const populate=(sel,selected="USD")=>{ const node=$(sel); if(!node)return; node.innerHTML=currencies.map(c=>'<option value="'+c+'" '+(c===selected?"selected":"")+'>'+c+' — '+currencyNames[c]+'</option>').join(""); };
["#currency","#historyCurrency","#invoiceCurrency"].forEach(s=>populate(s));
const sharedParams=new URLSearchParams(window.location.search);
const sharedAmount=Number(sharedParams.get("amount"));
const sharedCurrency=sharedParams.get("currency");
if(Number.isFinite(sharedAmount)&&sharedAmount>0&&sharedAmount<=1e8)$("#amount").value=String(sharedAmount);
if(currencies.includes(sharedCurrency))$("#currency").value=sharedCurrency;
populate("#reverseProvider");$("#reverseProvider").innerHTML=providers.map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join("");
const taxBreakdown=(gross,invoiceFees,fx,inrDeductions,providerRate)=>{const gst=window.RealINRIndianForexGST;if(!gst)throw new Error("Indian forex GST calculator failed to load.");const service=taxSettings.serviceMode==="taxable"?gst.calculate(gross,Number(taxSettings.serviceRate)):0;const provider=gst.providerFeeTax(gst.providerFeeBasis(invoiceFees,fx,inrDeductions),Number(providerRate));const total=gst.sumInr(service,provider);return {service,provider,total:Number(total),tax_inr:total};};
const calcOne=(amount,fx,p,currency=$("#currency").value)=>{const engine=window.RealINRTieredFeeEngine;if(!engine)throw new Error("Precision payout engine failed to load.");const feeRules=typeof p.feeRules==="function"?p.feeRules(currency):(p.feeRules||[{name:"Provider fixed fee",kind:"fixed",currency,value:String(p.flat)}]);if(p.fira>0)feeRules.push({name:"INR bank/withdrawal deduction",kind:"fixed",currency:"INR",value:String(p.fira)});const options={invoice_currency:currency,fx_markup:String(p.markup),fee_rules:feeRules};const beforeTax=engine.calculateTieredPayout(String(amount),String(fx),options);const providerTaxRate=p.providerFeeTaxRate===undefined?taxSettings.providerFeeRate:p.providerFeeTaxRate;const taxes=taxBreakdown(beforeTax.gross_inr,beforeTax.invoice_currency_fees,fx,beforeTax.inr_fee_deductions,providerTaxRate);const combinedTax=taxes.total;const result=engine.calculateTieredPayout(String(amount),String(fx),{...options,tax_inr:taxes.tax_inr});return {name:p.name,evidenceLabel:p.evidenceLabel,rankable:p.rankable!==false,applied:Number(result.applied_rate),tax:combinedTax,serviceTax:taxes.service,providerFeeTax:taxes.provider,net:Number(result.net_inr),cost:Number(result.total_cost_inr)};};
function calculate(){const amount=Number($("#amount").value),currency=$("#currency").value;if(!Number.isFinite(amount)||amount<=0||amount>1e8){$("#status").textContent="Enter an amount greater than zero and no more than 100,000,000.";return;}if(!Number.isFinite(rate)||rate<=0){$("#rate").textContent="Loading reference rate…";$("#rateDate").textContent="Waiting for Frankfurter's latest available reference observation";$("#status").textContent="Fetching the latest available Frankfurter reference rates directly. No placeholder rate is used.";return;}ideal=Number(window.RealINRTieredFeeEngine.calculateTieredPayout(String(amount),String(rate),{invoice_currency:currency}).reference_gross_inr);results=providers.map(p=>calcOne(amount,rate,p)).sort((a,b)=>Number(b.rankable)-Number(a.rankable)||b.net-a.net);$("#rate").textContent="1 "+currency+" → "+fmt(rate);$("#rateDate").textContent=live?((window.RealINRRateData?.source||"Validated daily reference rate")+" · "+(window.RealINRCurrentRate?.date||"observation date unavailable")) :"No validated daily rate available";$("#ideal").textContent=fmt(ideal);$("#rows").innerHTML=results.map((r,i)=>'<tr class="'+(i===0?"best":"")+'"><td><strong>'+r.name+'</strong><small>'+r.evidenceLabel+'</small><small class="provider-source-meta">Source · '+providerEvidence(r.name)+'</small>'+(i===0&&r.rankable?'<small>HIGHEST MODELLED PAYOUT</small>':"")+'</td><td>'+fmt(r.applied)+'</td><td>'+fmt(r.tax)+'</td><td class="cost">'+fmt(r.cost)+'</td><td><strong>'+fmt(r.net)+'</strong><small class="result-freshness">'+(window.RealINRCurrentRate?.source||"Frankfurter reference")+' · rate as of '+(window.RealINRCurrentRate?.date||"date unavailable")+'</small></td></tr>').join("");$("#bestMethod").textContent=results[0].name;$("#bestPayout").textContent=fmt(results[0].net);$("#totalCost").textContent=fmt(results[0].cost);$("#status").textContent=live?"Comparison updated with reference-rate data.":"No Frankfurter reference rate available; estimates are suppressed.";$("#feeCurrency").textContent=currency;renderShareCard(amount,currency);}

function shareUrl(amount,currency){const url=new URL(window.location.href);url.searchParams.set("amount",String(amount));url.searchParams.set("currency",currency);return url.toString();}
function renderShareCard(amount,currency){
 const best=results.find(x=>x.rankable)||results[0];
 $("#shareCardConversion").textContent=nfmt(amount)+" "+currency+" → INR";
 $("#shareCardNet").textContent=best?fmt(best.net):"—";
 $("#shareCardProvider").textContent=best?best.name:"—";
 $("#shareCardDate").textContent="RATE AS OF "+(window.RealINRCurrentRate?.date||"UNAVAILABLE");
 $("#shareCardFoot").textContent=(window.RealINRCurrentRate?.source||"Frankfurter reference")+" · illustrative provider assumptions · not an executable quote";
 if(history.replaceState)history.replaceState(null,"",shareUrl(amount,currency));
}
async function shareCurrentResult(){
 const url=shareUrl(Number($("#amount").value),$("#currency").value);
 try{if(navigator.share)await navigator.share({title:"REALINR payout estimate",text:$("#shareCardConversion").textContent+" · estimated net "+$("#shareCardNet").textContent,url});else{await navigator.clipboard.writeText(url);$("#shareCardStatus").textContent="Shareable link copied.";}}
 catch(error){if(error?.name!=="AbortError")$("#shareCardStatus").textContent="Sharing unavailable. Use Copy link instead.";}
}
$("#shareResultLink")?.addEventListener("click",shareCurrentResult);
$("#copyResultLink")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(shareUrl(Number($("#amount").value),$("#currency").value));$("#shareCardStatus").textContent="Shareable link copied.";}catch(_){$("#shareCardStatus").textContent="Clipboard unavailable in this browser."; }});
$("#printShareCard")?.addEventListener("click",()=>window.print());
let req=0;
async function refreshRate(){
 const currency=$("#currency").value,id=++req;
 rate=NaN;live=false;
 $("#rate").textContent="Loading Frankfurter reference rate…";
 $("#rateDate").textContent="Requesting the latest available Frankfurter observation";
 $("#status").textContent="Using the live Frankfurter API response for the selected currency.";
 try{
  if(window.RealINRRateData?.ready) await window.RealINRRateData.ready;
  const snapshot=window.RealINRRateData;
  const candidate=Number(snapshot?.rates?.[currency]);
  const observationDate=snapshot?.dates?.[currency]||snapshot?.date;
  if(snapshot?.status!=="loaded"||!Number.isFinite(candidate)||candidate<=0||typeof observationDate!=="string") throw new Error("No Frankfurter reference rate for "+currency);
  if(id!==req)return;
  rate=Number(candidate.toFixed(8));live=true;latestRates[currency]=rate;
  window.RealINRCurrentRate={currency,rate,date:observationDate,source:snapshot.source};
  window.dispatchEvent(new CustomEvent("realinr:rate-updated",{detail:window.RealINRCurrentRate}));
  $("#rateDate").textContent=(snapshot.source||"Daily reference rate")+" · observation date "+observationDate;
  calculate();
 }catch(error){
  if(id!==req)return;
  rate=NaN;live=false;
  $("#rate").textContent="Rate unavailable";
  $("#rateDate").textContent="No Frankfurter reference rate available for "+currency;
  $("#status").textContent="Frankfurter request failed: "+(window.RealINRRateData?.error||error.message||"unknown error")+". No stale or illustrative rate is used.";
  $("#ideal").textContent="—";
  $("#bestPayout").textContent="—";
  $("#totalCost").textContent="—";
  $("#bestMethod").textContent="Unavailable";
  $("#rows").replaceChildren();
 }
}
function watchlist(){const chosen=["USD","EUR","GBP","AUD","CAD","SGD"];$("#watchlist").innerHTML=chosen.map(c=>'<div><span>'+c+'</span><strong>'+(Number.isFinite(latestRates[c])?fmt(latestRates[c]):"—")+'</strong></div>').join("");}
async function loadWatch(){
 try{
  if(window.RealINRRateData?.ready) await window.RealINRRateData.ready;
  const rates=window.RealINRRateData?.rates||{};
  for(const c of ["USD","EUR","GBP","AUD","CAD","SGD"]){
   const value=Number(rates[c]);
   if(Number.isFinite(value)&&value>0)latestRates[c]=value;
  }
 }catch(_){}
 watchlist();
}
$("#clearCalculation")?.addEventListener("click",()=>{$("#amount").value="";results=[];ideal=NaN;$("#ideal").textContent="—";$("#bestMethod").textContent="—";$("#bestPayout").textContent="—";$("#totalCost").textContent="—";$("#rows").innerHTML='<tr><td colspan="5">Enter an invoice amount to calculate a payout.</td></tr>';$("#shareCardConversion").textContent="—";$("#shareCardNet").textContent="—";$("#shareCardProvider").textContent="—";$("#shareCardStatus").textContent="";$("#status").textContent="Numbers cleared. Enter a new invoice amount when ready.";const url=new URL(window.location.href);url.searchParams.delete("amount");url.searchParams.delete("currency");if(history.replaceState)history.replaceState(null,"",url.toString());$("#amount").focus();});$("#calcForm").addEventListener("submit",e=>{e.preventDefault();calculate();trackRealINREvent("realinr_calculation_completed");});$("#amount").addEventListener("input",calculate);$("#currency").addEventListener("change",refreshRate);window.addEventListener("realinr:daily-rates-refreshed",()=>{refreshRate();loadWatch();});document.querySelectorAll("[data-amount]").forEach(b=>b.addEventListener("click",()=>{$("#amount").value=b.dataset.amount;calculate();}));
let theme="dark";try{theme=localStorage.getItem("realinr-theme")||"dark";}catch(_){}function applyTheme(t){document.body.classList.toggle("light",t==="light");$("#themeToggle").textContent=t==="light"?"☾ Dark mode":"☼ Light mode";}applyTheme(theme);$("#themeToggle").onclick=()=>{theme=document.body.classList.contains("light")?"dark":"light";applyTheme(theme);try{localStorage.setItem("realinr-theme",theme);}catch(_){}};
function csvDownload(name,rows){const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
$("#exportCsv").onclick=()=>csvDownload("realinr-payout-comparison.csv",[["Provider","Applied INR rate","Provider GST / tax estimate INR","Estimated deductions INR","Net payout INR"],...results.map(r=>[r.name,r.applied,r.tax,r.cost,r.net])]);
$("#copyResults").onclick=async()=>{try{await navigator.clipboard.writeText("RealINR · "+$("#rate").textContent+"\n"+results.map(r=>r.name+" | "+fmt(r.net)).join("\n"));$("#copyResults").textContent="Copied ✓";}catch(_){$("#copyResults").textContent="Copy unavailable";}setTimeout(()=>$("#copyResults").textContent="Copy comparison",1500);};
function iso(d){return d.toISOString().slice(0,10);}
async function loadHistory(){const c=$("#historyCurrency").value,days=Number($("#historyPeriod").value),end=new Date(),start=new Date();start.setDate(end.getDate()-days);$("#historyChart").innerHTML="<p class='muted'>Retrieving historical reference rates…</p>";try{const params=new URLSearchParams({from:iso(start),to:iso(end),base:c,quotes:"INR"});const rows=await fetchJson("https://api.frankfurter.dev/v2/rates?"+params.toString());const points=(Array.isArray(rows)?rows:[]).filter(x=>x.base===c&&x.quote==="INR").map(x=>({date:x.date,value:Number(x.rate)})).filter(x=>Number.isFinite(x.value)&&x.value>0).sort((a,b)=>a.date.localeCompare(b.date));if(points.length<2)throw Error("Insufficient historical observations");drawChart(points,c);}catch(_){$("#historyChart").innerHTML="<p class='muted'>Historical reference data is unavailable for this currency and period. Try another currency or date range.</p>";}}
function drawChart(points,c){const vals=points.map(p=>p.value),min=Math.min(...vals),max=Math.max(...vals),first=vals[0],last=vals.at(-1),w=900,h=250,pad=24,span=max-min||1;const coords=points.map((p,i)=>[pad+i/(points.length-1)*(w-2*pad),h-pad-(p.value-min)/span*(h-2*pad)]);const line=coords.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");const area=line+" L "+(w-pad)+" "+(h-pad)+" L "+pad+" "+(h-pad)+" Z";$("#historyChart").innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+c+' to INR reference exchange rate over selected period"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a6d96a" stop-opacity=".24"/><stop offset="1" stop-color="#a6d96a" stop-opacity="0"/></linearGradient></defs><path d="'+area+'" fill="url(#areaFill)"/><path d="'+line+'" fill="none" stroke="#a6d96a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+coords.at(-1)[0]+'" cy="'+coords.at(-1)[1]+'" r="5" fill="#a6d96a"/></svg><div class="chart-axis"><span>'+points[0].date+'</span><span>'+points[Math.floor(points.length/2)].date+'</span><span>'+points.at(-1).date+'</span></div>';$("#periodOpen").textContent=fmt(first);$("#periodHigh").textContent=fmt(max);$("#periodLow").textContent=fmt(min);const change=(last-first)/first*100;$("#periodChange").textContent=(change>=0?"+":"")+change.toFixed(2)+"%";$("#periodChange").className=change>=0?"positive":"negative";}
$("#loadHistory").onclick=loadHistory;$("#historyCurrency").onchange=loadHistory;$("#historyPeriod").onchange=loadHistory;
$("#reverseBtn").onclick=()=>{const target=Number($("#targetInr").value),providerIndex=Number($("#reverseProvider").value),p=providers[providerIndex],currency=$("#currency").value,out=$("#reverseOutput");if(!Number.isFinite(target)||target<=0){out.textContent="Enter a positive INR target.";return;}if(!p){out.textContent="Select a valid payment method.";return;}try{const maxCents=10000000000n;let lo=0n,hi=100n;const netAt=cents=>calcOne(Number(cents)/100,rate,p,currency).net;while(netAt(hi)<target&&hi<maxCents)hi=hi*2n>maxCents?maxCents:hi*2n;if(netAt(hi)<target){out.textContent="The target is above the calculator maximum for this estimate. Reduce the target amount.";return;}while(hi-lo>1n){const mid=(lo+hi)/2n;if(netAt(mid)<target)lo=mid;else hi=mid;}const invoice=Number(hi)/100;out.textContent=nfmt(invoice)+" "+currency+" estimated invoice amount to target "+fmt(target)+" net, using the selected provider and current fee assumptions.";}catch(error){out.textContent="Unable to calculate this target: "+(error&&error.message?error.message:"check the selected currency and rate, then try again.");}};
window.addEventListener("realinr:tax-settings-updated",()=>{try{const s=JSON.parse(localStorage.getItem("realinr-gst-settings")||"null");if(s&&["not_modelled","taxable","export_zero_rated"].includes(s.serviceMode)&&Number.isFinite(Number(s.serviceRate))&&Number.isFinite(Number(s.providerFeeRate)))taxSettings={...taxSettings,...s};calculate();}catch(_){}});$("#scenarioBtn").onclick=()=>{const markup=Number($("#customMarkup").value),flat=Number($("#customFee").value),name=$("#customName").value.trim()||"Custom scenario";if(!Number.isFinite(markup)||markup<0||markup>=100||!Number.isFinite(flat)||flat<0){$("#scenarioOutput").textContent="Enter a markup from 0 to below 100 and a non-negative flat fee.";return;}const p={name,markup:markup/100,flat,fira:0},r=calcOne(Number($("#amount").value),rate,p);$("#scenarioOutput").textContent=name+" — "+fmt(r.net)+" net INR. Estimated cost: "+fmt(r.cost)+". Applied rate: "+fmt(r.applied)+". Configured tax deductions: "+fmt(r.tax)+". Review the GST assumptions in Tax scenarios.";};

async function validatedInrRate(currency){
 if(window.RealINRRateData?.ready) await window.RealINRRateData.ready;
 const value=Number(window.RealINRRateData?.rates?.[currency]);
 if(window.RealINRRateData?.status!=="loaded"||!Number.isFinite(value)||value<=0)
  throw new Error("No Frankfurter reference rate for "+currency);
 return value;
}
$("#batchBtn").onclick=async()=>{const lines=$("#batchInput").value.split(/\n/).map(x=>x.trim()).filter(Boolean),out=$("#batchOutput");out.replaceChildren();if(!lines.length){out.textContent="Add at least one invoice line.";return;}const status=document.createElement("p");status.className="muted";status.textContent="Validating live reference rates for each invoice…";out.append(status);let total=0,success=0;const failures=[];for(const line of lines){const parts=line.split(",").map(x=>x.trim().toUpperCase()),amount=Number(parts[0]),currency=parts[1];if(parts.length!==2||!Number.isFinite(amount)||amount<=0||!/^[A-Z]{3}$/.test(currency||"")){failures.push("Invalid line: "+line);continue;}try{const fx=await validatedInrRate(currency),estimate=calcOne(amount,fx,providers[0],currency);total+=estimate.net;success++;const p=document.createElement("p");p.textContent=amount+" "+currency+" · "+fmt(estimate.net)+" estimated INR · reference rate "+nfmt(fx);out.append(p);}catch(_){failures.push("Rate unavailable for "+currency+"; excluded from the total.");}}status.remove();const hr=document.createElement("hr"),strong=document.createElement("strong"),note=document.createElement("p");strong.textContent="Validated combined estimate: "+fmt(total)+" ("+success+" of "+lines.length+" lines)";note.className="note";note.textContent="Only successfully retrieved, positive Frankfurter reference rates are included. Failed or unsupported currencies are excluded, never replaced with stale demonstration values. Provider fees remain illustrative.";out.append(hr,strong,note);for(const message of failures){const p=document.createElement("p");p.textContent=message;out.append(p);}};
$("#printInvoice").onclick=()=>{const client=$("#clientName").value.trim(),ref=$("#invoiceRef").value.trim(),desc=$("#invoiceDescription").value.trim(),amount=Number($("#invoiceAmount").value),currency=$("#invoiceCurrency").value;if(!client||!ref||!Number.isFinite(amount)||amount<=0){$("#invoiceOutput").textContent="Enter a client, invoice reference and positive amount.";return;}const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));const safeClient=esc(client),safeRef=esc(ref),safeDesc=esc(desc||"Professional services"),safeCurrency=esc(currency);const html='<!doctype html><html><head><meta charset="utf-8"><title>Invoice draft '+safeRef+'</title><style>body{font:15px Arial;color:#18231d;max-width:760px;margin:50px auto;padding:30px}h1{font-size:32px}small{color:#65746b}table{width:100%;border-collapse:collapse;margin-top:40px}td,th{padding:16px;border-bottom:1px solid #ddd;text-align:left}.total{text-align:right;font-size:24px;margin-top:30px}</style></head><body><small>REALINR · INVOICE DRAFT</small><h1>Invoice</h1><p><b>Reference:</b> '+safeRef+'<br><b>Client:</b> '+safeClient+'<br><b>Date:</b> '+new Date().toLocaleDateString("en-IN")+'</p><table><tr><th>Description</th><th>Amount</th></tr><tr><td>'+safeDesc+'</td><td>'+amount.toLocaleString("en-IN")+" "+safeCurrency+'</td></tr></table><div class="total">Total: '+amount.toLocaleString("en-IN")+" "+safeCurrency+'</div><p><small>Draft generated with RealINR. Add the legally required supplier, recipient, tax and payment details before issuing. This draft is not a tax-compliant invoice by itself.</small></p><script>window.onload=()=>window.print()<\\/script></body></html>';const w=window.open("","_blank");if(!w){$("#invoiceOutput").textContent="Allow pop-ups to open the invoice preview.";return;}w.document.write(html);w.document.close();};
function getRecords(){try{return JSON.parse(localStorage.getItem("realinr-records")||"[]");}catch(_){return [];}}
function renderRecords(){const rec=getRecords(),body=$("#historyRows");body.replaceChildren();if(!rec.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=4;td.textContent="No saved calculations yet.";tr.append(td);body.append(tr);return;}rec.forEach(r=>{const tr=document.createElement("tr");[r.date,String(r.amount)+" "+r.currency,r.method,fmt(r.net)].forEach(v=>{const td=document.createElement("td");td.textContent=String(v??"");tr.append(td);});body.append(tr);});}
$("#saveRecord").onclick=()=>{if(!results.length)return;const record={date:new Date().toLocaleString("en-IN"),amount:Number($("#amount").value),currency:$("#currency").value,method:results[0].name,net:results[0].net};const rec=getRecords();rec.unshift(record);try{localStorage.setItem("realinr-records",JSON.stringify(rec.slice(0,100)));renderRecords();$("#saveRecord").textContent="Saved ✓";setTimeout(()=>$("#saveRecord").textContent="Save current calculation",1300);}catch(_){$("#historyRows").innerHTML='<tr><td colspan="4">Browser storage unavailable.</td></tr>';}};$("#clearRecords").onclick=()=>{if(confirm("Clear all RealINR calculation records stored in this browser?")){try{localStorage.removeItem("realinr-records");}catch(_){}renderRecords();}};renderRecords();

const savedDefaults=providers.map(p=>({...p}));
function renderFeeRows(){const body=$("#feeRows");body.innerHTML="";providers.forEach((p,i)=>{const tr=document.createElement("tr");const name=document.createElement("td");name.textContent=p.name;tr.appendChild(name);[["markup",p.markup*100],["flat",p.flat],["fira",p.fira]].forEach(([key,val])=>{const td=document.createElement("td"),input=document.createElement("input");input.type="number";input.min="0";input.step=".1";input.value=val;input.addEventListener("change",()=>{const v=Number(input.value);if(!Number.isFinite(v)||v<0||(key==="markup"&&v>=100)){input.value=val;return;}p[key]=key==="markup"?v/100:v;calculate();});td.appendChild(input);tr.appendChild(td);});body.appendChild(tr);});}
function getTracked(){try{return JSON.parse(localStorage.getItem("realinr-invoice-tracker")||"[]");}catch(_){return [];}}
function saveTracked(a){try{localStorage.setItem("realinr-invoice-tracker",JSON.stringify(a));return true;}catch(_){return false;}}
function renderTracked(){const a=getTracked(),body=$("#invoiceRows");body.innerHTML="";$("#trackerSummary").textContent=a.length+" invoices · "+a.filter(x=>x.status==="Outstanding").length+" outstanding · "+a.filter(x=>x.status==="Paid").length+" paid";a.forEach((x,i)=>{const tr=document.createElement("tr");[x.client+" / "+x.ref,x.amount+" "+x.currency,x.due].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td);});const statusTd=document.createElement("td"),select=document.createElement("select");["Outstanding","Paid"].forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;select.appendChild(o);});select.value=x.status;select.addEventListener("change",()=>{const list=getTracked();list[i].status=select.value;saveTracked(list);renderTracked();});statusTd.appendChild(select);tr.appendChild(statusTd);const actionTd=document.createElement("td"),del=document.createElement("button");del.type="button";del.className="utility-btn";del.textContent="Delete";del.addEventListener("click",()=>{const list=getTracked();list.splice(i,1);saveTracked(list);renderTracked();});actionTd.appendChild(del);tr.appendChild(actionTd);body.appendChild(tr);});if(!a.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="No invoices recorded.";tr.appendChild(td);body.appendChild(tr);}}
$("#saveFees").onclick=()=>{try{localStorage.setItem("realinr-provider-assumptions",JSON.stringify(providers));$("#saveFees").textContent="Saved";}catch(_){$("#saveFees").textContent="Storage unavailable";}};
$("#resetFees").onclick=()=>{providers.forEach((p,i)=>Object.assign(p,savedDefaults[i]));try{localStorage.removeItem("realinr-provider-assumptions");}catch(_){}renderFeeRows();calculate();};
$("#forecastBtn").onclick=()=>{const a=Number($("#forecastAmount").value),n=Number($("#forecastCount").value),p=providers[Number($("#forecastProvider").value)];if(!(a>0)||!Number.isInteger(n)||n<1||n>1000){$("#forecastOutput").textContent="Enter valid invoice amount and count.";return;}const total=calcOne(a,rate,p).net*n;$("#forecastOutput").textContent="Monthly net estimate: "+fmt(total)+". Annualised estimate: "+fmt(total*12)+". Assumes unchanged rates and fees.";};
$("#goalBtn").onclick=()=>{const target=Number($("#goalTarget").value),a=Number($("#goalInvoice").value),p=providers[Number($("#goalProvider").value)];if(!(target>0)||!(a>0)){$("#goalOutput").textContent="Enter positive values.";return;}const net=calcOne(a,rate,p).net;if(!(net>0)){$("#goalOutput").textContent="No positive net estimate; review assumptions.";return;}const n=Math.ceil(target/net);$("#goalOutput").textContent=n+" invoices required. Estimated combined net: "+fmt(n*net)+". Gross invoice volume: "+nfmt(n*a)+" "+$("#currency").value+".";};
$("#addInvoice").onclick=()=>{const item={client:$("#trackClient").value.trim(),ref:$("#trackRef").value.trim(),amount:Number($("#trackAmount").value),currency:$("#trackCurrency").value,due:$("#trackDue").value,status:$("#trackStatus").value};if(!item.client||!item.ref||!(item.amount>0)||!item.due){$("#trackerSummary").textContent="Complete all invoice fields.";return;}const a=getTracked();a.unshift(item);if(!saveTracked(a)){$("#trackerSummary").textContent="Browser storage unavailable.";return;}renderTracked();$("#trackClient").value="";$("#trackRef").value="";};
$("#exportInvoices").onclick=()=>{const a=getTracked();csvDownload("realinr-invoices.csv",[["Client","Reference","Amount","Currency","Due","Status"],...a.map(x=>[x.client,x.ref,x.amount,x.currency,x.due,x.status])]);};
$("#clearInvoices").onclick=()=>{if(confirm("Clear all invoice tracker records?")){try{localStorage.removeItem("realinr-invoice-tracker");}catch(_){}renderTracked();}};
$("#forecastProvider").innerHTML=providers.map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join("");
$("#goalProvider").innerHTML=providers.map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join("");
populate("#trackCurrency");
try{const saved=JSON.parse(localStorage.getItem("realinr-provider-assumptions")||"null");if(Array.isArray(saved)&&saved.length===providers.length)saved.forEach((p,i)=>{if(Number.isFinite(p.markup)&&p.markup>=0&&p.markup<1&&Number.isFinite(p.flat)&&p.flat>=0&&Number.isFinite(p.fira)&&p.fira>=0)Object.assign(providers[i],p);});}catch(_){}
renderFeeRows();renderTracked();

// Privacy-conscious GA4 interaction events. Never send invoice amounts, client names,
 // invoice references, free-text fields or other user-entered financial details.
function trackRealINR(eventName, parameters = {}) {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", eventName, parameters);
}
document.addEventListener("submit", event => {
  if (event.target && event.target.id === "calcForm") {
    trackRealINR("currency_conversion", {
      currency: $("#currency").value,
      rate_source: live ? "reference_rate" : "fallback_estimate"
    });
    trackRealINR("provider_comparison", {
      currency: $("#currency").value,
      provider_count: providers.length
    });
  }
}, true);
document.addEventListener("change", event => {
  if (event.target && event.target.id === "currency") {
    trackRealINR("currency_selection", { currency: event.target.value });
  }
  if (event.target && event.target.id === "historyCurrency") {
    trackRealINR("historical_currency_selection", { currency: event.target.value });
  }
});
document.addEventListener("click", event => {
  const control = event.target.closest("button, a");
  if (!control) return;
  const id = control.id;
  const events = {
    exportCsv: ["report_download", { report_type: "payout_comparison_csv" }],
    exportInvoices: ["report_download", { report_type: "invoice_tracker_csv" }],
    loadHistory: ["historical_analysis", { action: "load_chart" }],
    reverseBtn: ["tool_used", { tool_name: "reverse_payout_calculator" }],
    scenarioBtn: ["tool_used", { tool_name: "custom_fee_scenario" }],
    batchBtn: ["tool_used", { tool_name: "batch_conversion" }],
    printInvoice: ["tool_used", { tool_name: "invoice_draft_preview" }],
    forecastBtn: ["tool_used", { tool_name: "income_projection" }],
    goalBtn: ["tool_used", { tool_name: "receipt_goal_planner" }],
    quantRun: ["tool_used", { tool_name: "fx_risk_simulation" }],
    quantCalibrate: ["tool_used", { tool_name: "historical_data_calibration" }],
    saveRecord: ["tool_used", { tool_name: "save_calculation" }],
    copyResults: ["tool_used", { tool_name: "copy_provider_comparison" }]
  };
  if (events[id]) trackRealINR(events[id][0], events[id][1]);
  if (id === "themeToggle") {
    trackRealINR("theme_change", {
      theme: document.body.classList.contains("light") ? "dark" : "light"
    });
  }
});

refreshRate();loadWatch();loadProviderEvidence();loadHistory();

function initPayoutChain(){
 const ids=["chainPlatform","chainAmount","chainCurrency","chainPlatformPct","chainPlatformFixed","chainRail","chainWithdrawalFee","chainInrFee","chainQuoteRate","chainPlatformDeduction","chainNet","chainReferenceNet","chainRateGap","chainBankRate","chainBankForeignFee","chainBankInrFee","chainBankNet","chainSavings"];
 if(ids.some(id=>!document.getElementById(id)))return;
 const el=id=>document.getElementById(id),money=v=>"₹"+Number(v).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
 el("chainCurrency").innerHTML=currencies.map(c=>'<option value="'+c+'">'+c+'</option>').join("");
 el("chainCurrency").value=$("#currency")?.value||"USD";el("chainAmount").value=$("#amount")?.value||"1000";
 function recalc(){
  const amount=Number(el("chainAmount").value),code=el("chainCurrency").value,current=window.RealINRCurrentRate;
  const ref=Number(current?.currency===code?current.rate:window.RealINRRateData?.rates?.[code]);
  const pct=Number(el("chainPlatformPct").value),fixed=Number(el("chainPlatformFixed").value),withdraw=Number(el("chainWithdrawalFee").value),inrFee=Number(el("chainInrFee").value);
  const quote=el("chainQuoteRate").value===""?ref:Number(el("chainQuoteRate").value),bank=el("chainBankRate").value===""?ref:Number(el("chainBankRate").value),bankForeign=Number(el("chainBankForeignFee").value),bankInr=Number(el("chainBankInrFee").value);
  if(![amount,ref,pct,fixed,withdraw,inrFee,quote,bank,bankForeign,bankInr].every(Number.isFinite)||amount<=0||ref<=0||pct<0||pct>100||fixed<0||withdraw<0||inrFee<0||quote<=0||bank<=0||bankForeign<0||bankInr<0){["chainPlatformDeduction","chainNet","chainReferenceNet","chainRateGap","chainBankNet","chainSavings"].forEach(id=>el(id).textContent="Enter valid inputs and wait for a reference rate.");return;}
  const platform=amount*pct/100+fixed,afterPlatform=Math.max(0,amount-platform),afterWithdrawal=Math.max(0,afterPlatform-withdraw);
  const net=Math.max(0,afterWithdrawal*quote-inrFee),referenceNet=Math.max(0,afterWithdrawal*ref-inrFee),gap=ref-quote,bankNet=Math.max(0,(afterPlatform-bankForeign)*bank-bankInr),savings=net-bankNet;
  el("chainPlatformDeduction").textContent=platform.toFixed(2)+" "+code;el("chainNet").textContent=money(net)+" INR";el("chainReferenceNet").textContent=money(referenceNet)+" INR";
  el("chainRateGap").textContent=(gap>=0?"+":"")+gap.toFixed(4)+" INR/unit ("+((gap/ref)*100).toFixed(2)+"%)";el("chainRateGap").title="Reference "+ref.toFixed(6)+" vs applied "+quote.toFixed(6)+" INR per "+code;
  el("chainBankNet").textContent=money(bankNet)+" INR";el("chainSavings").textContent=(savings>=0?"+":"−")+money(Math.abs(savings))+" INR "+(savings>=0?"above":"below")+" bank baseline";
 }
 ids.slice(0,9).concat(["chainBankRate","chainBankForeignFee","chainBankInrFee"]).forEach(id=>el(id).addEventListener("input",recalc));
 ["chainCurrency","chainPlatform","chainRail"].forEach(id=>el(id).addEventListener("change",recalc));
 window.addEventListener("realinr:rate-updated",recalc);
 $("#currency")?.addEventListener("change",()=>{el("chainCurrency").value=$("#currency").value;recalc();});
 $("#amount")?.addEventListener("input",()=>{el("chainAmount").value=$("#amount").value;recalc();});
 recalc();
}
initPayoutChain();

})();