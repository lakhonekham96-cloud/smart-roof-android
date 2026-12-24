/* Model 21: rural garden home, single gable and recessed shaded veranda.
 * Proportions interpreted from one exterior reference; no surveyed drawings. */
function roofRef21(w,d,pitch,eave,K){
  const y=3.12, x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
  const rise=Math.tan(pitch*Math.PI/180)*w/2;
  const A=[x0,y,z0],B=[x1,y,z0],C=[x1,y,z1],D=[x0,y,z1],R=[0,y+rise,z0],S=[0,y+rise,z1];
  const faces=[[A,R,S,D],[R,B,C,S]], labels=['left','right'];
  const lines=[[R,S,'ridge'],[A,D,'eave'],[B,C,'eave'],[A,R,'verge'],[R,B,'verge'],[D,S,'verge'],[S,C,'verge']].map(([a,b,type])=>({a,b,type}));
  const ex=Math.min(eave,w*.18),ez=Math.min(eave,d*.15);
  /* Wall and porch footprint; veranda is entirely beneath the gable.
   * Retain a small open notch even when eave is zero. */
  const l=x0+ex,r=x1-ex,b=z0+ez,f=z1-ez;
  const span=r-l,depth=f-b,split=l+span*.48,back=f-depth*.26;
  const blocks=[{x0:l,x1:r,z0:b,z1:back,y:0,h:y},{x0:split,x1:r,z0:back,z1:f,y:0,h:y}];
  return K.finish(faces,labels,lines,blocks,y,{l,r,b,f,split,back,y,rise,x0,x1,z0,z1});
}
function roofRef21Facade(m,k){
  const g=m.photoGeometry,q=g.meta;
  const {l,r,b,f,split,back,y,rise,x0,x1,z0,z1}=q;
  const W=r-l,D=f-b,P=split-l,C=(l+r)/2,F=(b+f)/2;
  const pl=.34,wallH=y-pl,roofSlope=rise/(x1-x0)*2;
  const wood=k.wood||k.mat('#aa6d36'),trim=k.mat('#b87538'),darkWood=k.mat('#6d422a'),
        lightWood=k.mat('#be8852'),glass=k.mat('#253c38',{roughness:.16,metalness:.20}),
        paving=k.mat('#818686'),stone=k.mat('#555b5d'),mortar=k.mat('#a9aeae'),
        floorWood=k.mat('#9d6841'),white=k.wall||k.white;
  const box=(x,Y,z,w,h,d,material,name)=>k.box(x,Y,z,w,h,d,material,'ref21-'+name);
  const block=(a,c,e,j,bot,top,material,name)=>box((a+c)/2,(bot+top)/2,(e+j)/2,c-a,top-bot,j-e,material,name);
  const beam=(a,b,mat,name,t)=>k.beam(a,b,mat,'ref21-'+name,t);
  const t=Math.min(.16,W*.055,D*.075);
  const pext=Math.min(.16,W*.055,D*.055),baseZ=f+pext/2;
  // Gray raised foundation and full-width patio, precast gray courses.
  block(l-pext,r+pext,b-pext,f+pext,0,pl,paving,'raised-base');
  for(let i=0;i<3;i++){
    const h=pl/3,zz=f+pext+.045+i*.035;
    const depth=Math.min(.11+i*.066,D*.07);
    box(C,h*(2.5-i),zz+(depth/2),W+pext*2,h+.005,depth,paving,'front-step-'+i);
  }
  for(const z of [b-pext-.006,f+pext+.006]) {
    for(let i=1;i<=2;i++)box(C,pl*i/3,z,W+pext*2,.010,.008,mortar,'stone-course');
    const n=Math.min(22,Math.max(2,Math.round(W/.55)));
    for(let j=0;j<n;j++){const x=l-pext+(W+pext*2)*(j+.5)/n;box(x,pl/2,z,.012,pl,.009,mortar,'joint')}
  }
  // Main white body and short projecting right room, leaving left recess open.
  block(l,r,b,back,pl,y,white,'main-wall');
  block(split,r,back,f,pl,y,white,'front-room');
  block(l-.009,r+.009,b-.009,back+.009,pl+.005,pl+.235,stone,'skirting-main');
  block(split-.009,r+.009,back,f+.009,pl+.005,pl+.235,stone,'skirting-front');
  block(l,split,back,f,pl,pl+.018,floorWood,'veranda-floor');
  // Porch board seams: original timber-like geometric lines.
  const boards=Math.min(18,Math.max(3,Math.round(P/.25)));
  for(let j=1;j<boards;j++)box(l+P*j/boards,pl+.021,(back+f)/2,.008,.006,f-back,darkWood,'deck-seam');
  // Gable infill under sloping roof: warm timber and fine upright battens.
  const height=x=>y+rise-Math.abs(x)*roofSlope;
  const frontFace=f+.015, rearFace=b-.015;
  // Gable infill is built to wall span, not all the way to the projecting fascia.
  for(const z of [frontFace,rearFace]){
    const outline=[[l,y,z]];
    if(height(l)>y+.013)outline.push([l,height(l)-.012,z]);
    outline.push([0,y+rise-.012,z]);
    if(height(r)>y+.013)outline.push([r,height(r)-.012,z]);
    outline.push([r,y,z]);
    k.poly(outline,wood,'ref21-gable-timber');
    const n=Math.min(26,Math.max(5,Math.round(W/.36)));
    for(let j=1;j<n;j++){
      const x=l+W*j/n,h=Math.max(.008,height(x)-y-.035);
      box(x,y+h/2,z+(z===frontFace?.012:-.012),Math.min(.026,W/n*.17),h,.027,darkWood,'gable-groove');
    }
  }
  // Exposed timber fascia at gable and long sides; cover overhang and porch lintel.
  for(const z of [z0,z1]){
    beam([x0,y-.014,z],[0,y+rise-.014,z],trim,'gable-fascia-left',Math.min(.16,W*.055));
    beam([0,y+rise-.014,z],[x1,y-.014,z],trim,'gable-fascia-right',Math.min(.16,W*.055));
  }
  for(const x of [x0,x1])beam([x,y-.028,z0],[x,y-.028,z1],trim,'eave-fascia',Math.min(.14,W*.05));
  box((l+split)/2,y-.08,f,P,.16,t,trim,'porch-lintel');
  box(l+t*.55,(pl+y)/2,f,t,y-pl,t,trim,'front-post');
  // Grooved cap and dark plinth of square timber porch column.
  box(l+t*.55,pl+.035,f,t*1.45,.07,t*1.45,darkWood,'post-foot');
  box(l+t*.55,y-.115,f,t*1.35,.095,t*1.35,lightWood,'post-cap');
  // Multi-pane windows with genuine timber rebates, not image overlays.
  function frontWindow(x,z,bottom,w,h,name,n=3,door=false){
    const a=Math.min(.073,w*.10,h*.10),dep=Math.min(.038,w*.06);
    box(x,bottom+h/2,z+dep,w+.055,h+.055,.026,darkWood,name+'-outer');
    box(x,bottom+h/2,z+dep+.016,w,h,.017,glass,name+'-glass');
    const at=z+dep+.036;
    for(const X of [x-w/2+a/2,x+w/2-a/2])box(X,bottom+h/2,at,a,h,.055,trim,name+'-jamb');
    for(const Y of [bottom+a/2,bottom+h-a/2])box(x,Y,at,w,a,.055,trim,name+'-rail');
    for(let j=1;j<n;j++)box(x-w/2+j*w/n,bottom+h/2,at,a*.62,h,.048,trim,name+'-mullion');
    if(!door)for(const frac of [.32,.67])box(x,bottom+h*frac,at,w,a*.55,.045,trim,name+'-grid');
    else box(x+w*.12,bottom+h*.46,at+.035,.026,.105,.026,darkWood,name+'-handle');
  }
  function sideWindow(x,z,bottom,w,h,name,sgn,n=3){
    const a=Math.min(.069,w*.10,h*.10),at=x+sgn*.038;
    box(x+sgn*.014,bottom+h/2,z,.028,h+.058,w+.058,darkWood,name+'-outer');
    box(x+sgn*.032,bottom+h/2,z,.018,h,w,glass,name+'-glass');
    for(const Z of [z-w/2+a/2,z+w/2-a/2])box(at,bottom+h/2,Z,.057,h,a,trim,name+'-jamb');
    for(const Y of [bottom+a/2,bottom+h-a/2])box(at,Y,z,.057,a,w,trim,name+'-rail');
    for(let i=1;i<n;i++)box(at,bottom+h/2,z-w/2+i*w/n,.052,h,a*.65,trim,name+'-mullion');
    for(const frac of [.32,.66])box(at,bottom+h*frac,z,.05,a*.5,w,trim,name+'-grid');
  }
  const windowH=Math.min(1.48,wallH*.53);
  frontWindow((split+r)/2,f,pl+.64,Math.min(1.92,(r-split)*.69),windowH+Math.min(.22,wallH*.06),'front-picture-window',3);
  // Behind left porch: window and tinted wooden entrance door.
  const doorX=l+P*.23,doorW=Math.min(1.00,P*.34),doorH=Math.min(2.17,wallH*.83);
  frontWindow(doorX,back,pl,doorW,doorH,'porch-entry',1,true);
  const winX=l+P*.72;
  frontWindow(winX,back,pl+.75,Math.min(1.25,P*.40),windowH,'porch-window',3);
  // Facing opposite directions, large side window from reference angle.
  for(const [x,sgn] of [[l,-1],[r,1]]){
    const z=(b+back)/2,span=back-b;
    sideWindow(x,z,pl+.77,Math.min(1.72,span*.52),windowH,'side-window-'+sgn,sgn);
  }
  // Porch seating: a small open timber bench, no guessed interior.
  const benchW=Math.min(.86,P*.40),benchD=Math.min(.39,(f-back)*.29),bx=split-benchW*.57,bz=(back+f)/2;
  const seat=.39+pl;
  box(bx,seat,bz,benchW,.066,benchD,trim,'bench-seat');
  for(const x of [bx-benchW*.38,bx+benchW*.38]){
    for(const z of [bz-benchD*.35,bz+benchD*.35])box(x,(pl+seat)/2,z,.048,seat-pl,.048,darkWood,'bench-leg');
    box(x,seat+.19,bz-benchD*.42,.045,.40,.045,darkWood,'bench-back-post');
  }
  box(bx,seat+.27,bz-benchD*.43,benchW,.12,.048,lightWood,'bench-back');
  for(const x of [split+(r-split)*.86,l+W*.08]){
    box(x,pl+.12,f+.03,.20,.24,.20,k.mat('#805132'),'pot');
    box(x,pl+.27,f+.03,.20,.06,.20,k.mat('#466e36'),'planter-leaves');
  }
}
