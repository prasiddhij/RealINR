(()=>{"use strict";
const topics=[
["01","Payout Estimator","calculator","Invoice amount and reference exchange rate"],
["02","Provider Comparison","provider-comparison","Compare estimated net payouts and costs"],
["","Provider Fee Governance","provider-evidence-status","Official provider fee evidence, calculator assumptions and approval requirements"],
["03","Tiered Fee Workbench","tiered-fee-workbench","Model fixed, percentage and tiered fee rules"],
["04","Quick Insight","quick-insight","Best modelled method and currency watchlist"],
["05","Exchange-rate Analytics","analytics","Historical currency rates and movement"],
["06","Reverse Calculator","reverse-calculator","Work backwards from an INR receipt target"],
["07","Custom Scenario","custom-scenario","Model provider fees and markups"],
["08","Monthly Invoice Portfolio","batch-conversion","Convert multiple invoices and calculate the monthly INR total"],
["09","Fee Impact","fee-impact","Break down markup, flat fees and GST for a $1,000 invoice"],
["10","Invoice Workspace","invoice-workspace","Prepare a print-ready invoice draft"],
["11","Saved Calculations","saved-calculations","Review locally saved comparisons"],
["12","Fee Configuration","fee-configuration","Adjust illustrative provider assumptions"],
["13","Monthly Income Projection","income-projection","Project monthly and annual receipts"],
["14","Receipt Goal","receipt-goal","Estimate invoices needed for a target"],
["15","Invoice Tracker","invoice-tracker","Track due dates and payment status"],
["16","FX Risk Laboratory","quant-lab","Monte Carlo currency-risk simulation and tail-risk metrics"],
["17","Execution Quality Laboratory","execution-lab","Transaction-cost decomposition and order-size sensitivity"],
["18","Quantitative Research Studio","research-studio","CSV-driven forecasting, pair diagnostics, portfolio risk and order-book reconstruction"],
["19","Empirical Model Validation","empirical-validation","Walk-forward testing, benchmark errors and confidence intervals"],
["20","Evidence & Validation","evidence-centre","Research evidence, provider source audit and model governance"],
["21","Provider Data Governance","provider-monitor","Provider source freshness, monitoring history and audit status"],
["22","Payout Reconciliation","payout-reconciliation","Compare expected and actual net payouts from redacted observations"],
["23","Trace the full payout chain","payout-chain","Model platform, withdrawal, FX and receiving-bank deductions"],
["24","Export-Invoice Tax Notes","export-tax","Understand GST export classification, LUT and supporting records"]
];
const $=s=>document.querySelector(s),make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const sidebar=make("aside","topic-sidebar");sidebar.id="topicSidebar";sidebar.setAttribute("aria-label","Direct topic navigation");
const head=make("div","topic-sidebar-head");head.append(make("strong","","EXPLORE TOPICS"),make("span","","01—24"));sidebar.append(head);
const links=make("nav","topic-links");
topics.forEach(([n,name,id,desc])=>{const a=make("a","topic-link");a.href="#"+id;a.dataset.target=id;a.title=desc;if(n)a.append(make("b","",n));a.append(make("span","",name));links.append(a)});
sidebar.append(links,make("div","topic-sidebar-foot","DIRECT ACCESS · REALINR"));document.body.append(sidebar);
const mobile=make("button","theme-toggle topic-mobile-toggle","☰ TOPICS");mobile.type="button";mobile.setAttribute("aria-expanded","false");mobile.setAttribute("aria-controls","topicSidebar");
const nav=$(".topbar");if(nav)nav.append(mobile);
const mega=make("section","topic-mega");mega.id="topicMegaMenu";mega.hidden=true;mega.setAttribute("aria-label","All RealINR topics");
const mh=make("div","topic-mega-head");mh.append(make("strong","","Explore workspaces"),make("span","","Choose a workspace to jump directly"));
const mg=make("div","topic-mega-grid");
topics.forEach(([n,name,id,desc])=>{const a=make("a","topic-mega-link");a.href="#"+id;if(n)a.append(make("b","",n));a.append(make("span","",name));a.title=desc;mg.append(a)});
mega.append(mh,mg);document.body.append(mega);
const input=$("#topicSearch");let results=make("div","topic-results");results.id="topicSearchResults";results.hidden=true;if(input&&input.parentElement)input.parentElement.append(results);
const showResults=q=>{results.replaceChildren();const term=q.trim().toLowerCase();const matches=topics.filter(t=>!term||(t[1]+" "+t[3]+" "+t[0]).toLowerCase().includes(term));if(!matches.length)results.append(make("div","topic-empty","No matching topic. Try another term."));matches.forEach(([n,name,id,desc])=>{const b=make("button","topic-result");b.type="button";b.append(document.createTextNode((n?n+" · ":"")+name),make("small","",desc));b.addEventListener("click",()=>go(id));results.append(b)});results.hidden=false;input.setAttribute("aria-expanded","true")};
function go(id){const target=document.getElementById(id);if(!target)return;target.scrollIntoView({behavior:"smooth",block:"start"});history.replaceState(null,"","#"+id);mega.hidden=true;results.hidden=true;sidebar.classList.remove("open");mobile.setAttribute("aria-expanded","false");const link=links.querySelector('[data-target="'+id+'"]');if(link)link.focus({preventScroll:true})}
if(input){input.addEventListener("focus",()=>showResults(input.value));input.addEventListener("input",()=>showResults(input.value));input.addEventListener("keydown",e=>{if(e.key==="Enter"){const first=results.querySelector("button");if(first){e.preventDefault();first.click()}}if(e.key==="Escape"){results.hidden=true;input.setAttribute("aria-expanded","false");input.blur()}});document.addEventListener("click",e=>{if(!input.parentElement.contains(e.target)){results.hidden=true;input.setAttribute("aria-expanded","false")}})}
const menuButton=$("#topicMenuToggle");if(menuButton)menuButton.addEventListener("click",()=>{mega.hidden=!mega.hidden;menuButton.setAttribute("aria-expanded",String(!mega.hidden));results.hidden=true});
mobile.addEventListener("click",()=>{const open=!sidebar.classList.contains("open");sidebar.classList.toggle("open",open);mobile.setAttribute("aria-expanded",String(open))});
document.addEventListener("click",e=>{if(!mega.contains(e.target)&&e.target!==menuButton){mega.hidden=true;menuButton?.setAttribute("aria-expanded","false")}});
links.addEventListener("click",e=>{const a=e.target.closest("a[data-target]");if(a){e.preventDefault();go(a.dataset.target)}});
mg.addEventListener("click",e=>{const a=e.target.closest("a");if(a){e.preventDefault();go(a.hash.slice(1))}});
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)links.querySelectorAll(".topic-link").forEach(a=>a.classList.toggle("active",a.dataset.target===entry.target.id))})},{rootMargin:"-18% 0px -68% 0px",threshold:0});
topics.forEach(([,name,id])=>{const node=document.getElementById(id);if(node)observer.observe(node)});
document.addEventListener("keydown",e=>{if((e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))||(e.key.toLowerCase()==="k"&&(e.ctrlKey||e.metaKey))){e.preventDefault();input?.focus();input?.select()}if(e.key==="Escape"){mega.hidden=true;sidebar.classList.remove("open")}});
})();