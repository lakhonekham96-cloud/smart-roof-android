// Hologram is a display-only treatment. Never add objects to houseGroup or change metric data.
let roofHoloOriginals = new Map(), roofHoloMaterial = null, roofHoloStage = null, roofHoloStageKey = '', roofHoloOutline = null, roofHoloOutlineKey = '';
function restoreRoofHologramMaterials(){
 for(const [mesh,original] of roofHoloOriginals){mesh.material=original.material;mesh.castShadow=original.castShadow;}
 roofHoloOriginals.clear();
}
function makeRoofHologramMaterial(){
 return new THREE.ShaderMaterial({
  transparent:true,opacity:.90,depthWrite:true,side:THREE.FrontSide,
  vertexShader:`
   varying vec3 vWorld; varying vec3 vNormal; varying vec3 vEye;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    vWorld=(modelMatrix*vec4(position,1.)).xyz;
    vNormal=normalize(normalMatrix*normal);vEye=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 vWorld; varying vec3 vNormal; varying vec3 vEye;
   void main(){
    float face=abs(dot(normalize(vNormal),normalize(vEye)));
    float rim=pow(1.-face,2.3);
    float scan=1.-smoothstep(.015,.055,abs(fract(vWorld.y*4.)-.5));
    vec3 c=mix(vec3(.055,.35,.52),vec3(.10,.76,.96),pow(face,1.4)*.65+rim*.32);
    c=mix(c,vec3(.37,1.,.98),clamp(rim*.85+scan*.24,0.,1.));
    gl_FragColor=vec4(c,.76+rim*.20);
   }`
 });
}
function syncRoofHologram(m){
 const active=state.viewMode==='hologram'&&webglAvailable;
 const stage=document.getElementById('roofCanvasStage'),caption=document.getElementById('roofHologramCaption'),style=document.getElementById('roofStyleTools');
 stage.classList.toggle('roof-holo-active',active);caption.hidden=!active;
 style.hidden=active;
 document.getElementById('roofToolDock').classList.toggle('holo-dock',active);
 if(!scene||!houseGroup||!studioFloor)return;
 if(!active){
  restoreRoofHologramMaterials();
  if(roofHoloStage)roofHoloStage.visible=false;
  if(roofHoloOutline)roofHoloOutline.visible=false;
  return;
 }
 // The normal landscape/floor is hidden only for this representation.
 studioFloor.visible=false;if(roofLandscape)roofLandscape.visible=false;
 scene.fog=null;stage.style.backgroundImage='';
 if(!roofHoloMaterial)roofHoloMaterial=makeRoofHologramMaterial();
 houseGroup.traverse(o=>{
  if(!o.isMesh||roofHoloOriginals.has(o)||!o.geometry?.attributes?.normal)return;
  roofHoloOriginals.set(o,{material:o.material,castShadow:o.castShadow});
  o.material=roofHoloMaterial;o.castShadow=false;
 });
 const diameter=Math.max(8,Math.hypot(m.totalX,m.totalZ)+5),key=diameter.toFixed(3);
 if(!roofHoloStage||roofHoloStageKey!==key){
  if(roofHoloStage){
   scene.remove(roofHoloStage);roofHoloStage.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  }
  roofHoloStage=new THREE.Group();roofHoloStage.name='roof-hologram-display';
  const grid=new THREE.GridHelper(diameter*1.25,Math.max(8,Math.min(40,Math.ceil(diameter*1.25))),0x168bac,0x174260);
  grid.position.y=-.035;grid.material.transparent=true;grid.material.opacity=.33;roofHoloStage.add(grid);
  for(const [radius,opacity] of [[diameter*.49,.8],[diameter*.51,.35],[diameter*.54,.15]]){
   const ring=new THREE.Mesh(new THREE.RingGeometry(radius-.025,radius+.025,96),new THREE.MeshBasicMaterial({color:0x3aebff,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false}));
   ring.rotation.x=-Math.PI/2;ring.position.y=-.02;roofHoloStage.add(ring);
  }
  scene.add(roofHoloStage);roofHoloStageKey=key;
 }
 roofHoloStage.visible=true;
 // Cyan architectural outlines: read the same source facets, but keep a separate
 // scene object, with no red-edge selection or BOQ mutation.
 const outlineKey=roofPartsKey(m);
 if(roofHoloOutlineKey!==outlineKey||!roofHoloOutline){
  if(roofHoloOutline){scene.remove(roofHoloOutline);roofHoloOutline.geometry.dispose();roofHoloOutline.material.dispose();}
  const triangles=m.photoGeometry?roofPhotoParts(m):roofPartTriangles;
  const edges=m.photoId===4?compoundHipEdges(m):SmartRoofParts.modelEdges(triangles,[]);
  const positions=edges.flatMap(e=>[e.a[0],e.a[1]+.025,e.a[2],e.b[0],e.b[1]+.025,e.b[2]]);
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  roofHoloOutline=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x89ffff,transparent:true,opacity:.85,depthWrite:false,depthTest:false}));
  roofHoloOutline.name='roof-hologram-display-outline';roofHoloOutline.renderOrder=4;
  scene.add(roofHoloOutline);roofHoloOutlineKey=outlineKey;
 }
 roofHoloOutline.visible=true;
}
