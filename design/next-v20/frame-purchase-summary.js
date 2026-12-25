(function(root){
"use strict";
function estimate(st,rows){
 if(!st.valid) return {valid:false,complete:false,groups:[],bars:null,stockKg:null,stockCost:null};
 const groups=st.groups.map(g=>{
   const members=rows.filter(r=>r.enabled&&r.len>1e-7&&r.profile?.key===g.profile.key);
   const count=g.plan.count, rates=members.map(r=>r.price);
   const rate=rates.length&&rates.every(r=>Number.isFinite(r)&&r>0&&r===rates[0])?rates[0]:null;
   const mass=count===null?null:count*st.stockM*g.profile.kg;
   return {key:g.profile.key,count,mass,rate,cost:mass===null||rate===null?null:mass*rate};
 });
 const complete=!st.missing&&groups.length>0&&groups.every(g=>g.count!==null);
 const sum=(k)=>groups.reduce((s,g)=>s+g[k],0);
 return {valid:true,complete,groups,bars:complete?sum('count'):null,stockKg:complete?sum('mass'):null,stockCost:complete&&groups.every(g=>g.cost!==null)?sum('cost'):null};
}
const api={estimate};root.SmartRoofPurchaseSummary=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
