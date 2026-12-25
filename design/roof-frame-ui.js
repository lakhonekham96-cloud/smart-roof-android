/* Independent preliminary roof-frame quantity module. No structural sizing or procurement certification. */
(function(){
"use strict";
const F=SmartRoofFrame,$=id=>document.getElementById('rf-'+id);
const names={ridge:'ສັນຫຼັງຄາ',hip:'ຕະເຂ້ນອກ',valley:'ຮ່ອງຕະເຂ້',eave:'ຊາຍຄາ',verge:'ຂອບຈົ່ວ',flashing:'ແນວຮອຍຕໍ່',highEdge:'ຂອບສູງ',boundary:'ແນວຂອບຕາມແບບ (ຍັງບໍ່ແຍກ)',purlin:'ແປ (ແນວຈຳລອງ)',rafter:'ຈັນທັນ (ແນວຈຳລອງ)'};
const colors={ridge:'#b45309',hip:'#9e2d2d',valley:'#7c3aed',eave:'#176d8b',verge:'#1e40af',flashing:'#795648',highEdge:'#9a3412',boundary:'#34536b',purlin:'#0c8c7e',rafter:'#64748b'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const note='ສະບັບຮ່າງ: ແນວຮູບຈຳລອງ 3D ບໍ່ແມ່ນແບບຕັດເຫຼັກ ຫຼື ແບບວິສະວະກຳ. ກວດວັດໜ້າງານ, ນ້ຳໜັກຮັບແຮງ, ຈຸດຮອງຮັບ, ການຕໍ່ ແລະເບີເຫຼັກກັບວິສະວະກອນ. ບໍ່ລວມຄານ, ໂຄງຖັກ, ຄ້ຳຍັນ, ເສດຕັດ, ນັອດ/ການເຊື່ອມ, ແຮງງານ.';
let snap=null,q=null,priorShape=null,theta=.58,phi=.8,zoom=1,selected=null,demo=false,exampleFields=new Set(),hit=[],skin=true,pts=new Map(),lastDist=0,moving=false;
const c=$('canvas'),ctx=c.getContext('2d'),spacing=k=>$(k).value.trim()===''?0:Number($(k).value);
const option=p=>'<option value="'+esc(p.key)+'">'+esc(p.kind+' '+p.size+' × '+p.t+' mm · '+p.kg+' kg/m · '+(p.standard||'PAP 2025/26 quick'))+'</option>';
const legacy=new Set(F.oldKeys),preferred=F.cat.filter(p=>p.kind===F.mainReference.kind&&p.size===F.mainReference.size),first=[...preferred,...F.cat.filter(p=>legacy.has(p.key)&&!preferred.some(v=>v.key===p.key))];
const categoryOptions='<option value="">— ເລືອກສະເປັກ —</option>';
$('rows').innerHTML=F.categories.map(k=>'<article id="rf-row-'+k+'"><h4 style="color:'+colors[k]+'">'+names[k]+'</h4><b id="rf-length-'+k+'">—</b><small id="rf-runs-'+k+'"></small><label>ເບີເຫຼັກ<select id="rf-profile-'+k+'">'+categoryOptions+first.map(option).join('')+'</select></label><small id="rf-source-'+k+'"></small><label>LAK/kg<input id="rf-price-'+k+'" type="number" min="0" step="1" placeholder="ລໍລາຄາ"></label><p id="rf-value-'+k+'"></p></article>').join('');
let listAll=false;
function refreshCatalog(){const query=$('catalog-search').value.trim(),matches=query?F.cat.filter(p=>F.catalogMatches(p,query)):listAll?F.cat:first;
 for(const k of F.categories){const select=$('profile-'+k),key=select.value,chosen=F.cat.find(p=>p.key===key),keep=chosen&&!matches.some(p=>p.key===key)?[chosen]:[];select.innerHTML=categoryOptions+keep.map(option).join('')+matches.map(option).join('');select.value=key;}
 $('catalog-count').textContent=matches.length+' / '+F.cat.length+' ສະເປັກ';
 $('show-all').setAttribute('aria-pressed',String(listAll));
}
$('catalog-search').oninput=refreshCatalog;$('quick-main').onclick=()=>{listAll=false;$('catalog-search').value='50x100';refreshCatalog();};$('show-all').onclick=()=>{listAll=!listAll;$('catalog-search').value='';refreshCatalog()};
$('total-specs').textContent=F.cat.length;
$('catalog-review').innerHTML=F.catalogReview.map(p=>'<li>'+esc(p.kind+' '+p.size+' × '+p.t+' mm · '+p.standard)+' · <a href="'+esc(p.source)+'" target="_blank" rel="noopener">PAP p.'+p.printedPage+'</a></li>').join('');
refreshCatalog();
$('sources').innerHTML=Object.entries(F.catalogSources).map(([k,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+k+' · PAP</a>').join(' · ');
$('caution').textContent=note;
function reset(){listAll=false;$('catalog-search').value='';$('stock-m').value=String(F.mainReference.stockM);$('stock-result').textContent='—';for(let k of F.categories){$('profile-'+k).value='';$('price-'+k).value=''}$('ps').value=$('rs').value='';$('customer').value='';demo=false;exampleFields.clear();selected=null;refreshCatalog();}
function exampleLabel(){return [...exampleFields].map(k=>k==='ps'?'ແປ':'ຈັນທັນ').join(' / ')}
function clearPrint(){window.roofFrameDocumentHtml='';$('preview').hidden=true;$('pdf').hidden=true;}
function sync(m){
 if(!$('panel').open)return;
 try{
  if(priorShape!==state.shape){reset();priorShape=state.shape}
  const part=roofPartsResult(m),edges=roofModelEdges(m);
  if(!part?.visibleFaces?.length||!edges.length)throw Error('ຍັງບໍ່ມີຮູບໂຄງຫຼັງຄາ 3D. ເປີດ 3D ແລະກວດຂະໜາດ.');
  snap={faces:part.visibleFaces,edges,area:part.slope,plan:part.plan,gross:part.gross,model:(shapeNamesLao[state.shape]||state.shape)+' · '+state.shape,dimensions:[m.W,m.L,m.thetaDeg,m.E]};
  if(!snap.dimensions.every(Number.isFinite))snap.dimensions=[m.totalX,m.totalZ,m.thetaDeg,m.E];
  compute();
 }catch(e){snap=null;failure(e)}
}
function failure(e){q=null;clearPrint();$('status').textContent=e.message;$('summary').textContent='—';$('stock-result').textContent='—';$('edges').replaceChildren();$('rows').querySelectorAll('article').forEach(r=>r.hidden=true);ctx.clearRect(0,0,c.width,c.height);$('make').disabled=true}
function compute(){if(!snap)return;try{
 q=F.calc(snap,spacing('ps'),spacing('rs'));
 $('status').textContent=q.model+' | '+q.dimensions.slice(0,2).join(' × ')+' m | '+fmt(q.area)+' m² · '+(demo?'ຄ່າທົດສອບ: '+exampleLabel():'ປະເມີນຕາມຮູບຈຳລອງ')+(q.gross-q.area>.01?' · ມີຜິວຊ້ອນ; ແນວຂອບຕ້ອງກວດຮອຍຕໍ່':'');
 if(selected&&!q.edges.some(e=>e.id===selected))selected=null;
 $('make').disabled=false;reprice();draw();renderEdges();
 }catch(e){failure(e)}
}
function record(k){const len=q.quantities[k],profile=F.cat.find(x=>x.key===$('profile-'+k).value),enabled=k==='purlin'?spacing('ps')>0:k==='rafter'?spacing('rs')>0:len>1e-7,raw=$('price-'+k).value.trim(),price=raw!==''&&Number.isFinite(+raw)&&+raw>=0?+raw:null,kg=enabled&&profile?len*profile.kg:null,amount=kg!==null&&price!==null?kg*price:null;return{k,len,profile,enabled,price,kg,amount,runs:q.lines[k].length,lineLengths:q.lines[k].map(x=>x.length)}}
function reprice(){clearPrint();if(!q)return;let kg=0,cost=0,missing=0,noPrice=0;
 for(const k of F.categories){const r=record(k),show=r.enabled||k==='rafter'||k==='purlin';$('row-'+k).hidden=!show;$('length-'+k).textContent=r.enabled?fmt(r.len)+' m':'— ຍັງບໍ່ກຳນົດ';$('runs-'+k).textContent=r.enabled?r.runs+' ແນວ':'';$('source-'+k).innerHTML=r.profile?'<a href="'+esc(r.profile.source)+'" target="_blank" rel="noopener">'+esc(r.profile.grade+(r.profile.printedPage?' · PAP p.'+r.profile.printedPage:''))+'</a>':'';$('value-'+k).textContent=r.enabled?(r.profile?fmt(r.kg)+' kg · '+(r.amount===null?'ລໍລາຄາ':fmt(Math.round(r.amount),0)+' LAK'):'ລໍເລືອກສະເປັກ'):'ບໍ່ໄດ້ຄິດໄລ່';
  kg+=r.kg??0;cost+=r.amount??0;if(r.enabled&&r.len>0&&r.kg===null)missing++;if(r.enabled&&r.len>0&&r.amount===null)noPrice++;
 }
 const st=F.stockSummary(F.categories.map(record),$('stock-m').value.trim()===''?NaN:Number($('stock-m').value));
 $('stock-result').innerHTML=!st.valid?'ກວດຄວາມຍາວເຫຼັກຄືນ':(st.groups.length?st.groups.map(g=>'<div style="border-top:1px solid #dbe7ec;padding:6px 0"><strong>'+esc(g.profile.kind+' '+g.profile.size+' × '+g.profile.t+' mm · '+(g.profile.standard||'PAP 2025/26'))+'</strong><br>'+fmt(g.length)+' m · '+fmt(g.equivalent)+' ເສັ້ນທຽບ · <b>'+g.minimum+' ເສັ້ນຂັ້ນຕ່ຳ</b>'+(g.overlong?' · '+g.overlong+' ແນວຍາວກວ່າ '+fmt(st.stockM,1)+' m, ຕ້ອງກວດແຜນຮອຍຕໍ່':'')+'</div>').join(''):'ລໍເລືອກສະເປັກ')+(st.missing?' <small>ຍັງຂາດສະເປັກ '+st.missing+' ລາຍການ.</small>':'');
 $('summary').textContent='ຍອດສະເພາະທີ່ປ້ອນ: '+fmt(kg)+' kg | '+fmt(Math.round(cost),0)+' LAK · ຂາດສະເປັກ '+missing+' · ຂາດລາຄາ '+noPrice;
}
function renderEdges(){if(!q)return;$('edges').innerHTML=q.edges.map(e=>'<button type="button" data-edge="'+esc(e.id)+'" aria-pressed="'+(selected===e.id)+'">'+esc(e.id)+' · '+fmt(e.length)+' m</button>').join('');}
function select(id){selected=id;const e=q?.edges.find(e=>e.id===id);$('picked').textContent=e?e.id+' · '+names[e.k]+' · '+fmt(e.length)+' m 3D':'ແຕະແນວເພື່ອເບິ່ງຂະໜາດ';renderEdges();draw()}
function draw(){
 if(!q||!c.clientWidth)return;const w=c.clientWidth,h=c.clientHeight,dpr=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 const all=q.faces.flat().concat(q.edges.flatMap(e=>[e.a,e.b])),mins=[0,1,2].map(i=>Math.min(...all.map(p=>p[i]))),maxs=[0,1,2].map(i=>Math.max(...all.map(p=>p[i]))),mid=mins.map((v,i)=>(v+maxs[i])/2),span=Math.max(...maxs.map((v,i)=>v-mins[i])),sc=Math.min(w,h)/(span*1.45)*zoom,ct=Math.cos(theta),st=Math.sin(theta),cp=Math.cos(phi),sp=Math.sin(phi);
 const project=p=>{const [x,y,z]=p.map((v,i)=>v-mid[i]);let a=x*ct-z*st,b=x*st+z*ct;return {x:w/2+a*sc,y:h/2+(b*sp-y*cp)*sc,depth:b*cp+y*sp}};
 ctx.fillStyle='#e8f1f4';ctx.fillRect(0,0,w,h);
 if(skin){for(const f of q.faces.map(f=>f.map(project)).sort((a,b)=>a.reduce((s,p)=>s+p.depth,0)/a.length-b.reduce((s,p)=>s+p.depth,0)/b.length)){ctx.beginPath();f.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle='#86b0c03f';ctx.fill()}}
 function seg(a,b,col,l){const p=project(a),t=project(b);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(t.x,t.y);ctx.strokeStyle=col;ctx.lineWidth=l;ctx.stroke();return [p,t]}
 for(const k of ['rafter','purlin'])for(const l of q.lines[k])seg(l.a,l.b,colors[k],1.2);
 hit=[];for(const e of q.edges){const uv=seg(e.a,e.b,selected===e.id?'#ff633a':colors[e.k],selected===e.id?5:2.5);hit.push({id:e.id,uv})}
 ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';for(const e of hit){const [a,b]=e.uv,x=(a.x+b.x)/2,y=(a.y+b.y)/2;ctx.fillStyle='#fff';ctx.fillRect(x-10,y-8,20,16);ctx.fillStyle='#284c62';ctx.fillText(e.id,x,y)}
 ctx.fillStyle='#7e2f24';ctx.font='bold 11px system-ui';ctx.fillText('DRAFT · MODEL GEOMETRY ONLY',w/2,h-13);
}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moving=pts.size>1;lastDist=0};
c.onpointermove=e=>{if(!pts.has(e.pointerId))return;const old=pts.get(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const [a,b]=pts.values(),d=Math.hypot(a.x-b.x,a.y-b.y);if(lastDist)zoom=Math.max(.45,Math.min(3,zoom*d/lastDist));lastDist=d;moving=true;}else if(moving||Math.hypot(e.clientX-old.x,e.clientY-old.y)>2){moving=true;theta-=(e.clientX-old.x)*.009;phi=Math.max(.03,Math.min(Math.PI/2,phi+(e.clientY-old.y)*.009))}draw()};
c.onpointerup=e=>{pts.delete(e.pointerId);lastDist=0;if(!moving&&q){const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,near=hit.map(v=>{const[a,b]=v.uv,dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return{id:v.id,d:Math.hypot(x-a.x-t*dx,y-a.y-t*dy)}}).sort((a,b)=>a.d-b.d)[0];if(near&&near.d<18)select(near.id)}};
c.onpointercancel=()=>{pts.clear();lastDist=0;moving=false};
new ResizeObserver(draw).observe(c);
$('edges').onclick=e=>{const b=e.target.closest('[data-edge]');if(b)select(b.dataset.edge)};
$('skin').onclick=()=>{skin=!skin;$('skin').setAttribute('aria-pressed',String(skin));draw()};
$('top').onclick=()=>{phi=Math.PI/2;theta=0;zoom=1;draw()};
$('iso').onclick=()=>{theta=.58;phi=.8;zoom=1;draw()};
for(const k of ['ps','rs'])$(k).oninput=()=>{exampleFields.delete(k);demo=exampleFields.size>0;compute()};
$('demo').onclick=()=>{demo=true;exampleFields=new Set(['ps','rs']);$('ps').value='.33';$('rs').value='.60';compute()};
$('clear').onclick=()=>{reset();compute()};
$('rows').oninput=reprice;$('stock-m').oninput=reprice;$('customer').oninput=clearPrint;
function documentHtml(){if(!q)return '';draw();const rows=F.categories.map(record).filter(r=>r.enabled||['purlin','rafter'].includes(r.k)),kg=rows.reduce((s,r)=>s+(r.kg??0),0),cost=rows.reduce((s,r)=>s+(r.amount??0),0),missing=rows.filter(r=>r.enabled&&r.len>0&&r.amount===null).length;
 const css='@font-face{font-family:Lao;src:url(data:font/ttf;base64,__FONT__)}@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{font:11px/1.45 Lao,Arial,sans-serif;color:#173649;margin:14px}h1{margin:0;font-size:20px}h2{font-size:13px}header{border-bottom:3px solid #087c71;padding-bottom:8px}.hero{display:grid;grid-template-columns:56% 44%;gap:8px;margin:8px 0}.hero img{width:100%;max-height:175px;object-fit:contain}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #c4d2db;padding:5px 3px;text-align:left}th{background:#edf4f6}.warn{background:#fff4e5;padding:8px;color:#7a3218;border:1px solid #e8bd87}.tot{padding:8px;background:#dff3ef;font-weight:bold}small{color:#405a66}';
 return '<!doctype html><html lang="lo"><head><meta charset="utf-8"><style>'+css+'</style></head><body><header><b>SMART ROOF · FRAME LIVE</b><h1>ໃບປະເມີນໂຄງຫຼັງຄາ · DRAFT</h1></header><div class="hero"><img src="'+c.toDataURL('image/png')+'"><div><b>'+esc(q.model)+'</b><p>'+esc(q.dimensions.slice(0,2).join(' × '))+' m · '+fmt(q.area)+' m²</p><p>ລູກຄ້າ: '+esc($('customer').value||'—')+'</p><p>ແປ '+(spacing('ps')||'—')+' m · ຈັນທັນ '+(spacing('rs')||'—')+' m</p><b>'+ (demo?'SCHEMATIC DEMO · '+esc(exampleLabel()):'PRELIMINARY ESTIMATE')+'</b></div></div><table><thead><tr><th>ລາຍການ</th><th>m</th><th>ສະເປັກ mm</th><th>kg</th><th>LAK/kg</th><th>LAK</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+names[r.k]+'</td><td>'+(r.enabled?fmt(r.len):'—')+'</td><td>'+esc(r.profile?r.profile.kind+' '+r.profile.size+'×'+r.profile.t+' · '+(r.profile.standard||'PAP 2025/26')+(r.profile.printedPage?' p.'+r.profile.printedPage:''):'—')+'</td><td>'+fmt(r.kg)+'</td><td>'+fmt(r.price,0)+'</td><td>'+fmt(r.amount===null?null:Math.round(r.amount),0)+'</td></tr>').join('')+'</tbody></table><p class="tot">ຍອດສະເພາະທີ່ປ້ອນ '+fmt(kg)+' kg · '+fmt(Math.round(cost),0)+' LAK | ຂາດ '+missing+' ລາຍການ</p><p class="warn">'+note+' ແນວຂອບອາດລວມສ່ວນທີ່ຊ້ອນ; ກວດຮອຍຕໍ່. ຄ່າສະເປັກຕາມແຄັດຕາລ໊ອກ, ກວດສິນຄ້າຈິງ.</p><small>PAP manufacturer catalog: SHS/RHS 2025/2026, C 2026; nominal kg/m, actual product grade and mass must be checked. '+Object.entries(F.catalogSources).map(([k,u])=>'<a href="'+esc(u)+'">'+k+'</a>').join(' · ')+'</small></body></html>';
}
$('make').onclick=()=>{if(!q)return;window.roofFrameDocumentHtml=documentHtml();$('preview').srcdoc=window.roofFrameDocumentHtml;$('preview').hidden=false;$('pdf').hidden=false};
$('pdf').onclick=e=>{if(!window.roofFrameDocumentHtml){e.preventDefault();return}if(location.hostname!=='smartroof.local'){e.preventDefault();$('preview').contentWindow.print()}};
$('panel').ontoggle=()=>{if($('panel').open){sync(calculateRoofMetrics());requestAnimationFrame(draw)}else clearPrint()};
$('open').onclick=()=>{$('panel').open=true;sync(calculateRoofMetrics());$('panel').scrollIntoView({block:'start',behavior:'smooth'})};
window.SmartRoofFrameUI={sync,documentHtml,get:()=>q,reset:()=>{reset();clearPrint()}};
})();
