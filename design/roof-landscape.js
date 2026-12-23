/* Standalone, procedural landscape for the primary offline 3D studio. */
let roofLandscape, roofLandscapeKey, roofLandscapeEnabled=true;
let studioFloor;
function refreshRoofLandscape(m){
 const button=document.getElementById('roofLandscapeToggle');
 const realistic=state.viewMode==='realistic', show=realistic&&roofLandscapeEnabled;
 button.hidden=!realistic;
 button.setAttribute('aria-pressed',String(roofLandscapeEnabled));
 button.textContent=roofLandscapeEnabled?'🌿 ທິວທັດ: ເປີດ':'🌿 ທິວທັດ: ປິດ';
 if(!scene||!studioFloor)return;
 studioFloor.visible=!show;
 const golden=state.lightingMode==='golden';
 const viewport=document.getElementById('viewport3DWrapper');
 viewport.style.backgroundImage=show?(golden?'radial-gradient(circle at 74% 25%, #fff1c8 0%, transparent 21%),linear-gradient(#d0a1ad,#f4ca98 63%,#e8dac2)':'radial-gradient(ellipse at 72% 25%, #ffffffbc 0%, transparent 24%),radial-gradient(ellipse at 20% 37%, #ffffff9c 0%, transparent 29%),linear-gradient(#72b9df,#d5ebf0 68%,#eef4ed)'):'';
 if(!show){if(roofLandscape)roofLandscape.visible=false;return}
 scene.fog=new THREE.Fog(golden?0xe9c5a1:0xcfe4eb,25,144);
 const key=[state.shape,m.totalX,m.totalZ].join(':');
 if(roofLandscapeKey===key){roofLandscape.visible=true;return}
 if(roofLandscape){
  scene.remove(roofLandscape);
  const geometries=new Set(),materials=new Set();
  roofLandscape.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose()});
 }
 roofLandscape=makeRoofLandscape(m);roofLandscapeKey=key;scene.add(roofLandscape);
}
function makeRoofLandscape(m){
 const T=THREE, group=new T.Group(),dummy=new T.Object3D(),tone=new T.Color();
 group.name='roof-landscape';
 let seed=771;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.96,...extra});
 const hx=m.totalX/2,hz=m.totalZ/2,front=hz+(m.photoGeometry?2:.45);
 const size=Math.max(115,hx*2+45,hz*2+45);
 const turf=document.createElement('canvas');turf.width=turf.height=256;
 const ctx=turf.getContext('2d');
 ctx.fillStyle='#758b4e';ctx.fillRect(0,0,256,256);
 for(let i=0;i<4100;i++){
  ctx.fillStyle=['#6c874b','#91a161','#667e44','#879551'][i%4];
  ctx.fillRect(rand()*256,rand()*256,1+rand()*4,1+rand()*5);
 }
 const texture=new T.CanvasTexture(turf);texture.encoding=T.sRGBEncoding;
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(size/7,size/7);texture.anisotropy=4;
 const ground=new T.Mesh(new T.PlaneGeometry(size,size),mat('#f1f1e8',{map:texture}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;ground.name='landscape-lawn';group.add(ground);
 function batch(name,geometry,rows,palette,cast=false){
  const mesh=new T.InstancedMesh(geometry,mat('#ffffff'),rows.length);
  rows.forEach(([x,y,z,sx,sy,sz,r,c],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,r,0);dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tone.set(palette[c%palette.length]).convertSRGBToLinear());
  });
  mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;group.add(mesh);
 }
 const walkX=m.photoId===0||m.photoId===1?-hx+m.totalX*(m.photoId===0?.52:.53)/2:0;
 const walk=[];
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)walk.push([walkX+(j-1)*.60,.005,front+.39+i*.61,.578,.054,.575,0,i+j]);
 batch('landscape-stone-walk',new T.BoxGeometry(),walk,['#b5ada0','#bcb4a6','#a59f92','#cbc0ab']);
 const trunks=[],leaves=[],shrubs=[],flowers=[],hills=[];
 for(let i=0;i<17;i++){
  const angle=2*Math.PI*i/17+.12, x=Math.cos(angle)*(hx+5+rand()*9), z=Math.sin(angle)*(hz+6+rand()*10);
  if(z>0&&Math.abs(x)<hx+3)continue;
  const height=1.9+rand()*2.45, spread=.74+rand()*.85;
  trunks.push([x,height*.46,z,.17+rand()*.13,height*.92,.23,0,i]);
  for(let k=0;k<7;k++){
   const a=k*2.4;
   leaves.push([x+Math.cos(a)*spread*.60,height*.78+k*.23,z+Math.sin(a)*spread*.60,spread,spread*(.78+rand()*.24),spread*.87,a,i+k]);
  }
 }
 for(let i=0;i<22;i++){
  const side=i%2?1:-1,z=front-.7+Math.floor(i/3)*.45,x=side*(hx+.72+rand()*1.4);
  const s=.21+rand()*.34;
  shrubs.push([x,s*.61,z,s*1.2,s,s,rand()*3,i]);
  if(i%3)for(let k=0;k<3;k++)flowers.push([x+(rand()-.5)*s,s*(1.1+rand()*.23),z+(rand()-.5)*s,.078,.064,.078,0,i+k]);
 }
 for(let i=0;i<21;i++){
  const a=i*2*Math.PI/21, radius=Math.max(57,hx+29,hz+29)+rand()*11;
  hills.push([Math.cos(a)*radius,-2.1,Math.sin(a)*radius,11+rand()*15,4+rand()*10,8+rand()*11,a,i]);
 }
 batch('landscape-distant-hills',new T.IcosahedronGeometry(1,2),hills,['#829e87','#789684','#789692','#8ea690']);
 batch('landscape-tree-trunks',new T.CylinderGeometry(.31,.58,1,7),trunks,['#65513a','#745b45','#654733'],true);
 batch('landscape-tree-canopy',new T.IcosahedronGeometry(1,2),leaves,['#456c3d','#577d43','#66874e','#76904f','#385946'],true);
 batch('landscape-shrubs',new T.IcosahedronGeometry(1,1),shrubs,['#5a7741','#628350','#6e8956','#547244']);
 batch('landscape-flowers',new T.IcosahedronGeometry(1,0),flowers,['#f4d793','#f0e6c8','#dcb29b']);
 return group;
}
