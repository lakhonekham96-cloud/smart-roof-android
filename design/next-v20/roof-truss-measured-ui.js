/* runs within the existing frame module closure, after frame initialization */
const tr=SmartRoofMeasuredTruss, trFields=['span','rise','depth','frames','panels','pattern'];
const trNames={bottom:'ເຫຼັກຄານລຸ່ມ',post:'ເຫຼັກຄ້ຳຕັ້ງ',web:'ເຫຼັກຄ້ຳສະຫຼຽງ'};
const trColors={bottom:'#126981',post:'#4e7387',web:'#ab4c24',top:'#aebac3'};
let trFace=false,trSelected='',trOwner=null;
const trIdentity=()=>JSON.stringify([state.shape,...['proName','proCustomer','proPhone'].map(id=>document.getElementById(id)?.value.trim()||'')]);
const trGet=()=>Object.fromEntries(trFields.map(k=>[k,$('tr-'+k).value]));
$('tr-profiles').innerHTML=tr.roles.map(k=>'<article style="background:white;border:1px solid #c1d3da;padding:8px;border-radius:9px"><div style="font-weight:800;color:'+trColors[k]+'">'+trNames[k]+'</div><label>ສະເປັກ<select id="rf-tr-profile-'+k+'">'+categoryOptions+F.cat.map(option).join('')+'</select></label><label>LAK/kg<input id="rf-tr-rate-'+k+'" type="number" min="0" step="1" placeholder="ລໍລາຄາ"></label></article>').join('');
function trSnapshot(){
 if(trOwner!==null&&trOwner!==trIdentity())return null;
 return {fields:trGet(),profile:Object.fromEntries(tr.roles.map(k=>[k,$('tr-profile-'+k).value])),rate:Object.fromEntries(tr.roles.map(k=>[k,$('tr-rate-'+k).value])),owner:trIdentity()};
}
function trReset(){for(const k of trFields)$('tr-'+k).value='';for(const k of tr.roles){$('tr-profile-'+k).value='';$('tr-rate-'+k).value=''}trOwner=null;trSelected='';trUpdate(false)}
function trRestore(d){if(!d||d.owner!==trIdentity())return;for(const k of trFields)if(typeof d.fields?.[k]==='string')$('tr-'+k).value=d.fields[k].slice(0,24);for(const k of tr.roles){if(F.cat.some(p=>p.key===d.profile?.[k]))$('tr-profile-'+k).value=d.profile[k];if(typeof d.rate?.[k]==='string')$('tr-rate-'+k).value=d.rate[k].slice(0,16)}trOwner=trIdentity();trUpdate(false)}
function trDraw(g){
 const canvas=$('tr-canvas');if(!canvas.clientWidth)return;
 const w=canvas.clientWidth,h=canvas.clientHeight,dp=Math.min(2,devicePixelRatio||1);canvas.width=w*dp;canvas.height=h*dp;
 const cc=canvas.getContext('2d');cc.scale(dp,dp);cc.fillStyle='#f8fbfc';cc.fillRect(0,0,w,h);
 if(!g?.ok){cc.textAlign='center';cc.font='12px sans-serif';cc.fillStyle='#587381';cc.fillText('ລໍຂະໜາດຕາມແບບ',w/2,h/2);return}
 const all=[...g.guides,...g.members].filter(m=>!trFace||m.frame===0);
 const raw=p=>trFace?[p[0],-p[1]]:[p[0]*.88-p[2]*.47,-p[1]+p[2]*.27+p[0]*.14];
 const pp=all.flatMap(m=>[raw(m.a),raw(m.b)]),mn=[Math.min(...pp.map(x=>x[0])),Math.min(...pp.map(x=>x[1]))],mx=[Math.max(...pp.map(x=>x[0])),Math.max(...pp.map(x=>x[1]))],sc=Math.min((w-28)/Math.max(1e-5,mx[0]-mn[0]),(h-55)/Math.max(1e-5,mx[1]-mn[1]));
 const project=p=>raw(p).map((v,i)=>v*sc+(i===0?w/2:h/2+4)-(mn[i]+mx[i])*sc/2);
 for(const m of all){const a=project(m.a),b=project(m.b);cc.strokeStyle=m.role==='top'?trColors.top:m.role===trSelected?'#e34f32':trColors[m.role];cc.lineWidth=m.role==='top'?1.5:m.role===trSelected?3:2;cc.setLineDash(m.role==='top'?[5,4]:[]);cc.beginPath();cc.moveTo(...a);cc.lineTo(...b);cc.stroke()}
 cc.setLineDash([]);cc.font='bold 11px sans-serif';cc.fillStyle='#345468';cc.textAlign='center';cc.fillText(g.span.toFixed(2)+' m × '+g.rise.toFixed(2)+' m  ·  '+g.frames+' ຊຸດ',w/2,14);cc.fillStyle='#923e2b';cc.font='10px sans-serif';cc.fillText('DRAFT · SUPPLEMENTAL GEOMETRY',w/2,h-8);
}
function trUpdate(edit=true){
 const x=trGet(),has=Object.values(x).some(Boolean)||tr.roles.some(k=>$('tr-profile-'+k).value||$('tr-rate-'+k).value);
 if(edit&&has&&trOwner===null)trOwner=trIdentity();
 if(trOwner!==null&&trOwner!==trIdentity()){
  $('tr-results').textContent='ຂໍ້ມູນຄົນລະໂຄງການ · ລ້າງຄ່າໂຄງເຫຼັກກ່ອນປ່ຽນງານ';$('tr-stock').textContent='—';trDraw(null);return
 }
 const g=tr.build({...Object.fromEntries(trFields.filter(k=>k!=='pattern').map(k=>[k,x[k].trim()===''?NaN:Number(x[k])])),pattern:x.pattern});trDraw(g);
 if(!g.ok){$('tr-results').textContent='ລໍຂະໜາດຄົບ ແລະແນວຕາມແບບຈິງ';$('tr-stock').textContent='—';return}
 const profiles=Object.fromEntries(tr.roles.map(k=>[k,F.cat.find(p=>p.key===$('tr-profile-'+k).value)])),e=tr.estimate(g,profiles,stockM(),SmartRoofStockVisual.cut);
 if(!e.ok){$('tr-results').textContent='ກວດຄວາມຍາວເຫຼັກ/ເສັ້ນ';$('tr-stock').textContent='—';return}
 $('tr-results').innerHTML=e.rows.map(r=>'<button type="button" data-tr-role="'+r.role+'" aria-pressed="'+(trSelected===r.role)+'" style="width:100%;text-align:left;margin:4px 0;border-left:5px solid '+trColors[r.role]+'">'+trNames[r.role]+' · '+r.count+' ຊິ້ນ · '+fmt(r.total)+' m · '+(r.kg===null?'ລໍສະເປັກ':fmt(r.kg)+' kg')+'</button>').join('');
 let cost=0,all=true;
 const groupHtml=e.purchase.map(p=>{const rates=p.roles.map(k=>{const v=$('tr-rate-'+k).value.trim();return v!==''&&Number.isFinite(Number(v))&&Number(v)>0?Number(v):null}),rate=rates.every(v=>v!==null&&v===rates[0])?rates[0]:null,amount=p.kg!==null&&rate!==null?p.kg*rate:null;
 if(amount===null)all=false;else cost+=Math.round(amount);
 return '<div style="margin:5px 0"><b>'+esc(p.profile.kind+' '+p.profile.size+' × '+p.profile.t+' mm')+'</b><br>'+fmt(p.total)+' m · '+(p.plan.count===null?'ລໍກວດແຜນຕັດ ('+p.plan.overlong+' ແນວຍາວເກີນ) / ບໍ່ຄິດຮອຍຕໍ່':p.plan.count+' ເສັ້ນ · '+fmt(p.kg)+' kg')+' · '+(amount===null?'ລໍລາຄາ/ແຜນຕັດ':fmt(Math.round(amount),0)+' LAK')+'</div>'}).join('');
 $('tr-stock').innerHTML='<b>ນ້ຳໜັກຕາມແບບ: '+(e.netKg===null?'ລໍສະເປັກ':fmt(e.netKg)+' kg · '+fmt(e.netKg*9.80665/1000)+' kN')+'</b><br>ເຫຼັກຊື້ເຕັມເສັ້ນ: '+(e.wholeKg===null?'ລໍຂໍ້ມູນ':fmt(e.wholeKg)+' kg')+groupHtml+'<b>ລາຄາເຕັມເສັ້ນ: '+(e.pending||!all||!e.purchase.length?'ລໍຂໍ້ມູນ':fmt(cost,0)+' LAK')+'</b>';
}
$('truss').addEventListener('input',()=>trUpdate());
$('truss').addEventListener('change',()=>trUpdate());
$('tr-clear').onclick=()=>{if(confirm('ລ້າງສະເພາະຂໍ້ມູນໂຄງຖັກນີ້?'))trReset()};
$('tr-iso').onclick=()=>{trFace=false;$('tr-iso').setAttribute('aria-pressed','true');$('tr-face').setAttribute('aria-pressed','false');trUpdate(false)};
$('tr-face').onclick=()=>{trFace=true;$('tr-iso').setAttribute('aria-pressed','false');$('tr-face').setAttribute('aria-pressed','true');trUpdate(false)};
$('tr-results').onclick=e=>{const x=e.target.closest('[data-tr-role]');if(x){trSelected=trSelected===x.dataset.trRole?'':x.dataset.trRole;trUpdate(false)}};
$('truss').addEventListener('toggle',()=>trUpdate(false));new ResizeObserver(()=>trUpdate(false)).observe($('tr-canvas'));
$('stock-m').addEventListener('input',()=>trUpdate(false));
for(const id of ['proName','proCustomer','proPhone'])document.getElementById(id)?.addEventListener('input',()=>trUpdate(false));
