const assert=require('node:assert/strict'),{estimate}=require('./frame-purchase-summary.js');
const p={key:'RHS',kg:5.57};const rows=[{enabled:true,len:4.2,profile:p,price:20000},{enabled:true,len:4.2,profile:p,price:20000}];
const st={valid:true,stockM:6,missing:0,groups:[{profile:p,plan:{count:2}}]};
const a=estimate(st,rows);assert.equal(a.bars,2);assert.ok(Math.abs(a.stockKg-66.84)<1e-9);assert.ok(Math.abs(a.stockCost-1336800)<1e-6);
assert.equal(estimate(st,[rows[0],{...rows[1],price:100}]).stockCost,null);
assert.equal(estimate({...st,missing:1},rows).bars,null);
assert.equal(estimate({...st,groups:[{profile:p,plan:{count:null}}]},rows).stockCost,null);
console.log('PASS whole stock count, mass, cost, conflict, missing profile, unresolved splice');
