/* Geometry-only draft of a supplied symmetric gable truss pattern.
   No load sizing, connection design, bracing design or automatic profile selection.
   Top chord guides are EXCLUDED from supplemental quantities. */
(function(root){
'use strict';
const EPS=1e-8, roles=['bottom','post','web'];
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
function build(v){
 const {span,rise,depth,frames,panels,pattern}=v||{};
 if(!finite(span,.1,50)||!finite(rise,.05,20)||!finite(depth,.1,100)||!Number.isInteger(frames)||frames<1||frames>100||!Number.isInteger(panels)||panels<1||panels>12||!['vertical','inward','outward'].includes(pattern))return {ok:false,reason:'dimensions'};
 const N=2*panels, step=span/N, guides=[],members=[];
 const bottom=(i,z)=>[i*step-span/2,0,z], top=(i,z)=>[i*step-span/2,rise*(1-Math.abs(i-panels)/panels),z];
 function add(arr,role,a,b,frame){const length=Math.hypot(...a.map((x,i)=>x-b[i]));if(length>EPS)arr.push({role,a,b,length,frame});}
 for(let f=0;f<frames;f++){
  const z=frames===1?0:depth*(f/(frames-1)-.5);
  add(members,'bottom',bottom(0,z),bottom(N,z),f);
  for(let i=0;i<N;i++)add(guides,'top',top(i,z),top(i+1,z),f);
  for(let i=1;i<N;i++)add(members,'post',bottom(i,z),top(i,z),f);
  if(pattern!=='vertical'){
   for(let i=0;i<N;i++){
    // Alternating end-node pairs follow the explicitly supplied template direction.
    // Outer diagonals can coincide with the roof guide; do not double count them.
    const toward=i<panels;
    const lower=pattern==='inward'?(toward?i:i+1):(toward?i+1:i);
    const upper=lower===i?i+1:i;
    if(lower===0||lower===N||upper===0||upper===N)continue;
    add(members,'web',bottom(lower,z),top(upper,z),f);
   }
  }
 }
 const rows=roles.map(role=>{const lines=members.filter(m=>m.role===role);return {role,count:lines.length,lengths:lines.map(m=>m.length),total:lines.reduce((s,m)=>s+m.length,0)}});
 return {ok:true,span,rise,depth,frames,panels,pattern,members,guides,rows};
}
function estimate(geometry,profiles,stock,cut){
 if(!geometry?.ok||!finite(stock,.1,100)||typeof cut!=='function')return{ok:false};
 const groups=new Map();let missing=0;
 const rows=geometry.rows.map(r=>{
  if(!r.count)return {...r,profile:null,kg:0};
  const p=profiles?.[r.role];
  if(!p||!p.key||!finite(p.kg,.0001,10000)){missing++;return {...r,profile:null,kg:null}}
  const g=groups.get(p.key)||{key:p.key,profile:p,lengths:[],total:0,roles:[]};
  if(g.profile.kg!==p.kg)throw Error('catalog profile mismatch');
  g.roles.push(r.role);g.lengths.push(...r.lengths);g.total+=r.total;groups.set(p.key,g);
  return {...r,profile:p,kg:r.total*p.kg};
 });
 const purchase=[...groups.values()].map(g=>{const plan=cut(g.lengths,stock,g.total);return {...g,plan,kg:plan.count===null?null:plan.count*stock*g.profile.kg}});
 const pending=missing+purchase.filter(g=>g.plan.count===null).length;
 return {ok:true,rows,purchase,missing,pending,netKg:missing?null:rows.reduce((s,r)=>s+r.kg,0),wholeKg:pending?null:purchase.reduce((s,g)=>s+g.kg,0)};
}
root.SmartRoofMeasuredTruss={build,estimate,roles};if(typeof module!=='undefined')module.exports=root.SmartRoofMeasuredTruss;
})(globalThis);
