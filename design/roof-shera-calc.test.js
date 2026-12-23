'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const S=require('./roof-shera-core.js'),ctx=vm.createContext({SHERA:S});
vm.runInContext(fs.readFileSync(path.join(__dirname,'roof-shera-trim.js'),'utf8')+'\nthis.Trim=RoofSheraTrim;',ctx);
const T=ctx.Trim;
const opt={w:150,l:3000,t:8,lap:25,kerf:3,stud:600,starter:25,waste:10,reuse:true,stagger:true};
const conservation=(r,o)=>{
 assert.equal(r.length+r.left+r.loss,r.bins.length*o.l);
 for(const b of r.bins)assert.equal(b.cuts.reduce((sum,p)=>sum+p.len,0)+b.remaining+b.loss,o.l);
 assert(Math.abs(r.stockArea-r.installedArea-r.starterArea-r.trimArea-(r.left+r.loss)*o.w/1e6)<1e-6);
};
let r=S.calc([{type:'trap',width:12,a:.8,b:1.8},{type:'trap',width:12,a:.2,b:1.4}],opt);
assert.equal(r.area,25.2);assert.equal(r.total,91);assert.equal(r.bins.length,82);assert.equal(S.qtyWithReserve(r.fix,10),535);conservation(r,opt);
const o2={...opt,w:200,l:4000};
r=S.calc([{type:'rect',width:4,a:2}],o2);assert.equal(r.area,8);assert.equal(r.bins.length,13);assert.equal(r.total,15);assert.equal(r.starterPieces,1);conservation(r,o2);
r=S.calc([{type:'rect',width:4,a:2,openings:[{x:1,y:.5,width:1,height:1}]}],o2);assert.equal(r.area,7);assert.equal(r.openArea,1);assert(r.openingReview>0);conservation(r,o2);
for(const wall of [{type:'tri',width:4,a:2,peak:50},{type:'step',width:4,a:2,b:3,c:1,s1:25,s2:75},{type:'trap',width:4,a:2,b:3}]){
 const q=S.calc([wall],o2);conservation(q,o2);
}
for(let i=0;i<60;i++){
 const w=4+(i%3),h=2+(i%4)*.2,j={x:.4+(i%5)*.13,y:.2+(i%3)*.17,width:.5+(i%6)*.07,height:.45+(i%4)*.09};
 const rr=S.calc([{type:'rect',width:w,a:h,openings:[j]}],opt);
 assert(Math.abs(rr.area-(w*h-j.width*j.height))<1e-7);conservation(rr,opt);
}
assert.throws(()=>S.calc([{type:'rect',width:4,a:2,openings:[{x:3.5,y:1,width:1,height:1}]}],o2));
assert.throws(()=>S.calc([{type:'rect',width:4,a:2,openings:[{x:1,y:.5,width:1,height:1},{x:1.5,y:1,width:1,height:.5}]}],o2));
assert.throws(()=>S.calc([{type:'rect',width:NaN,a:2}],o2));
assert.throws(()=>S.calc([{type:'rect',width:4,a:2}],{...o2,lap:200}));
const tt=T.calc([{m:2,qty:2},{m:.997,qty:2}],{length:3000,kerf:3,waste:10,reuse:true});
assert.equal(tt.bins.length,2);assert.equal(tt.reserve,1);assert.equal(tt.total,3);assert.equal(tt.length+tt.left+tt.loss,6000);
const t2=T.calc([{m:2,qty:2},{m:1,qty:2}],{length:3000,kerf:3,waste:0,reuse:true});assert.equal(t2.bins.length,3);assert.equal(t2.length+t2.left+t2.loss,9000);
assert.throws(()=>T.calc([{m:3.001,qty:1}],{length:3000,kerf:3,waste:0,reuse:true}));
assert.throws(()=>T.calc([{m:1,qty:1.5}],{length:3000,kerf:3,waste:0,reuse:true}));
const rows=[{name:'board',qty:91,price:35000},{name:'screw',qty:535,price:500},{name:'trim',qty:3,price:30000}];
assert.equal(T.priceRows(rows,'LAK').total,3542500);
let p=T.priceRows([...rows.slice(0,1),{qty:535,price:''},{qty:0,price:0}],'LAK');assert.equal(p.subtotal,3185000);assert.equal(p.total,null);assert.equal(p.missing,1);
p=T.priceRows([{qty:3,price:'19.99'},{qty:2,price:'0.25'}],'THB');assert.equal(p.total,6047);
assert.throws(()=>T.priceRows([{qty:1,price:3.5}],'LAK'));
assert.throws(()=>T.priceRows([{qty:1,price:'1e2'}],'THB'));
console.log('PASS SHERA V1.5 exact measured wall fixtures, 60 positioned openings, stock conservation, separate trim and exact BOQ LAK/THB, missing price and invalid geometry');
const projectCtx=vm.createContext({SHERA:S,TextEncoder,RoofSheraTrim:T});
vm.runInContext(fs.readFileSync(path.join(__dirname,'roof-shera-project.js'),'utf8')+'\nthis.Project=RoofSheraProject;',projectCtx);
const P=projectCtx.Project;
const data={includeWall:true,opt:o2,screw:1,trimL:3000,trimReuse:true,
 walls:[{type:'rect',width:4,a:2,openings:[{x:1,y:.5,width:1,height:1}]}],
 trim:[{m:2,qty:2}],currency:'LAK',prices:{LAK:['35000','500','30000'],THB:['19.99','.25','100']}};
data.prices.THB[1]='0.25';
const packed=P.pack(data),restored=P.parse(packed);assert.equal(restored.data.walls[0].openings[0].x,1);assert.equal(restored.data.prices.THB[0],'19.99');assert.equal(restored.data.opt.w,200);assert.equal(restored.data.trim[0].qty,2);
for(const bad of [
 {...restored,format:'SMART-ROOF'},
 {...restored,data:{...restored.data,walls:[{type:'rect',width:4,a:2,openings:[{x:4,y:1,width:1,height:1}]}]}},
 {...restored,data:{...restored.data,prices:{LAK:['35000','<script>','0'],THB:['0','0','0']}}},
 {...restored,data:{...restored.data,opt:{...o2,w:'200'}}},
 {...restored,data:{...restored.data,trim:[{m:3.01,qty:1}]}},
])assert.throws(()=>P.parse(JSON.stringify(bad)));
assert.throws(()=>P.parse('x'.repeat(131073)));
assert.equal(P.parse(P.pack({...data,includeWall:false,walls:[]})).data.walls.length,0);
console.log('PASS SHERA portable draft roundtrip, schema/size/price/geometry guard and trim-only');
