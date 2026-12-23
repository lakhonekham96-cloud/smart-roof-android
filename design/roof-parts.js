/* Model-derived roof surface breakdown. Does not change the existing estimating and sales engines. */
(function(root){
"use strict";
const eps=1e-8;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)*.5;
const valid=p=>p.length>=3&&Math.abs(area(p))>eps;
function half(p,f,sign){
 const q=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],u=f(a)*sign,v=f(b)*sign;
  if(u>=0)q.push(a);
  if((u<0&&v>0)||(u>0&&v<0)){const t=u/(u-v);q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }
 return valid(q)?q:[];
}
const edges=p=>p.map((a,i)=>q=>cross(a,p[(i+1)%p.length],q));
function minus(subject,cutter){
 const f=edges(cutter);let hit=subject;
 for(const edge of f){hit=half(hit,edge,1);if(!hit.length)return [subject];}
 const out=[];let current=subject;
 for(const edge of f){
  const outside=half(current,edge,-1);
  if(outside.length)out.push(outside);
  current=half(current,edge,1);
  if(!current.length)break;
 }
 return out;
}
function plane(id,label,pts){
 if(pts.length!==3||!pts.every(v=>v.length===3&&v.every(Number.isFinite)))return null;
 const a=pts[0],b=pts[1],c=pts[2],p=pts.map(x=>[x[0],x[2]]),d=2*area(p);
 if(Math.abs(d)<eps)return null;
 if(d<0)p.reverse();
 const gx=((b[1]-a[1])*(c[2]-a[2])-(c[1]-a[1])*(b[2]-a[2]))/d;
 const gz=((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/d;
 const bias=a[1]-gx*a[0]-gz*a[2];
 return {id,label,p,gx,gz,bias,ratio:Math.hypot(1,gx,gz),pitch:Math.atan(Math.hypot(gx,gz))*180/Math.PI};
}
function measure(inputs){
 if(!inputs.length||inputs.length>90)throw Error('Roof sections unavailable');
 const faces=inputs.map((f,i)=>plane(i,f.label,f.points)).filter(Boolean),rows=new Map();
 for(const f of faces){
  let pieces=[f.p];
  for(const g of faces){
   if(f===g)continue;
   const gx=g.gx-f.gx,gz=g.gz-f.gz,y=g.bias-f.bias;
   if(Math.abs(gx)<eps&&Math.abs(gz)<eps&&Math.abs(y)<eps&&g.id>f.id)continue;
   const cutter=half(g.p,p=>gx*p[0]+gz*p[1]+y,1);
   if(!cutter.length)continue;
   pieces=pieces.flatMap(p=>minus(p,cutter));
   if(pieces.length>1600)throw Error('Roof geometry too complex');
   if(!pieces.length)break;
  }
  let row=rows.get(f.label);
  if(!row){row={label:f.label,plan:0,slope:0,gross:0,pitchMin:Infinity,pitchMax:0,minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,polys:[]};rows.set(f.label,row);}
  const plan=pieces.reduce((n,p)=>n+area(p),0);
  row.plan+=plan;row.slope+=plan*f.ratio;row.gross+=area(f.p)*f.ratio;
  row.pitchMin=Math.min(row.pitchMin,f.pitch);row.pitchMax=Math.max(row.pitchMax,f.pitch);
  for(const [x,z] of f.p){row.minX=Math.min(row.minX,x);row.maxX=Math.max(row.maxX,x);row.minZ=Math.min(row.minZ,z);row.maxZ=Math.max(row.maxZ,z);}
  row.polys.push(...pieces);
 }
 if(!rows.size)throw Error('Roof surfaces unavailable');
 const result=[...rows.values()];
 return {rows:result,plan:result.reduce((a,b)=>a+b.plan,0),slope:result.reduce((a,b)=>a+b.slope,0),gross:result.reduce((a,b)=>a+b.gross,0)};
}
// The three annotated edges of the mono-slope + canopy reference.
function markedShedEdges(shape,g){
 if(shape!=='photo_shed_canopy'||g?.faces?.length!==2||g.faces.some(f=>f.length!==4))return [];
 const [main,canopy]=g.faces;
 const specs=[['A',main[0],main[3]],['B',main[0],main[1]],['C',canopy[1],canopy[2]]];
 return specs.map(([id,a,b])=>{
  const [dx,dy,dz]=b.map((v,i)=>v-a[i]);
  return {id,a,b,plan:Math.hypot(dx,dz),length:Math.hypot(dx,dy,dz)};
 });
}
root.SmartRoofParts=Object.freeze({measure,markedShedEdges});
})(globalThis);
