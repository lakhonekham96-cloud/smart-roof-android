function roofRef24Facade(m,k){
 const g=m.photoGeometry,[M,L,C,R]=g.blocks,{box,mesh,sidePane,concrete,mat}=k,T=THREE;
 const iv=mat('#f5f2eb'),edge=mat('#fffcf5'),shade=mat('#e0ddd3'),plinth=mat('#696b70'),wood=mat('#513420'),wood2=mat('#734d31'),gold=mat('#bea37b',{metalness:.45}),frame=mat('#171c20'),glass=mat('#bfa77c',{roughness:.25,emissive:0xa98756,emissiveIntensity:.09}),light=mat('#ffdfaa',{emissive:0xffdc91,emissiveIntensity:.7}),black=mat('#323032'),leaf=mat('#435b36');
 const B=(x,y,z,w,h,d,material,tag)=>box(x,y,z,w,h,d,material,'classic24-'+tag);
 const mid=b=>(b.x0+b.x1)/2,W=b=>b.x1-b.x0,D=b=>b.z1-b.z0,Z=b=>(b.z0+b.z1)/2;
 const pl=.49,h=M.h,ht=h-pl;
 const band=(x,w,z,y,H,d,material,tag)=>B(x,y,z+d/2,w,H,d,material,tag);
 // Closed wall volumes retained. Decorative trim does not contribute roof area.
 for(const [b,name] of [[M,'main'],[L,'left'],[C,'center'],[R,'right']]){
   B(mid(b),pl/2,Z(b),W(b),pl,D(b),plinth,name+'-plinth');
   B(mid(b),pl+ht/2,Z(b),W(b),ht,D(b),iv,name+'-wall');
 }
 function shape(x,y,z,w,r,stem,material,tag,depth=.035){
   if(w<.03||r<.02||stem<.02)return;
   // Segmental arch extruded along Z. The custom shape is actual geometry, not painted pixels.
   const draw=(S,a,b,c)=>{S.moveTo(-a/2,0);S.lineTo(a/2,0);S.lineTo(a/2,c);
     for(let j=1;j<=32;j++){const t=j*Math.PI/32;S.lineTo(a/2*Math.cos(t),c+b*Math.sin(t));}S.lineTo(-a/2,0);S.closePath();};
   const s=new T.Shape();draw(s,w,r,stem);
   const o=mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:24}),material,'classic24-'+tag);o.position.set(x,y,z);return o;
 }
 function archBand(x,y,z,w,r,material,tag,th=.085,dep=.065){
   if(w<.05)return;th=Math.min(th,w*.13,r*.55);
   // A continuous mesh band, not 13 disconnected bars.
   const s=new T.Shape(),a=w/2,b=r;
   s.moveTo(a,0);
   for(let j=1;j<=40;j++){let t=j*Math.PI/40;s.lineTo(a*Math.cos(t),b*Math.sin(t))}
   s.lineTo(-a+th,0);
   for(let j=39;j>=0;j--){let t=j*Math.PI/40;s.lineTo((a-th)*Math.cos(t),(b-th)*Math.sin(t))}
   s.closePath();
   const o=mesh(new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false}),material,'classic24-'+tag);o.position.set(x,y,z);return o;
 }
 function archWindow(x,z,bottom,w,stem,r,tag){
   if(w<.04)return;
   const t=Math.min(.072,w*.075);
   shape(x,bottom-t,z+.021,w+2*t,r+t,stem+t,edge,tag+'-surround',.05);
   shape(x,bottom,z+.077,w,r,stem,frame,tag+'-frame',.025);
   shape(x,bottom+t,z+.103,w-2*t,Math.max(.025,r-t),Math.max(.025,stem-t),glass,tag+'-glass',.018);
   const b=Math.min(.045,w*.055);
   for(const f of [-1/3,0,1/3]){
     const top=stem+r*Math.sqrt(1-(2*f)**2)-t;
     B(x+w*f,bottom+top/2,z+.132,b,top,.033,frame,tag+'-vertical-grid');
   }
   for(const f of [.49,1])B(x,bottom+stem*f,z+.132,w-2*t,b,.034,frame,tag+'-cross-grid');
   band(x,w+t*3,z+.045,bottom-t*.8,.075,.14,edge,tag+'-sill');
   archBand(x,bottom+stem,z+.04,w+t*2.9,r+t*1.7,edge,tag+'-arch-mould',t*.9,.11);
 }
 function column(x,z,width,height,base,tag){
   if(width<.045||height<.15)return;
   const foot=Math.min(.20,height*.12),cap=Math.min(.24,height*.14);
   B(x,base+foot*.18,z,width*1.5,foot*.36,width*1.4,edge,tag+'-base');
   B(x,base+foot*.65,z,width*1.24,foot*.65,width*1.18,edge,tag+'-base-mould');
   const sh=height-foot-cap;
   B(x,base+foot+sh*.5,z,width,sh,width*.82,iv,tag+'-shaft');
   B(x,base+foot+sh*.5,z+width*.43,width*.60,sh*.88,.027,shade,tag+'-shaft-recess');
   B(x,base+foot+sh*.5,z+width*.45,width*.38,sh*.85,.027,iv,tag+'-shaft-panel');
   B(x,base+height-cap*.72,z,width*1.20,cap*.55,width*1.13,edge,tag+'-capital');
   B(x,base+height-cap*.28,z,width*1.43,cap*.33,width*1.4,edge,tag+'-top-mould');
 }
 function cornices(x,w,z,top,tag,ext=.14){
   for(const [off,H,f,material] of [[.02,.085,1.15,edge],[.105,.09,1.01,shade],[.19,.095,.83,edge],[.28,.075,.65,iv],[.35,.055,.49,edge]])
     band(x,w+ext*f,z,top-off-H/2,H,ext*f,material,tag+'-layer');
 }
 function sconce(x,y,z,tag){
   B(x,y,z,.075,.24,.045,black,tag+'-sconce');B(x,y+.008,z+.044,.049,.11,.036,light,tag+'-sconce-light');
 }
 for(const [b,tag] of [[L,'left'],[R,'right']]){
   const w=W(b),z=b.z1,midX=mid(b),cw=Math.min(.18,w*.075);
   cornices(midX,w,z,h+.025,tag+'-wing-cornice',Math.min(.18,w*.13));
   band(midX,w,z,pl+.04,.09,.07,edge,tag+'-plinth-cap');
   for(const q of [-1,1]){
     const x=midX+q*(w/2-cw*.92);column(x,z+.05,cw,ht-.40,pl+.08,tag+'-outer');
     if(w>2.0)column(x-q*cw*1.02,z+.055,cw*.63,ht-.40,pl+.08,tag+'-paired');
     sconce(midX+q*(w*.34),h-.53,z+.075,tag);
   }
   const ww=Math.min(w*.57,1.78),wb=pl+.41,st=Math.min(1.11,ht*.48),rr=Math.min(.34,ww*.25);
   archWindow(midX,z,wb,ww,st,rr,tag+'-arched-window');
   archBand(midX,wb+st+.09,z+.013,ww*1.23,rr*1.28,shade,tag+'-ornamental-arch',.078,.07);
 }
 // Narrow arched sidelights appear in the recessed front wall, visible in the video.
 const gap=g.meta.gap+g.meta.ex*2;
 for(const q of [-1,1]){
   const xx=q*(g.meta.centerW/2+g.meta.gap/2);
   archWindow(xx,M.z1,pl+.22,Math.min(.66,gap*.76),Math.min(1.61,ht*.66),Math.min(.30,gap*.23),'recessed-sidelight');
 }
 for(const f of [.25,.58,.83]){sidePane(M.x0,M.z0+D(M)*f,pl+ht*.49,Math.min(.82,D(M)*.18),Math.min(1.35,ht*.55),-1,3);sidePane(M.x1,M.z0+D(M)*f,pl+ht*.49,Math.min(.82,D(M)*.18),Math.min(1.35,ht*.55),1,3);}
 // At the portal, a warm recessed arch and walnut double doors with concentric brass inlay.
 const P=W(C),dw=Math.min(P*.62,1.92),dh=Math.min(2.03,ht*.81),front=g.meta.z1+.035,dz=C.z1+.055;
 B(0,pl+dh/2,dz,dw+.15,dh+.12,.09,frame,'door-frame');
 for(const q of [-1,1]){
   B(q*dw*.25,pl+dh/2,dz+.057,dw*.49,dh,.06,wood,'double-door-leaf');
   for(const x of [.12,.38])B(q*dw*x,pl+dh*.52,dz+.092,.033,dh*.85,.025,wood2,'door-wood-mould');
   for(const y of [.13,.91])B(q*dw*.25,pl+dh*y,dz+.095,dw*.38,.03,.024,wood2,'door-cross-mould');
   B(q*dw*.055,pl+dh*.47,dz+.12,.025,.22,.04,gold,'door-handle');
 }
 const ringR=Math.min(.33,dw*.24),ring=mesh(new T.TorusGeometry(ringR,Math.min(.045,ringR*.13),9,56),gold,'classic24-circular-door-ornament');
 ring.position.set(0,pl+dh*.51,dz+.15);
 const inner=mesh(new T.TorusGeometry(ringR*.77,Math.min(.013,ringR*.05),7,48),wood2,'classic24-inner-door-ornament');inner.position.copy(ring.position);inner.position.z+=.02;
 B(0,pl+dh+.09,dz,dw,.12,.055,wood2,'door-transom');
 const top=h+Math.min(.97,P*.255),beamBase=h-.14,archSpan=Math.min(P*.65,2.13),archSpring=h+Math.min(.30,P*.08),archRise=Math.min(.45,P*.12);
 // Portico visual upper wall is a decorative arch front; roof geometry is unchanged.
 const archZ=front+.045,side=(P-archSpan)/2;
 shape(0,pl+dh+.14,archZ-.11,archSpan+.12,archRise,Math.max(.09,archSpring-pl-dh-.14),shade,'portal-warm-recess',.05);
 for(const q of [-1,1]) B(q*(archSpan/2+side/2),beamBase+(top-beamBase)/2,archZ,side,top-beamBase,.14,iv,'portal-upper-side');
 B(0,top-.12,archZ,P,.24,.14,iv,'portal-upper-lintel');
 archBand(0,archSpring,archZ+.075,archSpan,archRise,edge,'portal-arch',Math.min(.13,P*.045),.14);
 archBand(0,archSpring-.015,archZ+.065,archSpan+.20,archRise+.09,shade,'portal-arch-shadow',.08,.065);
 cornices(0,P+.16,archZ+.06,top+.055,'raised-center-cornice',Math.min(.30,P*.15));
 const cw=Math.min(.25,P*.09),ch=archSpring-pl;
 B(0,pl/2,(C.z1+front)/2,P,pl,front-C.z1,plinth,'portico-platform');
 B(0,pl+.03,(C.z1+front)/2,P,.06,front-C.z1,concrete,'portico-floor');
 for(const q of [-1,1]){
   const x=q*(P/2-cw*.92);
   column(x,front,ch,cw,pl,'portal-column');column(x-q*cw*1.13,front-.035,ch,cw*.71,pl,'portal-paired-column');
   sconce(q*(P/2-cw*.48),archSpring-.27,front+.12,'portal');
 }
 // Video-like warm chandelier silhouette, centered below elevated portal.
 const cy=archSpring+.03,cz=front+.035;
 B(0,cy-.13,cz,.025,.27,.025,black,'chandelier-suspension');
 const cradle=mesh(new T.TorusGeometry(Math.min(.17,P*.055),.016,8,24),black,'classic24-chandelier-ring');
 cradle.rotation.x=Math.PI/2;cradle.position.set(0,cy-.27,cz);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,r=Math.min(.17,P*.055),x=r*Math.cos(a),z=cz+r*Math.sin(a);B(x,cy-.20,z,.043,.11,.043,black,'chandelier-arm');B(x,cy-.13,z,.037,.064,.037,light,'chandelier-candle');}
 const sw=Math.min(P*.58,2.28),sd=Math.min(1.02,Math.max(.24,g.meta.centerProjection*.49));
 for(let i=0;i<4;i++){const H=pl*(4-i)/4;B(0,H/2,front+sd*(i+.5)/4,sw+i*.04,H,sd/4+.012,concrete,'center-step');B(0,H+.012,front+sd*(i+1)/4,sw+i*.04,.024,.034,edge,'step-nosing');}
 for(const q of [-1,1]){
   const x=q*(sw/2+.30),z=front+.62,sz=Math.min(.47,P*.13);
   B(x,pl*.53,z,sz,pl*1.06,.60,plinth,'stair-planter-pedestal');
   B(x,pl+.063,z,sz*1.22,.09,.7,edge,'planter-cap');
   const pot=mesh(new T.CylinderGeometry(sz*.37,sz*.28,.22,20),iv,'classic24-planter-pot');pot.position.set(x,pl+.19,z);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;const o=mesh(new T.SphereGeometry(sz*.15,10,8),leaf,'classic24-planter-foliage');o.position.set(x+sz*.19*Math.cos(a),pl+.37+(i%2)*.055,z+sz*.19*Math.sin(a));}
 }
}
