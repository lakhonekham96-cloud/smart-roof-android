const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
require('./roof-ref-kit.js');vm.runInThisContext(fs.readFileSync(path.join(__dirname,'roof-ref23.js'),'utf8'));
let n=0;
const near=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
for(const w of [2,4,7,10,14,30])for(const d of [2,4,7,11,16,30])for(const slope of [3,12,20,25,30,35,45])for(const e of [0,.2,.5,1.2]){
 const g=roofRef23(w,d,slope,e,SmartRoofReferenceKit),m=g.meta,t=Math.tan(slope*Math.PI/180);
 const area=(m.b-m.a)*(m.f-m.c)+(m.fb-m.fa)*(m.end-m.f)+(m.right-m.b)*(m.r1-m.r0);
 near(g.m.projectedArea,area);near(g.m.slopedArea,area/Math.cos(slope*Math.PI/180));
 const q=Math.hypot((m.r1-m.r0)/2,(m.r1-m.r0)/2,(m.r1-m.r0)/2*t);
 near(g.m.valleyLength,2*q);
 near(g.m.ridgeLength,(m.f-m.c)+(m.end-m.f)+(m.right-m.j));assert.equal(g.m.hipLength,0);assert.equal(g.faces.length,9);
 const valleys=g.lines.filter(x=>x.type==='valley');assert.equal(valleys.length,2);
 for(const v of valleys){for(const p of [v.a,v.b]){near(p[1],m.y+t*(m.b-p[0]));near(p[1],m.y+t*((m.r1-m.r0)/2-Math.abs(p[2]-m.rc)));}}
 for(const face of g.faces)for(const p of face)assert.ok(p.every(Number.isFinite));
 for(const b of g.blocks){assert.ok(b.x1>b.x0&&b.z1>b.z0&&b.h>0)}
 n++;
}
console.log('PASS',n,'Nordic cross-gable geometries: area union, slope, ridge and two exact valleys');
