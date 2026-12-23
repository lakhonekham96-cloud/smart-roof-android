// Constrained red-edge editing: change ONE existing template parameter, never
// overwrite a length label or invent an unconnected facet. Probes are isolated.
let roofEdgeProbe=false, roofEdgeEditContext=null, roofEdgeEditProposal=null;
const edgeEditKeys=['width','length','pitch','eave'];
const edgeEditLabels={width:'ກວ້າງລວມ (ມ.)',length:'ຍາວລວມ (ມ.)',pitch:'ຄວາມຊັນ (°)',eave:'ຊາຍຄາ (ມ.)'};
const edgeEditParams=()=>Object.fromEntries(edgeEditKeys.map(k=>[k,Number(state[k])]));
const edgeEditFingerprint=()=>JSON.stringify([state.shape,edgeEditParams(),state.tileSystem,state.cpacSpacing,state.twinSize,state.wastagePct,state.accessoryTakeoff]);
const edgeEditSource=m=>m.photoId===4?compoundHipEdges(m):SmartRoofParts.modelEdges(m.photoGeometry?roofPhotoParts(m):roofPartTriangles,SmartRoofParts.markedShedEdges(state.shape,m.photoGeometry));
function edgeEditProbe(params){
 const old=edgeEditParams(),mode=state.viewMode,group=houseGroup,oldParts=[roofPartTriangles,roofPartGroup,roofPartFace,roofPartKey,roofPartCache,eaveLog,rain.q];
 let temp=null;
 Object.assign(state,params);
 try{
  const m=calculateRoofMetrics();
  if(m.E+1e-8<params.eave||!(m.slopedArea>0))return null;
  if(!m.photoGeometry){
   roofEdgeProbe=true;state.viewMode='wireframe';temp=new THREE.Group();houseGroup=temp;rebuild3DScene(m);
   if(roofPartKey!==roofPartsKey(m))return null;
  }
  const edges=edgeEditSource(m);
  return {params:{...params},m,edges};
 }catch(e){return null}
 finally{
  if(temp){disposeHouseGroup();houseGroup=group;}
  roofEdgeProbe=false;Object.assign(state,old);state.viewMode=mode;
  [roofPartTriangles,roofPartGroup,roofPartFace,roofPartKey,roofPartCache,eaveLog,rain.q]=oldParts;
 }
}
// Identification is deliberately conservative. If model topology changes, refuse
// rather than accidentally edit another line with a reused alphabetic identifier.
function edgeEditSameTopology(ref,next){
 if(!next||ref.length!==next.length)return false;
 const sig=e=>e.id+':'+e.labels.slice().sort().join('|');
 return ref.every((e,i)=>sig(e)===sig(next[i]));
}
function edgeEditMatching(ctx,trial){
 if(!trial)return null;
 const a=ctx.edge,b=trial.edges.find(e=>e.id===a.id);
 if(!b)return null;
 const stable=ctx.m.photoId===4&&trial.m.photoId===4&&a.stable&&b.stable===a.stable;
 if(!stable&&!edgeEditSameTopology(ctx.edges,trial.edges))return null;
 const vec=e=>e.b.map((v,i)=>v-e.a[i]),u=vec(a),v=vec(b);
 const alignment=Math.abs(u.reduce((n,x,i)=>n+x*v[i],0)/(a.length*b.length));
 if(!Number.isFinite(alignment)||alignment<.72)return null;
 const normalize=(p,m)=>[p[0]/m.totalX,p[1]/Math.max(4,m.roofHeight+4),p[2]/m.totalZ];
 const mid=(e,m)=>normalize(e.a.map((x,i)=>(x+e.b[i])/2),m);
 const ca=mid(a,ctx.m),cb=mid(b,trial.m);
 if(Math.hypot(ca[0]-cb[0],ca[2]-cb[2])>.23||Math.abs(ca[1]-cb[1])>.35)return null;
 return b;
}
function edgeEditLimits(params,k){
 const small=Math.min(params.width,params.length),same=params.width<=params.length;
 if(k==='pitch')return [3,45,1];
 if(k==='eave')return [0,Math.min(3,(small-1)/2),.001];
 const min=Math.max(2,2*params.eave+1);
 // W and L are sorted into the template long and short axes. Avoid crossing
 // that boundary and unexpectedly rotating/reassigning the selected edge.
 return k==='width'?[same?min:Math.max(min,params.length),same?Math.min(50,params.length):50,.001]:
   [same?Math.max(min,params.width):min,same?80:Math.min(80,params.width),.001];
}
function solveRoofEdgeEdit(ctx,target,driver='auto'){
 if(!ctx||!Number.isFinite(target)||target<.01||target>200)return null;
 const base=ctx.params,edge=ctx.edge;
 if(Math.abs(edge.length-target)<.0049)return null;
 const dx=Math.abs(edge.b[0]-edge.a[0]),dz=Math.abs(edge.b[2]-edge.a[2]);
 const long=base.width>=base.length?'width':'length',short=long==='width'?'length':'width';
 const drivers=driver==='auto'?(dx>=dz?[long,short,'pitch','eave']:[short,long,'pitch','eave']):[driver];
 const seen=new Map();
 for(const k of drivers){
  if(!edgeEditKeys.includes(k))continue;
  const [lo,hi,step]=edgeEditLimits(base,k),x0=base[k];
  if(hi-lo<step||x0<lo-1e-7||x0>hi+1e-7)continue;
  const snap=x=>Math.min(hi,Math.max(lo,Math.round(x/step)*step));
  const sample=x=>{
   x=snap(x);const id=k+':'+x;if(seen.has(id))return seen.get(id);
   const result=edgeEditProbe({...base,[k]:x}),e=edgeEditMatching(ctx,result);
   const val=e?{x,y:e.length,result,edge:e}:null;seen.set(id,val);return val;
  };
  const a={x:x0,y:edge.length};
  let b=sample(x0+Math.max(step*2,Math.abs(x0)*.035,.025));
  if(!b||b.x===x0||Math.abs(b.y-a.y)<1e-6)b=sample(x0-Math.max(step*2,Math.abs(x0)*.035,.025));
  if(!b||b.x===x0||Math.abs(b.y-a.y)<1e-6)continue;
  let p=a,q=b;
  for(let n=0;n<6;n++){
   if(q.result&&Math.abs(q.y-target)<.0049&&Math.abs(q.x-x0)>=step/2)return {...q,k,target};
   const gradient=(q.y-p.y)/(q.x-p.x);
   if(!Number.isFinite(gradient)||Math.abs(gradient)<1e-7)break;
   const next=snap(q.x+(target-q.y)/gradient);
   if(next===q.x||next===p.x)break;
   const r=sample(next);if(!r)break;p=q;q=r;
  }
  if(q.result&&Math.abs(q.y-target)<.0049&&Math.abs(q.x-x0)>=step/2)return {...q,k,target};
 }
 return null;
}
const edgeEditEl=id=>document.getElementById(id);
function resetRoofEdgePreview(){
 roofEdgeEditProposal=null;edgeEditEl('roofEdgeEditApply').disabled=true;
 edgeEditEl('roofEdgeEditResult').textContent='';
}
function openRoofEdgeEdit(id){
 if(state.accessoryTakeoff){showToast('BOQ ວັດແທກແຍກກຳລັງໃຊ້ງານ. ກະລຸນາກັບຄືນ BOQ ຫຼັງຄາຫຼັກກ່ອນ.');return;}
 const m=calculateRoofMetrics(),edges=roofModelEdges(m),edge=edges.find(e=>e.id===id);
 if(!edge)return;
 pickRoofEdge(id);roofEdgeEditContext={edge,edges,m,params:edgeEditParams(),fingerprint:edgeEditFingerprint()};
 resetRoofEdgePreview();
 edgeEditEl('roofEdgeEditTitle').textContent='ແກ້ຂະໜາດເສັ້ນ '+id+' · '+edge.length.toFixed(2)+' ມ.';
 edgeEditEl('roofEdgeEditValue').value=edge.length.toFixed(2);
 edgeEditEl('roofEdgeEditDriver').value='auto';
 const d=edgeEditEl('roofEdgeEditDialog');if(!d.open)d.showModal();
}
function previewRoofEdgeEdit(){
 resetRoofEdgePreview();
 const ctx=roofEdgeEditContext,input=edgeEditEl('roofEdgeEditValue'),out=edgeEditEl('roofEdgeEditResult');
 if(!ctx||ctx.fingerprint!==edgeEditFingerprint()){out.textContent='ແບບປ່ຽນແລ້ວ. ກະລຸນາເປີດເສັ້ນໃໝ່.';return;}
 const target=input.valueAsNumber;
 if(!Number.isFinite(target)||target<.01||target>200){out.textContent='ໃສ່ຂະໜາດ 0.01–200 ມ.';return;}
 const proposal=solveRoofEdgeEdit(ctx,target,edgeEditEl('roofEdgeEditDriver').value);
 if(!proposal){out.textContent='ຂະໜາດນີ້ປັບດ້ວຍຮູບຊົງ/ຕົວເລກທີ່ເລືອກບໍ່ໄດ້. ລອງຄ່າອື່ນ ຫຼືປ່ຽນຕົວປັບ. ບໍ່ໄດ້ແກ້ BOQ.';return;}
 roofEdgeEditProposal=proposal;
 const param=proposal.k,after=proposal.result.m;
 const lines=[
  'ເສັ້ນ '+ctx.edge.id+': '+ctx.edge.length.toFixed(2)+' → '+proposal.edge.length.toFixed(2)+' ມ.',
  edgeEditLabels[param]+': '+ctx.params[param]+' → '+Number(proposal.result.params[param].toFixed(3)),
  'ພື້ນທີ່ BOQ: '+ctx.m.slopedArea.toFixed(2)+' → '+after.slopedArea.toFixed(2)+' ມ²',
  'ກະເບື້ອງ: '+ctx.m.totalMainTiles+' → '+after.totalMainTiles+' ແຜ່ນ',
  'ເສັ້ນທີ່ຕໍ່ກັນຈະປ່ຽນຕາມຮູບຊົງ. ກວດກັບຂະໜາດຈິງກ່ອນສັ່ງຊື້.'
 ];
 out.textContent=lines.join('\n');edgeEditEl('roofEdgeEditApply').disabled=false;
}
function applyRoofEdgeEdit(){
 const ctx=roofEdgeEditContext,p=roofEdgeEditProposal;
 if(!ctx||!p||ctx.fingerprint!==edgeEditFingerprint()||state.accessoryTakeoff){resetRoofEdgePreview();return;}
 const inputs={width:'inputWidth',length:'inputLength',pitch:'inputPitchNum',eave:'inputEave'};
 const syncInputs=()=>{for(const [k,id] of Object.entries(inputs))edgeEditEl(id).value=state[k];edgeEditEl('inputPitchRange').value=state.pitch;};
 Object.assign(state,p.result.params);syncInputs();updateAllUI();
 const m=calculateRoofMetrics(),actual=edgeEditMatching(ctx,{m,edges:roofModelEdges(m)});
 if(!actual||Math.abs(actual.length-p.target)>=.0049){
  Object.assign(state,ctx.params);syncInputs();updateAllUI();
  resetRoofEdgePreview();edgeEditEl('roofEdgeEditResult').textContent='ກວດຂະໜາດຈິງບໍ່ກົງ. ກູ້ຄືນຄ່າເກົ່າແລ້ວ.';return;
 }
 // Trigger existing sales-review invalidation and draft persistence only after a
 // verified commit. All pricing remains in the original BOQ engine.
 edgeEditEl(inputs[p.k]).dispatchEvent(new Event('change',{bubbles:true}));
 roofEdgeSelected=actual.id;roofEdgeLast='';applyRoofEdgePick();drawRoofEdgeOverlay();
 edgeEditEl('roofEdgeEditDialog').close();showToast('ອັບເດດ '+actual.id+' = '+actual.length.toFixed(2)+' ມ. · ຄຳນວນ BOQ ໃໝ່ແລ້ວ');
}
function initRoofEdgeEditor(){
 const d=edgeEditEl('roofEdgeEditDialog');
 for(const id of ['roofEdgeEditValue','roofEdgeEditDriver'])for(const event of ['input','change'])edgeEditEl(id).addEventListener(event,e=>{e.stopPropagation();resetRoofEdgePreview();});
 edgeEditEl('roofEdgeEditPreview').onclick=previewRoofEdgeEdit;edgeEditEl('roofEdgeEditApply').onclick=applyRoofEdgeEdit;
 edgeEditEl('roofEdgeEditClose').onclick=()=>d.close();
 d.addEventListener('close',()=>{roofEdgeEditContext=null;resetRoofEdgePreview();});
 const svg=edgeEditEl('roofEdgeOverlay'),stage=edgeEditEl('roofCanvasStage');
 // Hit test in screen space without taking pointer control away from orbit/pinch.
 const hit=e=>{
  if(!roofEdgeOn||state.viewMode==='plan2d'||!svg.clientWidth)return null;
  const r=svg.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(x<0||y<0||x>r.width||y>r.height)return null;
  const badges=[...svg.querySelectorAll('.roof-edit-badge')];
  for(const g of badges){const b=g.querySelector('rect');if(x>=+b.getAttribute('x')-4&&x<=+b.getAttribute('x')+ +b.getAttribute('width')+4&&y>=+b.getAttribute('y')-4&&y<=+b.getAttribute('y')+ +b.getAttribute('height')+4)return g.dataset.edgeEdit;}
  let best=null,dist=11;
  for(const p of svg.querySelectorAll('.roof-edit-hit')){
   const nums=p.getAttribute('d').match(/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/gi)?.map(Number);
   if(!nums||nums.length<4)continue;
   const [ax,ay,bx,by]=nums,dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
   const di=Math.hypot(x-ax-t*dx,y-ay-t*dy);
   if(di<dist){dist=di;best=p.dataset.edgeEdit;}
  }
  return best;
 };
 let press=null;const pointers=new Set();
 stage.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size!==1){press=null;return;}const id=hit(e);press=id?{id,x:e.clientX,y:e.clientY,pointer:e.pointerId}:null;},{capture:true,passive:true});
 stage.addEventListener('pointermove',e=>{if(press?.pointer===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)press=null;},{capture:true,passive:true});
 const cancel=e=>{pointers.delete(e.pointerId);press=null;};
 stage.addEventListener('pointercancel',cancel,{capture:true,passive:true});stage.addEventListener('lostpointercapture',cancel,{capture:true,passive:true});
 window.addEventListener('pointerup',e=>{
  const a=press,single=pointers.size===1;press=null;pointers.delete(e.pointerId);
  if(a&&single&&a.pointer===e.pointerId&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<10&&hit(e)===a.id)openRoofEdgeEdit(a.id);
 },{capture:true,passive:true});
 window.addEventListener('pointercancel',cancel,{capture:true,passive:true});
 svg.addEventListener('keydown',e=>{const el=e.target.closest('[data-edge-edit]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openRoofEdgeEdit(el.dataset.edgeEdit);}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initRoofEdgeEditor,{once:true});else initRoofEdgeEditor();
