/* Independent portable draft. Validate everything before changing a form. */
const RoofSheraProject=(()=>{
 const FORMAT='SMART-ROOF-SHERA-DRAFT',SCHEMA=1,LIMIT=128*1024;
 const fail=()=>{throw Error('JSON SHERA ບໍ່ຖືກຕ້ອງ; ຂໍ້ມູນເດີມຍັງຄົງຢູ່')};
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const numeric=(v,min,max,integer=false)=>{
  if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))fail();
  return v;
 };
 const flag=v=>{if(typeof v!=='boolean')fail();return v};
 const fields=(raw,limits)=>{
  if(!object(raw))fail();
  return Object.fromEntries(Object.entries(limits).map(([k,r])=>[k,numeric(raw[k],...r)]))
 };
 function normalize(raw){
  if(!object(raw)||raw.format!==FORMAT||raw.schema!==SCHEMA)fail();
  const p=raw.data;
  if(!object(p))fail();
  const includeWall=flag(p.includeWall),o=fields(p.opt,{w:[1,500,true],l:[100,10000,true],t:[1,50,true],lap:[0,499,true],kerf:[0,9999,true],stud:[100,600,true],starter:[0,50,true],waste:[0,100]});
  o.reuse=flag(p.opt.reuse);o.stagger=flag(p.opt.stagger);
  if(o.lap>=o.w||o.kerf>=o.l||o.stud>o.l||(o.starter!==0&&(o.starter<20||o.starter>o.w)))fail();
  const screw=numeric(p.screw,1,10,true),trimL=numeric(p.trimL,100,10000,true),trimReuse=flag(p.trimReuse);
  if(!Array.isArray(p.walls)||(includeWall&&p.walls.length<1)||p.walls.length>30||!Array.isArray(p.trim)||p.trim.length>30)fail();
  const walls=p.walls.map(w=>{
   if(!object(w)||!['rect','trap','tri','step'].includes(w.type)||!Array.isArray(w.openings)||w.openings.length>8)fail();
   const out={type:w.type,...fields(w,{width:[.001,100],a:[0,30]}),b:0,c:0,peak:50,s1:33,s2:67};
   if(['trap','step'].includes(w.type))out.b=numeric(w.b,0,30);
   if(w.type==='tri')out.peak=numeric(w.peak,1,99);
   if(w.type==='step'){out.c=numeric(w.c,0,30);out.s1=numeric(w.s1,1,99);out.s2=numeric(w.s2,1,99)}
   out.openings=w.openings.map(q=>fields(q,{x:[0,100],y:[0,30],width:[.001,100],height:[.001,30]}));
   return out;
  });
  const trim=p.trim.map(t=>fields(t,{m:[.001,10],qty:[1,500,true]}));
  if(!['LAK','THB'].includes(p.currency)||!object(p.prices))fail();
  const prices={};
  for(const cur of ['LAK','THB']){
   const arr=p.prices[cur];
   if(!Array.isArray(arr)||arr.length!==3||arr.some(v=>typeof v!=='string'||v.length>24))fail();
   for(const raw of arr)if(raw.trim())RoofSheraTrim.priceRows([{qty:1,price:raw}],cur);
   prices[cur]=arr.map(s=>s.trim());
  }
  if(!includeWall&&!trim.length)fail();
  const r=includeWall?SHERA.calc(walls,o):null;
  const t=trim.length?RoofSheraTrim.calc(trim,{length:trimL,kerf:o.kerf,waste:o.waste,reuse:trimReuse}):null;
  // Re-run price arithmetic for both currencies; reject overflow before import.
  for(const cur of ['LAK','THB'])RoofSheraTrim.priceRows([r?.total||0,r?SHERA.qtyWithReserve(r.fix*screw,o.waste):0,t?.total||0].map((qty,i)=>({qty,price:prices[cur][i]})),cur);
  return {format:FORMAT,schema:SCHEMA,data:{includeWall,opt:o,screw,trimL,trimReuse,walls,trim,currency:p.currency,prices}};
 }
 function parse(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>LIMIT)fail();
  let raw;try{raw=JSON.parse(text.replace(/^\uFEFF/,''))}catch{fail()}
  return normalize(raw);
 }
 function pack(data){return JSON.stringify(normalize({format:FORMAT,schema:SCHEMA,data}),null,2)}
 return {parse,pack,normalize,LIMIT};
})();
