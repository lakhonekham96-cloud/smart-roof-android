/* Primary SMART ROOF v7 viewer adapter for three photo-inspired concept shapes. */
const PHOTO_SHAPES=['photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip'];
function photoShapeId(shape){return PHOTO_SHAPES.indexOf(shape)}
function photoRoofGeometry(shape,w,d,pitch,eave){
 const id=photoShapeId(shape);
 if(id<0)return null;
 const porchPitch=id===4?pitch:id===0?Math.min(25,pitch):5;
 return {...SmartRoofPhotoModels.model(id,w,d,pitch,2,Math.min(35,porchPitch),eave),porchPitch};
}
function photoRoofThree(m,wire,colorObj,wallObj,woodObj){
 const g=m.photoGeometry, T=THREE;
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.78,side:T.DoubleSide,wireframe:wire,...extra});
 const wall=mat(wallObj.hex),wood=mat(woodObj.base),trim=mat(state.trimStyle==='dark'?'#273444':state.trimStyle==='gold'?'#d6a64f':'#f4f0e7'),base=mat('#969a98'),frames=mat(state.frameColor),glass=mat(state.glassColor,{roughness:.18,metalness:.30});
 const tex=wire?{}:createRoofTileTextures(colorObj),roof=mat(wire?colorObj.hex:'#ffffff',{map:tex.map||null,bumpMap:tex.bumpMap||null,bumpScale:.035,roughness:.68});
 function mesh(geo,material,name){const o=new T.Mesh(geo,material);o.name=name;o.castShadow=true;o.receiveShadow=true;houseGroup.add(o);return o}
 function poly(points,material,name,uv=false){
  const order=points.length===3?[0,1,2]:[0,1,2,0,2,3],pos=order.flatMap(i=>points[i]),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(uv){
   // Align tile courses to the level eave/ridge edge rather than rotating
   // textures 90 degrees when face vertices are ordered upslope first.
   const i=points.findIndex((p,k)=>Math.abs(p[1]-points[(k+1)%points.length][1])<1e-7);
   const k=i<0?0:i,a=new T.Vector3(...points[k]),u=new T.Vector3(...points[(k+1)%points.length]).sub(a).normalize();
   const normal=new T.Vector3(...points[1]).sub(new T.Vector3(...points[0])).cross(new T.Vector3(...points[2]).sub(new T.Vector3(...points[0]))).normalize();
   if(normal.y<0)normal.negate();
   const v=normal.clone().cross(u).normalize();if(v.y<0)v.negate();
   const cpac=state.tileSystem==='cpac',mu=cpac?1.2:.9,mv=cpac?4*state.cpacSpacing/100:state.twinSize/100-.2;
   geo.setAttribute('uv',new T.Float32BufferAttribute(order.flatMap(i=>{const d=new T.Vector3(...points[i]).sub(a);return [d.dot(u)/mu,d.dot(v)/mv]}),2))
  }
  geo.computeVertexNormals();return mesh(geo,material,name);
 }
 function box(cx,y,cz,w,h,d,material,name){if(Math.min(w,h,d)<=0)return;const o=mesh(new T.BoxGeometry(w,h,d),material,name);o.position.set(cx,y,cz);return o}
 function beam(a,b,material,name){const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u);if(delta.length()<1e-6)return;const o=mesh(new T.BoxGeometry(.105,delta.length(),.105),material,name);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
 g.faces.forEach((f,i)=>poly(f,roof,'photo-roof-face-'+i,true));
 g.walls.forEach((w,i)=>poly(w.points,w.color==='#a67c57'?wood:wall,'photo-wall-'+i));
 g.lines.forEach(e=>beam(e.a,e.b,trim,'photo-'+e.type));
 for(const b of g.blocks){
  const w=b.x1-b.x0,d=b.z1-b.z0,cx=(b.x1+b.x0)/2,cz=(b.z1+b.z0)/2;
  box(cx,.14,cz,w+.12,.28,d+.12,base,'photo-plinth');
  const doorW=Math.min(1.35,w*.40),doorH=Math.min(2.1,b.h-.3);
  box(cx,.28+doorH/2,b.z1+.025,doorW+.10,doorH+.10,.06,frames,'photo-door-frame');
  box(cx,.28+doorH/2,b.z1+.07,doorW,doorH,.04,glass,'photo-door-glass');
  for(const x of [b.x0+w*.2,b.x1-w*.2]){
   const ww=Math.min(.95,w*.22),wh=Math.min(1.15,b.h*.40),yy=Math.min(b.h-wh/2-.12,1.68);
   box(x,yy,b.z1+.045,ww+.08,wh+.08,.08,frames,'photo-window');
   box(x,yy,b.z1+.095,ww,wh,.035,glass,'photo-window-pane');
  }
  if(d>2.5){const wh=1.12,ww=Math.min(1.28,d*.3);box(b.x1+.045,1.7,cz,.08,wh+.1,ww+.1,frames,'photo-side-window');box(b.x1+.095,1.7,cz,.035,wh,ww,glass,'photo-side-glass')}
 }
 const porchW=m.totalX*[.52,.53,1][m.photoId],porchCenter=-m.totalX/2+porchW/2;
 box(porchCenter,.10,m.totalZ/2+1,porchW,.20,2,base,'photo-porch');
 box(porchCenter,.06,m.totalZ/2+2.17,Math.min(porchW,2.0),.12,.34,base,'photo-step');
 // Drainage design remains unvalidated for these new concepts. No stale computed count.
 for(const id of ['rainG','rainP','rainF']){const e=document.getElementById(id);if(e)e.textContent='—'}
 rain.q=null;
}
function photoRoofPlan(m,ctx,cw,ch,color){
 const g=m.photoGeometry,pts=g.faces.flat(),minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minZ=Math.min(...pts.map(p=>p[2])),maxZ=Math.max(...pts.map(p=>p[2]));
 const s=Math.min(Math.max(20,cw-44)/(maxX-minX),Math.max(20,ch-56)/(maxZ-minZ)),point=p=>[cw/2+(p[0]-(minX+maxX)/2)*s,ch/2+(p[2]-(minZ+maxZ)/2)*s];
 for(const f of g.faces){ctx.beginPath();f.forEach((p,i)=>i?ctx.lineTo(...point(p)):ctx.moveTo(...point(p)));ctx.closePath();ctx.fillStyle=color+'44';ctx.fill();ctx.strokeStyle='#334155';if(m.photoId!==4)ctx.stroke()}
 for(const e of g.lines){ctx.beginPath();ctx.moveTo(...point(e.a));ctx.lineTo(...point(e.b));ctx.lineWidth=2;ctx.strokeStyle=({ridge:'#b91c1c',eave:'#0f766e',flashing:'#d97706',verge:'#334155',highEdge:'#475569',hip:'#64748b',valley:'#7c3aed'})[e.type];ctx.stroke()}
 ctx.fillStyle='#17283a';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(m.slopedArea.toFixed(2)+' m² • ມຸກ +2 m • ຄ່າປະເມີນ',cw/2,ch-8);
}
