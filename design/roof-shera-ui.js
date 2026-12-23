/* Scope everything to the separate estimator; never access SMART ROOF state. */
(() => {
const $=id=>document.getElementById(id),root=$('roofSheraCalc');
if(!root||root.dataset.initialized)return;
root.dataset.initialized='true';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const num=v=>String(v).trim()===''?NaN:Number(v);
const blankWall=()=>({type:'rect',width:'',a:'',b:'',c:'',peak:'50',s1:'33',s2:'67',openings:[]});
const blankOpening=()=>({x:'0',y:'0',width:'',height:''});
const types={rect:'ຝາສີ່ຫຼ່ຽມ',trap:'ຝາຄາງໝູ',tri:'ຝາສາມຫຼ່ຽມ / ຈົ່ວ',step:'ຝາ 3 ລະດັບ'};
const walls=[blankWall()],trim=[];
let result=null,page=0,currentCurrency='LAK',prices={LAK:['','',''],THB:['','','']};
const priceIds=['rscBoardPrice','rscScrewPrice','rscTrimPrice'];
function field(k,label,v,step='.001',attrs=''){return '<label>'+label+'<input type="number" inputmode="decimal" min="0" step="'+step+'" data-key="'+k+'" '+attrs+' value="'+esc(v)+'"></label>'}
function renderWalls(){
 $('rscWalls').innerHTML=walls.map((w,i)=>'<div class="rsc-card" data-rsc-wall="'+i+'"><div class="rsc-row"><b>ຝາ '+(i+1)+'</b><button type="button" data-wall-delete="'+i+'" class="rsc-danger" '+(walls.length===1?'disabled':'')+'>ລຶບ</button></div>'+
 '<label>ຮູບຊົງ<select data-key="type">'+Object.entries(types).map(([k,v])=>'<option value="'+k+'" '+(w.type===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><div class="rsc-grid">'+
 field('width','ຄວາມຍາວຝາ',w.width)+field('a',w.type==='tri'?'ສູງຈອມ':w.type==='rect'?'ສູງ':'ສູງຊ້າຍ',w.a)+
 (w.type==='trap'||w.type==='step'?field('b',w.type==='step'?'ສູງກາງ':'ສູງຂວາ',w.b):'')+
 (w.type==='tri'?field('peak','ຈອມຢູ່ທີ່ (%)',w.peak,'1'):'')+
 (w.type==='step'?field('c','ສູງຂວາ',w.c)+field('s1','ຈຸດປ່ຽນ 1 (%)',w.s1,'1')+field('s2','ຈຸດປ່ຽນ 2 (%)',w.s2,'1'):'')+'</div>'+
 '<details '+(w.openings.length?'open':'')+'><summary>ປະຕູ / ປ່ອງຢ້ຽມ · '+w.openings.length+'</summary><p class="rsc-hint">x, y ວັດຈາກມຸມລຸ່ມຊ້າຍຂອງຝາ (m)</p>'+
 w.openings.map((q,j)=>'<div class="rsc-divider" data-rsc-opening="'+j+'"><div class="rsc-row"><b>ຊ່ອງ '+(j+1)+'</b><button type="button" class="rsc-danger" data-open-delete="'+j+'">ລຶບ</button></div><div class="rsc-grid">'+field('x','x (ແນວນອນ)',q.x)+field('y','y (ຈາກລຸ່ມ)',q.y)+field('width','ກວ້າງ',q.width)+field('height','ສູງ',q.height)+'</div></div>').join('')+
 '<button type="button" data-open-add '+(w.openings.length>=8?'disabled':'')+'>+ ເພີ່ມຊ່ອງເປີດ</button></details></div>').join('');
 $('rscAddWall').disabled=walls.length>=30;
}
function renderTrim(){
 $('rscTrimRuns').innerHTML=trim.map((r,i)=>'<div data-rsc-trim="'+i+'" class="rsc-divider"><div class="rsc-row"><b>ລາຍການ '+(i+1)+'</b><button type="button" class="rsc-danger" data-trim-delete="'+i+'">ລຶບ</button></div><div class="rsc-grid">'+field('m','ຍາວຕໍ່ຊິ້ນ (m)',r.m)+field('qty','ຈຳນວນຊິ້ນ',r.qty,'1')+'</div></div>').join('');
 $('rscTrimAdd').disabled=trim.length>=30;
}
function invalidate(){
 result=null;updateBoqCard();$('rscResult').replaceChildren();$('rscResult').hidden=true;$('rscCutDetails').hidden=true;$('rscCutDetails').open=false;
 $('rscStatus').className='rsc-hint';$('rscStatus').textContent='ກວດຂະໜາດແລ້ວກົດຄຳນວນໃໝ່';
}
function value(id){return num($(id).value)}
function opt(){
 const w=value('rscW'),l=value('rscL'),t=value('rscT'),lap=value('rscLap'),kerf=value('rscKerf'),stud=value('rscStud'),starter=value('rscStarter'),waste=value('rscWaste');
 return {w,l,t,lap,kerf,stud,starter,waste,reuse:$('rscReuse').checked,stagger:$('rscStagger').checked};
}
function numericWalls(){return walls.map(w=>({...w,width:num(w.width),a:num(w.a),b:num(w.b),c:num(w.c),peak:num(w.peak),s1:num(w.s1),s2:num(w.s2),openings:w.openings.map(q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,num(v)])))}))}
function kpi(label,n){return '<div class="rsc-kpi">'+esc(label)+'<b>'+esc(n)+'</b></div>'}
function wallDiagram(m){
 const X=x=>10+236*x/m.W,Y=y=>132-120*y/m.H;
 const shape=m.p.map(s=>'<polygon points="'+[[X(s[0]),Y(0)],[X(s[1]),Y(0)],[X(s[1]),Y(s[3])],[X(s[0]),Y(s[2])]].map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')+'" fill="#9cccb6" stroke="#22665b" stroke-width="1"/>').join('');
 const holes=m.openings.map(q=>'<rect x="'+X(q.x)+'" y="'+Y(q.y2)+'" width="'+(X(q.x2)-X(q.x))+'" height="'+(Y(q.y)-Y(q.y2))+'" stroke="#14665b" fill="#fff"/>').join('');
 return '<svg class="rsc-diag" viewBox="0 0 256 142" role="img" aria-label="ແປນຝາ ຕາມຂະໜາດ"><title>ຝາ '+(m.wi+1)+'</title>'+shape+holes+'</svg>';
}
function money(n,cur){return fmt(n/(cur==='THB'?100:1),cur==='THB'?2:0)+' '+cur}
function priceData(q){
 const cur=$('rscCurrency').value;
 const lines=[{name:'ໄມ້ຝາ / ແຜ່ນ',qty:q.wall?.total||0,price:$(priceIds[0]).value},{name:'ສະກູ / ຕົວ (ປະມານ)',qty:q.screws,price:$(priceIds[1]).value},{name:'ໄມ້ບົວ / ແຜ່ນ',qty:q.trim?.total||0,price:$(priceIds[2]).value}];
 return {cur,bo:RoofSheraTrim.priceRows(lines,cur)};
}
function updateBoqCard(){const box=$('rscBoqSummary');if(!box)return;box.replaceChildren();if(!result){box.textContent='SHERA: ຍັງບໍ່ມີຜົນຄຳນວນ ຫຼື ກະລຸນາຄຳນວນໃໝ່';return;}const {cur,bo}=priceData(result);box.innerHTML=bo.rows.map(r=>'<div style="padding:5px 0;border-bottom:1px solid #dbe9e4"><strong>'+esc(r.name)+' · '+fmt(r.qty)+'</strong><div>'+((r.unit===null)?'ຍັງຂາດລາຄາ':money(r.line,cur))+'</div><div class="no-print" data-oc-boq="'+(r.name.includes('ສະກູ')?'sheraScrew':r.name.includes('ໄມ້ບົວ')?'sheraTrim':'sheraWall')+'"></div></div>').join('')+'<p style="margin-top:8px;font-weight:bold;color:'+(bo.missing?'#92400e':'#07665c')+'">'+(bo.missing?'ຂາດລາຄາ '+bo.missing+' ລາຍການ · ຍອດບາງສ່ວນ '+money(bo.subtotal,cur):'ລວມ SHERA '+money(bo.total,cur))+'</p>'; }
function renderPrice(q){const {cur,bo}=priceData(q);
 return '<div class="rsc-card"><b>BOQ SHERA · '+esc(cur)+' (ແຍກຈາກຫຼັງຄາ)</b>'+bo.rows.map(r=>'<div class="rsc-divider"><strong>'+esc(r.name)+' · '+fmt(r.qty)+'</strong><div>'+((r.unit===null)?'ຍັງຂາດລາຄາ':money(r.unit,cur)+' × '+fmt(r.qty)+' = '+money(r.line,cur))+'</div><div class="no-print" data-oc-boq="'+(r.name.includes('ສະກູ')?'sheraScrew':r.name.includes('ໄມ້ບົວ')?'sheraTrim':'sheraWall')+'"></div></div>').join('')+
 (bo.missing?'<div class="rsc-warning">ຍັງຂາດ '+bo.missing+' ລາຍການ · ຍອດສະເພາະທີ່ປ້ອນລາຄາ '+money(bo.subtotal,cur)+' · ບໍ່ແມ່ນລາຄາລວມ</div>':'<div class="rsc-kpi">ລວມ SHERA ສະເພາະລາຍການຂ້າງເທິງ<b>'+money(bo.total,cur)+'</b></div>')+'</div>';
}
function render(){
 const q=result,r=q.wall,t=q.trim,o=q.opt;
 $('rscResult').innerHTML=(r?'<h3 style="font-weight:800;color:#07665c;margin-top:12px">ຜົນຄຳນວນໄມ້ຝາ SHERA</h3><div class="rsc-grid">'+
 kpi('ພື້ນທີ່ລວມ',fmt(r.grossArea,2)+' m²')+kpi('ຫັກຊ່ອງເປີດ',fmt(r.openArea,2)+' m²')+
 kpi('ພື້ນທີ່ສຸດທິ',fmt(r.area,2)+' m²')+kpi('ໜ້າປູຫຼັງຊ້ອນ',fmt(o.w-o.lap)+' mm')+
 kpi('ແຖວ / ຊິ້ນຕັດ',fmt(r.rows)+' / '+fmt(r.pieces.length))+kpi('ໄມ້ຮອງລຸ່ມ',fmt(r.starterPieces)+' ຊິ້ນ')+
 kpi('ແຜ່ນຕາມແຜນຕັດ',fmt(r.bins.length))+kpi('ສຳຮອງ',fmt(r.reserve)+' ແຜ່ນ')+
 kpi('ໄມ້ຝາທີ່ຄວນຊື້',fmt(r.total)+' ແຜ່ນ')+kpi('ສະກູ (ປະມານ)',fmt(q.screws))+
 '</div><p class="rsc-hint">ຂະໜາດ '+o.t+' × '+o.w+' × '+o.l+' mm · ຊ້ອນ '+o.lap+' mm · ໃຊ້ຄວາມຍາວ '+fmt(r.util,1)+'% · ເສດເຕັມໜ້າກວ້າງ '+fmt(r.left/1000,2)+' m · ຮອຍຕັດ '+fmt(r.loss)+' mm · ເສດຕັດສະຫຼຽງ/ຜ່າ '+fmt(r.trimArea,2)+' m²</p>'+
 (o.lap!==25?'<div class="rsc-warning">ຊ້ອນທັບບໍ່ກົງຄ່າແນະນຳ 25 mm ຂອງໄມ້ຝາ; ກວດຄູ່ມືຮຸ່ນຈິງ.</div>':'')+
 '<div class="rsc-warning">ກວດກັບຊ່າງ: '+fmt(r.reviewedPieces)+' ຊິ້ນມີຈຸດຕ້ອງກວດ · '+fmt(r.openingReview)+' ຊິ້ນກວດຊ່ອງເປີດ · ປາຍນອກແນວໂຄງ '+fmt(r.extraEnds)+' · ຮອຍຕໍ່ຊ້ຳແນວ '+fmt(r.jointReview)+'; ຈຸດສະກູເປັນປະມານການ. ຊິ້ນທີ່ຕັດຊ່ອງເປີດບາງສ່ວນຍັງຄິດໄມ້ເຕັມ.</div>'+
 '<details class="rsc-card"><summary>ສະຫຼຸບຕາມຝາ '+r.models.length+' ຝາ</summary>'+r.models.map(m=>'<div class="rsc-divider"><b>ຝາ '+(m.wi+1)+' · '+esc(types[walls[m.wi].type])+'</b>'+wallDiagram(m)+'<p class="rsc-hint">'+fmt(m.area,2)+' m² · '+fmt(m.N)+' ແຖວ · '+fmt(m.pieces.length)+' ຊິ້ນ · ຊ່ອງເປີດ '+fmt(m.openArea,2)+' m²</p></div>').join('')+'</details>':'')+
 (t?'<div class="rsc-card"><b>ໄມ້ບົວ · ຄຳນວນແຍກ</b><div class="rsc-grid">'+kpi('ຄວາມຍາວຕັດ',fmt(t.length/1000,2)+' m')+kpi('ແຜ່ນຕາມແຜນຕັດ',fmt(t.bins.length)+' ແຜ່ນ')+kpi('ສຳຮອງ',fmt(t.reserve)+' ແຜ່ນ')+kpi('ແຜ່ນບົວທີ່ຄວນຊື້',fmt(t.total)+' ແຜ່ນ')+'</div><p class="rsc-hint">ເສດໄມ້ບົວ '+fmt(t.left/1000,2)+' m · ຮອຍຕັດ '+fmt(t.loss)+' mm · ບໍ່ລວມເສດຝາ </p></div>':'')+
 renderPrice(q);
 $('rscResult').hidden=false;updateBoqCard();$('rscCutDetails').hidden=!r;page=0;if(r)drawCuts();
}
function drawCuts(){
 if(!result?.wall)return;
 const bins=result.wall.bins,limit=15,last=Math.ceil(bins.length/limit);
 page=Math.max(0,Math.min(page,last-1));$('rscPage').textContent=(page+1)+' / '+last;
 $('rscPrev').disabled=page===0;$('rscNext').disabled=page>=last-1;
 $('rscCuts').innerHTML=bins.slice(page*limit,page*limit+limit).map(b=>'<div class="rsc-bin"><strong>#'+b.id+' · ເສດ '+b.remaining+' mm · ຮອຍຕັດ '+b.loss+' mm</strong>'+b.cuts.map(p=>'<div>ຝາ '+(p.wi+1)+' · '+(p.starter?'ຮອງລຸ່ມ':'ແຖວ '+p.row)+' · ຊິ້ນ #'+p.id+' — '+p.len+' mm<br><small>x '+p.x+' · y '+p.y+' mm · ຂອບ: '+p.trace.map(t=>t.join(',')).join(' → ')+(p.notches.length?' · ຊ່ອງຕັດ: '+p.notches.map(q=>'x'+q.x+' y'+q.y+' '+q.w+'×'+q.h+' mm').join('; '):'')+(p.review?' · ⚠ ກວດຈຸດຕໍ່/ໂຄງຮັບ':'')+'</small></div>').join('')+'</div>').join('');
}
function calculate(){
 invalidate();
 try{
  const o=opt(),screw=value('rscScrew');
  const includeWall=$('rscIncludeWall').checked;
  if(includeWall&&(!Number.isInteger(screw)||screw<1||screw>10))throw Error('ສະກູຕໍ່ຈຸດ 1–10');
  const r=includeWall?SHERA.calc(numericWalls(),o):null;
  const t=trim.length?RoofSheraTrim.calc(trim.map(q=>({m:num(q.m),qty:num(q.qty)})),{length:value('rscTrimL'),kerf:o.kerf,waste:o.waste,reuse:$('rscTrimReuse').checked}):null;
  if(!r&&!t)throw Error('ເລືອກໄມ້ຝາ ຫຼື ປ້ອນໄມ້ບົວກ່ອນ');
  result={wall:r,trim:t,opt:o,screws:r?SHERA.qtyWithReserve(r.fix*screw,o.waste):0};
  render();$('rscStatus').textContent='ຄຳນວນແລ້ວ · ຜົນນີ້ແຍກຈາກຫຼັງຄາ';
 }catch(e){invalidate();$('rscStatus').className='rsc-error';$('rscStatus').textContent=e.message;}
}
root.addEventListener('input',e=>{
 e.stopPropagation();
 if(e.target.id==='rscJson'||e.target.id==='rscFile')return;
 const el=e.target,key=el.dataset.key,w=el.closest('[data-rsc-wall]'),q=el.closest('[data-rsc-opening]'),t=el.closest('[data-rsc-trim]');
 if(key&&w){const wall=walls[Number(w.dataset.rscWall)];if(q)wall.openings[Number(q.dataset.rscOpening)][key]=el.value;else wall[key]=el.value}
 if(key&&t)trim[Number(t.dataset.rscTrim)][key]=el.value;
 invalidate();
});
root.addEventListener('change',e=>{
 e.stopPropagation();const el=e.target;if(el.id==='rscFile'||el.id==='rscJson')return;
 if(el.id==='rscIncludeWall')$('rscWallMeasurements').hidden=!el.checked;
 if(el.id==='rscPreset'){
  const i=el.value;
  $('rscCustom').hidden=i!=='custom';
  if(i!=='custom'){const p=SHERA.presets[Number(i)];$('rscT').value=p.t;$('rscW').value=p.w;$('rscL').value=p.l}
 }
 if(el.id==='rscCurrency'){
  prices[currentCurrency]=priceIds.map(id=>$(id).value);
  currentCurrency=el.value;
  priceIds.forEach((id,i)=>{$(id).value=prices[currentCurrency][i];$(id).step=currentCurrency==='THB'?'.01':'1'});
 }
 if(el.dataset.key==='type'){const w=el.closest('[data-rsc-wall]');if(w){walls[Number(w.dataset.rscWall)].type=el.value;renderWalls()}}
 invalidate();
});
function backupStatus(msg,error=false){$('rscBackupStatus').textContent=msg;$('rscBackupStatus').className=error?'rsc-error':'rsc-hint'}
const DRAFT='smartroof.shera.draft.v1';
function savePayload(){
 prices[currentCurrency]=priceIds.map(id=>$(id).value);
 const includeWall=$('rscIncludeWall').checked;
 return RoofSheraProject.pack({includeWall,opt:opt(),screw:value('rscScrew'),trimL:value('rscTrimL'),trimReuse:$('rscTrimReuse').checked,walls:includeWall?numericWalls():[],trim:trim.map(q=>({m:num(q.m),qty:num(q.qty)})),currency:currentCurrency,prices});
}
function restorePayload(raw){
 const p=RoofSheraProject.parse(raw).data;
 if(!confirm('ກູ້ຄືນແທນ Draft SHERA ປັດຈຸບັນ? BOQ ຫຼັງຄາບໍ່ປ່ຽນ.')){backupStatus('ຍົກເລີກ · ຂໍ້ມູນເດີມ');return false}
 walls.splice(0,walls.length,...(p.walls.length?p.walls:[blankWall()]));
 trim.splice(0,trim.length,...p.trim);
 $('rscIncludeWall').checked=p.includeWall;$('rscWallMeasurements').hidden=!p.includeWall;
 const o=p.opt;
 for(const [id,key] of Object.entries({rscW:'w',rscL:'l',rscT:'t',rscLap:'lap',rscWaste:'waste',rscKerf:'kerf',rscStud:'stud',rscStarter:'starter'}))$(id).value=o[key];
 $('rscReuse').checked=o.reuse;$('rscStagger').checked=o.stagger;$('rscScrew').value=p.screw;$('rscTrimL').value=p.trimL;$('rscTrimReuse').checked=p.trimReuse;
 const preset=SHERA.presets.findIndex(x=>x.w===o.w&&x.l===o.l&&x.t===o.t);$('rscPreset').value=preset<0?'custom':String(preset);$('rscCustom').hidden=preset>=0;
 prices=p.prices;currentCurrency=p.currency;$('rscCurrency').value=currentCurrency;priceIds.forEach((id,i)=>{$(id).value=prices[currentCurrency][i];$(id).step=currentCurrency==='THB'?'.01':'1'});
 renderWalls();renderTrim();calculate();backupStatus('ກູ້ຄືນ SHERA ສຳເລັດ');return true;
}
const nativeRoof=location.hostname==='smartroof.local'&&location.protocol==='https:';
if(nativeRoof)$('rscImportFile').hidden=true; // Existing Android WebView lacks a file chooser; use portable text or local draft.
$('rscFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{if(file.size>RoofSheraProject.LIMIT)throw Error('JSON > 128 KB');restorePayload(await file.text())}catch(e){backupStatus(e.message,true)}
});
function backupAction(id){
 try{
  if(id==='rscSaveDraft'){const raw=savePayload();if(localStorage.getItem(DRAFT)!==null&&!confirm('ບັນທຶກທັບ Draft SHERA ເກົ່າ?'))return;localStorage.setItem(DRAFT,raw);backupStatus('ບັນທຶກ Draft SHERA ສຳເລັດ · ສະເພາະເຄື່ອງນີ້')}
  else if(id==='rscRestoreDraft'){const raw=localStorage.getItem(DRAFT);if(!raw)throw Error('ຍັງບໍ່ມີ Draft SHERA');restorePayload(raw)}
  else if(id==='rscImportText')restorePayload($('rscJson').value);
  else if(id==='rscImportFile')$('rscFile').click();
  else if(id==='rscExportJson'){
   const raw=savePayload();$('rscJson').value=raw;$('rscJson').focus();$('rscJson').select();
   if(!nativeRoof){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download='SMART_ROOF_SHERA_Draft.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
   backupStatus(nativeRoof?'JSON ພ້ອມແລ້ວ · ຄັດລອກເກັບໄວ້ ຫຼື ວາງໃນເຄື່ອງໃໝ່':'JSON ພ້ອມແລ້ວ · ກວດ Downloads ຫຼື ຄັດລອກຈາກຊ່ອງຂ້າງເທິງ');
  }
 }catch(e){backupStatus(e.message||'ບໍ່ສາມາດກູ້ຄືນ/ບັນທຶກ',true)}
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();
 if(b.id==='rscCalculate')return calculate();
 if(['rscSaveDraft','rscRestoreDraft','rscExportJson','rscImportFile','rscImportText'].includes(b.id))return backupAction(b.id);
 if(b.id==='rscPrev'){page--;return drawCuts()}if(b.id==='rscNext'){page++;return drawCuts()}
 if(b.id==='rscAddWall'&&walls.length<30){walls.push(blankWall());renderWalls()}
 else if(b.hasAttribute('data-wall-delete')&&walls.length>1){walls.splice(Number(b.dataset.wallDelete),1);renderWalls()}
 else if(b.hasAttribute('data-open-add')||b.hasAttribute('data-open-delete')){
  const wall=walls[Number(b.closest('[data-rsc-wall]').dataset.rscWall)];
  if(b.hasAttribute('data-open-add')&&wall.openings.length<8)wall.openings.push(blankOpening());else if(b.hasAttribute('data-open-delete'))wall.openings.splice(Number(b.dataset.openDelete),1);
  renderWalls();
 }
 else if(b.id==='rscTrimAdd'&&trim.length<30){trim.push({m:'',qty:'1'});renderTrim()}
 else if(b.hasAttribute('data-trim-delete')){trim.splice(Number(b.dataset.trimDelete),1);renderTrim()}
 else return;
 invalidate();
});
$('roofSheraCalcLaunch')?.addEventListener('click',e=>{e.stopPropagation();root.open=true;root.scrollIntoView({block:'start'});});
$('rscBoqOpen')?.addEventListener('click',e=>{e.stopPropagation();if(typeof switchMobileTab==='function')switchMobileTab('studio');root.open=true;root.scrollIntoView({block:'start'});});
renderWalls();renderTrim();updateBoqCard();
})();
