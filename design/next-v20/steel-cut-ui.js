/* Runs inside Frame Live closure; all draft settings are session-only.
 * Existing stock plan, BOQ, prices, geometry and PDF remain unchanged. */
const SC=SmartRoofSteelCut,SCR=SmartRoofSteelCutRender;
const scViews={main:{sig:null,grades:new Map(),source:null},truss:{sig:null,grades:new Map(),source:null}};
function scIdentity(){return JSON.stringify([state.shape,...['proName','proCustomer','proPhone'].map(id=>document.getElementById(id)?.value.trim()||'')]);}
function scMount(scope){return $('cut-'+scope);}
function scMarkup(scope){return '<h4>SMART CUT · ແຜນຕັດຕາມເສັ້ນ</h4><p class="sc-small">'+(scope==='main'?'ສະເພາະໂຄງຫຼັງຄາຫຼັກ (ບໍ່ລວມໂຄງຖັກລຸ່ມ)':'ສະເພາະໂຄງຖັກລຸ່ມ (ແຍກຍອດຈາກໂຄງຫຼັກ)')+' · ແຜນຮ່າງ, ບໍ່ແມ່ນໃບສັ່ງຊື້ ຫຼື ອະນຸມັດໂຄງສ້າງ. ບໍ່ຕໍ່ເຫຼັກ/ປ່ຽນ BOQ ອັດຕະໂນມັດ.</p><p class="sc-small" data-sc-source></p><div class="sc-settings"><label>ຮອຍຕັດ mm<input data-sc-setting="kerfMm" type="number" min="1" max="30" step="1" value="3"></label><label>ເຜື່ອປາຍ mm/ຂ້າງ<input data-sc-setting="trimMm" type="number" min="0" max="500" step="1" value="5"></label><label>ເສດໃຊ້ຕໍ່ ≥ mm<input data-sc-setting="reuseMm" type="number" min="0" max="100000" step="1" value="300"></label></div><p class="sc-small">ຄ່າເລີ່ມຕົ້ນເປັນພຽງຕົວຢ່າງ. ເຜື່ອປາຍລວມຮອຍຕັດປາຍ; ເຜື່ອຮອຍຕັດທຸກຊິ້ນ. ປັດຄວາມຍາວຊິ້ນຂຶ້ນ mm.</p><div class="sc-grade" data-sc-grades></div><label class="sc-confirm"><input type="checkbox" data-sc-confirm><span>ຢືນຢັນຂະໜາດແຕ່ລະແນວຕາມແບບວັດຈິງ, ຄວາມຍາວເຫຼັກເຕັມ, ສະເປັກ/ເກຣດ ແລະຄ່າຮອຍຕັດ.</span></label><button type="button" class="sc-run" data-sc-run>ສ້າງແຜນຮ່າງຕັດ</button><div data-sc-output role="status" aria-live="polite" style="margin-top:8px"></div>';}
function scSetup(scope){
 const el=scMount(scope);if(!el||el.dataset.scReady)return;
 el.dataset.scReady='true';el.innerHTML=scMarkup(scope);
 el.addEventListener('input',ev=>{
  const t=ev.target,v=scViews[scope];
  if(t.matches('[data-sc-grade]')){const p=v.profiles?.[Number(t.dataset.scGrade)];if(p)v.grades.set(SC.profileId(p),t.value.trim());}
  if(t.matches('[data-sc-grade],[data-sc-setting]')){el.querySelector('[data-sc-confirm]').checked=false;scStatus(scope);}
  if(t.matches('[data-sc-confirm]')&&!t.checked)scStatus(scope);
 });
 el.querySelector('[data-sc-run]').addEventListener('click',()=>scRun(scope));
}
function scMainSource(){
 if(!q)return {supported:false,demo:false,rows:[],key:scIdentity()};
 let rows=F.categories.map(record).filter(r=>r.enabled&&r.len>1e-7);
 // Exact 7-edge ordinary gable readout already exists in Frame Live. It is a
 // presentation subdivision of the same boundary total, never a second takeoff.
 const boundary=rows.find(r=>r.k==='boundary'),parts=boundary?gableBoundaryReadout():null;
 let boundarySplit=false;
 if(parts){
  const split=Object.entries(parts).map(([k,edges])=>{const lineLengths=edges.map(e=>e.length);return {...boundary,k,lineLengths,len:lineLengths.reduce((a,b)=>a+b,0)};});
  if(Math.abs(split.reduce((a,r)=>a+r.len,0)-boundary.len)<Math.max(1e-7,boundary.len*1e-8)){
   rows=rows.filter(r=>r!==boundary).concat(split);boundarySplit=true;
  }
 }
 const supported=spacing('ps')>0&&spacing('rs')>0&&!(q.gross-q.area>.01)&&(!boundary||boundarySplit);
 return {rows,key:scIdentity(),supported,demo,stockM:stockM(),dimensions:q.dimensions,boundarySplit};
}
function scTrussSource(g,e){
 if(!g?.ok||!e?.ok)return {supported:false,demo:false,rows:[],key:scIdentity()};
 return {rows:e.rows.filter(r=>r.count>0).map(r=>({k:r.role,len:r.total,lineLengths:r.lengths,enabled:true,profile:r.profile})),key:scIdentity(),supported:true,demo:$('tr-auto').checked,stockM:stockM(),dimensions:trGet()};
}
function scSignature(src){return JSON.stringify([src.key,src.supported,src.demo,src.stockM,src.dimensions,src.rows.map(r=>[r.k,r.len,r.lineLengths,SC.profileId(r.profile)])]);}
function scStatus(scope,plan=null){
 const el=scMount(scope);if(!el?.dataset.scReady)return;
 const v=scViews[scope],src=v.source||{rows:[],supported:false,demo:false};
 el.querySelector('[data-sc-source]').textContent='ເຫຼັກເຕັມ: '+(Number.isFinite(src.stockM)?src.stockM+' m':'—')+' · '+src.rows.length+' ໝວດແນວ · '+src.rows.reduce((n,r)=>n+(r.lineLengths?.length||0),0)+' ຊິ້ນຕາມແບບ'+(src.boundarySplit?' · ແຍກແນວຂອບຈົ່ວຈາກຍອດເດີມ; ສະເປັກແນວຂອບຕ້ອງກົງທຸກຊິ້ນ':'');
 const note=src.demo?'demo':!src.supported?'unsupported':src.rows.some(r=>!r.profile)?'missingProfile':'unconfirmed';
 el.querySelector('[data-sc-run]').disabled=src.demo||!src.supported||src.rows.some(r=>!r.profile);
 el.querySelector('[data-sc-output]').innerHTML=SCR.render(plan||{ok:false,reason:note},scope==='main'?names:trNames);
}
function scRefresh(scope,src){
 scSetup(scope);const el=scMount(scope);if(!el)return;
 const v=scViews[scope],sig=scSignature(src);
 if(v.sig===sig){v.source=src;return;}
 v.sig=sig;v.source=src;v.grades.clear();
 const found=new Map();for(const r of src.rows)if(r.profile)found.set(SC.profileId(r.profile),r.profile);
 v.profiles=[...found.values()].sort((a,b)=>SC.profileId(a).localeCompare(SC.profileId(b)));
 el.querySelector('[data-sc-grades]').innerHTML=v.profiles.map((p,i)=>'<label>'+spec(p)+' · ເກຣດຈິງ <input data-sc-grade="'+i+'" type="text" maxlength="60" autocomplete="off" placeholder="ເບິ່ງສະຫຼາກເຫຼັກ"></label>').join('');
 el.querySelector('[data-sc-confirm]').checked=false;scStatus(scope);
}
function scReset(scope){
 const v=scViews[scope];if(!v)return;v.sig=null;v.source=null;v.profiles=[];v.grades.clear();
 const el=scMount(scope);if(el?.dataset.scReady){el.querySelector('[data-sc-confirm]').checked=false;el.querySelector('[data-sc-grades]').replaceChildren();scStatus(scope);}
}
function scRun(scope){
 if(scope==='main')scRefresh(scope,scMainSource());
 else {trUpdate(false);if(scViews.truss.source?.key!==scIdentity()){scReset(scope);return;}}
 const el=scMount(scope),v=scViews[scope],src=v.source;
 if(!el?.dataset.scReady||!src)return;
 const settings={stockM:src.stockM};for(const e of el.querySelectorAll('[data-sc-setting]'))settings[e.dataset.scSetting]=e.value.trim()===''?NaN:Number(e.value);
 const rows=src.rows.map(r=>({...r,grade:v.grades.get(SC.profileId(r.profile))||''}));
 const plan=SC.pack(rows,settings,{confirmed:el.querySelector('[data-sc-confirm]').checked,demo:src.demo,supported:src.supported});
 scStatus(scope,plan);
}
// No confirmation is carried to other projects or restored from backups.
for(const id of ['proName','proCustomer','proPhone'])document.getElementById(id)?.addEventListener('input',()=>{scReset('main');scReset('truss');if(q)scRefresh('main',scMainSource());});
