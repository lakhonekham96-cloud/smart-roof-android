(function(root){
"use strict";
function preview(st,rows){
 if(!st.valid||!Number.isFinite(st.stockM)||st.stockM<=0||!st.groups.length)return null;
 const groups=st.groups.map(g=>{
   const members=rows.filter(r=>r.enabled&&r.len>1e-7&&r.profile?.key===g.profile.key);
   const rate=members.length&&members.every(r=>Number.isFinite(r.price)&&r.price>0&&r.price===members[0].price)?members[0].price:null;
   const minimum=g.minimum,kg=minimum*st.stockM*g.profile.kg;
   return {minimum,kg,cost:rate===null?null:kg*rate,overlong:g.plan.overlong||g.overlong||0,reason:g.plan.reason};
 });
 if(groups.some(g=>!Number.isFinite(g.minimum)||g.minimum<0||!Number.isFinite(g.kg)||g.kg<0))return null;
 return {bars:groups.reduce((s,g)=>s+g.minimum,0),kg:groups.reduce((s,g)=>s+g.kg,0),cost:groups.every(g=>g.cost!==null)?groups.reduce((s,g)=>s+g.cost,0):null,overlong:groups.reduce((s,g)=>s+g.overlong,0),missing:st.missing||0,unresolved:groups.filter(g=>g.reason).length};
}
root.SmartRoofSteelPreview={preview};if(typeof module!=='undefined')module.exports={preview};
})(globalThis);
