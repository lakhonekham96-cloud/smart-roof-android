const a=require('node:assert/strict'),F=require('./roof-frame-core.js');
const A=[0,0,0],B=[6,0,0],C=[6,3,4],D=[0,3,4],edge=(a,b,id,kind)=>({a,b,id,labels:[kind+'Edge']});
const s={faces:[[A,B,C],[A,C,D]],edges:[edge(A,B,'A','eave'),edge(B,C,'B','verge'),edge(C,D,'C','highEdge'),edge(D,A,'D','verge')],area:30,plan:24,gross:30,model:'Fictional shed',dimensions:[6,4,36.87,0]};
const q=F.calc(s,1,2); a.equal(q.quantities.eave,6);a.equal(q.quantities.verge,10);a.equal(q.quantities.highEdge,6);
a.ok(Math.abs(q.quantities.purlin-24)<1e-7);a.ok(Math.abs(q.quantities.rafter-10)<1e-7);
a.equal(F.calc(s).quantities.purlin,0);a.equal(F.calc(s).quantities.rafter,0);
a.equal(F.cat.length,858);a.equal(F.oldKeys.length,43);a.equal(F.catalogReview.length,12);a.equal(new Set(F.cat.map(p=>p.key)).size,858);a.equal(F.cat.filter(p=>p.standard).length,815);a.equal(F.cat.find(p=>p.key==='SHS-50×50-2-JIS G3466').kg,2.93);a.ok(F.catalogReview.every(r=>!F.cat.some(p=>p.standard===r.standard&&p.kind===r.kind&&p.size===r.size&&p.t===r.t)));a.equal(F.cat.find(p=>p.key==='SHS-50×50-2').kg,2.93);
a.throws(()=>F.calc(s,.01,1));a.throws(()=>F.calc(s,Infinity,1));a.throws(()=>F.calc({...s,faces:[]}));
const u=F.calc({...s,edges:s.edges.map(e=>({...e,labels:['main']}))});a.equal(u.quantities.boundary,22);
const d=F.calc({...s,edges:[...s.edges,s.edges[0]]});a.equal(d.quantities.eave,6);
console.log('PASS FRAME geometric slope grid, merge seams, model boundaries, blank spacing, catalog and bad input guards');

const pref=F.cat.filter(p=>F.catalogMatches(p,'50x100'));a.equal(pref.length,21);a.equal(F.cat.filter(p=>F.catalogMatches(p,'50 × 100 × 2.5')).length,2);a.equal(F.cat.filter(p=>F.catalogMatches(p,'50 × 100 5.57 kg/m')).length,1);a.equal(F.cat.filter(p=>F.catalogMatches(p,'C 100×50×20×2.3')).length,1);
const pp=F.cat.find(p=>p.key==='RHS-100×50-2.5-JIS G3466');const sr=F.stockSummary([{enabled:true,len:6.54,lineLengths:[4.02,2.52],profile:pp},{enabled:true,len:6,lineLengths:[6],profile:pp},{enabled:true,len:8,lineLengths:[8],profile:undefined}],6);a.equal(sr.groups.length,1);a.equal(sr.groups[0].minimum,3);a.equal(sr.groups[0].overlong,0);a.equal(sr.missing,1);a.equal(F.stockSummary([{enabled:true,len:6.01,lineLengths:[6.01],profile:pp}],6).groups[0].overlong,1);a.equal(F.stockSummary([],0).valid,false);a.equal(F.stockSummary([{enabled:true,len:12,profile:pp}],6).groups[0].minimum,2);a.equal(F.stockSummary([{enabled:true,len:4,profile:pp},{enabled:true,len:4,profile:F.cat.find(p=>p.key==='RHS-100×50-2.5-BS EN10219')}],6).groups.length,2);console.log('PASS STOCK preferred profile not selected, lower-bound grouping, overlength, exact units and full dimensions');
