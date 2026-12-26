// Exercise the exact assembled #128 Frame calculator, adapter, and ordinary-gable readout;
// DOM is stubbed. True browser acceptance test is in test-steel-cut-browser.cjs.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const p=process.argv[2]||'preview.html',html=fs.readFileSync(p,'utf8');
const slice=(a,b)=>{const i=html.indexOf(a);const j=html.indexOf(b,i);assert(i>=0&&j>i,a);return html.slice(i,j)};
let nodes=new Map();
function elem(id=''){const n={id,value:'',dataset:{},checked:false,disabled:false,innerHTML:'',textContent:'',events:{},children:new Map(),addEventListener(k,fn){(this.events[k]??=[]).push(fn)},querySelector(k){if(!this.children.has(k))this.children.set(k,elem(k));return this.children.get(k)},querySelectorAll(k){if(k==='[data-sc-setting]')return [['kerfMm','3'],['trimMm','5'],['reuseMm','300']].map(([key,value])=>({dataset:{scSetting:key},value}));return []},replaceChildren(){this.innerHTML=''}};return n}
const document={getElementById(id){if(!nodes.has(id))nodes.set(id,elem(id));return nodes.get(id)}};
const ctx=vm.createContext({console,document,globalThis:null});ctx.globalThis=ctx;
vm.runInContext(slice('/* Geometric line takeoff, never load-bearing design or fabrication schedule. */','/* Modeled lengths only.'),ctx);
vm.runInContext(slice('/* Independent geometric cut-stock preview.','/* Independent preliminary roof-frame quantity module.'),ctx);
const trEnd=html.indexOf('root.SmartRoofMeasuredTruss='),trStart=html.lastIndexOf('(function(root){',trEnd),trClose=html.indexOf('})(globalThis);',trEnd)+15;
assert(trStart>=0&&trClose>trStart);vm.runInContext(html.slice(trStart,trClose),ctx);
vm.runInContext(`
const F=SmartRoofFrame,$=id=>document.getElementById('rf-'+id),state={shape:'gable'},names={},trNames={},demo=false;
function esc(x){return String(x)}function spec(p){return p.kind+' '+p.size+'×'+p.t}function spacing(k){return Number($(k).value)}function stockM(){return Number($('stock-m').value)}
function trGet(){return {span:'4',rise:'1',depth:'4',frames:'3',panels:'2',pattern:'inward'}}
$('ps').value='0.6';$('rs').value='0.8';$('stock-m').value='6';
const a=[-2,0,-2],b=[-2,0,2],c=[2,0,-2],d=[2,0,2],e=[0,1,-2],f=[0,1,2];
const snap={faces:[[a,b,f,e],[e,f,d,c]],edges:[[a,b],[c,d],[a,e],[b,f],[e,c],[f,d],[e,f]].map(([a,b],i)=>({a,b,labels:i===6?['left','right']:['left'],id:String(i)})),area:16*Math.sqrt(1.25),gross:16*Math.sqrt(1.25),dimensions:[4,4,26.565,.25],model:'synthetic measured gable fixture'};
let q=F.calc(snap,spacing('ps'),spacing('rs'));
const chosen=F.cat.find(p=>p.kind==='RHS'&&p.size==='100×50');if(!chosen)throw Error('no exact catalog fixture');
for(const k of F.categories)$('profile-'+k).value=chosen.key;
`+slice('function record(k){','function reprice(){')+slice('function gableBoundaryReadout(){','function renderSummaryBoard(){')+slice('/* Runs inside Frame Live closure;','function reset(){scReset("main");')+`
const trG=SmartRoofMeasuredTruss.build({span:4,rise:1,depth:4,frames:3,panels:2,pattern:'inward'});
const trE=SmartRoofMeasuredTruss.estimate(trG,{bottom:chosen,post:chosen,web:chosen},6,()=>({count:1}));
function trUpdate(){scRefresh('truss',scTrussSource(trG,trE));}
globalThis.adapter={source:scMainSource,refresh:scRefresh,run:scRun,reset:scReset,views:scViews,mount:scMount,identity:scIdentity,setComplex:()=>{state.shape='hip'},restoreGable:()=>{state.shape='gable'},q,chosen,trUpdate};
`,ctx);
const a=ctx.adapter,src=a.source();
assert(src.supported&&src.boundarySplit);
assert.equal(src.rows.filter(r=>r.k==='boundary').length,0);
assert.equal(JSON.stringify(src.rows.filter(r=>['ridge','eave','verge'].includes(r.k)).map(r=>[r.k,r.lineLengths.length]).sort()),JSON.stringify([['eave',2],['ridge',1],['verge',4]]));
assert(Math.abs(src.rows.reduce((n,r)=>n+r.len,0)-Object.values(a.q.quantities).reduce((n,v)=>n+v,0))<1e-7);
a.refresh('main',src);let el=a.mount('main'),v=a.views.main;
assert(!el.querySelector('[data-sc-run]').disabled);assert(el.querySelector('[data-sc-output]').innerHTML.includes('ຍັງອອກແຜນຕັດບໍ່ໄດ້'));
a.run('main');assert(!el.querySelector('[data-sc-output]').innerHTML.includes('sc-track'));
v.grades.set(ctx.SmartRoofSteelCut.profileId(v.profiles[0]),'STKR400');
el.querySelector('[data-sc-confirm]').checked=true;a.run('main');
let got=el.querySelector('[data-sc-output]').innerHTML;assert(got.includes('sc-track')&&got.includes('STKR400'));
a.refresh('main',src);assert(el.querySelector('[data-sc-confirm]').checked);assert.equal(el.querySelector('[data-sc-output]').innerHTML,got);
a.setComplex();a.refresh('main',a.source());assert(!a.source().supported);assert(el.querySelector('[data-sc-run]').disabled);assert(!el.querySelector('[data-sc-confirm]').checked);assert.equal(v.grades.size,0);
a.restoreGable();a.refresh('main',a.source());assert(!el.querySelector('[data-sc-confirm]').checked);
el.querySelector('[data-sc-confirm]').checked=true;v.grades.set(ctx.SmartRoofSteelCut.profileId(v.profiles[0]),'STKR400');
document.getElementById('proName').value='different job';a.run('main');
assert(!el.querySelector('[data-sc-output]').innerHTML.includes('sc-track'));assert(!el.querySelector('[data-sc-confirm]').checked);assert.equal(v.grades.size,0);
a.reset('main');assert.equal(v.sig,null);assert(!el.querySelector('[data-sc-output]').innerHTML.includes('sc-track'));
a.trUpdate();let t=a.mount('truss'),tv=a.views.truss;assert(!t.querySelector('[data-sc-run]').disabled);
tv.grades.set(ctx.SmartRoofSteelCut.profileId(tv.profiles[0]),'STKR400');t.querySelector('[data-sc-confirm]').checked=true;
a.run('truss');assert(t.querySelector('[data-sc-output]').innerHTML.includes('sc-track'));
document.getElementById('rf-tr-auto').checked=true;
a.run('truss');assert(t.querySelector('[data-sc-run]').disabled);assert(!t.querySelector('[data-sc-confirm]').checked);assert(!t.querySelector('[data-sc-output]').innerHTML.includes('sc-track'));
console.log('PASS exact #128 F.calc seven-edge gable subgroups conserve source lengths, adapter draft output, complex boundary blocked, job/reset invalidates grades and confirmation, actual measured truss core manual/Auto guard (stub DOM).');
