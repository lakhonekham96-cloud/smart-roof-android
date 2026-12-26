const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'preview/index.html'),'utf8');
const source=html.slice(html.indexOf('let trFace=false,trSelected='),html.indexOf('function trDraw(g)',html.indexOf('let trFace=false,trSelected=')));
const ctx=vm.createContext({console,SmartRoofTrussAuto:require('./truss-auto.js'),tr:require('./roof-truss-measured.js')});
vm.runInContext(`
const trFields=['span','rise','depth','frames','panels','pattern'];
const values=new Map(),$=id=>{if(!values.has(id))values.set(id,{value:'',checked:id==='tr-auto',disabled:false});return values.get(id)};
const trColors={},trNames={},option=()=>'',F={cat:[]},categoryOptions='',state={shape:'gable'},metrics={houseZ:10,houseX:11.5,thetaDeg:30};
const calculateRoofMetrics=()=>metrics,document={getElementById:$};
function trUpdate(edit=true){trAutoFill();if(edit&&Object.values(trManual).some(Boolean)&&trOwner===null)trOwner=trIdentity();}
`+source+`
globalThis.api={set:(d)=>{for(const [k,v] of Object.entries(d))$('tr-'+k).value=v;trUpdate()},toggle:(v)=>{$('tr-auto').checked=v;trUpdate();trUpdate()},get:trGet,snapshot:trSnapshot,restore:d=>{trReset();trRestore(d)},reset:trReset,depth:v=>{metrics.houseX=v;trUpdate(false)},job:v=>{$('proName').value=v;trUpdate(false)},disabled:()=>$('tr-span').disabled,geometry:()=>{const x=trGet();return tr.build({...Object.fromEntries(trFields.filter(k=>k!=='pattern').map(k=>[k,Number(x[k])])),pattern:x.pattern})}};
`,ctx);
const a=ctx.api,plain=x=>JSON.parse(JSON.stringify(x)),manual={span:'9.60',rise:'2.50',depth:'12.00',frames:'5',panels:'2',pattern:'inward'};
a.reset();assert.equal(a.get().span,'10');a.toggle(false);assert.ok(Object.values(a.get()).every(v=>v===''));
a.set(manual);const initial=a.geometry();assert.equal(initial.ok,true);assert.equal(initial.depth/(initial.frames-1),3);
assert.equal(initial.members.filter(m=>m.role==='bottom').reduce((s,m)=>s+m.length,0),48);
a.toggle(true);assert.equal(a.get().span,'10');a.depth(14.5);assert.equal(a.get().depth,'14.5');
const saved=plain(a.snapshot());assert.deepEqual(saved.manualFields,manual);
a.toggle(false);assert.deepEqual(plain(a.get()),manual);assert.equal(a.geometry().depth/(a.geometry().frames-1),3);
a.restore(saved);assert.equal(a.get().depth,'14.5');a.toggle(false);assert.deepEqual(plain(a.get()),manual);
a.job('B');assert.equal(a.disabled(),true);assert.equal(a.snapshot(),null);a.job('');assert.equal(a.disabled(),false);assert.deepEqual(plain(a.get()),manual);
const old={...saved};delete old.manualFields;a.restore(old);a.toggle(false);assert.ok(Object.values(a.get()).every(v=>v===''));
a.restore({...old,auto:false,fields:manual});assert.deepEqual(plain(a.get()),manual);
a.reset();a.toggle(false);assert.ok(Object.values(a.get()).every(v=>v===''));
console.log('PASS actual snapshot and auto-fill functions: measured 9.60×2.50×12.00 manual values and 3.000m / 48m preserved; live Auto resize; save/restore; foreign-job guard; old Auto draft blank; legacy Manual retained.');
