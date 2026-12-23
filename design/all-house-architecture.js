// Presentation-only architecture upgrade for each established roof template.
// Source footprint is taken from actual template wall meshes or photo geometry.
// No changes to roof facets, measurement, user colors, saved projects, or BOQ.
const houseDetailProfiles=Object.freeze({
 gable:{accent:'#93643f',stone:['#9a8b78','#827566','#b4a591'],wood:'#a17a51',style:'warm',split:.45},
 hip:{accent:'#77715e',stone:['#8d9185','#727c72','#b3aea0'],wood:'#8a745a',style:'classic',split:.48},
 manila:{accent:'#8c5d38',stone:['#9b8271','#735f53','#b8a295'],wood:'#987044',style:'warm',split:.42},
 lean:{accent:'#3d6574',stone:['#737f88','#59646e','#a0aab2'],wood:'#607e8a',style:'modern',split:.50},
 modern_gable:{accent:'#b57a4d',stone:['#8d8d87','#767770','#b2b3aa'],wood:'#a17a55',style:'modern',split:.44},
 gold_manila:{accent:'#b88b3a',stone:['#a89b84','#8c806e','#c9bda3'],wood:'#876445',style:'classic',split:.43},
 split_shed:{accent:'#557984',stone:['#5f747e','#485e67','#91a4ab'],wood:'#72939b',style:'modern',split:.46},
 u_hip:{accent:'#a77851',stone:['#9f8e7e','#796d61','#c1b3a3'],wood:'#9d805d',style:'warm',split:.45},
 l_hip_porch:{accent:'#916a46',stone:['#9d8975','#72685c','#bcb0a0'],wood:'#a2815e',style:'warm',split:.45},
 thai_porch_hip:{accent:'#8f6243',stone:['#aa9d87','#877967','#c1b39e'],wood:'#987353',style:'classic',split:.47},
 modern_2shed:{accent:'#477080',stone:['#737d86','#53616c','#a0a9af'],wood:'#74909b',style:'modern',split:.51},
 photo_double_gable:{accent:'#a85637',stone:['#977b69','#715b52','#c9a99a'],wood:'#ac7557',style:'warm',split:.43},
 photo_nordic_gable:{accent:'#96724d',stone:['#9a9690','#77736c','#c8c6bb'],wood:'#a88762',style:'nordic',split:.47},
 photo_shed_canopy:{accent:'#476b7b',stone:['#78858d','#56656e','#a5b2b6'],wood:'#6890a3',style:'modern',split:.50},
 photo_video_modern:{accent:'#e9701c',stone:['#68666a','#535258','#969296'],wood:'#a87b58',style:'modern',split:.46}
});
function houseArchitectureBlocks(m){
 if(m.photoGeometry)return m.photoGeometry.blocks.map(b=>({x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,y0:.28,y1:b.h}));
 return houseGroup.children.filter(o=>o.userData.architectureShell).map(o=>{const p=o.geometry.parameters;return {x0:o.position.x-p.width/2,x1:o.position.x+p.width/2,z0:o.position.z-p.depth/2,z1:o.position.z+p.depth/2,y0:o.position.y-p.height/2,y1:o.position.y+p.height/2};});
}
// A disjoint grid represents the exact union of rectangular shell footprints,
// including concave L/U houses. Exterior edges are only those against empty space.
function houseArchitectureUnion(blocks){
 const uniq=a=>[...new Set(a.map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);
 const xs=uniq(blocks.flatMap(b=>[b.x0,b.x1])),zs=uniq(blocks.flatMap(b=>[b.z0,b.z1]));
 if(xs.length<2||zs.length<2)return {tiles:[],edges:[],regions:[],area:0};
 const cell=(i,j)=>i>=0&&j>=0&&i+1<xs.length&&j+1<zs.length&&blocks.some(b=>{const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;return x>b.x0-1e-7&&x<b.x1+1e-7&&z>b.z0-1e-7&&z<b.z1+1e-7});
 const tiles=[],edges=[],regions=[],used=new Set(),key=(i,j)=>i+':'+j;
 for(let j=0;j+1<zs.length;j++)for(let i=0;i+1<xs.length;i++){if(!cell(i,j))continue;const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];if(x1-x0<1e-7||z1-z0<1e-7)continue;tiles.push({x0,x1,z0,z1});
  for(const [di,dj,a,b] of [[0,-1,[x0,z0],[x1,z0]], [0,1,[x0,z1],[x1,z1]], [-1,0,[x0,z0],[x0,z1]], [1,0,[x1,z0],[x1,z1]]])if(!cell(i+di,j+dj)){const cx=(a[0]+b[0])/2-di*.00001,cz=(a[1]+b[1])/2-dj*.00001,host=blocks.filter(q=>cx>=q.x0-1e-7&&cx<=q.x1+1e-7&&cz>=q.z0-1e-7&&cz<=q.z1+1e-7);edges.push({a,b,nx:di,nz:dj,y0:Math.min(...host.map(q=>q.y0)),y1:Math.min(...host.map(q=>q.y1))});}
 }
 // Merge adjacent occupied grid cells into non-overlapping rectangles.
 for(let j=0;j+1<zs.length;j++)for(let i=0;i+1<xs.length;i++){
  if(!cell(i,j)||used.has(key(i,j)))continue;let x=i+1,z=j+1;
  while(cell(x,j)&&!used.has(key(x,j)))x++;
  while(z+1<zs.length&&Array.from({length:x-i},(_,k)=>i+k).every(k=>cell(k,z)&&!used.has(key(k,z))))z++;
  for(let a=i;a<x;a++)for(let b=j;b<z;b++)used.add(key(a,b));
  regions.push({x0:xs[i],x1:xs[x],z0:zs[j],z1:zs[z]});
 }
 const area=tiles.reduce((n,b)=>n+(b.x1-b.x0)*(b.z1-b.z0),0);
 return {tiles,edges:edges.filter(e=>Number.isFinite(e.y0)&&Number.isFinite(e.y1)),regions,area};
}
function houseArchitectureRooms(plan,profile){
 const area=b=>(b.x1-b.x0)*(b.z1-b.z0),regions=plan.regions.slice().sort((a,b)=>area(b)-area(a)),rooms=[];
 if(!regions.length)return rooms;
 const r=regions.shift(),w=r.x1-r.x0,d=r.z1-r.z0;
 const add=(x0,x1,z0,z1,type)=>{if(x1-x0>.06&&z1-z0>.06)rooms.push({x0,x1,z0,z1,type})};
 if(w>=4.4&&d>=3.8){
  const rear=r.z0+d*profile.split;
  const splitA=r.x0+w*.38,splitB=r.x0+w*.62;
  add(r.x0,splitA,r.z0,rear,'bedroom');add(splitA,splitB,r.z0,rear,'bath');add(splitB,r.x1,r.z0,rear,'bedroom');add(r.x0,r.x1,rear,r.z1,'living');
 }else if(w>=2.8&&d>=2.8){
  if(w>d){const x=r.x0+w*.45;add(r.x0,x,r.z0,r.z1,'bedroom');add(x,r.x1,r.z0,r.z1,'living');}
  else{const z=r.z0+d*.44;add(r.x0,r.x1,r.z0,z,'bedroom');add(r.x0,r.x1,z,r.z1,'living');}
 }else add(r.x0,r.x1,r.z0,r.z1,'studio');
 for(const q of regions){const a=q.x1-q.x0,b=q.z1-q.z0;add(q.x0,q.x1,q.z0,q.z1,a>=1.65&&b>=1.80?'bedroom':a>=.85&&b>=.85?'lounge':'open');}
 return rooms;
}
function houseArchitectureDetail(m){
 if(roofEdgeProbe||!houseGroup||!webglAvailable||state.viewMode==='wireframe'||state.viewMode==='plan2d'||m.photoId===3)return;
 const profile=houseDetailProfiles[state.shape],blocks=houseArchitectureBlocks(m);
 if(!profile||!blocks.length)return;
 const plan=houseArchitectureUnion(blocks);if(!plan.regions.length)return;
 const T=THREE;
 // Restore actual chosen surface colors rather than distant atmospheric washout.
 const materials=new Set();
 houseGroup.traverse(o=>{if(o.isMesh&&o.material)for(const a of Array.isArray(o.material)?o.material:[o.material])materials.add(a)});
 for(const a of materials){if(a.isMeshStandardMaterial){a.fog=false;if(!a.map&&a.color&&!a.userData.archLinear){a.color.convertSRGBToLinear();a.userData.archLinear=true;}a.needsUpdate=true;}}
 const group=new T.Group();group.name='house-architectural-details';houseGroup.add(group);
 const material=(c,extra={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.76,fog:false,...extra});
 const accent=material(profile.accent),stone=profile.stone.map(c=>material(c)),mortar=material(profile.stone[1]),wood=material(profile.wood),glass=material('#3f494b',{roughness:.22,metalness:.32}),frame=material('#272b2b'),concrete=material('#9b9892'),warm=material('#ece6da'),pale=material('#f2f0eb'),bath=material('#66686b'),textile=material('#afaaa2');
 let target=group;
 function box(x,y,z,w,h,d,mat,name){if(Math.min(w,h,d)<=.0001||!([x,y,z,w,h,d].every(Number.isFinite)))return;const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;o.name=name;target.add(o);return o;}
 function strip(a,b,y,height,thick,mat,name,offset=0,nx=0,nz=0){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.015)return;const o=box((a[0]+b[0])/2+nx*offset,y,(a[1]+b[1])/2+nz*offset,len,height,thick,mat,name);if(o)o.rotation.y=-Math.atan2(dz,dx);return o}
 // Material accent breaks are determined by actual exposed wall segments.
 for(const e of plan.edges){
  const {a,b,nx,nz,y0,y1}=e,len=Math.hypot(b[0]-a[0],b[1]-a[1]),h=y1-y0;if(len<.38||h<1.2)continue;
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const top=y1-.13;
  // Under-eave fascia and ground skirting, deliberately away from door apertures.
  strip(a,b,top,.06,.045,accent,'house-under-eave-trim',.042,nx,nz);
  for(const [lo,hi] of [[.015,.19],[.81,.985]])strip(at(lo),at(hi),y0+.055,.065,.07,accent,'house-base-accent',.047,nx,nz);
  if(nz!==1&&!(nx!==0&&profile.style==='modern'))continue;
  if(len<1.8)continue;
  const panelW=Math.min(.37,len*.075),center=profile.style==='nordic'?.9:.09,start=center-panelW/(2*len),end=center+panelW/(2*len),ph=Math.min(2.43,h-.34);
  if(ph<.75)continue;
  strip(at(start),at(end),y0+ph/2,ph,.055,mortar,'house-stone-accent-backing',.050,nx,nz);
  const count=Math.max(8,Math.min(24,Math.round(ph/.115)));
  for(let row=0;row<count;row++){
   const split=row%2?.44:.60,ys=y0+(row+.5)*ph/count;
   for(const [j,k,c] of [[0,split,0],[split,1,1]])strip(at(start+(end-start)*j+.0007),at(start+(end-start)*k-.0007),ys,ph/count-.009,.049,stone[(row*5+c)%3],'house-stone-course',.087,nx,nz);
  }
  for(const t of [start-.007,end+.007])strip(at(t-.004),at(t+.004),y0+ph/2,ph,.078,accent,'house-accent-casing',.081,nx,nz);
  if(profile.style==='modern'||profile.style==='nordic'){
   const gap=Math.min(.055,len*.012),x=at(.14),hh=Math.min(.48,h*.16);
   // Short decorative slats at roofline, not down across openings.
   for(let k=0;k<4;k++){const t=.14+k*gap/len;strip(at(t-.0025),at(t+.0025),top-hh*.63,hh,.07,wood,'house-upper-timber-slat',.065,nx,nz);}
  }
 }
 // Bake stone courses into three material meshes to keep phone draw calls low.
 for(const material of stone){
  const courses=group.children.filter(o=>o.name==='house-stone-course'&&o.material===material);
  if(courses.length<2)continue;
  const pos=[],norm=[];
  for(const o of courses){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);g.dispose();group.remove(o);o.geometry.dispose();}
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  const o=new T.Mesh(g,material);o.name='house-stacked-stone-detail';o.castShadow=o.receiveShadow=true;group.add(o);
 }
 // The roof-off view is a separate concept display. Leave the original objects,
 // geometry and materials intact (hidden only while this view is active).
 if(!videoHouseInterior||state.viewMode!=='realistic')return;
 for(const o of houseGroup.children)o.visible=false;
 const interior=new T.Group();interior.name='house-architecture-interior';houseGroup.add(interior);target=interior;
 const y0=Math.min(...blocks.map(b=>b.y0)),base=Math.max(.25,y0),rooms=houseArchitectureRooms(plan,profile);
 const hWall=Math.min(1.17,Math.max(.43,Math.sqrt(plan.area)*.14)),inset=.075;
 for(const r of plan.tiles)box((r.x0+r.x1)/2,base-.11,(r.z0+r.z1)/2,r.x1-r.x0,.22,r.z1-r.z0,concrete,'house-cutaway-foundation');
 for(const r of rooms){const w=r.x1-r.x0,d=r.z1-r.z0;box((r.x0+r.x1)/2,base+.025,(r.z0+r.z1)/2,w,.05,d,r.type==='bath'?bath:warm,'house-room-floor-'+r.type);}
 for(const e of plan.edges){
  const len=Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1]);if(len<.04)continue;
  const at=t=>[e.a[0]+(e.b[0]-e.a[0])*t,e.a[1]+(e.b[1]-e.a[1])*t];
  strip(e.a,e.b,base+.05+hWall/2,hWall,.10,pale,'house-cutaway-exterior-wall');
  if(len>1.1){const width=Math.min(1.05,len*.38),a=.5-width/(2*len),b=.5+width/(2*len);strip(at(a),at(b),base+.05+hWall*.68,hWall*.47,.04,frame,'house-cutaway-window-frame',.063,e.nx,e.nz);strip(at(a+.015),at(b-.015),base+.05+hWall*.68,hWall*.35,.028,glass,'house-cutaway-window-glass',.086,e.nx,e.nz);}
 }
 const inside=(x,z)=>plan.tiles.some(t=>x>t.x0+1e-5&&x<t.x1-1e-5&&z>t.z0+1e-5&&z<t.z1-1e-5);
 const coverage=(x,z)=>blocks.some(b=>x>b.x0+1e-5&&x<b.x1-1e-5&&z>b.z0+1e-5&&z<b.z1-1e-5);
 const built=new Set();
 for(const r of rooms){
  if(!['bedroom','bath'].includes(r.type))continue;
  for(const [a,b,nx,nz] of [[[r.x0,r.z0],[r.x1,r.z0],0,-1],[[r.x0,r.z1],[r.x1,r.z1],0,1],[[r.x0,r.z0],[r.x0,r.z1],-1,0],[[r.x1,r.z0],[r.x1,r.z1],1,0]]){
   const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,len=Math.hypot(b[0]-a[0],b[1]-a[1]),id=JSON.stringify([a,b]);if(len<.3||built.has(id)||!(coverage(mx+nx*.03,mz+nz*.03)||inside(mx+nx*.03,mz+nz*.03)))continue;
   built.add(id);const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(nz===1&&len>.8){const gap=Math.min(.75,len*.31)/len;for(const [lo,hi] of [[0,.5-gap/2],[.5+gap/2,1]])strip(at(lo),at(hi),base+.05+hWall/2,hWall,.085,pale,'house-room-partition');}
   else strip(a,b,base+.05+hWall/2,hWall,.085,pale,'house-room-partition');
  }
 }
 // Fit all furnishings inside their room bounds, including small or concave homes.
 for(const [i,r] of rooms.entries()){
  const w=r.x1-r.x0,d=r.z1-r.z0,x=(r.x0+r.x1)/2,z=(r.z0+r.z1)/2,scale=Math.min(1,w/2.2,d/2.2);
  if(w<.48||d<.48)continue;
  const bx=(u,v,ww,dd,h,y,mat,name)=>box(r.x0+w*u,base+y,r.z0+d*v,Math.min(w*ww,w-.03),h*scale,Math.min(d*dd,d-.03),mat,'house-'+name+'-'+i);
  if(r.type==='bedroom'){
   bx(.48,.45,.63,.68,.26,.17*scale,wood,'bed-base');bx(.48,.45,.60,.65,.16,.37*scale,pale,'bed-mattress');bx(.48,.53,.60,.43,.09,.49*scale,textile,'bed-cover');for(const u of [.34,.62])bx(u,.23,.25,.14,.10,.50*scale,pale,'pillow');bx(.48,.11,.64,.045,.64,.38*scale,wood,'headboard');
   if(w>2.2)bx(.87,.25,.14,.34,1.0,.55*scale,wood,'wardrobe');
  }else if(r.type==='bath'){
   bx(.35,.40,.34,.38,.3,.19*scale,pale,'toilet');bx(.35,.20,.34,.16,.43,.40*scale,pale,'cistern');bx(.74,.68,.33,.28,.66,.37*scale,pale,'vanity');
  }else if(r.type==='living'||r.type==='studio'||r.type==='lounge'){
   bx(.37,.30,.48,.19,.45,.25*scale,textile,'sofa');bx(.37,.23,.48,.08,.68,.40*scale,textile,'sofa-back');bx(.37,.56,.28,.17,.30,.18*scale,wood,'coffee-table');
   if(w>2.6&&d>1.6){bx(.79,.45,.22,.27,.10,.73*scale,wood,'dining-table');for(const v of [.22,.69])bx(.79,v,.15,.15,.43,.25*scale,wood,'chair');}
   if(w>3.5)bx(.88,.14,.18,.14,.82,.45*scale,pale,'kitchen-unit');
  }
 }
 interior.userData.roomTypes=rooms.map(r=>r.type);
 interior.userData.footprintArea=plan.area;
}
