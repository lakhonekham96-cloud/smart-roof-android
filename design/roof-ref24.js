/* Original illustrative new roof model: broad rear/main hip, separate three
 * front projections, side wings symmetric and a deeper centered portico.
 * Dimensions use inclusive total envelope. User photo is a frontal reference
 * only; hidden plan, heights, lengths and pitch are not measured. */
function roofRef24(w,d,pitch,eave,K){
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,y=3.18;
 // Three distinct footprints, separated by two recesses in the front wall.
 // The side projection ridges are lower than the main ridge at ordinary spans.
 const sideW=.28*w,centerW=.32*w,gap=(w-2*sideW-centerW)/2;
 const centerProjection=Math.min(d*.27,w*.29,2.7),sideProjection=centerProjection*.66;
 const mainEnd=z1-centerProjection,sideEnd=mainEnd+sideProjection;
 const cx0=-centerW/2,cx1=centerW/2,lx1=x0+sideW,rx0=x1-sideW;
 const rects=[[x0,x1,z0,mainEnd,'main'],[x0,lx1,z0,sideEnd,'leftWing'],[cx0,cx1,z0,z1,'porch'],[rx0,x1,z0,sideEnd,'rightWing']];
 // Visible upper envelope. The same polygon faces power the mesh, calculation,
 // 2D, section areas and edge lengths; buried overlap is clipped out.
 const g=K.hipUnion(rects,pitch,y);
 const ex=Math.min(Math.max(eave,.035),sideW*.15),ez=Math.min(Math.max(eave,.035),centerProjection*.15,(mainEnd-z0)*.12);
 const F=mainEnd-ez,B=z0+ez,h=y-.14;
 // Wall blocks meet at the main front wall without overlap.
 const main={x0:x0+ex,x1:x1-ex,z0:B,z1:F,y:0,h};
 const left={x0:x0+ex,x1:lx1-ex,z0:F,z1:sideEnd-ez,y:0,h};
 const center={x0:cx0+ex,x1:cx1-ex,z0:F,z1:z1-ez,y:0,h};
 const right={x0:rx0+ex,x1:x1-ex,z0:F,z1:sideEnd-ez,y:0,h};
 g.blocks=[main,left,center,right];
 g.roofEave=y;g.meta={visualReferenceOnly:true,provisionalRoofGeometry:true,rects,mainEnd,sideEnd,centerProjection,sideProjection,sideW,centerW,gap,ex,ez,z1};
 return g;
}
function roofRef24Facade(m,k){
 const g=m.photoGeometry,[M,L,C,R]=g.blocks,{box,sidePane,concrete,mat}=k;
 const iv=mat('#f2f1eb'),cream=mat('#d9d8d1'),edge=mat('#fbfaf7'),plinth=mat('#c3c3be'),wood=mat('#503421'),gold=mat('#bba477'),wood2=mat('#784b2d'),glass=mat('#293039'),frame=mat('#121a20'),lamp=mat('#f3dbb1',{emissive:0xffda97,emissiveIntensity:.65});
 const B=(x,y,z,w,h,d,material,tag)=>box(x,y,z,w,h,d,material,'classic24-'+tag);
 const mid=b=>(b.x0+b.x1)/2,width=b=>b.x1-b.x0,depth=b=>b.z1-b.z0,zc=b=>(b.z0+b.z1)/2;
 const pl=.48,ht=M.h-pl;
 for(const [b,name,matl] of [[M,'main',iv],[L,'left',iv],[C,'center',cream],[R,'right',iv]]){
   B(mid(b),pl/2,zc(b),width(b),pl,depth(b),plinth,name+'-plinth');
   B(mid(b),pl+ht*.5,zc(b),width(b),ht,depth(b),matl,name+'-wall');
 }
 // Symmetric outer wing cornices and central entrance front. All cornices and
 // parapets are decoration in front of the roof; not additional roof surfaces.
 const band=(x,w,z,y,h,extra,material,tag)=>B(x,y,z+extra*.5,w,h,extra,material,tag);
 const trimWing=(b,side)=>{
   const W=width(b),z=b.z1;
   const margin=Math.min(.025,W*.03),pr=Math.min(.14,W*.09);
   for(const [y,h,p,matl] of [[pl+.045,.09,pr*.62,edge],[pl+.16,.055,pr*.54,cream],[b.h-.29,.08,pr*.7,cream],[b.h-.17,.14,pr,edge],[b.h-.025,.065,pr*1.15,edge]]){
     band(mid(b),W+margin,z,y,h,p,matl,side+'-cornice');
     const x=side==='left'?b.x0:b.x1,sgn=side==='left'?-1:1;
     B(x+sgn*p*.5,y,zc(b),p,h,depth(b),matl,side+'-return');
   }
 };
 trimWing(L,'left');trimWing(R,'right');
 function pilaster(x,z,h,w,name){
   const cap=Math.min(.15,h*.08),foot=Math.min(.24,h*.13),shaft=Math.max(.09,h-foot-cap-.13);
   B(x,pl+foot*.5,z,w*1.30,foot,w*.94,edge,name+'-base');
   B(x,pl+foot+.055,z,w*1.13,.11,w*.81,cream,name+'-base-mould');
   const sy=pl+foot+.11+shaft*.5;
   B(x,sy,z,w,shaft,w*.69,iv,name+'-shaft');
   B(x,sy,z+w*.36,w*.54,shaft*.74,.024,cream,name+'-inset');
   B(x,pl+h-cap*.60,z,w*1.24,cap,w*.96,edge,name+'-capital');
   B(x,pl+h-cap*.12,z,w*1.42,cap*.43,w*1.13,edge,name+'-top-mould');
 }
 function paneAt(x,z,y,w,h){
   const e=Math.min(.075,w*.08),sep=Math.min(.035,w*.06);
   B(x,y,z+.028,w+e*2,h+e*2,.068,edge,'wing-window-surround');
   B(x,y,z+.065,w+.018,h+.018,.04,frame,'wing-window-frame');
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)B(x+w*((i+.5)/3-.5),y+h*((j+.5)/3-.5),z+.095,Math.max(.013,w/3-sep),h/3-.028,.021,glass,'wing-window-grid');
   band(x,w+e*2.9,z+.022,y-h/2-e,.07,.13,edge,'wing-window-sill');
   band(x,w+e*2.5,z+.018,y+h/2+e,.065,.10,edge,'wing-window-lintel');
 }
 const windowH=Math.min(1.39,ht*.59);
 for(const b of [L,R]){
   const w=width(b),cw=Math.min(.20,w*.12);
   paneAt(mid(b),b.z1,pl+ht*.46,Math.min(1.52,w*.66),windowH);
   for(const x of [b.x0+cw*.65,b.x1-cw*.65])pilaster(x,b.z1+.025,ht-.13,cw,'outer-wing-pilaster');
 }
 for(const f of [.25,.58,.83]){sidePane(M.x0,M.z0+depth(M)*f,pl+ht*.49,Math.min(.82,depth(M)*.18),windowH,-1,3);sidePane(M.x1,M.z0+depth(M)*f,pl+ht*.49,Math.min(.82,depth(M)*.18),windowH,1,3);}
 const P=width(C),dw=Math.min(P*.59,1.8),dh=Math.min(2.08,ht*.78),dy=pl+dh/2,dz=C.z1+.028;
 const doorBorder=Math.min(.10,P*.08);
 B(0,dy,dz,dw+doorBorder,dh+.10,.12,edge,'door-surround');
 B(0,dy,dz+.07,dw+.023,dh+.023,.04,frame,'door-frame');
 for(const q of [-1,1]){
   const x=q*dw*.245;
   B(x,dy,dz+.105,dw*.477,dh,.06,wood,'double-door-leaf');
   B(x,dy+dh*.16,dz+.14,dw*.36,dh*.49,.03,gold,'door-inlay');
   B(x,dy+dh*.16,dz+.161,dw*.27,dh*.43,.019,iv,'door-light-panel');
   B(x,dy-dh*.27,dz+.14,dw*.31,dh*.23,.028,wood2,'door-lower-inset');
   B(q*dw*.047,dy-.03,dz+.178,.024,.21,.04,gold,'door-handle');
 }
 const front=g.meta.z1+.035,archR=Math.min(P*.34,dw*.68),archY=pl+dh+.10,archRise=.26;
 if(archR>.045){
   for(let i=0;i<=12;i++){
     const t=i*Math.PI/12,o=B(archR*Math.cos(t),archY+archRise*Math.sin(t),C.z1+.115,Math.max(.048,archR*.28),Math.max(.04,archR*.10),.08,edge,'arched-portal');
     if(o)o.rotation.z=Math.atan2(archRise*Math.cos(t),-archR*Math.sin(t));
   }
 }
 const cw=Math.min(.29,P*.09),ph=ht-.055;
 // Front columns and slab project to the roof's front edge. Raised parapet
 // is in front of the existing tiled surface, so it never floats across it.
 B(0,pl/2,(C.z1+front)/2,P,pl,front-C.z1,plinth,'portico-platform');
 B(0,pl+.027,(C.z1+front)/2,P,.055,front-C.z1,concrete,'portico-floor');
 for(const x of [C.x0+cw*.63,C.x1-cw*.63]){
   pilaster(x,front,ph,cw,'portal-column');
   if(P>2.4)pilaster(x-Math.sign(x)*cw*1.64,front-.028,ph,cw*.73,'portal-inner-pilaster');
 }
 const top=g.roofEave+Math.min(.40,(M.x1-M.x0)*.048),ct=.11,base=M.h-.11;
 B(0,(base+top-ct)/2,front+.055,P,top-ct-base,.15,iv,'raised-center-parapet');
 for(const [off,h,w] of [[0,ct,P+cw*.40],[-ct,ct*.83,P+cw*.27],[-ct*1.83,ct*.65,P+cw*.12]])band(0,w,front+.08,top-h/2+off,h,.15,edge,'raised-center-cornice');
 for(const q of [-1,1]){
   const x=q*dw*.62;
   B(x,pl+ht*.60,C.z1+.12,.065,.26,.06,frame,'entrance-sconce');
   B(x,pl+ht*.62,C.z1+.165,.043,.115,.024,lamp,'entrance-light');
 }
 const sw=Math.min(P*.83,2.16),sd=Math.min(1.12,Math.max(.24,g.meta.centerProjection*.53));
 for(let i=0;i<3;i++){const h=pl*(3-i)/3;B(0,h*.5,front+sd*(i+.5)/3,sw+i*.065,h,sd/3+.012,concrete,'center-step');}
}
