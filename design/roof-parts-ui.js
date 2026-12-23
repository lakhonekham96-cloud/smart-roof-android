const roofPartNames={
 front:'ດ້ານໜ້າ',rear:'ດ້ານຫຼັງ',left:'ດ້ານຊ້າຍ',right:'ດ້ານຂວາ',main:'ຫຼັງຄາຫຼັກ',porch:'ຫຼັງຄາມຸກ / ກັນສາດ',
 eaveEdge:'ຊາຍຄາ',hipEdge:'ສັນຕະເຂ້ນອກ',valleyEdge:'ຮ່ອງຕະເຂ້ໃນ',ridgeEdge:'ສັນຫຼັງຄາ',low:'ຫຼັງຄາຊັ້ນລຸ່ມ',high:'ຫຼັງຄາຊັ້ນເທິງ',leftWing:'ປີກຊ້າຍ',rightWing:'ປີກຂວາ'
};
let roofPartTriangles=[],roofPartGroup='',roofPartFace=0,roofPartKey='',roofPartCache=null;
function resetRoofParts(){roofPartTriangles=[];roofPartGroup='';roofPartFace=0;roofPartKey='';}
function collectRoofPart(tris){
 const label=roofPartGroup||(({
   gable:['front','rear'],modern_gable:['front','rear'],lean:['main'],hip:['front','rear','right','left'],
   manila:['front','rear','right','left'],split_shed:['left','right']
 })[state.shape]||[])[roofPartFace]||('face'+(roofPartFace+1));
 roofPartFace++;
 for(let i=0;i<tris.length;i+=3)roofPartTriangles.push({label,points:tris.slice(i,i+3)});
}
function roofPartsKey(m){return JSON.stringify([state.shape,m.totalX,m.totalZ,m.E,m.thetaDeg]);}
function roofPhotoParts(m){
 const tris=[],g=m.photoGeometry;
 for(const [index,face] of g.faces.entries()){
  const porch=face.some(p=>p[2]>m.totalZ/2+1e-7);
  const label=m.photoId===4?g.faceLabels[index]:m.photoId===3?['leftWing','rightWing','porch'][index]:porch?'porch':m.photoId===1?(face.reduce((s,p)=>s+p[0],0)/face.length<(m.totalX*.03)?'leftWing':'rightWing'):m.photoId===0?(face.reduce((s,p)=>s+p[0],0)<0?'left':'right'):'main';
  for(let i=1;i+1<face.length;i++)tris.push({label,points:[face[0],face[i],face[i+1]]});
 }
 return tris;
}
function roofPartsResult(m){
 const key=roofPartsKey(m);
 if(!m.photoGeometry&&roofPartKey!==key)return null;
 if(roofPartCache?.key===key)return roofPartCache.result;
 const result=SmartRoofParts.measure(m.photoGeometry?roofPhotoParts(m):roofPartTriangles);
 roofPartCache={key,result};
 return result;
}
function renderRoofParts(m){
 const box=document.getElementById('roofParts'),out=document.getElementById('roofPartsResult');
 if(!box?.open)return;
 const f=n=>fmtNum(n,2), colors=['#107b71','#3b64a3','#92542c','#774795','#607d3d','#386f86','#a45a65','#806133'];
 const label=(r,i)=>roofPartNames[r.label]||'ຜືນຫຼັງຄາ '+(i+1);
 const oldArea=state.accessoryTakeoff?.geometry?.slopedArea??m.slopedArea;
 let result;
 try{result=roofPartsResult(m);}catch(_){}
 if(!result){out.textContent='ບໍ່ສາມາດແຍກຜືນຂອງແບບນີ້ໄດ້. ກວດຂະໜາດ ຫຼື ເປີດ 3D ຄືນ.';return;}
 const {rows,plan,slope,gross}=result;
 const coords=rows.flatMap(r=>r.polys.flat());
 const minX=Math.min(...coords.map(p=>p[0])),maxX=Math.max(...coords.map(p=>p[0]));
 const minZ=Math.min(...coords.map(p=>p[1])),maxZ=Math.max(...coords.map(p=>p[1]));
 const scale=Math.min(260/(maxX-minX),108/(maxZ-minZ));
 const project=([x,z])=>[(150+(x-(minX+maxX)/2)*scale).toFixed(2),(74+(z-(minZ+maxZ)/2)*scale).toFixed(2)];
 const marked=roofModelEdges(m),markedNames=state.shape==='photo_shed_canopy'?{A:'ຂອບລາດຫຼັງຄາຫຼັກ',B:'ຂອບລຸ່ມຫຼັງຄາຫຼັກ',C:'ຂອບລາດກັນສາດ',D:'ຂອບລຸ່ມກັນສາດ'}:{};
 const edgeLabel=e=>markedNames[e.id]||e.labels.map(k=>roofPartNames[k]||'ຜືນ '+(rows.findIndex(r=>r.label===k)+1)).join(' / ');
 const placed=[];
 const redLines=marked.map(e=>{
  const {id,a,b}=e;
  const [x1,y1]=project([a[0],a[2]]).map(Number),[x2,y2]=project([b[0],b[2]]).map(Number);
  const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1;
  const mx=(x1+x2)/2,my=(y1+y2)/2,offset=[-dy/l*10,dx/l*10];
  let pos=null;
  for(const sign of [1,-1,2,-2]){
   const x=mx+offset[0]*sign,y=my+offset[1]*sign;
   if(x>9&&x<291&&y>9&&y<139&&!placed.some(p=>Math.hypot(x-p[0],y-p[1])<19)){pos=[x,y];break;}
  }
  if(pos)placed.push(pos);
  const dots=pos?'<circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="8" fill="#b91c1c"/><text x="'+pos[0]+'" y="'+pos[1]+'" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="9" font-family="sans-serif" font-weight="bold">'+id+'</text>':'';
  return '<g data-edge-group="'+id+'"><line data-marked-edge="'+id+'" x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="#b91c1c" stroke-width="2" stroke-linecap="round"><title>'+id+' '+f(e.length)+' ມ.</title></line>'+dots+'</g>';
 }).join('');
 const redTable=marked.length?'<div class="rp-red"><strong>ຄວາມຍາວຕາມເສັ້ນສີແດງ · '+marked.length+' ເສັ້ນ</strong><label for="roofEdgePick" class="rp-small" style="display:block">ເລືອກເສັ້ນສະແດງໃນ 3D / ແປນ</label><select id="roofEdgePick" onchange="pickRoofEdge(this.value)"><option value="">ທຸກເສັ້ນ</option>'+marked.map(e=>'<option value="'+e.id+'">'+e.id+' · '+edgeLabel(e)+' · '+f(e.length)+' ມ.</option>').join('')+'</select><dl>'+marked.map(e=>
  '<dt><button type="button" class="rp-num" onclick="pickRoofEdge(\''+e.id+'\')" aria-label="ເລືອກ '+e.id+'">'+e.id+'</button>'+edgeLabel(e)+'</dt><dd data-edge-result="'+e.id+'">'+f(e.length)+' ມ.<small>ແນວຮາບ '+f(e.plan)+' ມ.</small></dd>'
 ).join('')+'</dl><p class="rp-small">ຂອບແຕ່ລະຜືນຈາກແບບ 3D (ລວມຂອບທີ່ຖືກບັງແລະຊ້ອນກັນ). ບໍ່ແມ່ນຍອດໄມ້ປັ້ນລົມ, ຮາງນ້ຳ ຫຼື ຂະໜາດຕັດ. '+(state.shape==='photo_shed_canopy'?'ກັນສາດໃນແບບຍື່ນ 2 ມ. ລາດ 5°. ':'')+'ກວດວັດໜ້າວຽກກ່ອນໃຊ້ຈິງ.</p></div>':'';
 const polygonWeight=p=>Math.abs(p.reduce((a,x,j)=>{const next=p[(j+1)%p.length];return a+x[0]*next[1]-x[1]*next[0]},0));
 const svg='<svg viewBox="0 0 300 148" aria-hidden="true" class="rp-diagram"><rect width="300" height="148" rx="12" fill="#eef5fa"/>'+rows.map((r,i)=>{
  const color=colors[i%colors.length];
  const polygons=r.polys.map(p=>'<polygon fill="'+color+'" fill-opacity=".87" points="'+p.map(p=>project(p).join(',')).join(' ')+'"/>').join('');
  if(!r.polys.length)return polygons;
  const biggest=r.polys.reduce((big,p)=>{const a=polygonWeight(p);return a>big.a?{p,a}:big},{p:r.polys[0],a:0}).p;
  const [x,z]=project(biggest.reduce((a,b)=>[a[0]+b[0]/biggest.length,a[1]+b[1]/biggest.length],[0,0]));
  return polygons+'<circle cx="'+x+'" cy="'+z+'" r="9" fill="#fff"/><text x="'+x+'" y="'+z+'" text-anchor="middle" dominant-baseline="central" fill="#153248" font-size="11" font-family="sans-serif" font-weight="bold">'+(i+1)+'</text>';
 }).join('')+redLines+'</svg>';
 const waste=Number(state.wastagePct)||0,density=m.density;
 const tiles=r=>Math.ceil(r.slope*density*(1+waste/100)-1e-9);
 const tileTotal=rows.reduce((n,r)=>n+tiles(r),0);
 out.innerHTML='<p class="rp-small">ແຍກຈາກຜິວ 3D ທີ່ເຫັນຈາກດ້ານເທິງ. ບ່ອນຊ້ອນກັນນັບສະເພາະຜືນເທິງ. ບໍ່ປ່ຽນ BOQ ຫຼືໃບສະເໜີລາຄາ.</p>'+svg+redTable+
 '<div class="rp-grid">'+rows.map((r,i)=>'<article><strong><span class="rp-num" style="background:'+colors[i%colors.length]+'">'+(i+1)+'</span>'+label(r,i)+'</strong><dl><dt>ກວ້າງ × ຍາວ ສູງສຸດ</dt><dd>'+f(Math.min(r.maxX-r.minX,r.maxZ-r.minZ))+' × '+f(Math.max(r.maxX-r.minX,r.maxZ-r.minZ))+' ມ.</dd><dt>ແນວຮາບ</dt><dd>'+f(r.plan)+' ມ²</dd><dt>ພື້ນທີ່ລາດ</dt><dd>'+f(r.slope)+' ມ²</dd><dt>ຄວາມຊັນ</dt><dd>'+f(r.pitchMin)+'°'+(r.pitchMax-r.pitchMin>.015?' – '+f(r.pitchMax)+'°':'')+'</dd><dt>ກະເບື້ອງປະເມີນ</dt><dd>'+fmtNum(tiles(r),0)+' ແຜ່ນ</dd></dl></article>').join('')+'</div>'+
 '<div class="rp-total"><strong>ລວມສ່ວນທີ່ເຫັນໃນ 3D</strong><span><b id="roofPartsSlope">'+f(slope)+'</b> ມ² ລາດ · '+f(plan)+' ມ² ແນວຮາບ</span><span>'+fmtNum(tileTotal,0)+' ແຜ່ນ · ເຜື່ອ '+f(waste)+'%</span></div>'+
 '<p class="rp-small">ຍອດພື້ນທີ່ໃນ BOQ '+f(oldArea)+' ມ²'+(Math.abs(slope-oldArea)>.015?' · ຕ່າງຈາກຜິວ 3D '+f(Math.abs(slope-oldArea))+' ມ²':'')+(gross-slope>.015?' · ຜິວທີ່ຖືກບັງ '+f(gross-slope)+' ມ²':'')+'. ຈຳນວນແຜ່ນຄິດຕາມເນື້ອທີ່ ບໍ່ແມ່ນຜັງຕັດ ຫຼືລາຍການສັ່ງຊື້. ກວດວັດໜ້າວຽກກ່ອນໃຊ້ຈິງ.</p>';
 box.dataset.model=state.shape;box.dataset.rows=String(rows.length);applyRoofEdgePick();
}


// Model-derived red line mode. Geometry is cached; orbit only reprojects it.
let roofEdgeOn=false, roofEdgeSelected='',roofEdgeLast='',roofEdgeCache=null;
// Model 16's actual envelope edges. A–F are the six invariant exterior
// eaves; merge collinear segments created by clipping before assigning IDs.
function compoundHipEdges(m){
 const g=m.photoGeometry,w=m.totalX,d=m.totalZ,y=g.roofEave,{port,end}=g.projection;
 const points=[[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,end],[port,y,end],[port,y,d/2],[-w/2,y,d/2]];
 const id=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
 const edge=(a,b,label,i,stable)=>({a,b,labels:[label],id:id(i),length:Math.hypot(...b.map((v,j)=>v-a[j])),plan:Math.hypot(b[0]-a[0],b[2]-a[2]),...(stable?{stable}:{})});
 const out=points.map((a,i)=>edge(a,points[(i+1)%points.length],'eaveEdge',i,'compound-eave-'+i));
 const groups=[],dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
 for(const e of g.lines.filter(e=>e.type!=='eave')){
  const vec=e.b.map((v,i)=>v-e.a[i]),l=Math.hypot(...vec);if(l<1e-7)continue;
  let u=vec.map(v=>v/l),first=u.find(v=>Math.abs(v)>1e-7);if(first<0)u=u.map(v=>-v);
  const ta=dot(u,e.a),tb=dot(u,e.b),origin=e.a.map((v,i)=>v-u[i]*ta);
  let group=groups.find(k=>k.type===e.type&&Math.hypot(...k.u.map((v,i)=>v-u[i]))<1e-6&&Math.hypot(...k.origin.map((v,i)=>v-origin[i]))<1e-6);
  if(!group){group={type:e.type,u,origin,spans:[]};groups.push(group)}
  group.spans.push([Math.min(ta,tb),Math.max(ta,tb)]);
 }
 const detail=[];
 for(const group of groups){
  const spans=group.spans.sort((a,b)=>a[0]-b[0]),joined=[];
  for(const s of spans){const last=joined[joined.length-1];if(last&&s[0]<=last[1]+1e-6)last[1]=Math.max(last[1],s[1]);else joined.push(s.slice());}
  for(const [lo,hi] of joined){const point=t=>group.origin.map((v,i)=>v+t*group.u[i]);detail.push({type:group.type,a:point(lo),b:point(hi)});}
 }
 const rank={ridge:0,hip:1,valley:2},mid=(e,j)=>(e.a[j]+e.b[j])/2;
 detail.sort((a,b)=>(rank[a.type]??3)-(rank[b.type]??3)||Math.round((mid(a,0)-mid(b,0))*1e6)||Math.round((mid(a,2)-mid(b,2))*1e6)||Math.round((mid(a,1)-mid(b,1))*1e6));
 for(const e of detail)out.push(edge(e.a,e.b,e.type+'Edge',out.length));
 return out;
}
function roofModelEdges(m){
 const key=roofPartsKey(m);
 if(!m.photoGeometry&&roofPartKey!==key){roofEdgeCache=null;return [];}
 if(roofEdgeCache?.key===key)return roofEdgeCache.edges;
 const edges=m.photoId===4?compoundHipEdges(m):SmartRoofParts.modelEdges(m.photoGeometry?roofPhotoParts(m):roofPartTriangles,SmartRoofParts.markedShedEdges(state.shape,m.photoGeometry));
 if(roofEdgeCache?.shape!==state.shape||!edges.some(e=>e.id===roofEdgeSelected))roofEdgeSelected='';
 roofEdgeCache={key,shape:state.shape,edges};
 roofEdgeLast='';
 return edges;
}
function applyRoofEdgePick(){
 const pick=document.getElementById('roofEdgePick');if(pick)pick.value=roofEdgeSelected;
 document.querySelectorAll('#roofParts [data-edge-group]').forEach(g=>g.setAttribute('opacity',!roofEdgeSelected||g.dataset.edgeGroup===roofEdgeSelected?'1':'.15'));
}
function pickRoofEdge(id){roofEdgeSelected=id;roofEdgeLast='';applyRoofEdgePick();if(state.viewMode!=='plan2d'&&!roofEdgeOn)setRoofEdgeMode(true);}
function setRoofEdgeMode(on){
 roofEdgeOn=on;
 const button=document.getElementById('roofEdgeToggle'),svg=document.getElementById('roofEdgeOverlay'),details=document.getElementById('roofParts');
 button.setAttribute('aria-pressed',String(on));button.textContent=on?'ເສັ້ນແດງ: ເປີດ':'ເສັ້ນແດງ: ປິດ';
 svg.style.display=on&&state.viewMode!=='plan2d'?'block':'none';roofEdgeLast='';
 if(on){if(roofDimsOn)toggleRoofDimensions();details.open=true;renderRoofParts(calculateRoofMetrics());}
}
function drawRoofEdgeOverlay(){
 const svg=document.getElementById('roofEdgeOverlay');
 if(!roofEdgeOn||state.viewMode==='plan2d'||!camera||!renderer||!roofEdgeCache){svg.style.display='none';return;}
 svg.style.display='block';
 const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;
 const key=[roofEdgeCache.key,roofEdgeSelected,w,h,...camera.position.toArray(),...camera.quaternion.toArray(),camera.aspect].join('/');
 if(key===roofEdgeLast)return;roofEdgeLast=key;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 const xy=p=>{const q=new THREE.Vector3(...p).project(camera);return [(q.x+1)*w/2,(1-q.y)*h/2,q.z];};
 const items=[],badges=[],used=[];
 for(const e of roofEdgeCache.edges){
  if(roofEdgeSelected&&e.id!==roofEdgeSelected)continue;
  const a=xy(e.a),b=xy(e.b);if([...a,...b].some(n=>!Number.isFinite(n))||Math.abs(a[2])>1||Math.abs(b[2])>1)continue;
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<4)continue;
  const vx=-dy/len,vy=dx/len;
  const path='M '+a[0]+' '+a[1]+' L '+b[0]+' '+b[1]+' M '+(a[0]-vx*4)+' '+(a[1]-vy*4)+' L '+(a[0]+vx*4)+' '+(a[1]+vy*4)+' M '+(b[0]-vx*4)+' '+(b[1]-vy*4)+' L '+(b[0]+vx*4)+' '+(b[1]+vy*4);
  items.push('<path data-3d-edge="'+e.id+'" d="'+path+'" fill="none" stroke="#fff" stroke-width="4"/><path d="'+path+'" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="7 3"/>');
  const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  for(const k of [13,-13,26,-26]){
   const x=mx+vx*k,y=my+vy*k;
   if(x<40||x>w-40||y<150||y>h-98||used.some(p=>Math.abs(x-p[0])<78&&Math.abs(y-p[1])<22))continue;
   used.push([x,y]);
   badges.push('<rect x="'+(x-38)+'" y="'+(y-10)+'" width="76" height="20" rx="7" fill="#991b1b"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" fill="#fff" font-size="10" font-family="sans-serif" font-weight="bold">'+e.id+' '+e.length.toFixed(2)+' ມ.</text>');break;
  }
 }
 svg.innerHTML=items.concat(badges).join('');
}
