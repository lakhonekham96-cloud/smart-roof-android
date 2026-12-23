"""Install an offline, display-only dimension toggle into the combined app."""
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)

patch('<!-- Floating Glass KPI Pill -->','''<button id="roofDimToggle" type="button" aria-pressed="false" aria-controls="roofDimPanel roofDimOverlay"
 style="position:absolute;left:50%;top:68px;transform:translateX(-50%);z-index:12;min-height:44px;padding:0 11px;white-space:nowrap;border-radius:12px;background:#15283a;color:#fff;border:1px solid #91a8bc;font-size:12px;font-weight:800"
 onclick="toggleRoofDimensions()">ຂະໜາດ</button>
 <svg id="roofDimOverlay" aria-hidden="true" hidden style="display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8"></svg>
 <!-- Floating Glass KPI Pill -->''')
patch('<button type="button" id="btnBackTo3D"','''<button id="roofDimToggle2D" type="button" aria-pressed="false" aria-controls="roofDimPanel" onclick="toggleRoofDimensions()"
 style="padding:0 9px;min-height:44px;color:white;background:#15283a;border-radius:9px;margin:0 5px;white-space:nowrap;font-size:12px;font-weight:800">ຂະໜາດ</button>
 <button type="button" id="btnBackTo3D"''')
patch('<!-- Geometry Measurement Footer Strip -->','''<section id="roofDimPanel" hidden aria-label="ຂະໜາດເຮືອນແລະຫຼັງຄາ" style="padding:10px 12px;background:#f0f7fa;border-top:1px solid #b4cad4;color:#15283a;font-size:12px">
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:9px">
     <div><strong style="color:#075985">ຕົວເຮືອນ (ກວ້າງ × ຍາວ)</strong><div id="roofDimHouse" style="font-size:15px;font-weight:800"></div></div>
     <div><strong id="roofDimRoofLabel" style="color:#92400e">ຫຼັງຄາແນວຮາບ</strong><div id="roofDimRoof" style="font-size:15px;font-weight:800"></div></div>
   </div>
   <p id="roofDimFacts" style="margin:6px 0 0;font-weight:600;overflow-wrap:anywhere"></p>
 </section>
 <!-- Geometry Measurement Footer Strip -->''')
js=r"""
let roofDimsOn=false;
let roofDimsModel=null, roofDimsLast='';
const roofDimsM=n=>Number(n).toFixed(2);
function toggleRoofDimensions(){
 roofDimsOn=!roofDimsOn;
 syncRoofDimensions(calculateRoofMetrics());
}
function syncRoofDimensions(m){
 const overlay=document.getElementById('roofDimOverlay');
 const panel=document.getElementById('roofDimPanel');
 for(const id of ['roofDimToggle','roofDimToggle2D']){
  const button=document.getElementById(id);
  button.setAttribute('aria-pressed',String(roofDimsOn));
  button.style.background=roofDimsOn?'#036879':'#15283a';
 }
 const active=roofDimsOn&&state.viewMode!=='plan2d'&&webglAvailable;
 overlay.hidden=!active;overlay.style.display=active?'block':'none';panel.hidden=!roofDimsOn;
 if(!roofDimsOn){roofDimsModel=null;roofDimsLast='';return}
 let x0=-m.totalX/2,x1=m.totalX/2,z0=-m.totalZ/2,z1=m.totalZ/2;
 let elevation=3.45;
 if(m.photoGeometry){
  const pts=m.photoGeometry.faces.flat();
  x0=Math.min(...pts.map(p=>p[0]));x1=Math.max(...pts.map(p=>p[0]));
  z0=Math.min(...pts.map(p=>p[2]));z1=Math.max(...pts.map(p=>p[2]));
  elevation=Math.min(...pts.map(p=>p[1]));
 }
 const roofX=x1-x0, roofZ=z1-z0, swap=m.W<m.L;
 document.getElementById('roofDimHouse').textContent=[swap?m.houseZ:m.houseX,swap?m.houseX:m.houseZ].map(roofDimsM).join(' × ')+' ມ.';
 document.getElementById('roofDimRoof').textContent=[swap?roofZ:roofX,swap?roofX:roofZ].map(roofDimsM).join(' × ')+' ມ.';
 document.getElementById('roofDimRoofLabel').textContent=m.photoGeometry?'ຫຼັງຄາລວມມຸກ (ແນວຮາບ)':'ຫຼັງຄາຫຼັກ (ແນວຮາບ)';
 document.getElementById('roofDimFacts').textContent='ຊາຍຄາ '+roofDimsM(m.E)+' ມ. • ພື້ນທີ່ລາດ '+roofDimsM(m.slopedArea)+' ມ² • '+(m.photoGeometry?'ຄ່າຈາກແບບຈຳລອງ':'ຂະໜາດຫຼັກບໍ່ລວມສ່ວນຍື່ນພິເສດ');
 const hx=m.houseX/2,hz=m.houseZ/2;
 const houseFront=z1>hz?Math.min(z1+.30,hz+2.4):hz+.55;
 const houseSide=Math.max(x1,hx)+.35;
 const roof={color:'#fde68a',edge:'#6e3c12'},house={color:'#a5f3fc',edge:'#0b415b'};
 roofDimsModel=[
  {a:[-hx,.15,houseFront],b:[hx,.15,houseFront],n:m.houseX,tag:'ເຮືອນ',...house},
  {a:[houseSide,.15,-hz],b:[houseSide,.15,hz],n:m.houseZ,tag:'ເຮືອນ',...house},
  {a:[x0,elevation,z1+.24],b:[x1,elevation,z1+.24],n:roofX,tag:'ຫຼັງຄາ',...roof},
  {a:[x1+.24,elevation,z0],b:[x1+.24,elevation,z1],n:roofZ,tag:'ຫຼັງຄາ',...roof}
 ];
 roofDimsLast='';
}
function drawRoofDimensions(){
 if(!roofDimsOn||!roofDimsModel||state.viewMode==='plan2d'||!camera||!renderer)return;
 const svg=document.getElementById('roofDimOverlay'),w=svg.clientWidth,h=svg.clientHeight;
 if(!w||!h)return;
 const key=[w,h,...camera.position.toArray(),...camera.quaternion.toArray(),camera.aspect].join('/');
 if(key===roofDimsLast)return;
 roofDimsLast=key;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 const coords=p=>{
  const q=new THREE.Vector3(...p).project(camera);
  return [(q.x+1)*w/2,(1-q.y)*h/2,q.z];
 };
 const fmt=n=>Math.round(n*10)/10;
 const markup=[],used=[];
 for(const q of roofDimsModel){
  const [a,b]=[coords(q.a),coords(q.b)];
  if([...a,...b].some(n=>!Number.isFinite(n))||Math.abs(a[2])>1||Math.abs(b[2])>1)continue;
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(len<35)continue;
  const u=[(b[0]-a[0])/len,(b[1]-a[1])/len],v=[-u[1],u[0]];
  let x=(a[0]+b[0])/2+v[0]*11,y=(a[1]+b[1])/2+v[1]*11;
  if(x<26||x>w-26||y<116||y>h-91)continue;
  x=Math.max(57,Math.min(w-57,x));
  if(used.some(t=>Math.abs(x-t[0])<102&&Math.abs(y-t[1])<26))y+=28;
  if(y>h-86||used.some(t=>Math.abs(x-t[0])<102&&Math.abs(y-t[1])<23))continue;
  used.push([x,y]);
  const p=t=>t.slice(0,2).map(fmt).join(' ');
  const path='M '+p(a)+' L '+p(b)+' M '+p([a[0]-v[0]*5,a[1]-v[1]*5])+' L '+p([a[0]+v[0]*5,a[1]+v[1]*5])+
   ' M '+p([b[0]-v[0]*5,b[1]-v[1]*5])+' L '+p([b[0]+v[0]*5,b[1]+v[1]*5]);
  const stroke=(color,width)=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>';
  markup.push(stroke(q.edge,5)+stroke(q.color,2.25)+'<rect x="'+fmt(x-53)+'" y="'+fmt(y-13)+'" width="106" height="23" rx="9" fill="'+q.edge+'" opacity=".96"/>'+
   '<text x="'+fmt(x)+'" y="'+fmt(y+3)+'" text-anchor="middle" fill="'+q.color+'" font-size="12" font-family="sans-serif" font-weight="800">'+q.tag+' '+roofDimsM(q.n)+' ມ.</text>');
 }
 svg.innerHTML=markup.join('');
}
"""
patch('function applySceneLighting() {',js+'\nfunction applySceneLighting() {')
patch('      updatePhotoLookButton();\n      if (camOrbit.preset','      updatePhotoLookButton();\n      syncRoofDimensions(m);\n      if (camOrbit.preset')
patch('        renderer.render(scene, camera);\n      }\n    }\n\n    function disposeHouseGroup','        renderer.render(scene, camera);\n        drawRoofDimensions();\n      }\n    }\n\n    function disposeHouseGroup')
patch("          render2DPlanCanvas(calculateRoofMetrics());\n        } else {\n          v3d.classList", "          render2DPlanCanvas(calculateRoofMetrics());\n          syncRoofDimensions(calculateRoofMetrics());\n        } else {\n          v3d.classList")
p.write_text(s)

