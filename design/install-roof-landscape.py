from pathlib import Path
import subprocess
import sys
p=Path(sys.argv[1]);root=Path(__file__).parent;s=p.read_text()
def patch(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new,1)
script=(root/'roof-landscape.js').read_text()
assert '</script' not in script.lower()
patch('function applySceneLighting() {',script+'\nfunction applySceneLighting() {')
patch('const studioFloor = new THREE.Mesh(','studioFloor = new THREE.Mesh(')
patch('      applySceneLighting();\n      if (camOrbit.preset', '      applySceneLighting();\n      if(webglAvailable)refreshRoofLandscape(m);\n      if (camOrbit.preset')
patch('<!-- Floating Glass KPI Pill -->','''<button type="button" id="roofLandscapeToggle" aria-pressed="true"
 style="position:absolute;right:10px;top:68px;z-index:12;min-height:44px;padding:0 12px;border-radius:12px;background:#0f2924;color:white;border:1px solid #668277;font-size:12px;font-weight:700;box-shadow:0 2px 6px #172b2a35"
 onclick="roofLandscapeEnabled=!roofLandscapeEnabled;applySceneLighting();refreshRoofLandscape(calculateRoofMetrics())">🌿 ທິວທັດ: ເປີດ</button>
              <!-- Floating Glass KPI Pill -->''')
# Detail improvements in the three photo presets, independent of estimation geometry.
patch("roughness:.18,metalness:.30","roughness:.24,metalness:.12,emissive:state.glassColor,emissiveIntensity:.12")
patch("g.faces.forEach((f,i)=>poly(f,roof,'photo-roof-face-'+i,true));","""const concrete=mat('#beb9ab'),shade=mat('#333f3d'),metal=mat('#beb5a2',{roughness:.36,metalness:.64});
 function frontPane(x,y,z,w,h,name,split=true){
  box(x,y,z+.021,w+.095,h+.095,.065,frames,name+'-frame');
  box(x,y,z+.059,w,h,.027,glass,name+'-pane');
  if(split){box(x,y,z+.079,.044,h,.031,frames,name+'-mullion');box(x,y+.13*h,z+.079,w,.039,.031,frames,name+'-transom')}
  box(x,y-h/2-.055,z+.077,w+.20,.055,.14,concrete,name+'-sill');
 }
 function roundPane(x,y,z,r){
  const circle=(rr,zz,material,name)=>{
   const o=mesh(new T.CylinderGeometry(rr,rr,.065,32),material,name);o.rotation.x=Math.PI/2;o.position.set(x,y,zz)
  };
  circle(r+.068,z+.019,frames,'photo-nordic-round-frame');
  circle(r,z+.047,glass,'photo-nordic-round-glass');
  box(x,y,z+.087,.041,2*r,.028,frames,'photo-nordic-round-mullion');
  box(x,y,z+.087,2*r,.041,.028,frames,'photo-nordic-round-transom');
 }
 g.faces.forEach((f,i)=>{
  poly(f,roof,'photo-roof-face-'+i,true);
  poly(f.map(([x,y,z])=>[x,y-.075,z]),trim,'photo-soffit-'+i);
 });""")
start=s.index('  const doorW=Math.min(1.35')
end=s.index('\n }\n const porchW=',start)
s=s[:start]+"""  const doorW=Math.min(1.52,w*.43),doorH=Math.min(2.08,b.h-.36);
  const dx=m.photoId===2?cx:b.x0+w*(m.photoId===1&&b===g.blocks[1]?.76:.49);
  frontPane(dx,.28+doorH/2,b.z1,doorW,doorH,'photo-door');
  box(dx+doorW*.35,1.28,b.z1+.116,.046,.22,.059,metal,'photo-door-handle');
  const nx=b.x0+w*.22,ww=Math.min(m.photoId===2?1.22:1.04,w*.27),wh=Math.min(1.26,b.h*.37),yy=Math.min(b.h-wh/2-.17,1.67);
  frontPane(nx,yy,b.z1,ww,wh,'photo-front-window');
  if(m.photoId===1&&b===g.blocks[1]){
   const span=g.faces.flat().filter(p=>Math.abs(p[2]-b.z1)<1e-5&&p[0]>=b.x0-1e-5&&p[0]<=b.x1+1e-5);
   const gableRise=Math.max(b.h,...span.map(p=>p[1]))-b.h;
   const r=Math.min(.53,w*.17,gableRise*.25);
   if(r>=.23)roundPane(cx,b.h+gableRise*.36,b.z1,r);
   else roundPane(b.x0+w*.51,Math.min(b.h-.45,1.91),b.z1,Math.min(.36,w*.12));
   box(b.x1-w*.085,1.55,b.z1+.025,Math.min(.47,w*.13),2.51,.055,wood,'photo-nordic-timber-panel');
  }else if(w>3.25){
   frontPane(b.x1-w*.19,yy,b.z1,ww,wh,'photo-wide-window');
  }
  for(const x of [b.x0+.04,b.x1-.04]){
   box(x,.31,b.z1+.04,.10,.15,.083,concrete,'photo-plinth-corner');
   box(x,b.h-.06,b.z1+.02,.094,.11,.075,trim,'photo-fascia-corner');
  }
  for(const x of [b.x0+w*.28,b.x1-w*.28]){
   box(x,1.74,b.z0-.037,ww+.09,wh+.095,.066,frames,'photo-rear-frame');
   box(x,1.74,b.z0-.081,ww,wh,.032,glass,'photo-rear-glass');
   box(x,1.74,b.z0-.103,.045,wh,.036,frames,'photo-rear-mullion');
  }
  const side=b.x1>=m.totalX/2-m.E-.001?b.x1:(b.x0<=-m.totalX/2+m.E+.001?b.x0:null);
  if(side!==null&&d>1.3){
   const sign=side===b.x1?1:-1;
   for(const z of [b.z0+d*.34,b.z0+d*.71]){
    const sw=Math.min(1.24,d*.26);
    box(side+sign*.04,yy,z,.087,wh+.10,sw+.10,frames,'photo-side-window');
    box(side+sign*.09,yy,z,.030,wh,sw,glass,'photo-side-glass');
    box(side+sign*.11,yy,z,.043,wh,.047,frames,'photo-side-mullion');
    box(side+sign*.09,yy-wh/2-.051,z,.176,.057,sw+.2,concrete,'photo-side-sill');
   }
  }"""+s[end:]
patch("box(porchCenter,.06,m.totalZ/2+2.17,Math.min(porchW,2.0),.12,.34,base,'photo-step');","""box(porchCenter,.068,m.totalZ/2+2.17,Math.min(porchW,2.28),.136,.35,concrete,'photo-step');
 box(porchCenter,.032,m.totalZ/2+2.43,Math.min(porchW+.12,2.44),.064,.28,concrete,'photo-lower-step');
 box(porchCenter,.219,m.totalZ/2+1,Math.max(.25,porchW-.10),.034,1.96,concrete,'photo-porch-finish');
 box(porchCenter,.23,m.totalZ/2+1.55,Math.min(.84,porchW*.48),.022,.38,shade,'photo-porch-mat');""")
p.write_text(s)


subprocess.run([sys.executable, str(root/'install-house-facades.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-dimensions.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-icon.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-quote-pdf.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-shera-cladding.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-parts.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-toolbar.py'), str(p)], check=True)

subprocess.run([sys.executable, str(root/'install-roof-guide.py'), str(p)], check=True)

subprocess.run([sys.executable, str(root/'install-roof-npc.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-hologram.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-edge-edit.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-shera-calc.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-boq-categories.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-video-house.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-all-house-architecture.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-video-hip-house.py'), str(p)], check=True)
subprocess.run([sys.executable, str(root/'install-roof-calculation-audit.py'), str(p)], check=True)

subprocess.run([sys.executable, str(root/'install-offline-catalog.py'), str(p)], check=True)

# PHOTO_AI_PAUSED: retain the catalog and measured paint calculator.
s=p.read_text()
anchor='<div id="colorReport"'
assert s.count(anchor)==1
notice='<p id="srPhotoAiPaused" class="no-print" style="margin:8px 0;padding:10px;border-radius:10px;background:#fff4d8;color:#73510a">AI ປ່ຽນສີຮູບເຮືອນ / ລົບວັດຖຸ: ພັກໄວ້ກ່ອນ. Catalog ສີ, ການຄຳນວນສີ ແລະ BOQ ຍັງໃຊ້ໄດ້. AG1000: ສີຂາວອ້າງອີງ (#FFFFFF ປະມານ), ກວດແຜ່ນສີຈິງ.</p>'
p.write_text(s.replace(anchor,notice+anchor,1))
