(function(){
'use strict';
const $=id=>document.getElementById(id);
const S={active:false,night:false,door:false,window:false,walking:false,home:null,bounds:null,joints:[],glow:[],lights:null,start:0,base:null};
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const ready=()=>!!(window.THREE&&typeof webglAvailable!=='undefined'&&webglAvailable&&houseGroup&&roofGuideNpc&&state.viewMode==='realistic'&&!videoHouseInterior&&roofGuideNpcEnabled);
function visible(o){for(let x=o;x;x=x.parent)if(!x.visible)return false;return true;}
function status(t){$('npcLifeStatus').textContent=t;}
function controls(){
 const ok=ready();$('npcLifePanel').hidden=!ok;
 $('npcLifeStart').disabled=!ok;
 for(const id of ['npcLifeWalk','npcLifeDoor','npcLifeWindow','npcLifeNight','npcLifeStop'])$(id).disabled=!S.active;
 $('npcLifeDoor').disabled=!S.active||!S.joints.some(j=>j.type==='door');
 $('npcLifeWindow').disabled=!S.active||!S.joints.some(j=>j.type==='window');
 for(const [id,v] of [['npcLifeWalk',S.walking],['npcLifeDoor',S.door],['npcLifeWindow',S.window],['npcLifeNight',S.night]])$(id).setAttribute('aria-pressed',String(v));
}
function walkPose(t){
 if(!S.base)return;
 for(const x of S.base){x.o.position.copy(x.pos);if(S.walking&&motion()){const lift=Math.max(0,Math.sin(t*8+x.phase));x.o.position.y+=lift*.033;x.o.position.z+=Math.sin(t*8+x.phase)*x.weight;}}
}
function restore(){
 if(S.home&&roofGuideNpc){roofGuideNpc.position.copy(S.home.pos);roofGuideNpc.rotation.copy(S.home.rot);}
 S.walking=false;walkPose(0);
 for(const j of S.joints){j.o.position.copy(j.pos);j.o.quaternion.copy(j.rot);}
 for(const j of S.glow){j.o.material=j.original;j.clone.dispose();}
 if(S.lights&&scene){scene.remove(S.lights);S.lights.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
 if(S.night)restoreLighting();
 Object.assign(S,{active:false,night:false,door:false,window:false,walking:false,home:null,bounds:null,joints:[],glow:[],lights:null,base:null});
 controls();status('ໂໝດສາທິດພາຍນອກ · ບໍ່ແມ່ນຜັງເຮືອນຈິງ');
}
function start(){
 if(!ready())return;restore();
 S.active=true;S.home={pos:roofGuideNpc.position.clone(),rot:roofGuideNpc.rotation.clone()};
 const b=new THREE.Box3().setFromObject(houseGroup);
 if(![b.min.x,b.max.x,b.max.z].every(Number.isFinite)){restore();return;}
 S.bounds=b;S.lightOriginal={fog:scene.fog,background:scene.background,hc:hemiLight.color.clone(),gc:hemiLight.groundColor.clone(),hi:hemiLight.intensity,sc:sunLight.color.clone(),si:sunLight.intensity,ri:rimLight.intensity};
 S.base=roofGuideNpc.children.filter(o=>/^npc-(shoe|sole|shin|knee|thigh)-/.test(o.name)).map(o=>({o,pos:o.position.clone(),phase:o.name.endsWith('-1')&&!o.name.endsWith('--1')?0:Math.PI,weight:/shoe|sole/.test(o.name)?.12:.04}));
 const candidates=[];
 houseGroup.traverse(o=>{
  if(!o.isMesh||!visible(o)||!o.geometry||Array.isArray(o.material))return;
  const box=new THREE.Box3().setFromObject(o),sz=box.getSize(new THREE.Vector3());
  const glazed=o.name==='facade-glazed-pane'&&o.parent?.name==='facade-glazed-unit';
  const front=sz.x>sz.z*3;
  const tag=o.userData.npcLifeLeaf||(/(?:^|-)door-panel$|photo-door-pane$|porch-entry-glass$/.test(o.name)?'door':glazed?(sz.y>1.8?'door':'window'):front&&/(?:window-glass|window-pane)$/.test(o.name)?(o.name==='video-window-glass'&&sz.y>1.8?'door':'window'):null);
  if(tag&&sz.y>.5&&sz.x+sz.z>.35&&(glazed||front||o.userData.npcLifeLeaf)){candidates.push({o,type:tag,sliding:glazed});}
  const isGlass=o.userData.npcLifeGlass||/(?:window-glass|window-pane|glazed-pane|side-glass|back-window|round-glass|door-tall-inset-glass)$/.test(o.name);
  if(isGlass&&o.material?.emissive&&S.glow.length<48){const clone=o.material.clone();S.glow.push({o,original:o.material,clone});}
 });
 // Hinges use original local transforms. Only explicit tagged leaves, not walls or fixed frames.
 const doors=candidates.filter(c=>c.type==='door'),windows=candidates.filter(c=>c.type==='window');
 for(const {o,type,sliding} of [...doors.slice(0,1),...windows.slice(0,1)]){
  o.geometry.computeBoundingBox();const q=o.geometry.boundingBox;if(!q)continue;
  const pos=o.position.clone(),rot=o.quaternion.clone();
  const hinge=new THREE.Vector3(q.min.x,0,0).multiply(o.scale).applyQuaternion(rot).add(pos);
  S.joints.push({o,type,pos,rot,hinge,sliding,slide:(q.max.x-q.min.x)*.55,value:0});
 }
 controls();status('ສາທິດພາຍນອກ: ຍ່າງ, ແສງຄ່ຳ, ບານຈຳລອງສະເພາະແບບທີ່ຮອງຮັບ');
}
function restoreLighting(){const b=S.lightOriginal;if(!b)return;scene.fog=b.fog;scene.background=b.background;hemiLight.color.copy(b.hc);hemiLight.groundColor.copy(b.gc);hemiLight.intensity=b.hi;sunLight.color.copy(b.sc);sunLight.intensity=b.si;rimLight.intensity=b.ri;}
function night(){
 if(!S.active)return;S.night=!S.night;
 if(S.night){
  hemiLight.color.setHex(0x9cb5ee);hemiLight.groundColor.setHex(0x334155);hemiLight.intensity=.30;
  sunLight.color.setHex(0xb4c7ff);sunLight.intensity=.14;rimLight.intensity=.16;
  scene.fog=new THREE.FogExp2(0x253552,.002);scene.background=new THREE.Color(0x263651);
  S.lights=new THREE.Group();S.lights.name='npc-life-visual-lights';
  const b=S.bounds,x=(b.min.x+b.max.x)/2;
  for(const dx of [-1,1]){const l=new THREE.PointLight(0xffba70,1.0,9,1.5);l.position.set(x+dx*Math.min(2,(b.max.x-b.min.x)*.25),1.8,b.max.z+.35);S.lights.add(l);}
  scene.add(S.lights);
  for(const j of S.glow){j.clone.emissive.setHex(0xffba70);j.clone.emissiveIntensity=.7;j.o.material=j.clone;}
 }else{restoreLighting();if(S.lights)scene.remove(S.lights);S.lights=null;for(const j of S.glow)j.o.material=j.original;}
 controls();
}
function toggleLeaf(type){
 if(!S.active)return;S[type]=!S[type];
 if(!motion())animateLeaves(true);
 controls();status('ສາທິດບານເທົ່ານັ້ນ · ບໍ່ແມ່ນທາງເຂົ້າຈິງ');
}
function walk(){if(!S.active)return;S.walking=!S.walking;S.start=performance.now();if(!S.walking){roofGuideNpc.position.copy(S.home.pos);roofGuideNpc.rotation.copy(S.home.rot);walkPose(0);}controls();}
function animateLeaves(snap=false){
 for(const j of S.joints){
  const target=S[j.type]?1:0;j.value=snap?target:j.value+(target-j.value)*.18;
  if(Math.abs(target-j.value)<.001)j.value=target;
  if(j.sliding){j.o.position.copy(j.pos);j.o.position.x+=j.slide*j.value;j.o.position.z+=.04*j.value;continue;}
  const rot=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-.65*j.value);
  j.o.quaternion.copy(rot.clone().multiply(j.rot));j.o.position.copy(j.pos.clone().sub(j.hinge).applyQuaternion(rot).add(j.hinge));
 }
}
function tick(){
 if(!S.active)return;if(!ready()){restore();return;}
 animateLeaves(!motion());
 if(S.walking){const t=(performance.now()-S.start)/1000,b=S.bounds,span=Math.min(4,Math.max(1,(b.max.x-b.min.x)*.4)),center=S.home.pos.x;
  const x=motion()?center+span*.5*Math.sin(t*.65):center;
  roofGuideNpc.position.set(x,S.home.pos.y,b.max.z+1.20);
  roofGuideNpc.rotation.y=motion()?(Math.cos(t*.65)>=0?Math.PI/2:-Math.PI/2):S.home.rot.y;walkPose(t);
 }
}
function init(){const $p=$('npcLifePanel');if(!$p)return;
 $('npcLifeStart').onclick=start;$('npcLifeWalk').onclick=walk;$('npcLifeDoor').onclick=()=>toggleLeaf('door');$('npcLifeWindow').onclick=()=>toggleLeaf('window');$('npcLifeNight').onclick=night;$('npcLifeStop').onclick=restore;controls();}
window.SmartRoofNpcLife={sync:()=>{if(S.active)restore();else controls();},beforeDispose:restore,tick,testState:()=>({active:S.active,walking:S.walking,night:S.night,doors:S.joints.filter(j=>j.type==='door').length,windows:S.joints.filter(j=>j.type==='window').length,glow:S.glow.length,bounds:S.bounds?{maxZ:S.bounds.max.z}:null})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
