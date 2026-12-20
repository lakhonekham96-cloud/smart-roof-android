const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
require('./photo-roof-models.js');
const html=fs.readFileSync(process.argv[2]||'project/app/src/main/assets/index.html','utf8');
const from=html.indexOf('const PHOTO_SHAPES='),end=html.indexOf('\n    /**',html.indexOf('function calculateRoofMetrics()'));
assert(from>=0&&end>from);
const sandbox={SmartRoofPhotoModels:global.SmartRoofPhotoModels};
vm.createContext(sandbox);
vm.runInContext('let state;'+html.slice(from,end)+';globalThis.calculate=(s)=>{state=s;return calculateRoofMetrics()}',sandbox);
const base={width:7,length:8,eave:.7,pitch:30,shape:'gable',tileSystem:'cpac',cpacSpacing:33,twinSize:120,wastagePct:6,includeFoil:true,includeDryTech:true};
const old=['gable','modern_gable','hip','manila','gold_manila','lean','split_shed','u_hip','l_hip_porch','thai_porch_hip','modern_2shed'];
let count=0;
for(const shape of [...old,'photo_double_gable','photo_nordic_gable','photo_shed_canopy'])for(const [tileSystem,twinSize] of [['cpac',120],['twinwave',120],['twinwave',150]])for(const [width,length] of [[2,2],[7,8],[50,80]]){
 const m=sandbox.calculate({...base,shape,tileSystem,twinSize,width,length});
 assert(Number.isFinite(m.slopedArea)&&m.slopedArea>0&&Number.isFinite(m.totalMainTiles)&&m.totalMainTiles>=m.baseMainTiles);
 if(shape.startsWith('photo_')){
  assert(m.photoGeometry.faces.length>=2&&m.photoGeometry.blocks.length>=1);
  assert(Math.abs(m.slopedArea-m.photoGeometry.m.slopedArea)<1e-7);
  assert(Math.abs(m.planArea-m.photoGeometry.m.projectedArea)<1e-7);
  assert(m.photoGeometry.walls.flatMap(w=>w.points).every(p=>p.every(Number.isFinite)));
 } else assert.equal(m.photoGeometry,null);
 count++;
}
for(const key of ['photo_double_gable','photo_nordic_gable','photo_shed_canopy'])for(const attr of ['data-shape','data-qshape'])assert(html.includes(attr+'="'+key+'"'));
console.log('PASS '+count+' primary calculation combinations (11 legacy + 3 new), selectors and matching mesh area.');
