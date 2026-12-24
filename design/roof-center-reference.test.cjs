const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
for(const f of ['roof-ref-kit.js','roof-ref22.js'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,f),'utf8'),{filename:f});
require('./roof-parts.js');
const near=(a,b)=>assert(Math.abs(a-b)<Math.max(1e-6,b*1e-9),a+' vs '+b);let checked=0;
for(const w of [2,4,8,11,35,100])for(const d of [2,4,7,10,50,100])for(const p of [3,8,25,45])for(const e of [0,.7,3]){
 const g=roofRef22(w,d,p,e,SmartRoofReferenceKit),proj=Math.min(d*.24,w*.24,2.65),pw=Math.min(w*.65,(d-proj)*.89),area=w*(d-proj)+pw*proj;
 near(g.m.projectedArea,area);near(g.m.slopedArea,area/Math.cos(p*Math.PI/180));
 assert(g.faceLabels.includes('main')&&g.faceLabels.includes('porch')&&g.faces.every(f=>f.length>=3&&f.every(v=>v.every(Number.isFinite)&&Math.abs(v[0])<=w/2+1e-5&&Math.abs(v[2])<=d/2+1e-5)));
 assert(g.lines.every(e=>e.a.every(Number.isFinite)&&e.b.every(Number.isFinite)&&Math.hypot(...e.a.map((x,k)=>x-e.b[k]))>1e-7));
 let tris=g.faces.flatMap((f,j)=>f.slice(1,-1).map((v,k)=>({label:g.faceLabels[j],points:[f[0],v,f[k+2]]})));
 const m=SmartRoofParts.measure(tris);near(m.plan,area);near(m.slope,g.m.slopedArea);checked++;
}
const g=roofRef22(10,11,25,.5,SmartRoofReferenceKit),segs=g.lines.filter(x=>x.type==='valley'),ridge=g.lines.find(x=>x.type==='ridge'&&Math.max(Math.abs(x.a[0]),Math.abs(x.b[0]))<1e-6&&Math.abs(x.a[2]-x.b[2])>.1),join=ridge.a[2]<ridge.b[2]?ridge.a:ridge.b;
assert(segs.some(e=>e.a[0]<-1||e.b[0]<-1)&&segs.some(e=>e.a[0]>1||e.b[0]>1));assert(segs.filter(e=>[e.a,e.b].some(v=>Math.hypot(...v.map((x,i)=>x-join[i]))<1e-6)).length===2);
console.log('PASS CENTER_REFERENCE_GEOMETRY '+checked+' analytic fixtures; centered ridge meets main pitch at two real valleys');
