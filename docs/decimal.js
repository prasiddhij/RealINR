"use strict";
(() => {
 const SCALE=100000000n;
 const roundDiv=(n,d)=>{if(d===0n)throw new Error("Division by zero");const sign=(n<0n)!==(d<0n)?-1n:1n;let a=n<0n?-n:n,b=d<0n?-d:d,q=a/b,r=a%b;if(r*2n>=b)q++;return sign*q;};
 const parse=v=>{let s=String(v).trim();if(!/^[+-]?\\d+(?:\\.\\d+)?$/.test(s))throw new Error("Invalid decimal");let sign=1n;if(s[0]==="-"){sign=-1n;s=s.slice(1)}else if(s[0]==="+"){s=s.slice(1)}let [whole,frac=""]=s.split(".");let head=frac.slice(0,8);let n=BigInt(whole)*SCALE+BigInt((head+"00000000").slice(0,8));if(frac.length>8&&Number(frac[8])>=5)n++;return sign*n;};
 const money=n=>roundDiv(n,1000000n)*1000000n;
 const toNumber=n=>Number(n)/Number(SCALE);
 const api={scale:SCALE,parse,add:(a,b)=>a+b,sub:(a,b)=>a-b,mul:(a,b)=>roundDiv(a*b,SCALE),div:(a,b)=>roundDiv(a*SCALE,b),max:(a,b)=>a>b?a:b,money,toNumber,format:n=>toNumber(money(n)).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})};
 const script=document.currentScript;
 api.ready=fetch(new URL("calculation-contract.json",script.src)).then(r=>{if(!r.ok)throw Error("Contract unavailable");return r.json()}).then(c=>{if(c.schema_version!==1||c.currency.minor_unit!==2||c.currency.rounding!=="ROUND_HALF_UP")throw Error("Unsupported contract");api.contract=c;return c}).catch(e=>{api.contractError=e;return null});
 window.RealINRDecimal=api;
})();