"""Apply presentation-only facade details to all 14 SMART ROOF models."""
import sys
from pathlib import Path
p=Path(sys.argv[1])
s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)

# Legacy houses retain their individual geometry and window coordinates.
patch('        function addCottageWindowWithFlowerBox(',"""        function facadePart(group,name,material,x,y,z,w,h,d){
          const part=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
          part.position.set(x,y,z);part.name=name;part.castShadow=true;part.receiveShadow=true;group.add(part);return part;
        }
        const facadeMetal=new THREE.MeshStandardMaterial({color:'#b6a995',roughness:.34,metalness:.40,wireframe:isWire});
        function addCottageWindowWithFlowerBox(""")
patch('          grp.add(vBar, hBar1, hBar2, sill);','''          grp.add(vBar, hBar1, hBar2, sill);
          facadePart(grp,'facade-window-drip-cap',solidWoodTrimMat,0,winH/2+.102,.064,winW+.22,.048,.17);
          for(const sign of [-1,1])facadePart(grp,'facade-window-gasket',frameMat,sign*(winW/2-.035),0,.108,.019,winH-.055,.017);''')
patch('          grp.add(frame, leaf, topPanel, botPanel, knob);','''          grp.add(frame, leaf, topPanel, botPanel, knob);
          facadePart(grp,'facade-door-threshold',plinthMat,0,-doorH/2-.024,.095,doorW+.20,.058,.20);
          facadePart(grp,'facade-door-kickplate',facadeMetal,0,-doorH*.395,.11,doorW*.79,.095,.024);
          for(const sign of [-1,1])facadePart(grp,'facade-door-jamb',frameMat,sign*(doorW/2+.038),0,.08,.046,doorH,.036);''')
a=s.index('          const count = Math.max(1, Math.min(4, Math.floor(widthW / 1.15)));')
b=s.index('\n        }\n\n        function addShrubCluster',a)
s=s[:a]+"""          if(!(widthW>.12&&heightH>.16))return;
          const group=new THREE.Group();group.name='facade-glazed-unit';
          group.position.set(x,y,z);group.rotation.y=rotateY;
          const count=Math.max(1,Math.min(5,Math.round(widthW/.95))), spacing=widthW/count;
          const f=Math.min(.058,spacing*.15,heightH*.08);
          for(let i=0;i<count;i++){
            const u=(i+.5)*spacing-widthW/2;
            facadePart(group,'facade-glazed-pane',glassMat,u,0,.061,spacing-f,heightH-f,.029);
            facadePart(group,'facade-glazed-mullion',frameMat,u-spacing/2,0,.088,f,heightH,.088);
          }
          facadePart(group,'facade-glazed-mullion',frameMat,widthW/2,0,.088,f,heightH,.088);
          for(const side of [-1,1])facadePart(group,'facade-glazed-rail',frameMat,0,side*heightH/2,.088,widthW+f,f,.089);
          if(heightH>1.95){
            for(const side of [-1,1])facadePart(group,'facade-sliding-handle',facadeMetal,side*Math.min(spacing*.26,.16),-.05,.132,.035,.22,.053);
            facadePart(group,'facade-door-threshold',plinthMat,0,-heightH/2-.038,.101,widthW+.16,.059,.20);
          }else facadePart(group,'facade-window-drip-cap',plinthMat,0,heightH/2+.058,.095,widthW+.12,.053,.17);
          houseGroup.add(group);"""+s[b:]

# Visible details from the three original photos. Do not alter roof planes, draft or BOQ.
patch("const concrete=mat('#beb9ab'),shade=mat('#333f3d'),metal=mat('#beb5a2',{roughness:.36,metalness:.64});","""const concrete=mat('#beb9ab'),shade=mat('#333f3d'),metal=mat('#beb5a2',{roughness:.36,metalness:.64});
 const accent=mat('#2d4e5a'),white=mat('#f2f0e9'),brick=mat('#a96643'),contrastWood=mat('#6c4932');
 const stoneColors=['#a49c90','#b9b0a4','#cac2b5','#9b9589'].map(c=>mat(c));
 const isTwin=m.photoId===0,isNordic=m.photoId===1,isShed=m.photoId===2;
 const frameMat=isShed?white:frames;
 function ribs(x,y,z,w,h,count,name){
  box(x,y,z,w,h,.037,wood,name+'-back');
  for(let i=0;i<count;i++)box(x+w*((i+.5)/count-.5),y,z+.026,w/count*.36,h,.022,contrastWood,name);
 }
 function sconce(x,y,z){
  box(x,y,z+.035,.077,.20,.063,frames,'facade-sconce-base');
  box(x,y+.015,z+.091,.095,.126,.075,white,'facade-sconce-lens');
 }""")
patch("w+.095,h+.095,.065,frames,name+'-frame'","w+.095,h+.095,.065,frameMat,name+'-frame'")
patch("   const r=Math.min(.53,w*.17,gableRise*.25);\n   if(r>=.23)roundPane(cx,b.h+gableRise*.36,b.z1,r);\n   else roundPane(b.x0+w*.51,Math.min(b.h-.45,1.91),b.z1,Math.min(.36,w*.12));\n   box(b.x1-w*.085,1.55,b.z1+.025,Math.min(.47,w*.13),2.51,.055,wood,'photo-nordic-timber-panel');","""   const panelW=w*.57, middle=b.x0+w*.33, panelH=Math.max(.3,b.h-.38);
   ribs(middle,.28+panelH/2,b.z1+.020,panelW,panelH,Math.min(18,Math.max(6,Math.round(panelW/.105))),'facade-nordic-timber');
   roundPane(middle,Math.min(1.88,.28+panelH*.47),b.z1+.042,Math.min(.67,panelW*.37,panelH*.28));
   const stoneW=w*.22, stoneH=Math.max(.3,b.h-.08), stoneX=b.x1-stoneW*.61;
   for(let i=0;i<19;i++)for(let j=0;j<2;j++){
    const seam=(i%2?.57:.43)*stoneW, u=j?seam:0,v=j?stoneW:seam;
    box(stoneX+(u+v-stoneW)/2,.06+stoneH*(i+.5)/19,b.z1+.026,v-u-.006,stoneH/19-.009,.050,stoneColors[(i*7+j*3)%4],'facade-nordic-stone');
   }
   sconce(stoneX,Math.min(1.98,b.h-.28),b.z1+.062);
   if(gableRise>.27){
    for(let i=0;i<7;i++){
     const x=cx-w*(.35-i*.048);
     const h=gableRise*(1-2*Math.abs(x-cx)/w)*.76;
     box(x,b.h+h/2,b.z1+.024,Math.min(.043,w*.025),h,.036,wood,'facade-nordic-gable-batten');
    }
   }""")
# Clear the Nordic timber panel instead of drawing a square window behind its round glass.
patch("  frontPane(nx,yy,b.z1,ww,wh,'photo-front-window');","  if(!isNordic||b!==g.blocks[1])frontPane(nx,yy,b.z1,ww,wh,'photo-front-window');")
patch("  const dx=m.photoId===2?cx:b.x0+w*(m.photoId===1&&b===g.blocks[1]?.76:.49);\n  frontPane(dx,.28+doorH/2,b.z1,doorW,doorH,'photo-door');\n  box(dx+doorW*.35,1.28,b.z1+.116,.046,.22,.059,metal,'photo-door-handle');","""  const dx=isTwin?b.x0+w*.25:isShed?b.x0+w*.33:b.x0+w*.74;
  if(!isNordic||b!==g.blocks[1]){
   const dw=isNordic?Math.min(2.24,w*.44):doorW;
   frontPane(dx,.28+doorH/2,b.z1,dw,doorH,'photo-door');
   box(dx+dw*.35,1.28,b.z1+.116,.046,.22,.059,metal,'photo-door-handle');
  }
  if(isTwin){
   const ix=b.x0+w*.69,iw=Math.min(.29*w,.88);
   ribs(ix,.28+doorH*.52,b.z1+.029,iw,doorH*.9,9,'facade-twin-front-timber');
   sconce(b.x0+w*.51,Math.min(1.88,b.h-.26),b.z1+.02);
   const mainFaces=g.faces.flat().filter(p=>Math.abs(p[2]-b.z1)<1e-5);
   const rise=Math.max(b.h,...mainFaces.map(p=>p[1]))-b.h;
   if(rise>.4&&w>2) for(const sign of [-1,1]){
    const ax=cx+sign*Math.min(.21,w*.068),r=Math.min(.17,w*.06,rise*.23),y=b.h+rise*.28;
    const profile=new T.Shape();profile.moveTo(-r,0);profile.lineTo(r,0);profile.lineTo(r,r);
    profile.absarc(0,r,r,0,Math.PI,false);profile.lineTo(-r,0);
    const o=mesh(new T.ShapeGeometry(profile,12),frames,'facade-twin-arched-vent');
    o.position.set(ax,y,b.z1+.028);
   }
  }
  if(isShed){
   for(const [yy,hh,mm] of [[.15,.29,accent],[.315,.062,white],[b.h-.055,.074,white]]){
    box(cx,yy,b.z1+.034,w+.07,hh,.065,mm,'facade-shed-contrast-band');
    for(const sign of [-1,1])box(sign<0?b.x0-.032:b.x1+.032,yy,cz,.066,hh,d+.045,mm,'facade-shed-contrast-band');
   }
   const maxY=Math.max(...g.walls.filter(q=>q.points.every(p=>Math.abs(p[2]-b.z1)<1e-6)).flatMap(q=>q.points.map(p=>p[1])));
   const hh=Math.min(1.6,Math.max(0,maxY-b.h));
   if(hh>.13){
    box(cx,b.h+hh/2,b.z1+.027,w,hh,.050,accent,'facade-shed-upper-siding');
    if(hh>.36)for(let j=0;j<3;j++){
     const vx=cx+(j-1)*w*.13,vw=Math.min(.25,w*.098),vh=Math.min(.47,hh*.53)*(j===1?1:.72);
     box(vx,b.h+hh*.56,b.z1+.07,vw,vh,.051,white,'facade-shed-louver-trim');
     for(let k=0;k<5;k++)box(vx,b.h+hh*.56+vh*((k+.5)/5-.5),b.z1+.104,vw*.77,.012,.018,accent,'facade-shed-louver');
    }
   }
  }""")
patch("  if(!isNordic||b!==g.blocks[1])frontPane(nx,yy,b.z1,ww,wh,'photo-front-window');","""  if(!isTwin&&(!isNordic||b!==g.blocks[1])&&!isShed){
   frontPane(nx,.28+doorH/2,b.z1,Math.min(1.92,w*.39),doorH,'photo-front-window');
  }""")
patch("frontPane(b.x1-w*.19,yy,b.z1,ww,wh,'photo-wide-window');","frontPane(b.x1-w*.19,yy,b.z1,Math.min(ww,isTwin?w*.18:ww),wh,'photo-wide-window');")
patch("   for(const z of [b.z0+d*.34,b.z0+d*.71]){\n    const sw=Math.min(1.24,d*.26);","""   const n=isShed?Math.max(2,Math.min(5,Math.floor(d/1.35))):2;
   for(let i=0;i<n;i++){
    const z=b.z0+d*(i+1)/(n+1);
    const sw=Math.min(isShed?.68:1.24,d/(n+1)*.61);""")
patch("ww+.09,wh+.095,.066,frames,'photo-rear-frame'","ww+.09,wh+.095,.066,frameMat,'photo-rear-frame'")
patch(".087,wh+.10,sw+.10,frames,'photo-side-window'",".087,wh+.10,sw+.10,frameMat,'photo-side-window'")
patch(" box(porchCenter,.219,m.totalZ/2+1,Math.max(.25,porchW-.10),.034,1.96,concrete,'photo-porch-finish');",""" const endZ=m.totalZ/2+2-.22;
 const cols=[-m.totalX/2+.22,-m.totalX/2+porchW-.22];
 if(isShed)cols.splice(1,0,0);
 for(const x of cols){
  const h=isTwin?2.76:isNordic?2.41:2.51;
  if(isShed){
   box(x,h/2,endZ,.27,h,.27,accent,'facade-shed-column');
   for(const y of [.19,1.22,h-.08])box(x,y,endZ,.294,.072,.294,white,'facade-shed-column-band');
  }else if(isTwin){
   box(x,h/2,endZ,.255,h,.255,brick,'facade-twin-brick-post');
   for(let i=1;i<18;i++)box(x,i*h/18,endZ,.260,.012,.260,concrete,'facade-twin-brick-joint');
   for(const y of [.28,h-.1])box(x,y,endZ,.36,.13,.36,white,'facade-twin-post-cap');
  }
 }
 if(isTwin)box(porchCenter,.142,m.totalZ/2+2.17,Math.min(porchW,2.28),.019,.33,brick,'facade-twin-terracotta-step');
 box(porchCenter,.219,m.totalZ/2+1,Math.max(.25,porchW-.10),.034,1.96,isTwin?brick:isNordic?wood:concrete,'photo-porch-finish');""")

patch('/* Primary SMART ROOF v7 viewer adapter for three photo-inspired concept shapes. */','''/* Primary SMART ROOF v7 viewer adapter for three photo-inspired concept shapes. */
const photoLookPalette=[
 {roof:'#5b3629',wall:'#b7887e',wood:'#aa5428',frame:'#685e50',glass:'#6c7470'},
 {roof:'#435167',wall:'#eae6df',wood:'#9d754a',frame:'#23282e',glass:'#667781'},
 {roof:'#643638',wall:'#8ca1af',wood:'#365e6e',frame:'#f4f1e8',glass:'#3c5365'}
];
let photoLookEnabled=false;
function updatePhotoLookButton(){
 const button=document.getElementById('photoLookToggle');
 button.hidden=state.viewMode!=='realistic'||photoShapeId(state.shape)<0;
 button.setAttribute('aria-pressed',String(photoLookEnabled));
 button.textContent=photoLookEnabled?'ສີອ້າງອີງ: ເປີດ':'ສີອ້າງອີງ: ປິດ';
}
function switchPhotoLook(){
 photoLookEnabled=!photoLookEnabled;
 rebuild3DScene(calculateRoofMetrics());
 updatePhotoLookButton();
}''')
patch('const g=m.photoGeometry, T=THREE;','''const g=m.photoGeometry, T=THREE, look=photoLookEnabled?photoLookPalette[m.photoId]:null;
 if(look){
  colorObj={...colorObj,hex:look.roof,dark:shadeHexColor(look.roof,-22),light:shadeHexColor(look.roof,18)};
  wallObj={...wallObj,hex:look.wall};woodObj={...woodObj,base:look.wood};
 }''')
patch("frames=mat(state.frameColor),glass=mat(state.glassColor,{roughness:.24,metalness:.12,emissive:state.glassColor","frames=mat(look?.frame||state.frameColor),glass=mat(look?.glass||state.glassColor,{roughness:.24,metalness:.12,emissive:look?.glass||state.glassColor")
patch('      if(webglAvailable)refreshRoofLandscape(m);','      if(webglAvailable)refreshRoofLandscape(m);\n      updatePhotoLookButton();')
patch('<!-- Floating Glass KPI Pill -->','''<button type="button" id="photoLookToggle" aria-pressed="false" hidden
 style="position:absolute;left:10px;top:68px;z-index:12;min-height:44px;padding:0 12px;border-radius:12px;background:#222b37;color:white;border:1px solid #667482;font-size:12px;font-weight:700"
 onclick="switchPhotoLook()" title="ສີຈຳລອງຈາກຮູບ, ບໍ່ປ່ຽນລາຍການວັດສະດຸ">ສີອ້າງອີງ: ປິດ</button>
              <!-- Floating Glass KPI Pill -->''')

p.write_text(s)

