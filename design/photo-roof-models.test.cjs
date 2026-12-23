const assert=require('node:assert/strict');
require('./photo-roof-models.js');
const {model}=global.SmartRoofPhotoModels;
const near=(a,b)=>assert(Math.abs(a-b)<1e-8, a+' != '+b);
let count=0;
for(const w of [4,8,30])for(const d of [4,9,30])for(const pitch of [3,30,45])for(const porch of [.5,2,6])for(const q of [3,15,35])for(let id=0;id<4;id++){
 const result=model(id,w,d,pitch,porch,q),m=result.m;
 const pw=w*[.52,.53,1,1][id];
 near(m.projectedArea,w*d+pw*porch);
 near(m.slopedArea,id===3?(w*d+w*.36*porch)/Math.cos(pitch*Math.PI/180)+w*.64*porch/Math.cos(q*Math.PI/180):w*d/Math.cos(pitch*Math.PI/180)+pw*porch/Math.cos(q*Math.PI/180));
 near(m.ridgeLength,[d+porch,w*.53+d,0,0][id]);
 assert(Object.values(m).every(x=>Number.isFinite(x)&&x>=0));
 assert(result.faces.every(f=>f.length===4));
 count++;
}
assert.throws(()=>model(0,NaN,9,30,2,5));assert.throws(()=>model(5,8,9,30,2,5));assert.throws(()=>model(1,8,9,0,2,5));
console.log('PASS '+count+' analytic dimension/pitch combinations and invalid-input tests');
