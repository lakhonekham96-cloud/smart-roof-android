const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
require('./photo-roof-models.js');
require('./roof-parts.js');
const html=fs.readFileSync(process.argv[2]||'project/app/src/main/assets/index.html','utf8');
const from=html.indexOf('const PHOTO_SHAPES='),end=html.indexOf('\n    /**',html.indexOf('function calculateRoofMetrics()'));
assert(from>=0&&end>from);
const sandbox={SmartRoofPhotoModels:global.SmartRoofPhotoModels,SmartRoofParts:global.SmartRoofParts};
vm.createContext(sandbox);
vm.runInContext('let state;'+html.slice(from,end)+';globalThis.calculate=(s)=>{state=s;return calculateRoofMetrics()}',sandbox);
const base={width:7,length:8,eave:.7,pitch:30,shape:'gable',tileSystem:'cpac',cpacSpacing:33,twinSize:120,wastagePct:6,includeFoil:true,includeDryTech:true};
const old=['gable','modern_gable','hip','manila','gold_manila','lean','split_shed','u_hip','l_hip_porch','thai_porch_hip','modern_2shed'];
let count=0;
for(const shape of [...old,'photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip'])for(const [tileSystem,twinSize] of [['cpac',120],['twinwave',120],['twinwave',150]])for(const [width,length] of [[2,2],[7,8],[50,80]]){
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
for(const key of ['photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip'])for(const attr of ['data-shape','data-qshape'])assert(html.includes(attr+'="'+key+'"'));
console.log('PASS '+count+' primary calculation combinations (11 legacy + 5 new), selectors and matching mesh area.');
// Dimension display must read the same calculator as the main studio.
const ids=['roofDimOverlay','roofDimPanel','roofDimToggle','roofDimHouse','roofDimRoof','roofDimRoofLabel','roofDimFacts'];
const elements=Object.fromEntries(ids.map(id=>{
 assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 return [id,{hidden:false,style:{},setAttribute(k,v){this[k]=v}}];
}));
const dimStart=html.indexOf('let roofDimsOn=false;'),dimStop=html.indexOf('function applySceneLighting',dimStart);
assert(dimStart>=0&&dimStop>dimStart);
Object.assign(sandbox,{document:{getElementById:id=>elements[id]},webglAvailable:true});
vm.runInContext(html.slice(dimStart,dimStop)+'\nglobalThis.toggleDims=toggleRoofDimensions;globalThis.drawDims=syncRoofDimensions;',sandbox);
// The Android workflow interprets inputs as roof spans inclusive of overhang.
const inclusive=html.slice(from,end).includes('const totalX = Math.max(W,L);');
for(const f of [
 {shape:'gable',w:7,l:10,e:.7,inclusive:['5.60 × 8.60','7.00 × 10.00'],base:['7.00 × 10.00','8.40 × 11.40']},
 {shape:'photo_nordic_gable',w:7,l:10,e:.7,inclusive:['5.60 × 8.60','9.00 × 10.00'],base:['7.00 × 10.00','10.40 × 11.40']},
 {shape:'photo_shed_canopy',w:10,l:7,e:.7,inclusive:['8.60 × 5.60','10.00 × 9.00'],base:['10.00 × 7.00','11.40 × 10.40']},
 {shape:'gable',w:7,l:10,e:0,inclusive:['7.00 × 10.00','7.00 × 10.00'],base:['7.00 × 10.00','7.00 × 10.00']},
 {shape:'gable',w:2,l:5,e:1.2,inclusive:['1.00 × 4.00','2.00 × 5.00'],base:['2.00 × 5.00','4.40 × 7.40']}
]){
 const fixture={...base,shape:f.shape,width:f.w,length:f.l,eave:f.e};
 const m=sandbox.calculate({...fixture,viewMode:'realistic'}),before=JSON.stringify(m);
 const [house,roof]=inclusive?f.inclusive:f.base;
 sandbox.toggleDims();
 assert.equal(elements.roofDimHouse.textContent,house+' ມ.');
 assert.equal(elements.roofDimRoof.textContent,roof+' ມ.');
 assert.equal(elements.roofDimToggle['aria-pressed'],'true');
 assert(!elements.roofDimPanel.hidden&&!elements.roofDimOverlay.hidden);
 sandbox.calculate({...fixture,viewMode:'plan2d'});
 sandbox.drawDims(m);
 assert(!elements.roofDimPanel.hidden&&elements.roofDimOverlay.hidden);
 assert.equal(JSON.stringify(m),before);
 sandbox.toggleDims();
 assert(elements.roofDimPanel.hidden&&elements.roofDimOverlay.hidden);
}
console.log('PASS dimension toggles, axis order, portrait sizing, photo porch and unchanged metrics.');

require("./quote-pdf.test.cjs")(html);

require("./roof-parts.test.cjs");
