const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('./roof-parts.js');vm.runInThisContext(fs.readFileSync(require.resolve('./legacy-roof-takeoff.js'),'utf8'));
// These areas were independently captured from the actual 3D mesh before
// changing BOQ; the old formula differed from these displayed surfaces.
const fixtures=[
 [8,7,.7,[69.17373398475668,56.931466225803035,57.959854523995176,53.56336604064337,69.39921946996103]],
 [11,8.5,.55,[115.07675063111951,94.37959707913677,94.03553265021233,89.56566903956185,113.71775605266659]],
 [10,10,.5,[124.08437799487596,101.13486651861146,100.4633904479786,91.8361575055653,118.99510551005679]],
 [5,4,.3,[24.6291625718614,20.526608700725316,20.28091985460105,20.667545992054443,30.297751418080125]]
];
const shapes=['gold_manila','split_shed','u_hip','l_hip_porch','modern_2shed'],pitches=[35,16,28,30,10];
for(const [w,d,e,expected] of fixtures)for(let i=0;i<shapes.length;i++){const t=Math.tan(pitches[i]*Math.PI/180),m=legacyRoofTakeoff(shapes[i],w,d,e,t,shapes[i]==='gold_manila'?d/2*t:0);assert(m&&Math.abs(m.slope-expected[i])<1e-7);assert(m.gross>=m.slope-1e-7&&m.plan>0&&Object.values(m.runs).flat().every(v=>Number.isFinite(v)&&v>0));}
let n=0;for(const w of [2,4,8,11,30,80])for(const d of [2,5,8,17,50])for(const p of [3,15,30,45])for(const shape of shapes){if(w<d)continue;const e=Math.min(.7,(d-1)/2),t=Math.tan(p*Math.PI/180),m=legacyRoofTakeoff(shape,w,d,e,t,shape==='gold_manila'?d/2*t:0);assert(m&&m.slope>0&&m.plan>0&&m.gross>=m.slope-1e-6,JSON.stringify({w,d,p,shape}));n++;}
console.log('PASS 20 exact prior-mesh area fixtures and '+n+' finite legacy geometry cases');
