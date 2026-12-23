const roofPartNames={
 front:'ດ້ານໜ້າ',rear:'ດ້ານຫຼັງ',left:'ດ້ານຊ້າຍ',right:'ດ້ານຂວາ',main:'ຫຼັງຄາຫຼັກ',porch:'ຫຼັງຄາມຸກ / ກັນສາດ',
 low:'ຫຼັງຄາຊັ້ນລຸ່ມ',high:'ຫຼັງຄາຊັ້ນເທິງ',leftWing:'ປີກຊ້າຍ',rightWing:'ປີກຂວາ'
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
 for(const face of g.faces){
  const porch=face.some(p=>p[2]>m.totalZ/2+1e-7);
  const label=porch?'porch':m.photoId===1?(face.reduce((s,p)=>s+p[0],0)/face.length<(m.totalX*.03)?'leftWing':'rightWing'):m.photoId===0?(face.reduce((s,p)=>s+p[0],0)<0?'left':'right'):'main';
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
 const scale=Math.min((state.shape==="photo_shed_canopy"?260:272)/(maxX-minX),(state.shape==="photo_shed_canopy"?108:120)/(maxZ-minZ));
 const project=([x,z])=>[(150+(x-(minX+maxX)/2)*scale).toFixed(2),(74+(z-(minZ+maxZ)/2)*scale).toFixed(2)];
 const marked=SmartRoofParts.markedShedEdges(state.shape,m.photoGeometry);
 const markedNames={A:'ຂອບລາດຫຼັງຄາຫຼັກ',B:'ຂອບລຸ່ມຫຼັງຄາຫຼັກ',C:'ຂອບລາດກັນສາດ'};
 const redLines=marked.map(({id,a,b})=>{
  const [x1,y1]=project([a[0],a[2]]).map(Number),[x2,y2]=project([b[0],b[2]]).map(Number);
  const x=(x1+x2)/2+(id==='A'?-10:id==='C'?10:0),y=(y1+y2)/2-(id==='B'?10:0);
  return '<line data-marked-edge="'+id+'" x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="#b91c1c" stroke-width="3" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="#b91c1c"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="10" font-family="sans-serif" font-weight="bold">'+id+'</text>';
 }).join('');
 const redTable=marked.length?'<div class="rp-red"><strong>ຄວາມຍາວຕາມເສັ້ນສີແດງ</strong><dl>'+marked.map(({id,plan,length})=>
  '<dt><span class="rp-num">'+id+'</span>'+markedNames[id]+'</dt><dd data-edge-result="'+id+'">'+f(length)+' ມ.'+(length-plan>.005?'<small>ແນວຮາບ '+f(plan)+' ມ.</small>':'')+'</dd>'
 ).join('')+'</dl><p class="rp-small">ວັດຕາມຂອບລາດໃນແບບ 3D ລວມຊາຍຄາ. ແບບນີ້ໃຊ້ກັນສາດຍື່ນ 2 ມ. ແລະລາດ 5° ເປັນຄ່າຈຳລອງ. ບໍ່ແມ່ນຂະໜາດຕັດຈາກໜ້າວຽກ.</p></div>':'';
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
 box.dataset.model=state.shape;box.dataset.rows=String(rows.length);
}
