/* Nordic white cross-gable with lower entry gable, based on five exterior views.
   Parametric concept geometry: no measured plan, no copied photo pixels.
   Plan axes: +Z is front, +X is right. Main roof and cross wing meet exactly
   along two valleys; lower front gable terminates at the front wall plane. */
function roofRef23(w,d,pitch,eave,K){
 const t=Math.tan(pitch*Math.PI/180),y=3.14,low=2.67;
 const a=-w/2,b=w/2-w*.17,c=-d/2,f=d/2-d*.18,end=d/2,right=w/2,mid=(a+b)/2;
 const rw=Math.min((f-c)*.47,(b-a)*.68),rc=c+(f-c)*.43,r0=rc-rw/2,r1=rc+rw/2;
 const fa=a,fb=a+(b-a)*.54,fm=(fa+fb)/2,fr=low+(fb-fa)*t/2;
 const h=x=>y+t*(b-x),j=b-rw/2;
 const v=(x,z)=>[x,h(x),z],l=(x,z)=>[x,y+t*(x-a),z],r=(x,z)=>[x,y+t*(rw/2-Math.abs(z-rc)),z];
 const fl=(x,z)=>[x,low+t*Math.min(x-fa,fb-x),z];
 const faces=[],labels=[],lines=[];const add=(label,p)=>{faces.push(p);labels.push(label)};const edge=(a,b,type)=>lines.push({a,b,type});
 add('main',[l(a,c),l(mid,c),l(mid,f),l(a,f)]);
 add('main',[v(mid,c),v(b,c),v(b,r0),v(mid,r0)]);
 add('main',[v(mid,r0),v(b,r0),v(j,rc),v(mid,rc)]);
 add('main',[v(mid,rc),v(j,rc),v(b,r1),v(mid,r1)]);
 add('main',[v(mid,r1),v(b,r1),v(b,f),v(mid,f)]);
 add('rightWing',[r(b,r0),r(right,r0),r(right,rc),r(j,rc)]);
 add('rightWing',[r(j,rc),r(right,rc),r(right,r1),r(b,r1)]);
 add('frontWing',[fl(fa,f),fl(fm,f),fl(fm,end),fl(fa,end)]);
 add('frontWing',[fl(fm,f),fl(fb,f),fl(fb,end),fl(fm,end)]);
 edge(l(mid,c),l(mid,f),'ridge');edge(r(j,rc),r(right,rc),'ridge');edge(fl(fm,f),fl(fm,end),'ridge');
 edge(l(a,c),l(a,f),'eave');edge(v(b,c),v(b,r0),'eave');edge(v(b,r1),v(b,f),'eave');
 edge(r(b,r0),r(right,r0),'eave');edge(r(b,r1),r(right,r1),'eave');
 edge(v(b,r0),v(j,rc),'valley');edge(v(j,rc),v(b,r1),'valley');
 for(const z of [c,f]){edge(l(a,z),l(mid,z),'verge');edge(v(mid,z),v(b,z),'verge')}
 edge(r(right,r0),r(right,rc),'verge');edge(r(right,rc),r(right,r1),'verge');
 edge(fl(fa,f),fl(fa,end),'eave');edge(fl(fb,f),fl(fb,end),'eave');
 edge(fl(fa,end),fl(fm,end),'verge');edge(fl(fm,end),fl(fb,end),'verge');
 edge(fl(fa,f),fl(fm,f),'flashing');edge(fl(fm,f),fl(fb,f),'flashing');
 const ex=Math.min(eave,(b-a)*.11),ez=Math.min(eave,(f-c)*.12),eR=Math.min(eave,(right-b)*.45);
 const L=a+ex,R=b-ex,B=c+ez,F=f-ez,front=end-Math.min(eave,(end-f)*.24),FR=fb-ex,RR=right-eR;
 const side0=r0+Math.min(eave,rw*.13),side1=r1-Math.min(eave,rw*.13);
 const blocks=[{x0:L,x1:R,z0:B,z1:F,y:0,h:y},{x0:L,x1:FR,z0:F,z1:front,y:0,h:low},{x0:R,x1:RR,z0:side0,z1:side1,y:0,h:y}];
 return K.finish(faces,labels,lines,blocks,y,{a,b,c,f,end,right,mid,y,low,fa,fb,fm,fr,j,rc,r0,r1,t,L,R,B,F,front,FR,RR,side0,side1});
}
function roofRef23Facade(m,k){
 const q=m.photoGeometry.meta,{a,b,c,f,end,right,mid,y,low,fa,fb,fm,rc,r0,r1,t,L,R,B,F,front,FR,RR,side0,side1}=q;
 const W=R-L,D=F-B,pl=.30,white=k.wall,pale=k.mat('#e8e2d6'),warm=k.wood,wood=k.mat('#ba956a'),oak=k.mat('#b9956c'),seam=k.mat('#ba9b77'),cream=k.mat('#f7f4eb'),glass=k.mat('#666d70',{roughness:.23,metalness:.22}),curtain=k.mat('#a7aaa8',{roughness:.96}),stone=k.mat('#dddcd6'),dark=k.mat('#504337');
 const box=(x,Y,z,w,h,d,mat,n)=>k.box(x,Y,z,w,h,d,mat,'ref23-'+n);
 const poly=(p,mat,n)=>k.poly(p,mat,'ref23-'+n);
 const beam=(p,r,mat,n,t)=>k.beam(p,r,mat,'ref23-'+n,t);
 const block=(x0,x1,z0,z1,y0,y1,mat,n)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,mat,n);
 const hf=x=>y+t*Math.min(x-a,b-x),hl=x=>low+t*Math.min(x-fa,fb-x),hr=z=>y+t*Math.min(z-r0,r1-z);
 const fz=F+.018,lz=front+.022;
 // Raised mineral plinth, lower gable room, right wing, enclosed body.
 block(L,R,B,F,0,pl,stone,'main-plinth');block(L,FR,F,front,0,pl,stone,'left-plinth');block(R,RR,side0,side1,0,pl,stone,'side-plinth');
 block(L,R,B,F,pl,y,white,'main-wall');block(L,FR,F,front,pl,low,warm,'left-room');block(R,RR,side0,side1,pl,y,white,'side-room');
 // Sloped gable infill (reference proportions); fine horizontal siding.
 for(const z of [F+.012,B-.012]){
  poly([[L,y,z],[L,hf(L)-.07,z],[mid,hf(mid)-.07,z],[R,hf(R)-.07,z],[R,y,z]],pale,'main-gable');
  const sg=z>0?1:-1;for(let Y=y+.08;Y<hf(mid)-.10;Y+=.14){const half=(hf(mid)-Y-.07)/t,lo=Math.max(L,mid-half),hi=Math.min(R,mid+half);box((lo+hi)/2,Y,z+sg*.009,hi-lo,.014,.016,cream,'gable-siding')}
 }
 poly([[L,low,lz],[L,hl(L)-.06,lz],[fm,hl(fm)-.06,lz],[FR,hl(FR)-.06,lz],[FR,low,lz]],warm,'left-gable-infill');
 poly([[RR+.012,y,side0],[RR+.012,hr(side0)-.06,side0],[RR+.012,hr(rc)-.06,rc],[RR+.012,hr(side1)-.06,side1],[RR+.012,y,side1]],pale,'right-gable-infill');
 // Timber-like vertical cladding, exact seams in the narrow feature facade.
 const step=Math.max(.11,(FR-L)/24);
 for(let x=L+step;x<FR-.03;x+=step){const h=hl(x)-pl-.065;if(h>.02)box(x,pl+h/2,lz+.011,.012,h,.012,seam,'vertical-shera-seam')}
 // Horizontal siding to the right of the left gable.
 for(let Y=pl+.15;Y<y-.06;Y+=.15)box((FR+R)/2,Y,fz+.010,R-FR,.013,.015,pale,'main-horizontal-siding');
 const sideWidth=side1-side0;
 for(let Y=y+.10;Y<hr(rc)-.08;Y+=.14){const h=(hr(rc)-Y-.06)/t;const lo=Math.max(side0,rc-h),hi=Math.min(side1,rc+h);box(RR+.021,Y,(lo+hi)/2,.016,.012,hi-lo,cream,'right-gable-siding')}
 // Porch timber deck and two broad treads, visible in close-up.
 const porchL=FR,porchR=R,porchF=front+.09,deckDepth=porchF-F,porchW=porchR-porchL;
 block(porchL,porchR,F,porchF,0,pl,stone,'porch-foundation');
 block(porchL,porchR,F,porchF,pl,pl+.038,oak,'deck-top');
 const treadD=Math.max(.26,Math.min(.56,deckDepth*.45));
 block(porchL-.10,porchR+.02,porchF,porchF+treadD,0,.14,stone,'step-base');
 block(porchL-.10,porchR+.02,porchF,porchF+treadD,.14,.165,oak,'step-tread');
 for(let z=F+.17;z<porchF;z+=.17){box((porchL+porchR)/2,pl+.040,z,porchW,.006,.009,seam,'deck-seam');}
 for(let z=porchF+.17;z<porchF+treadD;z+=.17)box((porchL+porchR)/2,.167,z,porchW+.08,.006,.009,seam,'step-seam');
 for(let j=0;j<Math.ceil(deckDepth/.17);j++)for(let x=porchL+.65+(j%3)*.32;x<porchR-.1;x+=1.33)box(x,pl+.041,Math.min(porchF-.06,F+.085+j*.17),.008,.005,.16,seam,'deck-staggered-joint');
 // Right side small deck.
 block(R,RR,side1,Math.min(F,side1+.72),0,pl,stone,'side-deck-base');
 block(R,RR,side1,Math.min(F,side1+.72),pl,pl+.038,oak,'side-deck');
 // Recessed front canopy/lintel, white supports and a vertical open screen.
 const canopyY=low+.03;
 block(porchL,porchR,F,Math.min(f+.11,porchF),canopyY-.13,canopyY,cream,'entry-lintel');
 const screenW=Math.min(porchW*.30,1.40),sx=porchR-screenW,depth=Math.max(.06,deckDepth*.10);
 for(let i=0;i<=10;i++){const X=sx+screenW*i/10;box(X,(pl+canopyY-.13)/2,f-.05,Math.min(.05,screenW*.059),canopyY-.13-pl,depth,wood,'screen-batten')}
 for(const Y of [pl+.055,canopyY-.19])box(sx+screenW/2,Y,f-.05,screenW+.055,.065,depth,wood,'screen-rail');
 box(porchL+.075,(pl+canopyY-.12)/2,F+.05,.15,canopyY-.12-pl,.15,cream,'white-jamb');
 // Front arched window: real polygon arch and ring, layered glass and pleated curtains.
 function archPoints(x,bottom,width,height,z){const rad=width/2,arch=Math.min(width*.34,height*.42),spring=bottom+height-arch,pts=[[x-rad,bottom,z],[x+rad,bottom,z],[x+rad,spring,z]];for(let i=1;i<=32;i++){const a=Math.PI*i/32;pts.push([x+rad*Math.cos(a),spring+arch*Math.sin(a),z])}return pts}
 function arched(x,z,w,h,bottom){
  const a=archPoints(x,bottom-.075,w+.15,h+.15,z),b=archPoints(x,bottom,w,h,z+.019);
  poly(a,cream,'arched-white-case');poly(b,wood,'arched-oak-case');
  const inner=archPoints(x,bottom+.055,w-.11,h-.12,z+.039);poly(inner,glass,'arch-glass');
  const rad=(w-.15)/2,arch=Math.min((w-.15)*.34,(h-.12)*.42),spring=bottom+.055+h-.12-arch;
  for(let i=1;i<25;i++){const X=x-rad+2*rad*i/25,top=spring+arch*Math.sqrt(Math.max(0,1-((X-x)/rad)**2)),H=top-bottom-.08;if(H>.01)box(X,bottom+.06+H/2,z+.046,.026,H,.008,curtain,'arched-curtain-fold')}
  box(x,bottom+h*.57,z+.076,w-.06,.050,.035,wood,'arched-crossbar');box(x,bottom+h*.285,z+.075,.043,h*.57,.036,wood,'arched-centre-bar');box(x,bottom-.028,z+.06,w+.13,.06,.12,cream,'arch-sill');
 }
 box(L+.055,(pl+low)/2,lz+.021,.11,low-pl,.07,cream,'front-left-white-jamb');box(FR-.06,(pl+low)/2,lz+.021,.12,low-pl,.07,cream,'front-right-white-jamb');
 const x=(L+FR)/2,aw=Math.min((FR-L)*.68,2.15),ah=Math.min(1.70,low-pl-.64);
 arched(x,lz+.027,aw,ah,pl+.53);
 // Simple timber entry door, framed round porthole with curtains, and high triangular glass.
 const clear=porchW-screenW,doorW=Math.min(.94,clear*.43),dx=porchL+clear*.28,doorH=Math.min(2.05,canopyY-pl-.24);
 box(dx,pl+doorH/2,fz+.027,doorW+.13,doorH+.10,.06,cream,'door-case');
 box(dx,pl+doorH/2,fz+.070,doorW,doorH,.037,wood,'door-panel');
 box(dx+doorW*.34,pl+doorH*.49,fz+.101,.042,.12,.035,dark,'door-handle');
 const wx=porchL+clear*.76,wr=Math.min(clear*.17,.45);
 function disk(cx,cy,z,r,mat,n){const p=[];for(let i=0;i<64;i++){const v=2*Math.PI*i/64;p.push([cx+r*Math.cos(v),cy+r*Math.sin(v),z])}poly(p,mat,n)}
 disk(wx,pl+1.40,fz+.045,wr+.062,wood,'round-window-frame');disk(wx,pl+1.40,fz+.063,wr,glass,'round-glass');
 for(let i=1;i<13;i++){const X=-wr+2*wr*i/13,H=2*Math.sqrt(Math.max(0,wr*wr-X*X));box(wx+X,pl+1.40,fz+.071,.023,H,.008,curtain,'round-curtain-fold')}
 // Main gable clerestory follows the slope; separated into three panes.
 const gx0=Math.max(mid+.11,FR+.08),gx1=R-Math.min(.30,W*.07),gy=y+.025;
 if(gx1>gx0+.3){const pts=[[gx0,gy,fz+.04],[gx1,gy,fz+.04],[gx1,Math.max(gy+.08,hf(gx1)-.22),fz+.04],[gx0,hf(gx0)-.22,fz+.04]];poly(pts,wood,'clerestory-frame');const g0=gx0+.045,g1=gx1-.045;poly([[g0,gy+.05,fz+.061],[g1,gy+.05,fz+.061],[g1,Math.max(gy+.06,hf(g1)-.275),fz+.061],[g0,hf(g0)-.275,fz+.061]],glass,'clerestory-glass');
 for(let i=1;i<3;i++){const X=g0+(g1-g0)*i/3,H=hf(X)-.275-gy;if(H>.02)box(X,gy+H/2,fz+.082,.052,H,.042,wood,'clerestory-mullion')}}
 // Side windows, simple warm frames and gridded glass; rear unobserved, kept neutral.
 k.sidePane(RR,(side0+side1)/2,pl+1.33,Math.min(1.27,sideWidth*.52),1.05,1,2);
 k.sidePane(L,(B+F)/2,pl+1.42,Math.min(1.4,D*.27),1.12,-1,2);
 // Rounded ridge surfaces follow existing calculated ridge line, visual detail only.
 for(const e of m.photoGeometry.lines.filter(e=>e.type==='ridge')){const A=new THREE.Vector3(...e.a),B=new THREE.Vector3(...e.b),v=B.clone().sub(A),r=.073;oRidge(A,B,v,r);}
 function oRidge(A,B,v,r){const ob=k.mesh(new THREE.CylinderGeometry(r,r,v.length()+.025,18),cream,'ref23-rounded-ridge');ob.position.copy(A.clone().add(B).multiplyScalar(.5));ob.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());}
}
