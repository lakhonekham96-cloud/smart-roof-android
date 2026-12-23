const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const files=['scg-catalog-data.json','shera-catalog-data.json','toa-beger-catalog-data.json','denzo-u90-catalog-data.json'];
const data=files.flatMap(f=>JSON.parse(fs.readFileSync(path.join(__dirname,f))));
global.SMART_ROOF_CATALOG_DATA=data;
const api=require('./offline-catalog.js');
assert(data.length>650);
assert.equal(api.roof.length,12);
assert.deepEqual(new Set(data.map(x=>x.brand)),new Set(['SCG','SHERA','TOA','Beger','Denzo','U-90']));
for(const x of data){assert(x.brand&&x.model&&x.family&&x.sourceTitle&&x.sourceUrl);if(x.hex)assert(api.hex(x.hex));}
assert.equal(api.search('swatches','TOA','N6268').length,1);
assert(api.search('swatches','Beger','186-4').length===1);
assert(api.search('swatches','U-90','T-106').some(x=>x.hex));
assert(api.search('swatches','Denzo','').filter(x=>x.hex).length>=19);
const row=api.roof.find(x=>x.model==='Classic');
assert.deepEqual(api.qty(row,100,5),[1029,1092]);
assert.deepEqual(api.qty(api.roof.find(x=>x.model.includes('Hybrid 120')),100,5),[231,231]);
assert.equal(api.runs('2.1, 2.1',3.15),14);
assert.equal(api.runs('',3.15),0);
assert.throws(()=>api.runs('2,-1',2));
assert.throws(()=>api.qty(row,0,5));
assert.throws(()=>api.qty(row,100,-1));
const app=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):'';
if(app){
 assert(app.includes('id="srCatalog"')&&app.includes('smartRoofCatalogNativePhoto')&&app.includes('data-oc-boq'));
 assert(app.includes('src=')&&app.includes('indexedDB.open'));
 assert(!app.includes("'+boqCategoryIcon(x)+val(x.name)"));
 assert(app.includes("state.twinAccessoryProfile==='scgHybrid'?20:15"));
 assert(app.includes('id="marketPanel" hidden'));
}
console.log('PASS OFFLINE_CATALOG',data.length,'references',data.filter(x=>api.hex(x.hex)).length,'swatches',api.roof.length,'rate-verified SCG models');
