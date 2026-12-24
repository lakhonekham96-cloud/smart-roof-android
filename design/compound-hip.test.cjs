const assert=require('node:assert/strict');require('./photo-roof-models.js');
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t, a+' != '+b);
let count=0;
for(const w of [2,4,8,11,30,80])for(const d of [2,5,8,17,50])for(const pitch of [3,15,25,35,45])for(const porch of [.5,2,6]){
 const g=SmartRoofPhotoModels.model(4,w,d,pitch,porch,5,.7),m=g.m,plan=w*d+w*.84*porch;
 near(m.projectedArea,plan);near(m.slopedArea,plan/Math.cos(pitch*Math.PI/180));near(m.eaveLength,2*(w+d+porch),2e-5);
 assert(m.hipLength>0&&m.valleyLength>0&&m.ridgeLength>=0&&m.vergeLength===0);
 assert(new Set(g.faceLabels).size===3&&g.faces.length===g.faceLabels.length&&g.faces.every(f=>f.length>=3&&f.every(p=>p.every(Number.isFinite))));
 // In normal-depth geometry both original front ridgelines must reach
 // the main roof itself, not terminate on a rear hip of their own.
 if(d/2>w*.25+1e-7){
  const {port,split,end}=g.projection,t=Math.tan(pitch*Math.PI/180),y=g.roofEave;
  for(const [a,b] of [[port,split],[split,w/2]]){
   const x=(a+b)/2,half=(b-a)/2,ry=y+t*half,zBack=d/2-half,zFront=end-half;
   const runs=g.lines.filter(e=>e.type==='ridge'&&[e.a,e.b].every(p=>Math.abs(p[0]-x)<1e-6&&Math.abs(p[1]-ry)<1e-6));
   assert(runs.length>0,'front ridge missing');
   near(Math.min(...runs.flatMap(e=>[e.a[2],e.b[2]])),zBack);
   near(Math.max(...runs.flatMap(e=>[e.a[2],e.b[2]])),zFront);
   near(runs.reduce((sum,e)=>sum+Math.abs(e.a[2]-e.b[2]),0),porch);
   assert(g.lines.some(e=>e.type!=='ridge'&&[e.a,e.b].some(p=>Math.hypot(p[0]-x,p[1]-ry,p[2]-zBack)<1e-6)),'ridge must connect with real roof intersection');
  }
 }
 assert(g.lines.every(e=>e.a.every(Number.isFinite)&&e.b.every(Number.isFinite)&&Math.hypot(...e.a.map((x,j)=>x-e.b[j]))>0));
 count++;
}
console.log('PASS '+count+' compound hip cases: exact union, slope, perimeter, real valleys, both front ridges meet main roof, three labels and finite faces');
