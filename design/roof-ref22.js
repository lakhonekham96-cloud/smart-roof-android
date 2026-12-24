// Original procedural centered cross-hip porch, based on two exterior views.
// Inclusive roof envelope; not surveyed dimensions or structural design.
function roofRef22(w,d,pitch,eave,K){
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,y=3.15;
 const projection=Math.min(d*.24,w*.24,2.65),mainEnd=z1-projection,mainDepth=mainEnd-z0;
 // Restrict porch span to keep its ridge lower than the main hip and
 // oriented front-to-back even for very wide/shallow plan inputs.
 const porchW=Math.min(w*.65,mainDepth*.89),a=-porchW/2,b=porchW/2;
 const g=K.hipUnion([[x0,x1,z0,mainEnd,'main'],[a,b,z0,z1,'porch']],pitch,y);
 const ex=Math.min(Math.max(eave,.08),w*.11,porchW*.16),ez=Math.min(Math.max(eave,.08),mainDepth*.12,projection*.30);
 const A={x0:x0+ex,x1:x1-ex,z0:z0+ez,z1:mainEnd-ez,y:0,h:y-.13};
 g.blocks=[A];g.roofEave=y;g.meta={a,b,mainEnd,projection,ex,ez,porchW,visualReferenceOnly:true};
 return g;
}
function roofRef22Facade(m,k){
 const g=m.photoGeometry,A=g.blocks[0],{a,b,mainEnd,projection,ex,ez,porchW}=g.meta;
 const {box,pane,sidePane,wall,white,dark,trim,concrete,mat}=k;
 const base=mat('#45474a'),post=k.wood||mat('#433b35'),rail=mat('#b18d66'),silver=mat('#b6b8b9',{metalness:.45,roughness:.4}),glass=k.glass,light=mat('#ffe8bd',{emissive:0xffdca8,emissiveIntensity:.55});
 const W=A.x1-A.x0,D=A.z1-A.z0,zf=A.z1,zFront=mainEnd+projection-ez,pl=.55,ht=A.h-pl;
 const slab=(x0,x1,z0,z1,y,h,mat,name)=>box((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,mat,'ref22-'+name);
 const B=(x,y,z,w,h,d,mat,name)=>box(x,y,z,w,h,d,mat,'ref22-'+name);
 slab(A.x0,A.x1,A.z0,zf,pl/2,pl,base,'main-plinth');
 slab(A.x0,A.x1,A.z0,zf,pl+ht/2,ht,wall,'house');
 const border=Math.min(.28,W*.07);
 slab(A.x0-border,A.x1+border,A.z0-border,zf+border,.035,.07,concrete,'walk');
 const px0=a+Math.min(ex*.65,porchW*.09),px1=b-Math.min(ex*.65,porchW*.09),P=px1-px0,depth=zFront-zf;
 slab(px0,px1,zf,zFront,pl/2,pl,base,'porch-raised-base');
 slab(px0,px1,zf,zFront,pl+.025,.05,concrete,'porch-floor');
 slab(px0-.23,px1+.23,zf,zFront+.3,.04,.08,concrete,'porch-walk');
 slab(px0,px1,zFront-.12,zFront+.01,pl-.02,.10,white,'porch-white-band');
 const colW=Math.min(.36,P*.11,depth*.26),colZ=zFront-colW*.64;
 const colH=g.roofEave-.1-pl;
 for(const x of [px0+colW*.62,px1-colW*.62]){
  B(x,pl+colH/2,colZ,colW,colH,colW,post,'square-dark-porch-post');
  B(x,pl+.08,colZ,colW+.03,.16,colW+.03,white,'post-white-foot');
  B(x,pl+colH*.79,colZ+colW/2+.018,colW*.40,.24,.04,dark,'sconce');
  B(x,pl+colH*.79+.09,colZ+colW/2+.045,colW*.31,.04,.02,light,'sconce-light');
 }
 pane(0,zf,pl+Math.min(2.14,ht-.18)/2,Math.min(P*.75,3.8),Math.min(2.14,ht-.18),4);
 for(const x of [(A.x0+px0)/2,(A.x1+px1)/2]){
  const ww=Math.min(.62,(W-P)*.31);pane(x,zf,pl+ht*.47,ww,ht*.76,1);
 }
 for(const f of [.22,.53,.81]){sidePane(A.x0,A.z0+D*f,pl+ht*.48,Math.min(.63,D*.17),ht*.74,-1,1);sidePane(A.x1,A.z0+D*f,pl+ht*.48,Math.min(.63,D*.17),ht*.74,1,1);}
 // Low rails with timber top, metal balusters and right-side entry stairs.
 const railZ=zFront-.075,r0=px0+colW,r1=px1-colW;
 for(let j=0;j<=5;j++){const x=r0+(r1-r0)*j/5;B(x,pl+.40,railZ,.055,.74,.055,silver,'front-baluster');}
 B((r0+r1)/2,pl+.76,railZ,r1-r0,.065,.09,rail,'timber-handrail');
 B((r0+r1)/2,pl+.36,railZ,r1-r0,.05,.055,silver,'lower-rail');
 const stairW=Math.min(.95,P*.26),stairD=Math.min(depth*.72,1.10),sz0=zFront-stairD;
 for(let j=0;j<3;j++){const x=px1+stairW*(j+.5)/3,h=pl*(3-j)/3;B(x,h/2,sz0+stairD*.5,stairW/3+.012,h,stairD,concrete,'right-entry-step');}
 k.beam([px1,pl+.75,sz0],[px1+stairW,.75,sz0],silver,'ref22-stair-rail',.045);
}
