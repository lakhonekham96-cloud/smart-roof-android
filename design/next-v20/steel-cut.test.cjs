const assert=require('node:assert/strict'),C=require('./steel-cut-core.js'),R=require('./steel-cut-render.js');
const profile=(key,t=2.3)=>({key,kind:'RHS',size:'100×50',t,grade:'catalog reference only',standard:'reference'});
const row=(k,lengths,p=profile('a'),grade='STKR400')=>({k,len:lengths.reduce((a,b)=>a+b,0),profile:p,grade,lineLengths:lengths,enabled:true});
const settings={stockM:6,kerfMm:3,trimMm:5,reuseMm:300},opts={confirmed:true};
const fixture=[row('purlin',[3.5,3.5,2.4,2.4]),row('rafter',[1.9,1.9,1.8]),row('web',[2.8,2.8],profile('b',2.0),'SS400')];
const plan=C.pack(fixture,settings,opts);assert(plan.ok);assert.equal(plan.count,4);assert.equal(plan.groups.length,2);
function conserve(p){assert.equal(p.cutMm+p.lossMm+p.scrapMm+p.reusableMm,p.stockTotalMm);for(const g of p.groups){assert.equal(g.cutMm+g.lossMm+g.scrapMm+g.reusableMm,g.stockTotalMm);for(const b of g.bars){assert.equal(b.cutMm+b.lossMm+b.remainingMm,p.settings.stockMm);assert(b.remainingMm>=0);assert.equal(b.lossMm,b.pieces.length*p.settings.kerfMm+2*p.settings.trimMm);}}}
conserve(plan);assert(plan.reusableMm>0);assert(plan.scrapMm>0);assert.equal(plan.groups.flatMap(g=>g.bars.flatMap(b=>b.pieces)).length,9);
const perm=C.pack([...fixture].reverse().map(x=>({...x,lineLengths:[...x.lineLengths].reverse()})),settings,opts);assert.equal(perm.count,plan.count);assert.equal(perm.reusableMm,plan.reusableMm);assert.equal(perm.scrapMm,plan.scrapMm);
const repeated=C.pack([row('purlin',[2.99,2.99,2.99,2.99])],settings,opts);assert.equal(repeated.count,2);conserve(repeated);
const fractional=C.pack([row('purlin',[1.00001,2.00001])],settings,opts);assert.equal(fractional.cutMm,3002);conserve(fractional);
const different=C.pack([row('r',[2.8],profile('a'),'SS400'),row('p',[2.8],profile('a'),'STKR400'),row('w',[2.8],profile('a',2.5),'SS400')],settings,opts);assert.equal(different.count,3);assert.equal(different.groups.length,3);
const edge=C.pack([row('p',[5.987])],settings,opts);assert.equal(edge.count,1);assert.equal(edge.groups[0].bars[0].remainingMm,0);
for(const [input,st,options,reason] of [[fixture,settings,{confirmed:true,demo:true},'demo'],[fixture,settings,{confirmed:true,supported:false},'unsupported'],[fixture,settings,{},'unconfirmed'],[[row('p',[6])],settings,opts,'overlong'],[[row('p',[5.98701])],settings,opts,'overlong'],[[row('p',[7])],settings,opts,'overlong'],[[row('p',[2],null)],settings,opts,'missingProfile'],[[row('p',[2],profile('a'),'')],settings,opts,'missingGrade'],[[{...row('p',[2]),len:1}],settings,opts,'lengths'],[fixture,{...settings,kerfMm:0},opts,'settings'],[fixture,{...settings,trimMm:-1},opts,'settings']]){
 const x=C.pack(input,st,options);assert.equal(x.reason,reason);assert.equal(x.count,null);assert.equal(x.groups.length,0)
}
assert(!R.render(C.pack(fixture,settings,{})).includes('sc-track'));
const html=R.render(plan,{purlin:'ແປ',rafter:'ຈັນທັນ',web:'ແນວສະຫຼຽງ'});assert.equal((html.match(/class="sc-track"/g)||[]).length,plan.count);assert(html.includes('STKR400')&&html.includes('SS400'));
console.log('PASS deterministic feasible stock plan, conservation, repeated lengths, conservative kerf/end trim, grade/thickness isolation, reusable offcuts, no-splice guards, escaped static preview');module.exports={fixture,settings,plan};
