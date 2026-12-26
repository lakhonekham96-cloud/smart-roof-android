/* Independent geometric cut-stock preview. Conservative mm accounting; no auto-splices,
 * no changes to quantity/price engines or structural design. */
(function(root){
'use strict';
const EPS=1e-7,MAX_PIECES=3000;
const tidy=v=>String(v??'').trim();
const profileId=p=>JSON.stringify([p?.key,p?.kind,p?.size,p?.t,p?.grade,p?.standard]);
function validProfile(p){return !!(p&&tidy(p.key)&&tidy(p.kind)&&tidy(p.size)&&Number.isFinite(Number(p.t))&&Number(p.t)>0)}
const failed=(reason,extras={})=>({ok:false,reason,count:null,groups:[],...extras});
function validateRows(rows){
 if(!Array.isArray(rows)||!rows.length)return failed('empty');
 const groups=new Map();let n=0;
 for(const r of rows){
  if(r.enabled===false)continue;
  if(!Number.isFinite(r.len)||r.len<0)return failed('lengths');
  if(r.len<=EPS)continue;
  if(!validProfile(r.profile))return failed('missingProfile',{role:r.k});
  const grade=tidy(r.grade);
  if(!grade||grade.length>60)return failed('missingGrade',{role:r.k});
  if(!Array.isArray(r.lineLengths)||!r.lineLengths.length||r.lineLengths.some(v=>!Number.isFinite(v)||v<=EPS)||
   Math.abs(r.lineLengths.reduce((a,b)=>a+b,0)-r.len)>Math.max(EPS,r.len*1e-8))return failed('lengths',{role:r.k});
  n+=r.lineLengths.length;if(n>MAX_PIECES)return failed('limit');
  const key=JSON.stringify([profileId(r.profile),grade.toUpperCase()]);
  let g=groups.get(key);if(!g){g={key,profile:{...r.profile},grade,pieces:[],length:0};groups.set(key,g);}
  g.length+=r.len;
  for(let i=0;i<r.lineLengths.length;i++)g.pieces.push({role:tidy(r.k),id:tidy(r.k)+'-'+String(i+1),length:r.lineLengths[i],mm:Math.ceil(r.lineLengths[i]*1000-1e-8)});
 }
 if(!n)return failed('empty');
 return {ok:true,groups:[...groups.values()].sort((a,b)=>a.key.localeCompare(b.key)),n};
}
function pack(rows,settings,{confirmed=false,demo=false,supported=true}={}){
 if(demo)return failed('demo');
 if(!supported)return failed('unsupported');
 if(!confirmed)return failed('unconfirmed');
 const {stockM,kerfMm,trimMm,reuseMm}=settings||{};
 if(!Number.isFinite(stockM)||stockM<.1||stockM>100||![kerfMm,trimMm,reuseMm].every(Number.isSafeInteger)||kerfMm<1||kerfMm>30||trimMm<0||trimMm>500||reuseMm<0||reuseMm>100000)return failed('settings');
 const stockMm=Math.floor(stockM*1000+1e-8);
 // trim is allowance from each end inclusive of trim's saw kerf; each piece gets an additional separation kerf (even last).
 if(stockMm<=2*trimMm+kerfMm||reuseMm>stockMm)return failed('settings');
 const v=validateRows(rows);if(!v.ok)return v;
 const over=v.groups.flatMap(g=>g.pieces.filter(p=>p.mm+kerfMm+2*trimMm>stockMm).map(p=>({profile:g.profile.key,grade:g.grade,id:p.id,mm:p.mm,maxMm:stockMm-kerfMm-2*trimMm})));
 if(over.length)return failed('overlong',{overlong:over});
 let bars=0,cutMm=0,lossMm=0,reusableMm=0,scrapMm=0,stockTotalMm=0;
 const groups=v.groups.map(g=>{
  const bins=[];
  // best-fit decreasing; deterministic for a fixed set of cut lengths/roles; feasible not globally optimal.
  const sorted=[...g.pieces].sort((a,b)=>b.mm-a.mm||a.role.localeCompare(b.role)||a.id.localeCompare(b.id));
  for(const piece of sorted){
   const need=piece.mm+kerfMm;
   let best=-1,bestFree=Infinity;
   for(let i=0;i<bins.length;i++){const free=stockMm-bins[i].usedMm;if(free>=need&&free-need<bestFree){best=i;bestFree=free-need;}}
   if(best===-1){best=bins.length;bins.push({usedMm:2*trimMm,pieces:[]});}
   bins[best].usedMm+=need;bins[best].pieces.push(piece);
  }
  const packed=bins.map((b,i)=>{
   const cut=b.pieces.reduce((sum,p)=>sum+p.mm,0),loss=b.pieces.length*kerfMm+2*trimMm,remaining=stockMm-b.usedMm;
   if(cut+loss+remaining!==stockMm||remaining<0)throw Error('internal cut conservation failure');
   return {number:i+1,pieces:b.pieces,cutMm:cut,lossMm:loss,remainingMm:remaining,reusable:remaining>0&&remaining>=reuseMm};
  });
  const totals=packed.reduce((a,b)=>{a.cutMm+=b.cutMm;a.lossMm+=b.lossMm;a.reusableMm+=b.reusable?b.remainingMm:0;a.scrapMm+=b.reusable?0:b.remainingMm;return a;},{cutMm:0,lossMm:0,reusableMm:0,scrapMm:0});
  bars+=packed.length;cutMm+=totals.cutMm;lossMm+=totals.lossMm;reusableMm+=totals.reusableMm;scrapMm+=totals.scrapMm;stockTotalMm+=packed.length*stockMm;
  return {...g,bars:packed,minimum:Math.ceil(g.length/stockM-1e-9),...totals,stockTotalMm:packed.length*stockMm};
 });
 return {ok:true,count:bars,groups,settings:{stockMm,kerfMm,trimMm,reuseMm},cutMm,lossMm,reusableMm,scrapMm,stockTotalMm,utilization:cutMm/stockTotalMm,method:'best-fit-decreasing'};
}
const api=Object.freeze({pack,profileId,MAX_PIECES});root.SmartRoofSteelCut=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
