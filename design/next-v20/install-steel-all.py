from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b,1)
once('<div id="rf-board-rows"></div><p class="rf-caption">','''<div id="rf-board-rows"></div>
<h4 class="rf-board-subhead" style="margin-top:12px;color:white">ໂຄງຖັກລຸ່ມ · ແຍກຍອດ</h4>
<div id="rf-board-truss-spacing" class="rf-caption"></div><div id="rf-board-truss"></div><p class="rf-caption">''')
a=s.index("function renderSummaryBoard(){");b=s.index("function boardStockNote()",a)
s=s[:a]+'''function gableBoundaryReadout(){
 if(!['gable','modern_gable'].includes(state.shape)||q.edges.length!==7||q.edges.some(e=>e.k!=='boundary'))return null;
 const lo=Math.min(...q.edges.flatMap(e=>[e.a[1],e.b[1]])),hi=Math.max(...q.edges.flatMap(e=>[e.a[1],e.b[1]])),near=(a,b)=>Math.abs(a-b)<1e-5;
 const v={ridge:[],eave:[],verge:[]};
 if(hi-lo<1e-5)return null;
 for(const e of q.edges){
   if(near(e.a[1],hi)&&near(e.b[1],hi)&&e.labels.length===2)v.ridge.push(e);
   else if(near(e.a[1],lo)&&near(e.b[1],lo)&&e.labels.length===1)v.eave.push(e);
   else if((near(e.a[1],lo)&&near(e.b[1],hi)||near(e.b[1],lo)&&near(e.a[1],hi))&&e.labels.length===1)v.verge.push(e);
   else return null;
 }
 return v.ridge.length===1&&v.eave.length===2&&v.verge.length===4?v:null;
}
function renderSummaryBoard(){
 if(!q)return;
 const breakdown=gableBoundaryReadout(),unknownBoundary=q.quantities.boundary>1e-7&&!breakdown;
 $('board-rows').innerHTML=F.categories.map(record).map(r=>{
  const subEdges=breakdown?.[r.k];
  if(subEdges){const len=subEdges.reduce((s,e)=>s+e.length,0),m=stockM(),valid=Number.isFinite(m)&&m>0&&m<=100;return '<div class="rf-board-row" data-role="'+r.k+'"><div class="rf-board-role" style="color:'+colors[r.k]+'">'+locationIcon(['boundary'])+'<span>'+esc(names[r.k])+'</span></div><div class="rf-board-spec"><small>ຍ່ອຍຈາກແນວຂອບ · ບໍ່ນັບຊ້ຳ</small><small>'+fmt(len)+' m · '+subEdges.length+' ແນວ</small><small>'+spec(record('boundary').profile)+'</small></div><div class="rf-board-num">'+(valid?'≥'+minimum(len,m)+' ເສັ້ນ':'ລໍຂະໜາດເຫຼັກ')+'<small>ຂັ້ນຕ່ຳຍ່ອຍ</small></div></div>';}
  const chosen=r.profile,valid=Number.isFinite(stockM())&&stockM()>0&&stockM()<=100,guide=['purlin','rafter'].includes(r.k),present=r.enabled&&r.len>1e-7;
  const plan=present&&chosen&&valid?SV.cut(r.lineLengths,stockM(),r.len):null;
  const main=present&&valid?(plan&&plan.count!==null?plan.count+' ເສັ້ນ':'≥'+minimum(r.len,stockM())+' ເສັ້ນ'):(guide&&!r.enabled?'ລໍໄລຍະ':unknownBoundary&&!guide&&r.k!=='boundary'?'ລໍແຍກແນວ':'ບໍ່ມີ');
  const sub=present?(plan?(plan.count!==null?'ປະເມີນ':'ລໍກວດຮອຍຕໍ່'):'ຂັ້ນຕ່ຳ / ລໍສະເປັກ'):(guide&&!r.enabled?'ຍັງບໍ່ຄິດໄລ່':unknownBoundary&&!guide&&r.k!=='boundary'?'ແນວຂອບຍັງບໍ່ຈັດໝວດ':'ບໍ່ມີແນວໃນແບບນີ້');
  const gap=guide?(r.enabled?' · ໄລຍະ '+fmt(spacing(r.k==='purlin'?'ps':'rs'),2)+' m'+(exampleFields.has(r.k==='purlin'?'ps':'rs')?' (DEMO)':''):' · ລໍໄລຍະ'):'';
  return '<div class="rf-board-row" data-role="'+r.k+'"><div class="rf-board-role" style="color:'+colors[r.k]+'">'+locationIcon([r.k])+'<span>'+esc(names[r.k])+'</span></div><div class="rf-board-spec">'+(present?spec(chosen):'—')+'<small>'+(present?standard(chosen):'')+'</small><small>'+(present?fmt(r.len)+' m · '+r.runs+' ແນວ':guide&&!r.enabled?'ລໍຂໍ້ມູນ':unknownBoundary&&!guide&&r.k!=='boundary'?'ຍັງບໍ່ແຍກ':'0 m')+gap+'</small>'+(present&&r.kg!==null?'<small>'+fmt(r.kg)+' kg · '+(r.amount===null?'ລໍລາຄາ':fmt(r.amount,0)+' LAK ຕາມແນວ')+'</small>':'')+'</div><div class="rf-board-num">'+esc(main)+'<small>'+sub+'</small></div></div>';
 }).join('');
 $('board-meta').innerHTML=boardMeta();
}
''' + s[b:]
once("function trUpdate(edit=true){",'''function renderTrussBoard(g,e){
 $('board-truss-spacing').textContent=e&&g?$('tr-spacing').textContent+' · '+($('tr-auto').checked?'ແບບຈຳລອງ, ບໍ່ລວມ BOQ ໂຄງຫຼັກ':'ຍອດແຍກ, ບໍ່ບວກ BOQ ໂຄງຫຼັກ'):'ລໍແບບໂຄງຖັກທີ່ກົງກັນ';
 $('board-truss').innerHTML=tr.roles.map(k=>{
  const r=e?.rows.find(x=>x.role===k),present=r&&r.count>0;
  const pic=present&&r.profile?steelIcon(r.profile):steelIcon(null);
  return '<div class="rf-board-row" data-truss-role="'+k+'"><div class="rf-board-role" style="color:'+trColors[k]+'">'+pic+'<span>'+trNames[k]+'</span></div><div class="rf-board-spec">'+(present?spec(r.profile):r?'ບໍ່ມີໃນແບບນີ້':'ລໍແບບ')+'<small>'+(r?fmt(r.total)+' m · '+r.count+' ຊິ້ນ':'ຍັງບໍ່ຄິດໄລ່')+'</small>'+(present&&r.kg!==null?'<small>'+fmt(r.kg)+' kg</small>':'')+'</div><div class="rf-board-num">'+(present?'≥'+minimum(r.total,stockM())+' ເສັ້ນ':r?'ບໍ່ມີ':'ລໍຂໍ້ມູນ')+'<small>ຂັ້ນຕ່ຳ</small></div></div>';
 }).join('');
}
function trUpdate(edit=true){''')
once(" trAutoFill();$('tr-spacing').textContent='ລໍຂະໜາດ';"," trAutoFill();$('tr-spacing').textContent='ລໍຂະໜາດ';renderTrussBoard(null,null);")
once(" $('tr-results').innerHTML=e.rows.map", " renderTrussBoard(g,e);\n $('tr-results').innerHTML=e.rows.map")
once("$('board-rows').textContent='—';$('board-meta')", "$('board-rows').textContent='—';renderTrussBoard(null,null);$('board-meta')")
p.write_text(s)
