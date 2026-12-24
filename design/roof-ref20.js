/* Model 20: two-storey modern L-hip exterior concept.
 * Original parametric geometry inspired by the visible reference facade.
 * No source photograph, brand imagery, hidden floor plan or measured dimensions.
 */
function roofRef20(w,d,pitch,eave,K){
 // Full roof dimensions INCLUDE the left projection and eaves. Both hip
 // domains share the rear boundary so the left hip meets the main roof at
 // their actual upper-envelope intersection; no concealed tile area counted.
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,split=x0+w*.58,
       recess=z1-d*.29,y=6.24;
 const g=K.hipUnion([[x0,x1,z0,recess,'main'],[x0,split,z0,z1,'leftWing']],pitch,y);
 const ex=Math.min(eave,w*.10),ez=Math.min(eave,d*.11),
       a=x0+ex,b=x1-ex,c=z0+ez,front=recess-ez,wingRight=split-ex,wingFront=z1-ez;
 const wallH=y-.18;
 // Disjoint rectangular wall blocks meet at one edge beneath the actual
 // roof outline. Any pergola/deck/pool is visual context only, not tiles.
 g.blocks=[{x0:a,x1:b,z0:c,z1:front,y:0,h:wallH},
           {x0:a,x1:wingRight,z0:front,z1:wingFront,y:0,h:wallH}];
 g.walls=[];
 g.roofEave=y;
 g.meta={split,recess,a,b,c,front,wingRight,wingFront,wallH,model:'twoStoreyLHip'};
 return g;
}

function roofRef20Facade(m,k){
 const g=m.photoGeometry,{a,b,c,front,wingRight,wingFront,wallH}=g.meta;
 const W=b-a,L=wingRight-a,R=b-wingRight,D=wingFront-c,projection=wingFront-front;
 const y0=.30,mid=3.14,top=wallH;
 const s=Math.min(1,Math.min(W,D)/4),thin=.065*s,dep=.075*s;
 const white=k.white||k.wall,wall=k.wall||white,wood=k.wood||k.mat('#a66d3f'),
       dark=k.dark||k.mat('#242629'),gray=k.gray||k.mat('#85858a'),
       concrete=k.concrete||k.mat('#a3a5a6'),trim=k.trim||white;
 const slab=(x0,x1,z0,z1,y,h,mat,n)=>{
  if(x1-x0>1e-6&&z1-z0>1e-6&&h>1e-6)k.box((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,mat,'ref20-'+n);
 };
 function box(x,y,z,w,h,d,mat,n){if(Math.min(w,h,d)>1e-6)k.box(x,y,z,w,h,d,mat,'ref20-'+n)}
 for(const block of g.blocks){
  slab(block.x0,block.x1,block.z0,block.z1,y0/2,y0,concrete,'plinth');
  slab(block.x0,block.x1,block.z0,block.z1,y0+(top-y0)/2,top-y0,wall,'two-storey-wall');
 }
 // Shallow white horizontal bands separate two floors and frame glazing.
 const bandH=.17,bandD=Math.min(.19*s,L*.10),bandZ=wingFront+bandD/3;
 box(a+L/2,mid,bandZ,L+.03*s,bandH,bandD,trim,'left-floor-band');
 box(wingRight+R/2,mid,front+bandD/3,R+.025*s,bandH,bandD,trim,'right-floor-band');
 box(a-.012*s,mid,(c+wingFront)/2,bandD,bandH,D,trim,'left-side-floor-band');
 box(b+.012*s,mid,(c+front)/2,bandD,bandH,front-c,trim,'right-side-floor-band');

 // Tall central white projection / stairwell glazing, modelled purely as an
 // exterior volume at the right edge of the forward wing. Keep it below
 // the eave and within the actual tiled roof footprint.
 const towerW=L*.20,towerX=wingRight-towerW*.51,towerH=top-.05,
       towerD=Math.min(projection*.22,L*.09,.37),towerZ=wingFront+towerD*.15;
 box(towerX,towerH/2,towerZ,towerW,towerH,Math.max(.025*s,towerD),white,'central-white-tower');
 const tallX=towerX-towerW*.28,tallW=towerW*.25,
       tallFront=towerZ+towerD/2+.009*s;
 k.pane(tallX,tallFront,1.72,tallW,2.44,1);
 k.pane(tallX,tallFront,4.63,tallW,2.56,1);
 box(towerX,mid,tallFront,towerW*.99,.14,.03*s,white,'tower-horizontal-break');
 // Left ground-floor wide glass door, upper bay shutters and solid wood
 // cladding. Shutters are relief slats, not baked source imagery.
 const leftFaceW=L-towerW*1.07,leftX=a+leftFaceW/2;
 k.pane(leftX,wingFront,1.70,leftFaceW*.72,2.42,3);
 const upperY=(mid+top)/2+.05,upperH=(top-mid)*.68,upperW=leftFaceW*.93;
 box(leftX,upperY,wingFront+dep*.65,upperW,upperH,dep,wood,'left-upper-wood-bay');
 const shutW=upperW*.68,shutX=leftX-upperW*.145;
 box(shutX,upperY,wingFront+dep*1.34,shutW,upperH,thin,dark,'left-shutter-frame');
 const numSlats=17;
 for(let i=0;i<numSlats;i++){
  const h=upperH/numSlats*.78,yy=upperY-upperH/2+(i+.5)*upperH/numSlats;
  box(shutX,yy,wingFront+dep*1.65,shutW*.955,h,thin,wood,'horizontal-shutter-slat');
 }
 for(const f of [-.5,-1/6,1/6,.5])box(shutX+f*shutW,upperY,wingFront+dep*2.0,Math.max(.018*s,shutW*.015),upperH+.025,thin,dark,'vertical-shutter-frame');
 // A thin exposed glass slit above the white tower echoes the reference's
 // long narrow black stair glazing without inventing any interior.
 k.pane(towerX-towerW*.14,wingFront+dep*.45,upperY,towerW*.32,upperH*.92,1);

 // Recessed right side: wood panel field and a tall dark second-floor
 // opening. Ground-floor living windows behind shallow porch/pergola.
 const rx=wingRight+R/2,ry=(mid+top)/2,rvW=R*.48,rvH=(top-mid)*.70;
 box(rx,ry,front+dep*.60,R*.88,rvH,dep,wood,'right-upper-wood-wall');
 k.pane(rx+R*.04,front+dep*.55,ry,rvW,rvH*.93,2);
 k.pane(rx-R*.09,front,1.75,R*.58,2.42,3);
 const sideD=front-c;
 if(sideD>.05){
  k.sidePane(b,c+sideD*.34,1.75,sideD*.25,1.75,1,2);
  k.sidePane(b,c+sideD*.65,4.60,sideD*.26,1.85,1,2);
  k.sidePane(a,c+D*.42,1.70,D*.27,1.65,-1,2);
  k.sidePane(a,c+D*.68,4.60,D*.24,1.75,-1,2);
 }

 // The separate white flat porch/pergola, deck and side pool are context
 // only. They have no tiled-roof contribution: no measurements supplied.
 const porchDepth=Math.min(projection*.62,1.65,R*.52),porchEnd=front+porchDepth;
 const porchX0=wingRight+R*.055,porchX1=b-R*.045,porchW=porchX1-porchX0;
 slab(porchX0,porchX1,front,porchEnd,mid-.10,.14,white,'visual-pergola-white-slab');
 const pergolaH=.12,pergolaW=Math.min(.12*s,porchW*.08);
 const edgeX=porchX1-pergolaW*.6;
 box(edgeX,(mid-.16+y0)/2,porchEnd-pergolaW*.5,pergolaW*1.7,mid-.16-y0,pergolaW*1.6,white,'visual-pergola-pillar');
 for(let i=0;i<7;i++){
  const z=front+(i+.5)*porchDepth/7;
  box(porchX1-porchW*.16,mid+.02,z,porchW*.32,pergolaH,Math.max(thin,porchDepth/25),trim,'visual-pergola-slat');
 }
 // Left front timber deck, low steps and alternating driveway pavers.
 const deckDepth=Math.min(dSafe(D,projection)*.24,1.55,L*.48),deckEnd=wingFront+deckDepth;
 slab(a,wingRight,wingFront,deckEnd,.13,.26,concrete,'visual-left-deck-base');
 slab(a+.02*s,wingRight-.02*s,wingFront+.01*s,deckEnd-.02*s,.28,.038,wood,'visual-left-deck-surface');
 for(let i=1;i<9;i++)box(a+L*(i/9),.302,(wingFront+deckEnd)/2,thin*.23,.006,deckDepth*.96,dark,'visual-deck-joint');
 slab(porchX0,porchX1,front,porchEnd,.14,.28,wood,'visual-porch-deck');
 for(let i=0;i<2;i++){
   const z=porchEnd+(i+.5)*Math.min(.27*s,projection*.10);
   box((porchX0+porchX1)/2,.11-i*.045,z,porchW*.94,.20-i*.08,Math.min(.28*s,projection*.10),white,'visual-porch-step');
 }
 const driveEnd=Math.max(deckEnd,porchEnd+porchDepth*.70),driveL=driveEnd-porchEnd;
 if(driveL>0){
  const paverA=k.mat('#5d5b58'),paverB=k.mat('#bdb6aa');
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const xx=porchX0+(j+.5)*porchW/4,zz=porchEnd+(i+.5)*driveL/5;
   box(xx,.035,zz,porchW/4*.97,.07,driveL/5*.97,(i+j)%2?paverA:paverB,'visual-driveway-paver');
  }
 }
 // Small shallow blue pool outline beyond the side porch, optional purely
 // visual context matching the source image. No pool quantity or design.
 const poolW=Math.min(R*.31,.95),poolD=Math.min((front-c)*.40,2.1),poolX=b+poolW*.72,poolZ=front-poolD*.19;
 if(poolW>.10&&poolD>.14){
  const blue=k.mat('#247899',{roughness:.22});
  box(poolX,.075,poolZ,poolW,.15,poolD,white,'visual-pool-edge');
  box(poolX,.157,poolZ,poolW*.83,.018,poolD*.87,blue,'visual-pool-water');
 }
 function dSafe(x,y){return Math.max(y,Math.min(x,6))}
}
