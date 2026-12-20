/* Concept geometry for reference models 12–16. Not measured roof plans. */
(function(root){
"use strict";
const specs={
12:{name:"Intersecting gable",w:8,d:10,h:3.2,wall:0xf3f2ed,roof:0x526778,wood:0x946747},
13:{name:"Modern twin gable",w:10,d:10,h:6.2,wall:0xe9e6df,roof:0x38434a,wood:0x98704e},
14:{name:"Thai porch gable",w:9,d:9,h:3.3,wall:0xf4f0e6,roof:0x485663,wood:0x996a45},
15:{name:"Modern cross gable",w:9,d:10,h:3.4,wall:0xf4f4ef,roof:0x303b45,wood:0x9e7856},
16:{name:"Modern garage",w:11,d:10,h:6.1,wall:0xece9e3,roof:0x454a50,wood:0x957151}
};
const revision="pitch-v1", minPitch=23, maxPitch=40;
const ids=Object.freeze(Object.keys(specs).map(Number));
function create(THREE,id,options={}){
 const s=specs[id];if(!s)throw Error("Unknown reference model");
 const width=Number(options.width??s.w),depth=Number(options.depth??s.d);
 if(!Number.isFinite(width)||!Number.isFinite(depth)||width<4||depth<4||width>40||depth>40)throw Error("Invalid preview dimensions");
 const legacy=options.legacyPitch===true;
 const riseFor=(rise,run)=>legacy?rise:Math.max(run*Math.tan(minPitch*Math.PI/180),Math.min(rise,run*Math.tan(maxPitch*Math.PI/180)));
 const group=new THREE.Group();group.name="reference-house-"+id;
 group.userData={modelId:id,boqVerified:false,previewOnly:true,dimensionsAssumed:true,geometryRevision:legacy?"legacy":revision};
 const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.86,...extra});
 const wall=mat(s.wall,{side:THREE.DoubleSide}),roof=mat(options.roofColor??s.roof,{side:THREE.DoubleSide}),wood=mat(s.wood,{side:THREE.DoubleSide}),trim=mat(0xe9e7de),dark=mat(0x303b42),glass=mat(0x678b9f,{roughness:.25,metalness:.15}),base=mat(0x969a97),steel=mat(0x9aa3a8);
 const roles={wall:"primary60",feature:"secondary30",trim:"accent10"};
 const put=(g,m,x,y,z,name,role)=>{
  const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.name=name;o.castShadow=true;o.receiveShadow=true;
  if(role)o.userData.exteriorPaintRole=role;
  else o.userData.protectedSurface=true;
  group.add(o);return o;
 };
 const box=(x,y,z,w,h,d,m,name,role)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z,name,role);
 const plane=(points,m,name,role)=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(points.flat(),3));
  let indices=points.length===3?[0,1,2]:[0,1,2,0,2,3];
  if(name.includes("roof-face")){
   const a=new THREE.Vector3(...points[0]),b=new THREE.Vector3(...points[1]),c=new THREE.Vector3(...points[2]);
   if(b.sub(a).cross(c.sub(a)).y<0)indices=points.length===3?[0,2,1]:[0,2,1,0,3,2];
  }
  g.setIndex(indices);g.computeVertexNormals();
  return put(g,m,0,0,0,name,role);
 };
 const tube=(x,y,z,r,h,m,name)=>put(new THREE.CylinderGeometry(r,r,h,16),m,x,y,z,name);
 const beam=(a,b,r,m,name,role)=>{
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),delta=vb.clone().sub(va);
  const o=put(new THREE.BoxGeometry(r,delta.length(),r),m,0,0,0,name,role);
  o.position.copy(va.add(vb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
 };
 const foundation=.36;
 function block(cx,cz,w,d,h){
  box(cx,foundation/2,cz,w+.16,foundation,d+.16,base,"plinth",roles.feature);
  box(cx,foundation+h/2,cz,w,h,d,wall,"main-wall",roles.wall);
 }
 function gable(cx,cz,w,d,y,rise,axis="z",fill=wall){
  const transform=([x,h,z])=>axis==="z"?[cx+x,h,cz+z]:[cx+z,h,cz+x];
  rise=riseFor(rise,w/2*(axis==="z"?width/s.w:depth/s.d));
  const a=-w/2,b=w/2,c=-d/2,e=d/2,t=y+rise;
  const poly=(pts,m,name,role)=>plane(pts.map(transform),m,name,role);
  poly([[a,y,c],[0,t,c],[0,t,e],[a,y,e]],roof,"roof-face");
  poly([[0,t,c],[b,y,c],[b,y,e],[0,t,e]],roof,"roof-face");
  poly([[a,y,c],[b,y,c],[0,t,c]],fill,"gable-infill",roles.feature);
  poly([[b,y,e],[a,y,e],[0,t,e]],fill,"gable-infill",roles.feature);
  for(const z of [c,e]){beam(transform([a,y,z]),transform([0,t,z]),.13,trim,"fascia",roles.trim);beam(transform([0,t,z]),transform([b,y,z]),.13,trim,"fascia",roles.trim);}
  for(const x of [a,b])beam(transform([x,y,c]),transform([x,y,e]),.14,steel,"gutter");
 }
 function shed(cx,cz,w,d,y,rise){
  rise=riseFor(rise,d*depth/s.d);
  const a=[cx-w/2,y,cz+d/2],b=[cx+w/2,y,cz+d/2],c=[cx+w/2,y+rise,cz-d/2],e=[cx-w/2,y+rise,cz-d/2];
  plane([a,b,c,e],roof,"shed-roof-face");beam(a,b,.14,steel,"gutter");
  beam(a,e,.12,trim,"fascia",roles.trim);beam(b,c,.12,trim,"fascia",roles.trim);
 }
 function windowAt(x,y,z,w,h,side=false){
  const frame=box(x,y,z,side?.16:w,h,side?w:.16,dark,"window-frame",roles.trim);
  const off=side?.105:.105;
  box(x+(side?off:0),y,z+(side?0:off),side?.08:w*.86,h*.82,side?w*.86:.08,glass,"window-glass");
  box(x+(side?off+.045:0),y,z+(side?0:off+.045),side?.08:.065,h*.85,side?.065:.08,dark,"window-mullion",roles.trim);
  return frame;
 }
 function door(x,y,z,w=1.2,h=2.15){
  box(x,y,z,w+.18,h+.14,.15,dark,"door-frame",roles.trim);
  box(x,y,z+.09,w,h,.08,wood,"door");
 }
 function column(x,z,h){box(x,foundation+h/2,z,.24,h,.24,trim,"porch-column",roles.feature);}
 function terrace(cx,cz,w,d,y,rail=false){
  box(cx,y,cz,w,.2,d,base,"terrace",roles.feature);
  if(rail){for(const x of [cx-w/2,cx+w/2])for(const z of [cz-d/2,cz+d/2])box(x,y+.55,z,.09,1.1,.09,dark,"rail-post",roles.trim);box(cx,y+.55,cz+d/2,w,1,.07,glass,"balcony-glass");}
 }
 const w=s.w,d=s.d,h=s.h,front=d/2,top=foundation+h;
 if(id===12){
  block(0,0,w,d,h);gable(0,0,w+.8,d+.8,top,1.9);
  gable(-1.8,2.8,4.8,5.4,top+.06,1.55,"x");
  door(0,foundation+1.1,front+.05);windowAt(-2.5,1.9,front+.06,1.5,1.2);windowAt(2.5,1.9,front+.06,1.5,1.2);
  for(let i=0;i<3;i++)box(w/2+.55,.1+i*.11,2.7-i*.28,1,.2+i*.1,.55,base,"side-step");
  for(const z of [-2.2,-.7])tube(-w/2-1.05,1.25,z,.58,2.5,mat(0xd1bd91),"water-tank");
 }else if(id===13){
  block(-2.1,0,5.8,d,h);block(2.9,.4,4.2,d-.8,h-1.25);
  gable(-2.1,0,6.4,d+.6,top,2.1,"z",wood);gable(2.9,.4,4.8,d-.2,top-1.25,1.5);
  box(-2.1,top/2,front+.07,1.2,h-.3,.14,wood,"timber-accent",roles.feature);
  windowAt(-3.5,3.7,front+.15,2.1,5);windowAt(2.9,2.1,front+.02,2.5,2.4);
  door(-.6,1.45,front+.15);terrace(0,front+1.1,w,2.2,.33);
 }else if(id===14){
  block(0,0,w,d,h);gable(0,0,w+.7,d+.7,top,2.0,"z",wood);
  gable(-1.8,2.2,4.6,5.5,top+.1,1.5,"x",wood);
  terrace(0,front+1.2,6.8,2.7,.35);shed(0,front+1.2,7,2.9,2.9,.55);
  for(const x of [-3.1,3.1])column(x,front+2.4,2.55);
  for(const x of [-2.4,2.4]){box(x,.95,front+2.4,1.2,.1,.12,wood,"wood-rail",roles.feature);box(x,.65,front+2.4,1.2,.08,.1,wood,"wood-rail",roles.feature);}
  door(0,1.45,front+.05);windowAt(-2.4,1.9,front+.08,1.4,1.2);windowAt(2.4,1.9,front+.08,1.4,1.2);
 }else if(id===15){
  block(0,0,w,d,h);gable(0,0,w+.65,d+.65,top,1.9);
  gable(1.6,2.4,5.4,5.5,top+.12,1.7,"x");
  box(2.9,1.95,front+.07,2.4,3.1,.14,mat(0x587e98),"blue-siding",roles.feature);
  box(-.5,1.95,front+.11,1.9,3.1,.15,wood,"entrance-cladding",roles.feature);
  door(-.5,1.45,front+.25);windowAt(2.9,2.1,front+.2,1.6,1.45);
  const round=put(new THREE.CylinderGeometry(.62,.62,.13,32),dark,-2.7,2.3,front+.12,"round-frame",roles.trim);round.rotation.x=Math.PI/2;
  const pane=put(new THREE.CylinderGeometry(.51,.51,.14,32),glass,-2.7,2.3,front+.19,"round-glass");pane.rotation.x=Math.PI/2;
 }else{
  block(-2.5,0,6,d,h);block(3.0,-2.5,5,5,h-1.0);
  gable(-2.5,0,6.6,d+.6,top,2.0);shed(3,-2.4,5.6,5.6,top-1.0,.45);
  terrace(2.9,2.5,5.2,5.0,3.25,true);
  for(const x of [.45,5.35])column(x,front-.1,2.82);
  box(2.9,3.12,front-.05,5.3,.25,.4,trim,"garage-beam",roles.feature);
  box(-.2,3.6,front+.09,.85,4.7,.16,wood,"vertical-timber",roles.feature);
  door(-3.9,1.45,front+.08);windowAt(-2.5,4.8,front+.1,3.4,2.35);windowAt(3,4.65,.07,3.4,1.8);
  terrace(2.9,2.4,5.4,5.3,.18);
 }
 windowAt(w/2+.06,1.95,-1.3,1.4,1.2,true);
 group.scale.set(width/w,1,depth/d);
 return group;
}
function dispose(group){
 const materials=new Set(),geometries=new Set();group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}
root.SmartRoofReferenceModels=Object.freeze({ids,create,dispose,specs,revision,minPitch,maxPitch});
})(globalThis);

