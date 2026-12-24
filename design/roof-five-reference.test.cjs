const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const load=f=>vm.runInThisContext(fs.readFileSync(path.join(__dirname,f),'utf8'),{filename:f});
load('roof-ref-kit.js');for(let i=17;i<=21;i++)load('roof-ref'+i+'.js');require('./roof-parts.js');
const models=[roofRef17,roofRef18,roofRef19,roofRef20,roofRef21],cos=p=>Math.cos(p*Math.PI/180);
let fixtures=0;const near=(a,b)=>assert(Math.abs(a-b)<Math.max(1e-6,b*1e-9),a+' vs '+b);
for(let i=0;i<5;i++)for(const w of [2,4,8,11,35,100])for(const d of [2,4,7,10,50,100])for(const p of [3,8,25,45])for(const e of [0,.7,3]){
 const g=models[i](w,d,p,e,SmartRoofReferenceKit),area=i===0?w*d-.43*w*Math.min(.22*d,.28*w,2.35):i===3?w*d-.42*w*d*.29:w*d;
 near(g.m.projectedArea,area);near(g.m.slopedArea,i===1?w*d*(.66/cos(p)+.34/cos(Math.min(5,p))):area/cos(p));
 assert(g.faces.length===g.faceLabels.length&&g.blocks.length>0);
 assert(g.faces.every(f=>f.length>=3&&f.every(v=>v.every(Number.isFinite)&&Math.abs(v[0])<=w/2+1e-5&&Math.abs(v[2])<=d/2+1e-5)));
 assert(g.lines.every(e=>e.a.every(Number.isFinite)&&e.b.every(Number.isFinite)&&Math.hypot(...e.a.map((x,k)=>x-e.b[k]))>1e-7));
 assert(g.blocks.every(b=>b.x1>b.x0&&b.z1>b.z0&&b.h>0));
 const tris=g.faces.flatMap((f,j)=>f.slice(1,-1).map((v,k)=>({label:g.faceLabels[j],points:[f[0],v,f[k+2]]})));
 const m=SmartRoofParts.measure(tris);near(m.plan,g.m.projectedArea);near(m.slope,g.m.slopedArea);
 fixtures++;
}
console.log('PASS FIVE_REFERENCE_GEOMETRY '+fixtures+' analytic fixtures: plan/slope, disjoint visible roof, exact section total and finite edges; inferred dimensions only');
