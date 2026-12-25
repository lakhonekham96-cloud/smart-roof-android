const assert=require('node:assert/strict'),V=require('./roof-frame-stock-visual.js');
const c=(l,s=6)=>V.cut(l,s,l.reduce((a,b)=>a+b,0));
assert.equal(c([3.2,3.2,3.2]).count,3);
assert.equal(c([3,3]).count,2);
assert.equal(c([2.99,3]).count,1);
assert.equal(c([6]).count,1);
assert.equal(c([6.01]).count,null);
assert.equal(c([6.01]).overlong,1);
assert.equal(c([4,2,1.9]).count,2);
assert.equal(V.cut([4],6,5).count,null);
assert.equal(c([0]).count,null);
assert.equal(c([2],0).count,null);
for(let i=0;i<80;i++){
 const lengths=Array.from({length:1+i},(_,j)=>.2+((i*19+j*7)%550)/100),q=c(lengths);
 assert.ok(q.bins.every(b=>b.used<=6+1e-7));
 assert.equal(q.bins.flatMap(b=>b.pieces).length,lengths.length);
 assert.ok(Math.abs(q.bins.flatMap(b=>b.pieces).reduce((a,b)=>a+b,0)-lengths.reduce((a,b)=>a+b,0))<1e-7);
 assert.ok(q.count>=Math.ceil(lengths.reduce((a,b)=>a+b,0)/6-1e-9));
}
console.log('PASS no-splice stock estimate; 3x3.2m requires 3 bars, kerf, overlength, invalid stock, length conservation');
