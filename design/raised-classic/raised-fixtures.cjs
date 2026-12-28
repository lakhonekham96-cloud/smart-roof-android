const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
require('./roof-ref-kit.js');vm.runInThisContext(fs.readFileSync(path.join(__dirname,'roof-ref24.js'),'utf8'));
let n=0;
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const pointArea=p=>Math.abs(p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0))*.5;
const signed=p=>p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0);
function intersect(A,B){
 let p=A.slice(),sgn=Math.sign(signed(B));
 for(let j=0;j<B.length&&p.length;j++){
   const a=B[j],b=B[(j+1)%B.length],l=v=>sgn*((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]));
   const out=[];
   for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],lu=l(u),lv=l(v),inside=lu>=-1e-8,next=lv>=-1e-8;if(inside)out.push(u);if(inside!==next){let t=lu/(lu-lv);out.push([u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]);}}
   p=out;
 }
 return p.length>=3?pointArea(p):0;
}
for(const w of [2,4,7,10.5,14,30,50])for(const d of [2,4,7,12,16,30,80])for(const slope of [3,12,20,25,30,45])for(const e of [0,.2,.5,1.2]){
 const g=roofRef24(w,d,slope,e,SmartRoofReferenceKit),m=g.meta,t=Math.tan(slope*Math.PI/180);
 const mainDepth=d-m.centerProjection;
 const area=w*mainDepth+2*m.sideW*m.sideProjection+m.centerW*m.centerProjection;
 near(g.m.projectedArea,area);near(g.m.slopedArea,area/Math.cos(slope*Math.PI/180));
 near(g.m.eaveLength,2*(w+mainDepth)+2*(2*m.sideProjection+m.centerProjection));
 assert.ok(m.gap>0&&m.centerProjection>m.sideProjection&&m.sideProjection>0);
 const counts=new Set(g.faceLabels);assert.deepEqual([...counts].sort(),['leftWing','main','porch','rightWing']);
 assert.ok(g.lines.some(e=>e.type==='valley')&&g.lines.some(e=>e.type==='hip'));
 for(const face of g.faces){
  const center=face.reduce((a,p)=>a.map((v,i)=>v+p[i]/face.length),[0,0,0]);
  for(const p0 of face){const p=p0.map((v,i)=>.98*v+.02*center[i]);
   assert.ok(p.every(Number.isFinite));
   const [x,y,z]=p;
   const ys=m.rects.filter(([a,b,c,f])=>x>=a-1e-7&&x<=b+1e-7&&z>=c-1e-7&&z<=f+1e-7)
    .map(([a,b,c,f,label,lift=0])=>g.roofEave+lift+t*Math.min(x-a,b-x,z-c,f-z));
   assert.ok(ys.length>0);near(y,Math.max(...ys));
  }
 }
 assert(g.steps.length>0&&g.steps.every(f=>f.length===4&&f.flat().every(Number.isFinite)));
 for(const b of g.blocks){assert.ok(b.x1>b.x0&&b.z1>b.z0&&b.h>0)}
 // Independent pairwise projected-face overlap oracle, not K internals.
 if(e===.5){
   const polys=g.faces.map(f=>f.map(([x,y,z])=>[x,z]));
   for(let i=0;i<polys.length;i++)for(let j=i+1;j<polys.length;j++)assert.ok(intersect(polys[i],polys[j])<=1e-5,'visible polygons overlap');
 }
 n++;
}
console.log('PASS '+n+' three-front hip fixtures: exact independently measured footprint union, slope area, perimeter, upper envelope vertices, four roof parts, positive wall blocks, sampled projected face non-overlap.');
