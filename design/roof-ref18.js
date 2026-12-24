/* Model 18: reference-inspired raised mono-pitch house with lower terrace/carport.
   Independent procedural model, not a measured building plan or source image.
   Roof dimensions are inclusive; the lower canopy occupies its own disjoint
   share of the total plan, so the roof area/BOQ cannot count it twice. */
function roofRef18(w,d,pitch,eave,K){
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
 const canopyD=d*.34,join=z1-canopyD,mainD=join-z0;
 const pp=Math.min(5,pitch),t=Math.tan(pitch*Math.PI/180),q=Math.tan(pp*Math.PI/180);
 const mainLow=3.08,mainHi=mainLow+mainD*t,frontLow=2.52,canopyHi=frontLow+canopyD*q;
 const faces=[],labels=[],lines=[];
 const edge=(a,b,type)=>lines.push({a,b,type});
 function plane(za,zb,ya,yb,label,lowAtFront){
  const A=[x0,ya,za],B=[x1,ya,za],C=[x1,yb,zb],D=[x0,yb,zb];
  faces.push([A,B,C,D]);labels.push(label);
  edge(A,D,'verge');edge(B,C,'verge');
  edge(A,B,lowAtFront?'flashing':'eave');
  edge(D,C,lowAtFront?'eave':'highEdge');
 }
 plane(z0,join,mainLow,mainHi,'main',false);
 plane(join,z1,canopyHi,frontLow,'porch',true);
 const ex=Math.min(Math.max(eave,.08),w*.17),ez=Math.min(Math.max(eave,.08),mainD*.17);
 const wx0=x0+ex,wx1=x1-ex,wz0=z0+ez,wz1=join;
 const wallBand=Math.min(2.60,mainLow-.12);
 const blocks=[{x0:wx0,x1:wx1,z0:wz0,z1:wz1,y:0,h:wallBand}];
 const meta={x0,x1,z0,z1,join,mainLow,mainHi,frontLow,canopyHi,wallBand,wx0,wx1,wz0,wz1,canopyD,mainD,ex,ez};
 const g=K.finish(faces,labels,lines,blocks,mainLow,meta);
 g.meta=meta;g.roofEave=mainLow;g.porchPitch=pp;return g;
}

function roofRef18Facade(m,k){
 const g=m.photoGeometry,p=g.meta;
 const {x0,x1,z0,z1,join,mainLow,mainHi,frontLow,canopyHi,wallBand,wx0,wx1,wz0,wz1,canopyD,mainD}=p;
 const W=wx1-wx0,D=wz1-wz0,X=(wx0+wx1)/2,Z=(wz0+wz1)/2;
 const d=z1-z0,w=x1-x0;
 const scale=Math.min(1,w/5,d/6);
 const floor=.15,trimD=Math.max(.025,.07*scale),sill=Math.min(1.02,wallBand*.35);
 const base=Math.min(.22*scale,.22);
 const frontY=(z)=>canopyHi-(z-join)*(canopyHi-frontLow)/canopyD;
 const mainY=(z)=>mainLow+(z-z0)*(mainHi-mainLow)/mainD;
 const box=k.box, mat=k.mat, wood=k.wood||mat('#986b48'),white=k.white||k.wall,gray=k.gray||mat('#81807a'),
       dark=k.dark||mat('#333b3d'),stone=k.stone||mat('#817264'),concrete=k.concrete||mat('#a8a69d'),
       wall=k.wall||white, trim=k.trim||white;
 const cedarLight=mat('#ae805a'), cedarDark=mat('#7c5136');
 const label='ref18-';
 // Main closed shell and raised platform. All facade details sit beneath
 // their corresponding plane; the separate carport/terrace remains open.
 box(X,base*.5,Z,W+.035,base,D+.035,gray,label+'plinth');
 box(X,(floor+wallBand)/2,Z,W,wallBand-floor,D,wall,label+'house-shell');
 // Stepped concealed upper wedge, surrounded with close-spaced horizontal
 // cedar panels. Top never rises above the pitched roof plane.
 const n=Math.max(6,Math.min(48,Math.ceil(D/.18)));
 for(let i=0;i<n;i++){
  const a=wz0+D*i/n,b=wz0+D*(i+1)/n,top=Math.min(mainY(a),mainY(b))-.08;
  if(top>wallBand+.02)box(X,(wallBand+top)/2,(a+b)/2,W,top-wallBand,b-a,wood,label+'upper-wood-body');
 }
 // Fine cedar strip courses: the front high panel is the signature of the
 // reference, with a light vertical triple trim near each corner.
 const frontCap=mainY(wz1)-.085;
 const frontBandH=Math.max(.01,frontCap-wallBand);
 const rows=Math.max(2,Math.min(30,Math.ceil(frontBandH/.13)));
 const rowH=frontBandH/rows;
 for(let i=0;i<rows;i++){
  const yy=wallBand+(i+.5)*rowH;
  box(X,yy,wz1+.016,W,Math.max(.006,rowH-.012*scale),.045*scale,wood,label+'cedar-front-course');
  box(X,yy+rowH*.44,wz1+.042*scale,W,.012*scale,.015*scale,cedarLight,label+'front-course-highlight');
 }
 // Side horizontal courses clipped to available slope by their minimum
 // admissible z, guaranteeing no strips penetrate the roof.
 const sideTop=mainY(wz1)-.09;
 const sideH=Math.max(.01,sideTop-wallBand);
 const sr=Math.max(2,Math.min(40,Math.ceil(sideH/.13)));
 for(let i=0;i<sr;i++){
  const rh=sideH/sr,y=wallBand+(i+.5)*rh;
  const need=y+rh*.5+.1;
  const rise=(mainHi-mainLow)/mainD;
  let start=wz0;
  if(rise>1e-8)start=Math.max(wz0,z0+(need-mainLow)/rise);
  if(start>=wz1-.01)continue;
  for(const sign of [-1,1])box(sign===1?wx1+.021:wx0-.021,y,(start+wz1)/2,.04*scale,
    Math.max(.006,rh-.012*scale),wz1-start,wood,label+'cedar-side-course');
 }
 // Continuous white dividing fascia under the wooden upper volume.
 box(X,wallBand-.03,wz1+.025,W+.05*scale,.10*scale,.08*scale,white,label+'front-white-fascia');
 for(const [x,sign] of [[wx0,-1],[wx1,1]])box(x+.026*scale*sign,wallBand-.03,Z,.075*scale,.10*scale,D,white,label+'side-white-fascia');
 for(const side of [-1,1]){
  const pos=X+side*W*.36, gap=Math.min(.12*scale,W*.035), hh=Math.max(.01,frontBandH-.08*scale);
  for(let i=-1;i<=1;i++)box(pos+i*gap,wallBand+frontBandH/2,wz1+.065*scale,.042*scale,hh,.08*scale,white,label+'three-white-strips');
 }
 // The lower canopy front beam and small wooden transom/louver on the left.
 const over=Math.min(.18*scale,w*.03,canopyD*.07);
 const postZ=z1-over-.10*scale,postW=Math.min(.28*scale,w*.085);
 const yBeam=frontY(postZ)-.14*scale;
 box(0,yBeam,postZ,w-2*over,.18*scale,.17*scale,wood,label+'canopy-beam');
 const split=wx0+W*.53;
 const patioX=(wx0+split)/2,pw=split-wx0,cw=wx1-split;
 const deckWidth=w-2*over,deckDepth=Math.max(.01,z1-join);
 box(0,.055,(join+z1)/2,deckWidth,.11,deckDepth,concrete,label+'terrace-drive-slab');
 // Four stone-clad portal piers, with white foot, cap and warm side wall lamps.
 const postXs=[x0+over+postW/2, wx0+W*.36, wx0+W*.62, x1-over-postW/2];
 const lamp=k.mat('#e8c47d',{emissive:'#c49b55',emissiveIntensity:.18});
 for(const [i,x] of postXs.entries()){
  const top=frontY(postZ)-.05,ph=top-floor;
  box(x,floor+ph/2,postZ,postW,ph,postW,stone,label+'stone-pillar');
  const cap=Math.min(.22,ph*.13);
  box(x,floor+cap/2,postZ,postW*1.09,cap,postW*1.09,white,label+'column-foot');
  box(x,top-cap/2,postZ,postW*1.12,cap,postW*1.12,white,label+'column-cap');
  const strips=7;for(let j=1;j<strips;j++)box(x,floor+ph*j/strips,postZ+postW/2+.007*scale,postW,.014*scale,.015*scale,gray,label+'stone-joint');
  if(i!==1)box(x,Math.min(top-.25,floor+1.50),postZ+postW*.57,.07*scale,.20*scale,.05*scale,lamp,label+'wall-light');
 }
 const slatSpan=pw*.84,slatY=yBeam-.25*scale;
 for(let i=0;i<4;i++)box(patioX,slatY-i*.10*scale,postZ-.03*scale,slatSpan,.035*scale,.07*scale,wood,label+'terrace-louver');
 for(const x of [patioX-slatSpan*.47,patioX+slatSpan*.47])box(x,slatY-.15*scale,postZ-.03*scale,.055*scale,.35*scale,.07*scale,dark,label+'louver-end');
 // Large dark-frame terrace window and front main entry at the rear of the
 // covered apron, with the smaller right-hand living window behind parking.
 const glazingH=Math.min(1.95,wallBand-floor-.24), glazingY=floor+glazingH/2+.08;
 k.pane(wx0+W*.23,wz1+.055,glazingY,Math.min(2.75,W*.38),glazingH,3);
 k.pane(wx0+W*.60,wz1+.055,glazingY,Math.min(1.2,W*.19),glazingH,1);
 k.pane(wx0+W*.87,wz1+.055,sill+.60,Math.min(1.02,W*.17),1.14,2);
 // Recessed, narrow repeated black side windows and back openings.
 const windows=Math.max(2,Math.min(5,Math.round(D/1.7)));
 for(const sign of [-1,1]){
  for(let j=0;j<windows;j++){
   const z=wz0+D*(j+.5)/windows, ww=Math.min(.85,D/windows*.48),hh=Math.min(1.18,wallBand*.50);
   k.sidePane(sign===1?wx1+.035:wx0-.035,z,sill+hh*.5,ww,hh,sign,1);
  }
 }
 // Raised patio edge and informal low table/benches under the left roof.
 if(pw>.8&&canopyD>.6){
  const td=Math.min(1.02,canopyD*.33),tw=Math.min(1.45,pw*.48),cz=join+canopyD*.52;
  box(patioX,.56,cz,tw,.09,td,wood,label+'outdoor-table');
  for(const dx of [-.36,.36])for(const dz of [-.32,.32])box(patioX+tw*dx,.32,cz+td*dz,.07*scale,.44,.07*scale,dark,label+'table-leg');
  for(const s of [-1,1]){
   const bx=patioX+s*(tw/2+.22*scale);
   box(bx,.34,cz,.31*scale,.09,td,wood,label+'terrace-seat');
   box(bx,.18,cz-.25*td,.09*scale,.30,.10*scale,dark,label+'seat-leg');
   box(bx,.18,cz+.25*td,.09*scale,.30,.10*scale,dark,label+'seat-leg');
  }
 }
 // Generic, unbranded compact car only where the inferred carport fits.
 // It is a decorative scale cue and never affects the calculated roof.
 if(cw>2.1&&canopyD>2.1){
  const cW=Math.min(1.70,cw*.61), cL=Math.min(3.7,canopyD*.77),cx=split+cw*.53,cz=join+canopyD*.50;
  const car=mat('#e5e7e5'), glass=mat('#32424a',{roughness:.24,metalness:.18}),tire=mat('#303237'),head=mat('#f6dfac');
  box(cx,.42,cz,cW,.48,cL,car,label+'car-body');
  box(cx,.78,cz-cL*.06,cW*.78,.31,cL*.53,glass,label+'car-glazing');
  box(cx,.97,cz-cL*.06,cW*.70,.11,cL*.47,car,label+'car-roof');
  for(const sx of [-1,1])for(const sz of [-1,1])box(cx+sx*cW*.47,.25,cz+sz*cL*.31,cW*.15,.37,.53,tire,label+'car-wheel');
  for(const sx of [-1,1])box(cx+sx*cW*.36,.50,cz+cL*.501,cW*.17,.115,.022,head,label+'car-light');
  box(cx,.31,cz+cL*.504,cW*.55,.115,.024,dark,label+'car-front-grille');
 }
}
