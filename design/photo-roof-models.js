/* Photo-inspired roof geometries: shared primary viewer geometry, no measured plans. */
(function(root){
'use strict';
const names=[
 'ຈົ່ວຄູ່ ມຸກໜ້າຕ່ຳ',
 'ຈົ່ວສອງທິດ Nordic',
 'ເພີງລາດດ່ຽວ + ກັນສາດ',
 'ໂມເດີນ 3 ຫ້ອງນອນ 2 ຫ້ອງນ້ຳ',
 'ປັ້ນຫຍາຊ້ອນມຸກ · ໂມເດີນ'
];
const len=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const area=(p)=>{let n=0;for(let i=1;i<p.length-1;i++){const u=p[i].map((x,j)=>x-p[0][j]),v=p[i+1].map((x,j)=>x-p[0][j]);n+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return n};
// Exact visible upper envelope of three intersecting hipped roofs. Polygon
// clipping subtracts covered planes, so BOQ never double-counts roof overlap.
function compoundHip(w,d,pitch,porch,eave){
 const t=Math.tan(pitch*Math.PI/180),y=3.34,x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
 // Extend both front hips back into the main roof, keeping their existing
 // front corners, eaves and width division. The rear slope aligns with the
 // main rear slope; the upper envelope trims the concealed extensions.
 const split=x0+w*.66,port=x0+w*.16,join=z0,end=z1+porch;
 const rects=[[x0,x1,z0,z1,'main'],[port,split,join,end,'porch'],[split,x1,join,end,'rightWing']];
 const eps=1e-8,xyArea=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0))/2;
 const evalP=(f,v)=>f[0]*v[0]+f[1]*v[1]+f[2],diff=(a,b)=>a.map((v,i)=>v-b[i]);
 const clean=p=>{const a=[];for(const v of p){if(!a.length||Math.hypot(v[0]-a.at(-1)[0],v[1]-a.at(-1)[1])>eps)a.push(v)}if(a.length>1&&Math.hypot(a[0][0]-a.at(-1)[0],a[0][1]-a.at(-1)[1])<=eps)a.pop();return a.length>=3&&xyArea(a)>1e-9?a:[]};
 function clip(poly,l,positive=true){if(!poly.length)return [];const out=[],value=v=>(positive?1:-1)*evalP(l,v);for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],va=value(a),vb=value(b),inside=va>=-eps,next=vb>=-eps;if(inside)out.push(a);if(inside!==next){const k=va/(va-vb);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);}}return clean(out);}
 function minus(poly,cut){if(!cut.length)return [poly];let rem=poly;const out=[];for(let i=0;i<cut.length&&rem.length;i++){const a=cut[i],b=cut[(i+1)%cut.length],dx=b[0]-a[0],dz=b[1]-a[1],l=[-dz,dx,dz*a[0]-dx*a[1]];const outer=clip(rem,l,false);if(outer.length)out.push(outer);rem=clip(rem,l,true);}return out;}
 const src=[];
 for(const [a,b,c,f,label] of rects){
  const P=[[t,0,y-t*a],[-t,0,y+t*b],[0,t,y-t*c],[0,-t,y+t*f]],base=[[a,c],[b,c],[b,f],[a,f]];
  for(const plane of P){let poly=base;for(const other of P)if(other!==plane)poly=clip(poly,diff(other,plane));if(poly.length)src.push({poly,plane,label});}
 }
 const exposed=[];
 for(const [i,A] of src.entries()){
  let pieces=[A.poly];
  for(const [j,B] of src.entries()){
   if(i===j||A.label===B.label||!pieces.length)continue;
   const l=diff(B.plane,A.plane),same=l.every(v=>Math.abs(v)<eps);
   if(same&&j>i)continue;
   const cut=same?B.poly:clip(B.poly,l);
   if(cut.length)pieces=pieces.flatMap(p=>minus(p,cut));
  }
  for(const poly of pieces)if(xyArea(poly)>1e-8)exposed.push({poly,plane:A.plane,label:A.label});
 }
 const faces=exposed.map(f=>f.poly.map(v=>[v[0],evalP(f.plane,v),v[1]])),faceLabels=exposed.map(f=>f.label),points=faces.flat();
 // Segment split at all shared vertices; suppress artificial clipping edges
 // between coplanar polygons, classify real ridges/hips/valleys at both sides.
 const edges=new Map(),round=p=>p.map(x=>Math.round(x*1e6)).join(',');
 for(const [fi,poly] of faces.entries())for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],v=b.map((x,k)=>x-a[k]),l2=v.reduce((n,x)=>n+x*x,0);if(l2<1e-12)continue;
  const ts=[0,1];for(const p of points){let k=p.reduce((n,x,j)=>n+(x-a[j])*v[j],0)/l2;if(k>1e-7&&k<1-1e-7&&Math.hypot(...p.map((x,j)=>x-a[j]-k*v[j]))<1e-6)ts.push(k)}
  ts.sort((a,b)=>a-b);const ks=ts.filter((x,j)=>!j||Math.abs(x-ts[j-1])>1e-7);
  for(let k=1;k<ks.length;k++){const u=a.map((x,j)=>x+v[j]*ks[k-1]),q=a.map((x,j)=>x+v[j]*ks[k]);if(len(u,q)<1e-7)continue;const key=[round(u),round(q)].sort().join('|');if(!edges.has(key))edges.set(key,{a:u,b:q,fs:new Set()});edges.get(key).fs.add(fi);}
 }
 const lines=[];
 for(const {a,b,fs} of edges.values()){
  const owners=[...fs].map(i=>exposed[i]);let type='eave';
  if(owners.length>1){
   const A=owners[0],B=owners.find(f=>diff(f.plane,A.plane).some(v=>Math.abs(v)>eps));
   if(!B)continue;
   const mid=[(a[0]+b[0])/2,(a[2]+b[2])/2],center=f=>f.poly.reduce((r,p)=>[r[0]+p[0]/f.poly.length,r[1]+p[1]/f.poly.length],[0,0]);
   const dx=b[0]-a[0],dz=b[2]-a[2],span=Math.hypot(dx,dz),nx=-dz/span,nz=dx/span;
   const rising=f=>{const c=center(f),side=Math.sign((c[0]-mid[0])*nx+(c[1]-mid[1])*nz);return side*(f.plane[0]*nx+f.plane[1]*nz);};
   type=rising(A)>eps&&rising(B)>eps?'valley':Math.abs(a[1]-b[1])<1e-7?'ridge':'hip';
  }else if(Math.max(Math.abs(a[1]-y),Math.abs(b[1]-y))>1e-5)continue; // clipping seam, not exposed boundary
  lines.push({a,b,type});
 }
 const ex=Math.min(eave,w*.17),ez=Math.min(eave,d*.18),wallFront=z1-ez-Math.min(.35,d*.09),wallEnd=end-Math.min(eave,porch*.22);
 const blocks=[{x0:x0+ex,x1:x1-ex,z0:z0+ez,z1:wallFront,y:0,h:y-.12},{x0:split,x1:x1-ex,z0:wallFront,z1:wallEnd,y:0,h:y-.12}];
 const walls=[];for(const b of blocks)for(const [a,c] of [[[b.x0,b.z0],[b.x1,b.z0]],[[b.x1,b.z0],[b.x1,b.z1]],[[b.x1,b.z1],[b.x0,b.z1]],[[b.x0,b.z1],[b.x0,b.z0]]])walls.push({points:[[a[0],0,a[1]],[c[0],0,c[1]],[c[0],b.h,c[1]],[a[0],b.h,a[1]]],color:'#e4e1db'});
 const m={slopedArea:faces.reduce((n,p)=>n+area(p),0),projectedArea:exposed.reduce((n,f)=>n+xyArea(f.poly),0)};
 for(const type of ['ridge','hip','valley','eave','verge','flashing','highEdge'])m[type+'Length']=lines.filter(e=>e.type===type).reduce((n,e)=>n+len(e.a,e.b),0);
 return {faces,faceLabels,lines,walls,blocks,m,roofEave:y,projection:{port,split,end,join}};
}

function model(id,w,d,pitch,porch,porchPitch,eave=0){
 if(!Number.isInteger(id)||id<0||id>4||![[w,2,100],[d,2,100],[pitch,3,45],[porch,.5,6],[porchPitch,3,35]].every(([v,l,h])=>Number.isFinite(v)&&v>=l&&v<=h))throw Error('ກວດຂະໜາດ / ອົງສາ');
 if(!Number.isFinite(eave)||eave<0||eave>3)throw Error("Invalid eave");
 if(id===4)return compoundHip(w,d,pitch,porch,eave);
 const p=Math.tan(pitch*Math.PI/180),q=Math.tan(porchPitch*Math.PI/180),faces=[],lines=[],walls=[],blocks=[];
 const edge=(a,b,type)=>lines.push({a,b,type});
 const roof=(points)=>faces.push(points);
 const wall=(points,color='#e8dfd4')=>walls.push({points,color});
 const box=(x0,x1,z0,z1,y,h,isHouse=false)=>{if(isHouse)blocks.push({x0,x1,z0,z1,y,h});for(const [a,b] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]])wall([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]]);};
 function solid(x0,x1,z0,z1,height,mid,axis){
  const ex=Math.min(eave,(x1-x0)*.2),ez=Math.min(eave,(z1-z0)*.2);
  const a=x0===-w/2?x0+ex:x0,b=x1===w/2?x1-ex:x1,c=z0+ez,f=z1;
  const low=Math.min(...[[a,c],[b,c],[b,f],[a,f]].map(([x,z])=>height(x,z)));
  box(a,b,c,f,0,low,true);
  for(const [u,v] of [[[a,c],[b,c]],[[b,c],[b,f]],[[b,f],[a,f]],[[a,f],[a,c]]]){
   const j=axis==='z'?0:1,ts=[u,v];
   if((u[j]-mid)*(v[j]-mid)<0){const t=(mid-u[j])/(v[j]-u[j]);ts.splice(1,0,u.map((x,i)=>x+(v[i]-x)*t))}
   for(let i=1;i<ts.length;i++){const q=ts[i-1],r=ts[i],hq=height(...q),hr=height(...r);if(Math.max(hq,hr)>low+1e-7)wall([[q[0],low,q[1]],[r[0],low,r[1]],[r[0],hr,r[1]],[q[0],hq,q[1]]],'#a67c57')}
  }
 }
 function gable(x0,x1,z0,z1,y,s,axis,closed=true,abut=false){
  const a=(u,v,h)=>axis==='z'?[u,h,v]:[v,h,u];
  const u0=axis==='z'?x0:z0,u1=axis==='z'?x1:z1,v0=axis==='z'?z0:x0,v1=axis==='z'?z1:x1,m=(u0+u1)/2,h=y+(u1-u0)/2*s;
  const A=a(u0,v0,y),B=a(u1,v0,y),C=a(u1,v1,y),D=a(u0,v1,y),R=a(m,v0,h),S=a(m,v1,h);
  roof([A,R,S,D]);roof([R,B,C,S]);edge(R,S,'ridge');edge(A,D,'eave');edge(B,C,'eave');
  for(const [i,j,k,t] of [[A,R,B,abut?'flashing':'verge'],[D,S,C,'verge']]){edge(i,j,t);edge(j,k,t);if(!closed&&t==='verge')wall([i,j,k],'#a67c57');}
  if(closed)solid(x0,x1,z0,z1,(x,z)=>h-Math.abs((axis==='z'?x:z)-m)*s,m,axis);
 }
 function shed(x0,x1,z0,z1,y,s,highFront,closed,abut){
  const zlen=z1-z0,h=y+zlen*s,lo=highFront?z0:z1,hi=highFront?z1:z0;
  const A=[x0,y,lo],B=[x1,y,lo],C=[x1,h,hi],D=[x0,h,hi];
  roof([A,B,C,D]);edge(A,B,'eave');edge(A,D,'verge');edge(B,C,'verge');edge(C,D,abut?'flashing':'highEdge');
  if(closed)solid(x0,x1,z0,z1,(x,z)=>y+Math.abs(z-lo)*s,Infinity,'x');
 }
 const column=(x,z,h)=>box(x-.11,x+.11,z-.11,z+.11,0,h);
 if(id===0){
  const x0=-w/2,x1=-w/2+w*.52,low=2.8,main=Math.max(3.35,low+(x1-x0)/2*q+.22);
  gable(-w/2,w/2,-d/2,d/2,main,p,'z');
  gable(x0,x1,d/2,d/2+porch,low,q,'z',false,true);
  column(x0+.22,d/2+porch-.22,low);column(x1-.22,d/2+porch-.22,low);
 }else if(id===1){
  const split=-w/2+w*.53,low=2.8,high=low+d/2*p+.22;
  gable(-w/2,split,-d/2,d/2,low,p,'x',true,false);
  // The left ridge terminates against a higher right-hand block: no overlapping roof planes.
  for(const e of lines)if(e.type==='verge'&&e.a[0]===split&&e.b[0]===split)e.type='flashing';
  gable(split,w/2,-d/2,d/2,high,p,'z');
  shed(-w/2,split,d/2,d/2+porch,2.45,q,false,false,true);
  column(-w/2+.22,d/2+porch-.22,2.45);column(split-.22,d/2+porch-.22,2.45);
 }else if(id===2){
  const low=3.05;
  shed(-w/2,w/2,-d/2,d/2,low,p,true,true,false);
  shed(-w/2,w/2,d/2,d/2+porch,2.55,q,false,false,true);
  for(const x of [-w/2+.22,0,w/2-.22])column(x,d/2+porch-.22,2.55);
 }else{
  // Video-inspired staggered mono-pitch wings: independent non-overlapping planes.
  // Left wing projects to the front of the covered right-hand terrace.
  const split=-w/2+w*.36;
  shed(-w/2,split,-d/2,d/2+porch,3.22,p,true,true,false);
  shed(split,w/2,-d/2,d/2,2.76,p,true,true,false);
  shed(split,w/2,d/2,d/2+porch,2.58,q,false,false,true);
 }

 const m={slopedArea:faces.reduce((a,b)=>a+area(b),0),projectedArea:faces.reduce((a,b)=>a+area(b.map(([x,y,z])=>[x,0,z])),0)};
 for(const type of ['ridge','eave','verge','flashing','highEdge'])m[type+'Length']=lines.filter(e=>e.type===type).reduce((a,e)=>a+len(e.a,e.b),0);
 m.hipLength=0;m.valleyLength=0;
 return {faces,lines,walls,blocks,m};
}
root.SmartRoofPhotoModels=Object.freeze({model,names});
})(globalThis);
