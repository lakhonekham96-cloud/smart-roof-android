/* Shared reference-model geometry. Dimensions are illustrative, not construction plans. */
(function(root){
'use strict';
const len=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const area=p=>{let a=0;for(let i=1;i+1<p.length;i++){const u=p[i].map((x,k)=>x-p[0][k]),v=p[i+1].map((x,k)=>x-p[0][k]);a+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return a;};
function finish(faces,faceLabels,lines,blocks,roofEave,meta={}){
 const m={slopedArea:faces.reduce((a,f)=>a+area(f),0),projectedArea:faces.reduce((a,f)=>a+area(f.map(([x,y,z])=>[x,0,z])),0)};
 for(const type of ['ridge','hip','valley','eave','verge','flashing','highEdge'])m[type+'Length']=lines.filter(e=>e.type===type).reduce((a,e)=>a+len(e.a,e.b),0);
 if(!faces.length||!Number.isFinite(m.slopedArea)||m.slopedArea<=0||m.projectedArea<=0||faceLabels.length!==faces.length)throw Error('Invalid reference roof');
 return {faces,faceLabels,lines,blocks,walls:[],roofEave,meta,m};
}
function hipUnion(rects,pitch,y){
 const t=Math.tan(pitch*Math.PI/180);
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
 return finish(faces,faceLabels,lines,[],y,{}); 
}
function hipUnionRaised(rects,pitch,y){
 const t=Math.tan(pitch*Math.PI/180);
 const eps=1e-8,xyArea=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0))/2;
 const evalP=(f,v)=>f[0]*v[0]+f[1]*v[1]+f[2],diff=(a,b)=>a.map((v,i)=>v-b[i]);
 const clean=p=>{const a=[];for(const v of p){if(!a.length||Math.hypot(v[0]-a.at(-1)[0],v[1]-a.at(-1)[1])>eps)a.push(v)}if(a.length>1&&Math.hypot(a[0][0]-a.at(-1)[0],a[0][1]-a.at(-1)[1])<=eps)a.pop();return a.length>=3&&xyArea(a)>1e-9?a:[]};
 function clip(poly,l,positive=true){if(!poly.length)return [];const out=[],value=v=>(positive?1:-1)*evalP(l,v);for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],va=value(a),vb=value(b),inside=va>=-eps,next=vb>=-eps;if(inside)out.push(a);if(inside!==next){const k=va/(va-vb);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);}}return clean(out);}
 function minus(poly,cut){if(!cut.length)return [poly];let rem=poly;const out=[];for(let i=0;i<cut.length&&rem.length;i++){const a=cut[i],b=cut[(i+1)%cut.length],dx=b[0]-a[0],dz=b[1]-a[1],l=[-dz,dx,dz*a[0]-dx*a[1]];const outer=clip(rem,l,false);if(outer.length)out.push(outer);rem=clip(rem,l,true);}return out;}
 const src=[];
 for(const [a,b,c,f,label,lift=0] of rects){
  const Y=y+lift;
  const P=[[t,0,Y-t*a],[-t,0,Y+t*b],[0,t,Y-t*c],[0,-t,Y+t*f]],base=[[a,c],[b,c],[b,f],[a,f]];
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
 const faces=exposed.map(f=>f.poly.map(v=>[v[0],evalP(f.plane,v),v[1]])),faceLabels=exposed.map(f=>f.label),points=exposed.flatMap(f=>f.poly);
 // Split in plan, not 3D, to recognize height discontinuities at exposed roof joins.
 const edges=new Map(),round=p=>p.map(x=>Math.round(x*1e6)).join(',');
 for(const [fi,F] of exposed.entries())for(let i=0;i<F.poly.length;i++){
  const a=F.poly[i],b=F.poly[(i+1)%F.poly.length],v=b.map((x,k)=>x-a[k]),l2=v.reduce((n,x)=>n+x*x,0);if(l2<1e-12)continue;
  const ts=[0,1];for(const p of points){let k=p.reduce((n,x,j)=>n+(x-a[j])*v[j],0)/l2;if(k>1e-7&&k<1-1e-7&&Math.hypot(...p.map((x,j)=>x-a[j]-k*v[j]))<1e-6)ts.push(k)}
  ts.sort((a,b)=>a-b);const ks=ts.filter((x,j)=>!j||Math.abs(x-ts[j-1])>1e-7);
  for(let k=1;k<ks.length;k++){const u=a.map((x,j)=>x+v[j]*ks[k-1]),q=a.map((x,j)=>x+v[j]*ks[k]);if(len(u,q)<1e-7)continue;const key=[round(u),round(q)].sort().join('|');if(!edges.has(key))edges.set(key,{a:u,b:q,fs:new Set()});edges.get(key).fs.add(fi);}
 }
 const lines=[],steps=[],point=(f,p)=>[p[0],evalP(f.plane,p),p[1]];
 for(const {a,b,fs} of edges.values()){
  const owners=[...fs].map(i=>exposed[i]),A=owners[0],p=point(A,a),q=point(A,b);
  if(owners.length===1){lines.push({a:p,b:q,type:'eave'});continue;}
  const B=owners.find(f=>diff(f.plane,A.plane).some(v=>Math.abs(v)>eps));if(!B)continue;
  const r=point(B,a),s=point(B,b),dy=p[1]-r[1],dz=q[1]-s[1];
  if(Math.max(Math.abs(dy),Math.abs(dz))>1e-6){
    if(dy*dz< -1e-10)throw Error('Unsplit raised roof crossing');
    const hi=dy+dz>=0?[p,q]:[r,s],lo=dy+dz>=0?[r,s]:[p,q];
    steps.push([hi[0],hi[1],lo[1],lo[0]]);
    lines.push({a:hi[0],b:hi[1],type:'flashing'});
    continue;
  }
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],center=f=>f.poly.reduce((r,p)=>[r[0]+p[0]/f.poly.length,r[1]+p[1]/f.poly.length],[0,0]);
  const dx=b[0]-a[0],zz=b[1]-a[1],span=Math.hypot(dx,zz),nx=-zz/span,nz=dx/span;
  const rising=f=>{const c=center(f),side=Math.sign((c[0]-mid[0])*nx+(c[1]-mid[1])*nz);return side*(f.plane[0]*nx+f.plane[1]*nz);};
  const type=rising(A)>eps&&rising(B)>eps?'valley':Math.abs(p[1]-q[1])<1e-7?'ridge':'hip';
  lines.push({a:p,b:q,type});
 }
 const g=finish(faces,faceLabels,lines,[],y,{});
 g.steps=steps;return g;
}
root.SmartRoofReferenceKit=Object.freeze({finish,hipUnion,hipUnionRaised});
})(globalThis);