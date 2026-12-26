const assert=require('node:assert/strict'),{preview}=require('./steel-preview-totals');
const p={key:'RHS',kg:5},q={key:'SHS',kg:2.5};
const st={valid:true,stockM:6,missing:0,groups:[{profile:p,minimum:17,overlong:8,plan:{count:null,reason:'overlong',overlong:8}},{profile:q,minimum:99,overlong:17,plan:{count:null,reason:'overlong',overlong:17}}]};
const rows=[{enabled:true,len:97.62,profile:p,price:20000},{enabled:true,len:590.01,profile:q,price:null}];
const a=preview(st,rows);assert.equal(a.bars,116);assert.equal(a.kg,1995);assert.equal(a.cost,null);assert.equal(a.overlong,25);
assert.equal(preview(st,[rows[0],{...rows[1],price:20000}]).cost,39900000);
assert.equal(preview({...st,missing:2},rows).missing,2);assert.equal(preview({...st,valid:false},rows),null);
console.log('PASS lower bound 17+99=116; mass from grouped catalog, missing price, overlong, missing profile, invalid stock');
