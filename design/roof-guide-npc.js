/* Offline, illustrative full-body ROOF GUIDE NPC. Visual reference only, outside house/BOQ geometry. */
let roofGuideNpc, roofGuideNpcEnabled=true, roofNpcBoundCanvas;
function makeRoofGuideNpc(){
 const T=THREE,g=new T.Group();g.name='roof-guide-npc';
 const mat=(c,r=.9)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r});
 const blue=mat(0x1456c7),blueShade=mat(0x103b95),gold=mat(0xf4cc45),skin=mat(0xda9d76),skinLight=mat(0xe4ae88),hair=mat(0x132235),trouser=mat(0x263348),shoe=mat(0x142239),paper=mat(0xe9f1eb),clip=mat(0x586e78),white=mat(0xf5eeea),ink=mat(0x253039);
 const S=new T.SphereGeometry(1,16,12),B=new T.BoxGeometry(1,1,1);
 function egg(name,x,y,z,sx,sy,sz,m){const q=new T.Mesh(S,m);q.name=name;q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=true;g.add(q);return q;}
 function box(name,x,y,z,sx,sy,sz,m){const q=new T.Mesh(B,m);q.name=name;q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=true;g.add(q);return q;}
 function link(name,a,b,r1,r2,m){const A=new T.Vector3(...a),C=new T.Vector3(...b),v=C.clone().sub(A);const q=new T.Mesh(new T.CylinderGeometry(r2,r1,v.length(),12),m);q.position.copy(A.add(C).multiplyScalar(.5));q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());q.name=name;q.castShadow=true;g.add(q);return q;}
 // Grounded shoes, trousers and articulated knees. Total visual height about 1.76 m.
 for(const side of [-1,1]){const x=side*.098,dx=side*.018;
   egg('npc-shoe-'+side,x+dx,.066,.075,.079,.064,.137,shoe);
   box('npc-sole-'+side,x+dx,.023,.075,.143,.035,.235,ink);
   link('npc-shin-'+side,[x+dx,.13,0],[x,.46,.006],.063,.076,trouser);
   egg('npc-knee-'+side,x,.46,.006,.075,.088,.079,trouser);
   link('npc-thigh-'+side,[x,.46,.006],[x,.85,0],.075,.101,trouser);
 }
 egg('npc-hips',0,.86,0,.205,.124,.134,trouser);box('npc-belt',0,.927,.012,.326,.045,.24,shoe);
 const torso=new T.Mesh(new T.CylinderGeometry(.235,.174,.43,24),blue);torso.name='npc-blue-polo';torso.scale.z=.61;torso.position.y=1.146;torso.castShadow=true;g.add(torso);
 egg('npc-chest',0,1.30,.005,.232,.113,.14,blue);
 egg('npc-neck',0,1.421,0,.059,.081,.055,skin);
 // Collar, yellow piping and placket.
 link('npc-collar-left',[-.087,1.382,.08],[0,1.31,.131],.015,.011,gold);
 link('npc-collar-right',[.087,1.382,.08],[0,1.31,.131],.015,.011,gold);
 link('npc-polo-placket',[0,1.31,.134],[0,1.225,.145],.009,.008,blueShade);
 for(const y of [1.287,1.255])egg('npc-button',0,y,.151,.008,.008,.004,gold);
 // Left holding tape, right holding a clipboard; natural arms and cuffs.
 const arms=[{s:-1,shoulder:[-.218,1.305,0],elbow:[-.287,1.128,.015],wrist:[-.285,.983,.071]},{s:1,shoulder:[.218,1.305,0],elbow:[.274,1.13,.051],wrist:[.149,1.10,.232]}];
 for(const {s,shoulder,elbow,wrist} of arms){egg('npc-shoulder-'+s,...shoulder,.094,.104,.105,blue);const cuff=shoulder.map((a,i)=>a+(elbow[i]-a)*.65);
  link('npc-sleeve-'+s,shoulder,cuff,.091,.073,blue);link('npc-yellow-cuff-'+s,cuff,cuff.map((a,i)=>a+(elbow[i]-shoulder[i])*.08),.074,.072,gold);
  link('npc-upperarm-'+s,cuff,elbow,.052,.048,skin);
  egg('npc-elbow-'+s,...elbow,.05,.05,.05,skin);
  link('npc-forearm-'+s,elbow,wrist,.047,.039,skinLight);egg('npc-hand-'+s,...wrist,.046,.065,.038,skinLight);
 }
 box('npc-tape',-.284,.945,.08,.085,.075,.057,gold);
 const cb=box('npc-clipboard',.126,1.118,.255,.185,.242,.025,clip);cb.rotation.z=-.13;
 const pl=box('npc-paper',.126,1.118,.273,.15,.206,.009,paper);pl.rotation.z=-.13;
 box('npc-paper-clip',.11,1.219,.279,.088,.021,.018,ink).rotation.z=-.13;
 // Head geometry is a stylized 3D interpretation (the actual portrait remains the guide avatar).
 egg('npc-head',0,1.548,.005,.111,.142,.097,skinLight);
 egg('npc-jaw',0,1.486,.022,.088,.085,.085,skinLight);
 for(const side of [-1,1]){egg('npc-ear-'+side,side*.109,1.55,-.002,.022,.043,.024,skin);
  egg('npc-eye-'+side,side*.04,1.568,.089,.023,.011,.007,white);egg('npc-iris-'+side,side*.04,1.567,.095,.008,.009,.004,ink);
  link('npc-brow-'+side,[side*.061,1.594,.086],[side*.021,1.595,.098],.006,.005,hair);
 }
 egg('npc-nose',0,1.538,.102,.02,.03,.026,skin);
 link('npc-mouth',[-.027,1.505,.089],[.027,1.505,.089],.004,.004,ink);
 egg('npc-hair-cap',0,1.641,-.014,.116,.071,.102,hair);
 egg('npc-hair-back',0,1.595,-.052,.106,.093,.06,hair);
 egg('npc-side-part',-.029,1.665,.013,.086,.043,.082,hair).rotation.z=-.13;
 // Use uniform material, no employer marks or identifiable photo detail in geometry.
 return g;
}
function bindRoofGuideNpcTap(){
 const c=renderer?.domElement;if(!c||roofNpcBoundCanvas===c)return;roofNpcBoundCanvas=c;
 const fingers=new Map();let multi=false;
 c.addEventListener('pointerdown',e=>{if(!fingers.size)multi=false;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size>1)multi=true;},{passive:true});
 c.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);multi=true;},{passive:true});
 c.addEventListener('pointerup',e=>{
  const a=fingers.get(e.pointerId),single=fingers.size===1&&!multi;fingers.delete(e.pointerId);
  if(!a||!single||Math.hypot(a.x-e.clientX,a.y-e.clientY)>8||!roofGuideNpc?.visible||state.viewMode!=='realistic')return;
  const r=c.getBoundingClientRect();if(r.width<=0||r.height<=0)return;
  const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);
  roofGuideNpc.updateMatrixWorld(true);const hit=ray.intersectObject(roofGuideNpc,true)[0];if(!hit)return;
  const block=ray.intersectObject(houseGroup,true)[0];if(block&&block.distance<hit.distance)return;
  document.querySelector('[data-sr-guide="studio"]')?.click();
 },{passive:true});
}
function syncRoofGuideNpc(m){
 const b=document.getElementById('roofNpcToggle');if(!b)return;
 const real=state.viewMode==='realistic';
 b.hidden=!real;b.setAttribute('aria-pressed',String(roofGuideNpcEnabled));b.textContent=roofGuideNpcEnabled?'ຕົວລະຄອນ: ເປີດ':'ຕົວລະຄອນ: ປິດ';
 if(!webglAvailable||!scene||!houseGroup)return;
 if(!roofGuideNpc){roofGuideNpc=makeRoofGuideNpc();scene.add(roofGuideNpc);}
 roofGuideNpc.visible=real&&roofGuideNpcEnabled;
 // Place the person beside the front walkway, fully outside modeled house bounds.
 const h=new THREE.Box3().setFromObject(houseGroup);
 const maxZ=Number.isFinite(h.max.z)?Math.max(h.max.z,m.totalZ/2):m.totalZ/2;
 const x=(m.photoId===0||m.photoId===1)?-m.totalX/2+m.totalX*(m.photoId===0?.52:.53)/2:0;
 roofGuideNpc.position.set(x+.98,.018,maxZ+.92);
 roofGuideNpc.rotation.y=.21;
 bindRoofGuideNpcTap();
}
