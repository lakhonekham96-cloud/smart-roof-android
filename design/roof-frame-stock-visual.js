/* Modeled lengths only. No automatic profile selection, load sizing or splices.
   FFD with 3mm per gap between cuts; no end trimming/reserve. A feasible schematic
   cutting estimate, not an optimized or engineering-approved purchase list. */
(function(root){
'use strict';
const KERF=.003,EPS=1e-7;
function cut(lengths,stock,expected){
 if(!Number.isFinite(stock)||stock<=0||stock>100)return {count:null,reason:'stock',overlong:0};
 if(!Array.isArray(lengths)||lengths.length>10000||lengths.some(v=>!Number.isFinite(v)||v<=EPS)||!Number.isFinite(expected)||Math.abs(lengths.reduce((a,b)=>a+b,0)-expected)>Math.max(EPS,expected*1e-8))return {count:null,reason:'lengths',overlong:0};
 const overlong=lengths.filter(x=>x>stock+EPS).length;
 if(overlong)return {count:null,reason:'overlong',overlong};
 const bins=[];
 for(const length of [...lengths].sort((a,b)=>b-a)){
  const i=bins.findIndex(b=>b.used+KERF+length<=stock+EPS);
  if(i<0)bins.push({used:length,pieces:[length]});
  else{bins[i].used+=KERF+length;bins[i].pieces.push(length);}
 }
 return {count:bins.length,reason:null,overlong:0,bins};
}
function groups(F,rows,stock){
 const summary=F.stockSummary(rows,stock);
 if(!summary.valid)return summary;
 return {...summary,groups:summary.groups.map(g=>{
  const members=rows.filter(r=>r.enabled&&r.len>EPS&&r.profile?.key===g.profile.key);
  return {...g,roles:members.map(r=>r.k),plan:cut(members.flatMap(r=>r.lineLengths??[]),stock,g.length)};
 })};
}
const api=Object.freeze({cut,groups,KERF});root.SmartRoofStockVisual=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
