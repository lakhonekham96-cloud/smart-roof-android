// Model 17: compact single-story intersecting hip roof + recessed bench porch.
// Visual reconstruction of the exterior concept only, not measured architecture.
// Tiled roof dimensions include the single front-left projection; the flat
// entrance slab is a separate visual element, excluded from tile takeoff.
function roofRef17(w,d,pitch,eave,K){
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,y=3.34;
 const split=x0+w*.57,projection=Math.min(d*.22,w*.28,2.35),mainEnd=z1-projection;
 // Main roof spans full width; the longer left wing is aligned at its rear
 // eave. The visible upper envelope provides a continuous connected ridge.
 const g=K.hipUnion([[x0,x1,z0,mainEnd,'main'],[x0,split,z0,z1,'porch']],pitch,y);
 const wallY=y-.13,ex=Math.min(Math.max(0,eave),w*.115),ez=Math.min(Math.max(0,eave),d*.115),frontInset=Math.min(ez,projection*.29);
 const A={x0:x0+ex,x1:x1-ex,z0:z0+ez,z1:mainEnd-frontInset,y:0,h:wallY};
 const B={x0:A.x0,x1:Math.max(A.x0+w*.26,split-Math.min(ex,w*.06)),z0:A.z1,z1:z1-frontInset,y:0,h:wallY};
 const flatCanopy={x0:B.x1,x1:x1,z0:mainEnd-frontInset,z1:z1,estimateSeparate:true};
 g.blocks=[A,B];g.walls=[];g.roofEave=y;
 g.meta={flatCanopy,mainEnd,split,visualReferenceOnly:true};
 return g;
}

function roofRef17Facade(m,k){
 const g=m.photoGeometry,A=g.blocks[0],B=g.blocks[1],C=g.meta.flatCanopy;
 const min=Math.min, max=Math.max, y=g.roofEave,pl=.38,top=A.h,ht=top-pl;
 const W=A.x1-A.x0,D=A.z1-A.z0,L=B.x1-B.x0,R=A.x1-B.x1,Z=B.z1-A.z1,n=Math.max(.05,Math.min(.13,W*.026,D*.026));
 const wall=k.wall,white=k.white,gray=k.gray,stone=k.stone,dark=k.dark,concrete=k.concrete,trim=k.trim;
 const lamp=k.mat('#e6c179',{emissive:0xead08d,emissiveIntensity:.30});
 const b=(x,y,z,w,h,d,mat,name)=>{if([x,y,z,w,h,d].every(Number.isFinite)&&min(w,h,d)>1e-5)return k.box(x,y,z,w,h,d,mat,'ref17-'+name);};
 const slab=(x0,x1,z0,z1,yy,h,mat,name)=>b((x0+x1)/2,yy,(z0+z1)/2,x1-x0,h,z1-z0,mat,name);
 // White plaster walls and raised dark neutral plinth. Separate wall blocks
 // meet exactly at their shared edge, avoiding overlapping floor takeoff.
 for(const q of [A,B]){
  slab(q.x0,q.x1,q.z0,q.z1,pl/2,pl,gray,'foundation');
  slab(q.x0,q.x1,q.z0,q.z1,pl+ht/2,ht,wall,'wall');
 }
 const border=min(.20,W*.045),baseH=.075;
 slab(A.x0-border,A.x1+border,A.z0-border,A.z1,baseH/2,baseH,concrete,'side-walk');
 slab(B.x0-border,B.x1+border,B.z0,B.z1+border,baseH/2,baseH,concrete,'wing-walk');
 slab(B.x1,A.x1+border,A.z1,B.z1+border,pl/2,pl,gray,'recessed-porch-base');
 slab(B.x1,A.x1+border,A.z1,B.z1+border,pl+.015,.030,concrete,'recessed-porch-floor');
 // Roof of the entrance is a separate concrete canopy/fascia, not a
 // fictitious additional tiled roof. It sits below the tile eave.
 const cX0=C.x0,cX1=C.x1,cZ0=C.z0,cZ1=C.z1,capY=y-.20,capH=.15;
 slab(cX0,cX1,cZ0,cZ1,capY,capH,white,'flat-canopy-visual-only');
 b((cX0+cX1)/2,capY-.14,cZ1-.045,cX1-cX0,.14,.09,gray,'canopy-gray-front-beam');
 b((cX0+cX1)/2,capY-.047,cZ1-.018,cX1-cX0,.055,.05,white,'canopy-white-fascia');
 const colW=min(.36,R*.17,Z*.40),colX=cX1-colW*.62,colZ=cZ1-max(colW*.75,.11),colBottom=pl+.03,colTop=capY-capH/2-.012;
 b(colX,(colTop+colBottom)/2,colZ,colW,colTop-colBottom,colW,stone,'charcoal-porch-column');
 for(const [cy,hh] of [[colBottom+.075,.15],[colTop-.07,.14]])b(colX,cy,colZ,colW+min(.08,colW*.22),hh,colW+min(.08,colW*.22),white,'column-white-cap');
 b(colX,colBottom+.16,colZ,colW+.02,.19,colW+.02,gray,'column-base');
 const lampW=min(.08,colW*.42);
 b(colX,colBottom+1.48,colZ+colW*.53,lampW,.23,.035,dark,'column-sconce');
 for(const dy of [-.07,.07])b(colX,colBottom+1.48+dy,colZ+colW*.55+.012,lampW*.85,.035,.014,lamp,'sconce-glow');
 // The projecting left room carries a slate inset and narrow white casing;
 // next to it are a full-height slim window and three gray vertical battens.
 const xf=B.x0+L*.28,zf=B.z1,stoneW=L*.37,stoneH=ht-.09;
 b(xf,pl+stoneH/2,zf+.025,stoneW,stoneH,.05,stone,'front-charcoal-inset');
 k.pane(xf,zf+.06,pl+ht*.58,min(stoneW*.60,.78),min(1.38,ht*.54),1);
 const narrowX=B.x0+L*.79,fullH=min(2.12,ht-.32);
 k.pane(narrowX,zf,pl+.14+fullH/2,min(.65,L*.19),fullH,1);
 const stripW=min(.115,L*.045);
 for(const f of [.53,.59,.65])b(B.x0+L*f,pl+ht/2,zf+.033,stripW,ht,.065,gray,'vertical-accent-strip');
 for(const [x,z] of [[B.x0+n/2,zf],[B.x1-n/2,zf],[A.x1-n/2,A.z1]])b(x,pl+ht/2,z+.035,n*1.35,ht,.08,gray,'corner-pilaster');
 // Recessed large glazed entry and slim side window remain in the right wing.
 const doorW=min(R*.54,2.32),doorH=min(2.25,ht-.28),doorX=B.x1+R*.36;
 k.pane(doorX,A.z1,pl+.024+doorH/2,doorW,doorH,2);
 k.pane(B.x1+R*.78,A.z1,pl+ht*.58,min(R*.19,.74),min(1.45,ht*.52),1);
 // Concrete bench directly below glazing; seat and two support feet.
 const benchW=min(R*.69,2.5),benchZ=A.z1+Z*.63,benchD=min(.42,Z*.35),benchX=B.x1+R*.40;
 b(benchX,pl+.43,benchZ,benchW,.10,benchD,gray,'porch-bench-seat');
 for(const p of [-.34,.34])b(benchX+p*benchW,pl+.19,benchZ,min(.16,benchW*.16),.36,benchD*.88,gray,'porch-bench-foot');
 // Visible longitudinal side has alternating gray pilasters and black doors
 // with white casing, matching the architectural rhythm of the reference.
 const sideZ0=A.z0,sideZ1=B.z1,sideD=sideZ1-sideZ0;
 for(const f of [.18,.43,.72,.92])b(A.x0-.03,pl+ht/2,sideZ0+sideD*f,.065,ht,n,gray,'side-gray-pilaster');
 for(const [f,frac] of [[.22,.16],[.50,.15],[.82,.16]]){
  const z=sideZ0+sideD*f;
  k.sidePane(A.x0,z,pl+ht*.59,min(1.13,sideD*frac),min(1.42,ht*.50),-1,f===.5?2:1);
 }
 for(const f of [.20,.51,.81])k.sidePane(A.x1,A.z0+D*f,pl+ht*.57,min(1.12,D*.18),min(1.38,ht*.5),1,2);
 // A few shallow horizontal facade lines and optional SHERA accent band;
 // visual only, no extra quantities asserted.
 b(xf,top-.075,zf+.03,stoneW,.11,.06,trim,'front-top-casing');
 b(B.x0+L*.5,pl+.04,zf+.03,L,.08,.05,gray,'wing-skirting');
 b(A.x0-.035,pl+.04,(sideZ0+sideZ1)/2,.07,.08,sideD,gray,'left-skirting');
 b(A.x1+.035,pl+.04,(A.z0+A.z1)/2,.07,.08,D,gray,'right-skirting');
}
