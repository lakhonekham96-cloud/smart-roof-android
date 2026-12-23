/* Photo-inspired roof geometries: shared primary viewer geometry, no measured plans. */
(function(root){
'use strict';
const names=[
 'ຈົ່ວຄູ່ ມຸກໜ້າຕ່ຳ',
 'ຈົ່ວສອງທິດ Nordic',
 'ເພີງລາດດ່ຽວ + ກັນສາດ',
 'ໂມເດີນ 3 ຫ້ອງນອນ 2 ຫ້ອງນ້ຳ'
];
const len=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const area=(p)=>{let n=0;for(let i=1;i<p.length-1;i++){const u=p[i].map((x,j)=>x-p[0][j]),v=p[i+1].map((x,j)=>x-p[0][j]);n+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return n};
function model(id,w,d,pitch,porch,porchPitch,eave=0){
 if(!Number.isInteger(id)||id<0||id>3||![[w,2,100],[d,2,100],[pitch,3,45],[porch,.5,6],[porchPitch,3,35]].every(([v,l,h])=>Number.isFinite(v)&&v>=l&&v<=h))throw Error('ກວດຂະໜາດ / ອົງສາ');
 if(!Number.isFinite(eave)||eave<0||eave>3)throw Error("Invalid eave");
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
