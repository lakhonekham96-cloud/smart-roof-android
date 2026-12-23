// Pure, offline geometric takeoff for the five complex legacy templates whose
// original closed-form area estimates did not match their displayed surfaces.
// Coordinates intentionally mirror the roof facets used by the 3D renderer;
// browser parity tests reject changes that diverge. This is modeled visible
// area, not a site survey or a manufacturer-validated accessory cut list.
const legacyTakeoffShapes=new Set(['gold_manila','split_shed','u_hip','l_hip_porch','modern_2shed']);
const legacyTakeoffCache=new Map();
function legacyRoofTakeoff(shape,totalX,totalZ,E,tanT,roofHeight){
 if(!legacyTakeoffShapes.has(shape))return null;
 const key=[shape,totalX,totalZ,E,tanT,roofHeight].join('|');
 if(legacyTakeoffCache.has(key))return legacyTakeoffCache.get(key);
 const hx=totalX/2,hz=totalZ/2,houseX=totalX-2*E,houseZ=totalZ-2*E,wallTopY=3.34,liftY=.22,plinthH=.34,eaveY=wallTopY+liftY-E*tanT,peakY=eaveY+roofHeight;
 const tris=[],runs={ridge:[],hip:[],valley:[],verge:[]};
 const add=(label,...pts)=>{for(let k=0;k<pts.length;k+=3)tris.push({label,points:pts.slice(k,k+3)});};
 const run=(type,a,b)=>{const len=Math.hypot(...a.map((v,i)=>v-b[i]));if(len>1e-7)runs[type].push(len);};
 const quad=(label,a,b,c,d)=>add(label,a,b,c,a,c,d);
 if(shape==='split_shed'){
  const splitX=-houseX*.09,lhx=splitX+.04,rhx=splitX-.04,lhy=wallTopY+liftY-.18,rhy=wallTopY+liftY+.68;
  const lly=Math.max(plinthH+2.25,lhy-(lhx+hx)*Math.min(tanT,.22)),rly=Math.max(lhy+.16,rhy-(hx-rhx)*Math.min(tanT,.26));
  quad('left',[-hx,lly,hz],[lhx,lhy,hz],[lhx,lhy,-hz],[-hx,lly,-hz]);
  quad('right',[hx,rly,-hz],[rhx,rhy,-hz],[rhx,rhy,hz],[hx,rly,hz]);
  for(const z of [-hz,hz]){run('verge',[-hx,lly,z],[lhx,lhy,z]);run('verge',[hx,rly,z],[rhx,rhy,z]);}
 }else if(shape==='modern_2shed'){
  const d=houseZ/2,drop=houseZ*.12,k=drop/houseZ;
  for(const [label,x0,x1,extra] of [['leftWing',-hx,.05,.7],['rightWing',.05,hx,.3]]){
   const front=wallTopY+drop+extra+E*k+.06,back=wallTopY+extra-E*k+.06;
   quad(label,[x0,front,d+E],[x1,front,d+E],[x1,back,-d-E],[x0,back,-d-E]);for(const x of [x0,x1])run('verge',[x,front,d+E],[x,back,-d-E]);
  }
  const hi=wallTopY+.12,lo=hi-2.3*Math.min(tanT,.18);
  quad('porch',[-hx,lo,d+2.3],[hx,lo,d+2.3],[hx,hi,d],[-hx,hi,d]);for(const x of [-hx,hx])run('verge',[x,lo,d+2.3],[x,hi,d]);
 }else if(shape==='gold_manila'){
  const rh=Math.max(0,hx-hz),x=rh+.52*(hx-rh),z=hz*(x-rh)/Math.max(.01,hx-rh),yb=eaveY+(hz-z)*tanT,R=[x,peakY,0],L=[-x,peakY,0],FR=[x,yb,z],FL=[-x,yb,z],BR=[x,yb,-z],BL=[-x,yb,-z],a=[-hx,eaveY,hz],b=[hx,eaveY,hz],c=[hx,eaveY,-hz],d=[-hx,eaveY,-hz];
  quad('low',a,b,FR,FL);quad('low',FL,FR,R,L);quad('low',c,d,BL,BR);quad('low',BR,BL,L,R);quad('low',b,c,BR,FR);quad('low',d,a,FL,BL);
  run('ridge',L,R);for(const [v,u] of [[a,FL],[b,FR],[c,BR],[d,BL]])run('hip',v,u);for(const [v,u] of [[FR,R],[BR,R],[FL,L],[BL,L]])run('verge',v,u);
  const X=hx*.62,Z=hz*.62,Y=eaveY+roofHeight*.56,H=Y+roofHeight*.62,R2=[Math.max(.4,X-Z*.7),H,0],L2=[-Math.max(.4,X-Z*.7),H,0],A=[-X,Y,Z],B=[X,Y,Z],C=[X,Y,-Z],D=[-X,Y,-Z];
  quad('high',A,B,R2,L2);quad('high',C,D,L2,R2);add('high',B,C,R2);add('high',D,A,L2);
  run('ridge',L2,R2);for(const [v,u] of [[A,L2],[B,R2],[C,R2],[D,L2]])run('hip',v,u);
 }else if(shape==='u_hip'){
  const t=Math.min(tanT,.36),depth=houseZ*.74,Z=(depth+2*E)/2,center=-houseZ/2+depth/2,X=Math.max(.4,hx-Z*.85),Y=Math.min(wallTopY+1.65,eaveY+Z*t),R=[X,Y,center],L=[-X,Y,center],zf=center+Z,zb=center-Z,a=[-hx,eaveY,zf],b=[hx,eaveY,zf],c=[hx,eaveY,zb],d=[-hx,eaveY,zb];
  quad('main',a,b,R,L);quad('main',c,d,L,R);add('main',b,c,R);add('main',d,a,L);
  run('ridge',L,R);for(const [v,u] of [[a,L],[b,R],[c,R],[d,L]])run('hip',v,u);
  const wallW=houseX*.30,half=(wallW+2*E)/2,yp=Math.min(wallTopY+1.42,eaveY+half*t),front=hz,back=center+.15,inset=Math.min(half*.92,(front-back)*.62);
  for(const wx of [-houseX/2+wallW/2,houseX/2-wallW/2]){
   const label=wx<0?'leftWing':'rightWing',l=wx-half,r=wx+half,F=[wx,yp,front-inset],B=[wx,yp,back],A=[l,eaveY,front],C=[r,eaveY,front],D=[r,eaveY,back],E0=[l,eaveY,back];
   quad(label,C,D,B,F);quad(label,E0,A,F,B);add(label,A,C,F);
   run('ridge',B,F);run('hip',A,F);run('hip',C,F);
   run('valley',[wx<0?r:l,eaveY,zf],[wx,yp,back+.22]); // represented valley, verify site detail
  }
 }else{
  const leftW=houseX*.44,leftD=houseZ*.88,rightD=leftW,inner=-houseX/2+leftW,front=-houseZ/2+rightD,porchW=Math.min(houseX*.32,2.65),porchD=Math.max(1.85,houseZ-rightD-.15);
  const eaveL=eaveY+.12,hi=eaveL-.04,lo=Math.max(plinthH+.12+2.22,hi-(porchD+.40)*.22);
  const px0=inner-.12,px1=inner+porchW+.28,pz0=front-.12,pz1=front+porchD+.28;
  quad('porch',[px0,lo,pz1],[px1,lo,pz1],[px1,hi,pz0],[px0,hi,pz0]);run('verge',[px1,lo,pz1],[px1,hi,pz0]);run('verge',[px0,lo,pz1],[px0,hi,pz0]);
  const x0=-houseX/2-E,x1=-houseX/2+leftW+E,z0=-houseZ/2-E,z1=-houseZ/2+leftD+E,span=x1-x0,half=span/2,Y=eaveL+half*Math.min(tanT,.58),mid=x0+half,zF=z1-half,zB=z0+half,rx=houseX/2+E,rz=z0+span,rm=z0+half,rr=rx-half;
  const A=[x0,eaveL,z1],B=[x1,eaveL,z1],C=[mid,Y,zF],D=[rx,eaveL,z0],F=[x0,eaveL,z0],G=[mid,Y,zB],V=[x1,eaveL,rz],Q=[mid,Y,rm],H=[rx,eaveL,rz],R=[rr,Y,rm];
  add('leftWing',A,B,C);add('leftWing',D,F,G);quad('leftWing',F,A,C,G);quad('leftWing',B,V,Q,C);
  add('rightWing',H,D,R);quad('rightWing',V,H,R,Q);add('rightWing',D,G,R);
  run('ridge',C,G);run('ridge',Q,R);for(const [v,u] of [[A,C],[B,C],[F,G],[H,R],[D,R]])run('hip',v,u);run('valley',V,Q);
 }
 let result=null;
 try{
  const measure=SmartRoofParts.measure(tris);
  if(measure.plan>0&&measure.slope>0&&Number.isFinite(measure.slope))result={...measure,runs,triangles:tris};
 }catch(_){}
 if(legacyTakeoffCache.size>24)legacyTakeoffCache.delete(legacyTakeoffCache.keys().next().value);
 if(result)legacyTakeoffCache.set(key,result);
 return result;
}
