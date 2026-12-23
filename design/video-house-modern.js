// Original procedural model inspired by the supplied video. No reference pixels,
// identifying marks, measured dimensions or customer records are stored.
let videoHouseInterior=false,videoHouseReference=true;
function syncVideoHouseControl(){
 const b=document.getElementById('videoHouseInteriorToggle');
 if(!b)return;
 const available=state.shape==='photo_video_modern'&&state.viewMode==='realistic';
 if(!available)videoHouseInterior=false;
 b.hidden=!available;b.setAttribute('aria-pressed',String(videoHouseInterior));
 b.textContent=videoHouseInterior?'ພາຍນອກ 3D':'ພາຍໃນ 3D';
}
function toggleVideoHouseInterior(){
 if(state.shape!=='photo_video_modern'||state.viewMode!=='realistic')return;
 videoHouseInterior=!videoHouseInterior;
 if(videoHouseInterior)setRoofEdgeMode(false);
 updateAllUI();syncVideoHouseControl();
 if(videoHouseInterior){applyCameraPreset('top');camOrbit.target.set(0,.65,.8);camOrbit.phi=.48;camOrbit.radius*=.82;updateCameraPosition();}
 else applyCameraPreset('hero');
}
function videoHouseThree(m,wire,colorObj,wallObj,woodObj){
 const g=m.photoGeometry,T=THREE;
 const cut=videoHouseInterior&&state.viewMode==='realistic';
 const reference=videoHouseReference;
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.8,side:T.DoubleSide,wireframe:wire,fog:false,...extra});
 const gray=mat(reference?'#e5e3e1':wallObj.hex),dark=mat('#34363b'),fascia=mat('#55565b'),orange=mat('#ef5d13'),black=mat('#212327'),concrete=mat('#a5a2a0'),floor=mat('#e8e1d5'),wood=mat('#b9955d'),white=mat('#f8f4ee'),fabric=mat('#b4ada2'),bath=mat('#3e4248');
 const shera=!wire&&roofCladdingChoice!=='original';
 const siding=mat('#4b4b50',shera?roofCladdingMaps(roofCladdingChoice==='matched'?[77,76,78]:null):{});
 const trim=shera?roofCladdingTrim(roofCladdingChoice==='matched'?[226,111,36]:null):orange;
 const glass=mat('#525655',{roughness:.22,metalness:.35,emissive:'#77776d',emissiveIntensity:.13});
 const color=reference?{...colorObj,hex:'#484a4f',dark:'#303238',light:'#6b6b70'}:colorObj;
 const tex=wire?{}:createRoofTileTextures(color);
 const roof=mat(wire?color.hex:reference?'#77787d':'#fff',{map:tex.map||null,bumpMap:tex.bumpMap||null,bumpScale:.025});
 let target=houseGroup;
 function mesh(geo,material,name){const o=new T.Mesh(geo,material);o.name=name;o.castShadow=true;o.receiveShadow=true;target.add(o);return o}
 function box(x,y,z,w,h,d,material,name){if(Math.min(w,h,d)<=.0001)return;const o=mesh(new T.BoxGeometry(w,h,d),material,name);o.position.set(x,y,z);return o}
 function plane(points,material,name,uv=false){
  const order=[0,1,2,0,2,3],geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(order.flatMap(i=>points[i]),3));
  if(uv){const a=new T.Vector3(...points[0]),u=new T.Vector3(...points[1]).sub(a).normalize(),v=new T.Vector3(...points[3]).sub(a).normalize(),cw=state.tileSystem==='cpac'?1.2:.9,cl=state.tileSystem==='cpac'?4*state.cpacSpacing/100:state.twinSize/100-.2;geo.setAttribute('uv',new T.Float32BufferAttribute(order.flatMap(i=>{const p=new T.Vector3(...points[i]).sub(a);return [p.dot(u)/cw,p.dot(v)/cl]}),2));}
  geo.computeVertexNormals();return mesh(geo,material,name);
 }
 function beam(a,b,wide,material,name){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);if(d.length()<.001)return;const o=mesh(new T.BoxGeometry(wide,d.length(),wide),material,name);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
 const left=g.blocks[0],right=g.blocks[1],split=left.x1,z0=Math.max(left.z0,right.z0),frontBase=right.z1-Math.min(m.E*.65,(right.z1-z0)*.12),frontLeft=left.z1-Math.min(m.E*.65,(left.z1-z0)*.12);
 const x0=left.x0,x1=right.x1,W=x1-x0,WL=split-x0,WR=x1-split,depth=frontLeft-z0,pl=.36;
 const min=(x,y)=>Math.min(x,y);
 const axis=(f,z)=>f[0][1]+(f[3][1]-f[0][1])*(z-f[0][2])/(f[3][2]-f[0][2]);
 const slab=(a,b,c,d,y,h,mat,name)=>box((a+b)/2,y,(c+d)/2,b-a,h,d-c,mat,name);
 slab(x0,x1,z0,frontLeft,pl/2,pl,dark,'video-plinth');
 slab(x0,x1,z0,frontLeft,pl+.02,.05,concrete,'video-platform');
 // Three physical roof planes and their edge fascia use the same calculation inputs.
 g.faces.forEach((f,i)=>{const o=plane(f,roof,'photo-roof-face-'+i,true);o.visible=!cut;});
 const exterior=new T.Group();exterior.name='video-house-exterior';houseGroup.add(exterior);target=exterior;exterior.visible=!cut;
 g.lines.forEach(e=>beam(e.a,e.b,.11,fascia,'video-fascia-'+e.type));
 function shell(a,b,c,d,f){
  const y0=axis(f,c),y1=axis(f,d),top=Math.max(pl+.2,Math.min(2.78,y0,y1)-.02);
  for(const [q,r] of [[[a,c],[b,c]],[[b,c],[b,d]],[[b,d],[a,d]],[[a,d],[a,c]]]){
   const hq=axis(f,q[1]),hr=axis(f,r[1]);
   plane([[q[0],pl,q[1]],[r[0],pl,r[1]],[r[0],top,r[1]],[q[0],top,q[1]]],gray,'video-wall');
   if(Math.max(hq,hr)>top)plane([[q[0],top,q[1]],[r[0],top,r[1]],[r[0],hr,r[1]],[q[0],hq,q[1]]],siding,'video-upper-siding',true);
  }
  // Long horizontal cladding lines on the front upper facade.
  const step=Math.max(.10,(y1-top)/24);
  for(let y=top+.04;y<y1-.035;y+=step)box((a+b)/2,y,d+.026,b-a,.024,.05,dark,'video-siding-joint');
  box((a+b)/2,pl+.02,d+.037,b-a,.075,.07,orange,'video-base-orange');
 }
 shell(x0,split,z0,frontLeft,g.faces[0]);shell(split,x1,z0,frontBase,g.faces[1]);
 // Dark horizontal fascia, orange vertical accent slats, stone pillars.
 const stone=['#68666a','#535258','#77757a','#969296'].map(c=>mat(c));
 function stonePanel(x,z,w,h,y=pl){box(x,y+h/2,z,w,h,.07,black,'video-stone-backing');const rows=Math.min(26,Math.max(8,Math.round(h/.11)));for(let i=0;i<rows;i++){const n=i%2?3:2;for(let j=0;j<n;j++)box(x+w*((j+.5)/n-.5),y+(i+.5)*h/rows,z+.043,w/n-.008,h/rows-.010,.035,stone[(i*3+j*7)%4],'video-stacked-stone');}for(const q of [-1,1])box(x+q*(w/2+.025),y+h/2,z+.045,.045,h,.09,trim,'video-orange-stone-trim');}
 function pane(x,z,y,w,h,n,accent=true){
  box(x,y,z+.027,w+.09,h+.09,.075,accent?orange:black,'video-window-border');
  box(x,y,z+.072,w,h,.055,black,'video-window-frame');
  for(let j=0;j<n;j++)box(x+w*((j+.5)/n-.5),y,z+.113,Math.max(.02,w/n-.055),h-.06,.025,glass,'video-window-glass');
  box(x,y-h/2-.05,z+.08,w+.14,.055,.14,concrete,'video-window-sill');
 }
 const yWindow=pl+1.30;
 const leftHeight=axis(g.faces[0],frontLeft),rightHeight=axis(g.faces[1],frontBase);
 const pierW=min(.40,WL*.18);
 stonePanel(x0+WL*.12,frontLeft+.015,pierW,min(2.50,leftHeight-pl-.07));
 pane(x0+WL*.58,frontLeft,yWindow,WL*.58,min(1.28,leftHeight-pl-.35),3);
 for(const [a,b,z,h] of [[x0,split,frontLeft,leftHeight],[split,x1,frontBase,rightHeight]]){
  const span=b-a,slatX=a+span*(a===x0?.14:.81),start=Math.min(2.84,h-.24),rise=Math.max(.12,h-start-.08);
  for(let j=0;j<4;j++)box(slatX+(j-1.5)*min(.10,span*.05),start+rise/2,z+.055,min(.053,span*.03),rise,.062,trim,'video-orange-shera-slat');
  if(a===x0){for(let j=0;j<2;j++)box(a+span*(.58+j*.13),start+rise*.58,z+.056,span*.10,rise*.56,.055,orange,'video-upper-orange-vent');}
 }
 const entranceX=split+WR*.28,doorH=min(2.10,rightHeight-pl-.1);
 pane(entranceX,frontBase,pl+doorH/2,WR*.43,doorH,3,false);
 const stoneX=split+WR*.79;stonePanel(stoneX,frontBase+.02,min(.53,WR*.15),min(2.45,rightHeight-pl-.08));
 for(const x of [split+WR*.64,split+WR*.93])pane(x,frontBase,pl+1.22,WR*.09,min(1.58,rightHeight-pl-.25),1);
 for(const [sx,sign,za,zb] of [[x0,-1,z0,frontLeft],[x1,1,z0,frontBase]]){
  for(let j=0;j<2;j++){const zz=za+(zb-za)*(.28+j*.44),ww=min(.95,(zb-za)*.22);
    box(sx+sign*.03,yWindow,zz,.07,1.30,ww+.08,orange,'video-side-orange-frame');
    box(sx+sign*.08,yWindow,zz,.045,1.21,ww,black,'video-side-frame');
    for(let q=0;q<2;q++)box(sx+sign*.113,yWindow,zz+(q-.5)*ww/2,.027,1.12,ww/2-.044,glass,'video-side-glass');
   }
  box(sx+sign*.03,pl+.02,(za+zb)/2,.065,.07,zb-za,orange,'video-side-base-trim');
 }
 for(const b of [left,right]){const w=b.x1-b.x0;for(const k of [.28,.70]){const x=b.x0+w*k;box(x,yWindow,z0-.035,w*.23,1.22,.07,black,'video-back-frame');box(x,yWindow,z0-.080,w*.20,1.12,.035,glass,'video-back-window');}}
 // Covered front terrace with two stone-clad columns and black horizontal railing.
 const porchZ=frontLeft-.09,postH=axis(g.faces[2],porchZ)-pl-.13;
 const railA=split+WR*.56,railB=x1-.12;
 for(const x of [railA,railB]){
  const pw=min(.26,WR*.12);box(x,pl+postH/2,porchZ,pw,postH,pw,gray,'video-porch-post');
  box(x,pl+postH*.53,porchZ+.015,pw+.02,postH*.43,pw+.03,stone[1],'video-column-stone');
  for(const yy of [pl+.68,pl+postH*.75])box(x,yy,porchZ,pw+.07,.075,pw+.07,orange,'video-column-band');
 }
 function rail(a,b,z){if(b<=a)return;for(const y of [.18,.43,.68])box((a+b)/2,pl+y,z,b-a,.044,.044,black,'video-black-rail');for(let i=0;i<=4;i++)box(a+(b-a)*i/4,pl+.35,z,.04,.70,.04,black,'video-rail-post');}
 rail(railA,railB,porchZ);
 if(frontLeft-frontBase>.3){for(const y of [.18,.43,.68])box(railB,pl+y,(frontLeft+frontBase)/2,.044,.044,frontLeft-frontBase,black,'video-side-rail');}
 if(shera)applyRoofTrimUV(exterior,trim);
 // The raised central stair is shared by exterior and interior views.
 target=houseGroup;
 for(let i=0;i<3;i++){const h=pl*(3-i)/3;box(entranceX,h/2,frontLeft+.14+i*.22,WR*.48+.05*i,h,.31,concrete,'video-entry-step');}
 // Optional roof-off view: schematic plan inferred from the video, not measured.
 if(cut){
  const inside=new T.Group();inside.name='video-house-interior';houseGroup.add(inside);target=inside;
  // Normalize plan to available footprint; right front veranda is outside the home.
  const X=u=>x0+u*W,Z=v=>z0+v*depth;
  const fR=(frontBase-z0)/depth;
  const xL=WL/W,mid=xL+.32*(1-xL),bathL=xL+.64*(1-xL),rB=.43,fr=Math.min(.64,fR-.12);
  const room=(u0,u1,v0,v1,m,n)=>slab(X(u0),X(u1),Z(v0),Z(v1),pl+.057,.022,m,n);
  const wallH=min(1.05,Math.max(.55,Math.min(W,depth)*.16)),th=min(.12,W*.023);
  function part(u0,v0,u1,v1,n){const a=[X(u0),pl+.08+wallH/2,Z(v0)],b=[X(u1),pl+.08+wallH/2,Z(v1)];const o=mesh(new T.BoxGeometry(th,wallH,Math.hypot(b[0]-a[0],b[2]-a[2])),white,n);o.position.set((a[0]+b[0])/2,a[1],(a[2]+b[2])/2);o.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);}
  room(0,xL,0,.36,floor,'video-bedroom-1-floor');room(0,xL,.60,1,floor,'video-bedroom-2-floor');room(bathL,1,0,rB,floor,'video-bedroom-3-floor');
  room(0,xL,.36,.60,bath,'video-bathroom-1-floor');room(mid,bathL,0,.27,bath,'video-bathroom-2-floor');room(xL,1,0,fR,white,'video-shared-floor');
  // Keep the bath/bedroom floor finishes at a slightly higher layer than common tile.
  for(const o of inside.children)if(o.name.includes('bedroom')||o.name.includes('bathroom'))o.position.y+=.02;
  part(0,0,1,0,'video-back-wall');part(0,0,0,1,'video-left-wall');part(1,0,1,fR,'video-right-wall');part(0,1,xL,1,'video-front-left-wall');part(xL,1,xL,fR,'video-porch-left-wall');
  part(xL,0,xL,.24,'video-room-divider');part(xL,.33,xL,.48,'video-room-divider');part(xL,.56,xL,.68,'video-room-divider');part(xL,.78,xL,1,'video-room-divider');
  part(0,.36,xL,.36,'video-left-bedroom-bath-divider');part(0,.60,xL,.60,'video-left-bath-bedroom-divider');
  part(mid,0,mid,.27,'video-rear-bath-wall');part(bathL,0,bathL,rB,'video-right-bedroom-wall');part(mid,.27,mid+.06,.27,'video-rear-bath-door-wall');part(bathL,.43,1,.43,'video-bedroom-divider');part(xL,fR,xL+.10,fR,'video-front-wall');part(xL+.35,fR,1,fR,'video-front-wall');
  function bed(u,v,uw,vd,n){const x=X(u),z=Z(v),w=uw*W,d=vd*depth;box(x,pl+.23,z,w,.28,d,wood,n+'-base');box(x,pl+.43,z,w*.96,.18,d*.96,white,n+'-mattress');box(x,pl+.56,z+d*.16,w*.96,.10,d*.61,fabric,n+'-cover');for(const q of [-1,1])box(x+q*w*.24,pl+.57,z-d*.31,w*.43,.13,d*.18,white,n+'-pillow');box(x,pl+.55,z-d*.52,w,.63,.085,wood,n+'-headboard');}
  bed(xL*.49,.17,xL*.67,.24,'video-bed-1');bed(xL*.49,.81,xL*.67,.27,'video-bed-2');bed((bathL+1)/2,.19,(1-bathL)*.72,.26,'video-bed-3');
  function bathFixtures(u,v,uw,vd,n){const x=X(u),z=Z(v);box(x,pl+.24,z,uw*W*.48,.28,vd*depth*.30,white,n+'-toilet');box(x,pl+.42,z-vd*depth*.20,uw*W*.45,.44,vd*depth*.18,white,n+'-cistern');box(x+uw*W*.35,pl+.40,z+vd*depth*.27,uw*W*.37,.68,vd*depth*.24,white,n+'-vanity');}
  bathFixtures(xL*.41,.47,xL*.58,.20,'video-bath-1');bathFixtures((mid+bathL)/2,.13,(bathL-mid)*.70,.22,'video-bath-2');
  const tableX=X(xL+(1-xL)*.35),tableZ=Z(.42),tableW=WR*.27,tableD=depth*.11;box(tableX,pl+.72,tableZ,tableW,.08,tableD,wood,'video-dining-table');
  for(const i of [-1,1])for(const j of [-1,1])box(tableX+i*tableW*.27,pl+.35,tableZ+j*tableD*.86,tableW*.30,.45,tableD*.46,wood,'video-dining-chair');
  box(X((xL+1)/2),pl+.43,Z(.57),WR*.58,.58,depth*.11,fabric,'video-living-sofa');
  const coffeeZ=Z(Math.min(.70,fR-.07));box(X((xL+1)/2),pl+.27,coffeeZ,WR*.29,.30,depth*.075,wood,'video-coffee-table');
  box(X(mid-.04),pl+.48,Z(.12),WR*.12,.86,depth*.19,white,'video-kitchen-counter');
  // Low cutaway walls keep the glazing and front terrace visible.
  const wy=pl+.08+wallH*.63,wh=wallH*.50;
  pane(X(xL*.53),frontLeft,wy,WL*.60,wh,3);
  for(const [sx,sign,za,zb] of [[x0,-1,z0,frontLeft],[x1,1,z0,frontBase]]){
   for(const t of [.17,.75]){const zz=za+(zb-za)*t,ww=min(.94,(zb-za)*.20);
    box(sx+sign*.025,wy,zz,.065,wh+.08,ww+.07,orange,'video-cutaway-side-frame');
    box(sx+sign*.068,wy,zz,.035,wh,ww,glass,'video-cutaway-side-glass');
   }
  }
  for(const u of [xL*.44,(bathL+1)*.5]){const x=X(u),ww=min(.95,WL*.54);box(x,wy,z0-.032,ww+.07,wh+.07,.06,black,'video-cutaway-back-frame');box(x,wy,z0-.073,ww,wh,.026,glass,'video-cutaway-back-glass');}
  rail(railA,railB,porchZ);
  for(const x of [railA,railB]){box(x,pl+.34,porchZ,.23,.68,.23,gray,'video-cutaway-porch-post');box(x,pl+.63,porchZ,.26,.045,.26,orange,'video-cutaway-porch-band');}

 }
 for(const id of ['rainG','rainP','rainF']){const el=document.getElementById(id);if(el)el.textContent='—'}
 rain.q=null;
}
