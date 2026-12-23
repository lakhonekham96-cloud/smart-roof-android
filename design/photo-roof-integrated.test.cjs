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
// Dimension display must read the same calculator as the main studio.
const ids=['roofDimOverlay','roofDimPanel','roofDimToggle','roofDimToggle2D','roofDimHouse','roofDimRoof','roofDimRoofLabel','roofDimFacts'];
const elements=Object.fromEntries(ids.map(id=>{
 assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 return [id,{hidden:false,style:{},setAttribute(k,v){this[k]=v}}];
}));
const dimStart=html.indexOf('let roofDimsOn=false;'),dimStop=html.indexOf('function applySceneLighting',dimStart);
assert(dimStart>=0&&dimStop>dimStart);
Object.assign(sandbox,{document:{getElementById:id=>elements[id]},webglAvailable:true});
vm.runInContext(html.slice(dimStart,dimStop)+'\nglobalThis.toggleDims=toggleRoofDimensions;globalThis.drawDims=syncRoofDimensions;',sandbox);
for(const [shape,width,length,roof] of [
 ['gable',7,10,'8.40 × 11.40 ມ.'],
 ['photo_nordic_gable',7,10,'10.40 × 11.40 ມ.'],
 ['photo_shed_canopy',10,7,'11.40 × 10.40 ມ.']
]){
 const m=sandbox.calculate({...base,shape,width,length,viewMode:'realistic'}),before=JSON.stringify(m);
 sandbox.toggleDims();
 assert.equal(elements.roofDimHouse.textContent,width.toFixed(2)+' × '+length.toFixed(2)+' ມ.');
 assert.equal(elements.roofDimRoof.textContent,roof);
 assert.equal(elements.roofDimToggle['aria-pressed'],'true');
 assert(!elements.roofDimPanel.hidden&&!elements.roofDimOverlay.hidden);
 sandbox.calculate({...base,shape,width,length,viewMode:'plan2d'});
 sandbox.drawDims(m);
 assert(!elements.roofDimPanel.hidden&&elements.roofDimOverlay.hidden);
 assert.equal(JSON.stringify(m),before);
 sandbox.toggleDims();
 assert(elements.roofDimPanel.hidden&&elements.roofDimOverlay.hidden);
}
console.log('PASS dimension toggles, axis order, portrait sizing, photo porch and unchanged metrics.');
