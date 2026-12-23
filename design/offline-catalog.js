/* Local-only catalogue browser. Manufacturer facts and digital reference swatches, not an order or structural design. */
(function(global){
'use strict';
// Merge the pinned Dec 21 SMART PAINT snapshot with independently sourced existing records.
// The old record is never used to override an existing manufacturer's code or warning.
function mergeToaSnapshot(base,legacy){
 const out=base.slice(),existing=new Map(base.filter(x=>x.brand==='TOA'&&x.colorCode).map(x=>[x.colorCode,x]));
 const seen=new Set();
 const blocked=code=>/^\d+$/.test(code)&&((Number(code)>=8285&&Number(code)<=8332)||(Number(code)>=8430&&Number(code)<=8436));
 for(const x of legacy){
   if(typeof x.code!=='string'||x.code!==x.code.trim().toUpperCase()||!x.code||typeof x.name!=='string'||!/^#[0-9a-f]{6}$/i.test(x.hex)||blocked(x.code)||seen.has(x.code))throw Error('Invalid SMART PAINT TOA snapshot');
   seen.add(x.code);
   if(existing.has(x.code)){
     if(existing.get(x.code).hex.toUpperCase()!==x.hex.toUpperCase())throw Error('TOA catalog source conflict: '+x.code);
     continue;
   }
   out.push({brand:'TOA',category:'paint',family:'Color palette',model:x.code+' — '+x.name,colorCode:x.code,hex:x.hex,dimensions:null,coverage:null,
    note:'ສີອ້າງອີງຈາກ SMART PAINT (21-12-2026); ກວດແຜ່ນສີຈິງ, ຮຸ່ນສີ, ພາຍໃນ/ນອກ ແລະສະຕັອກລາວກ່ອນສັ່ງ.',
    sourceTitle:'SMART PAINT TOA catalog snapshot · 2026-12-21',sourceUrl:'https://vmbbbehowjjoxkhqiksa.supabase.co/functions/v1/colors-service',sourcePage:null,sourceType:'smart-paint-pinned-snapshot'});
 }
 return out;
}
const data=mergeToaSnapshot(global.SMART_ROOF_CATALOG_DATA||[],global.SMART_ROOF_TOA_SNAPSHOT||[]);

const roof=data.filter(x=>Number.isFinite(x.rateMin)&&Number.isFinite(x.rateMax));
const key=x=>[x.brand,x.family,x.model,x.colorCode||''].join('|');
const normalized=x=>String(x??'').toLowerCase().replace(/[×x✕]/g,'x').replace(/\s+/g,'');
const hex=x=>/^#[0-9a-f]{6}$/i.test(x||'')?x:null;
const fmt=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:2});
function qty(row,area,waste){
  if(!row||!Number.isFinite(area)||area<=0||area>100000||!Number.isFinite(waste)||waste<0||waste>100)throw Error('ປ້ອນພື້ນທີ່ > 0 ແລະເຜື່ອ 0–100%');
  return [row.rateMin,row.rateMax].map(r=>Math.ceil(Math.ceil(area*r-1e-9)*(1+waste/100)-1e-9));
}
function runs(value,rate){
 if(!String(value).trim())return 0;
 const segments=String(value).split(',').map(v=>v.trim());
 if(segments.length>100||segments.some(v=>!v||!Number.isFinite(Number(v))||Number(v)<=0||Number(v)>10000))throw Error('ປ້ອນຄວາມຍາວບວກ, ແຍກດ້ວຍ ,');
 return segments.reduce((s,v)=>s+Math.ceil(Number(v)*rate-1e-9),0);
}
// Pre-index once for responsive code/name/HEX search on 4,000+ rows.
const searchIndex=data.map(x=>({x,txt:normalized([x.brand,x.family,x.model,x.colorCode,x.hex,x.dimensions,x.coverage,x.note].join(' '))}));
function search(category,brand,query){const q=normalized(query);return searchIndex.filter(({x,txt})=>(!category||(category==='swatches'?!!x.colorCode:x.category===category))&&(!brand||x.brand===brand)&&(!q||txt.includes(q))).map(({x})=>x);}

const groupKeys=new Set(['waterproof','valley','pipe','fitting','gutter','screw_twin','screw','ridge','hip','verge','junction','ridge_twin','hip_twin','verge_twin','junction_twin','cpac_tile','twin_tile','junction4_cpac','junction4_twin','ridge_end_cpac','verge_end_cpac','ridge_end_twin','verge_end_twin','batten_twin','wall_twin','ceramic_excella_caps_original','twin_caps_original','twin_tile_original','foil_spec','underlay_spec','closure_spec','batten_spec','dry_tech_spec','flashing_spec','gutter_spec','gutter_join_spec','gutter_outlet_spec','gutter_cap_spec','gutter_hanger_spec','pipe_spec','pipe_join_spec','pipe_clamp_spec','pipe_elbow_spec','seal_spec','hanger_screw_spec','shera_trim_spec','shera_screw_spec','shera_decor_spec','shera_wall_spec','fascia_spec','toa_shield_spec','toa_shield_primer_spec','toa_fibercement_primer_spec','paint_hydroquick_spec','paint_roadline_spec','paint_homecote_spec','paint_epoguard_spec','paint_4seasons_spec']);
// Category photo is never claimed to be the exact SKU. Do not map paint or unrelated fittings to a branded image.
const paintProductGroup={ 'TOA-4S-ADV-9L':'paint_4seasons_spec','TOA-4S-3L':'paint_4seasons_spec','TOA-HYDROQUICK-1GAL':'paint_hydroquick_spec','TOA-HOMECOAT-18L':'paint_homecote_spec','TOA-ROADLINE-NONREF':'paint_roadline_spec','TOA-EPOGUARD100':'paint_epoguard_spec'};
function materialGroupForBoq(k,productId){
 if(/^paint_\d+$/.test(k))return Object.hasOwn(paintProductGroup,productId)?paintProductGroup[productId]:null;
 const direct={cpacMain:'cpac_tile',twinMain120:'twin_tile',twinMain150:'twin_tile',sheraWall:'shera_wall_spec',sheraTrim:'shera_trim_spec',sheraScrew:'shera_screw_spec',dryTechMeter:'dry_tech_spec',foilRoll:'foil_spec',cpacRidge:'ridge',cpacHip:'hip',cpacBarge:'verge',cpacApex:'junction',cpacScrew:'screw',twinRidge:'ridge_twin',twinHip:'hip_twin',twinBarge:'verge_twin',twinApex:'junction_twin',twinScrew:'screw_twin',valleyMeter:'valley',rain_gutterStock:'gutter_spec',rain_pipeStock:'pipe_spec',rain_gjoin:'gutter_join_spec',rain_pjoin:'pipe_join_spec',rain_elbow:'pipe_elbow_spec',rain_shoe:'pipe_elbow_spec',rain_outlet:'gutter_outlet_spec',rain_cap:'gutter_cap_spec',rain_hanger:'gutter_hanger_spec',rain_clamp:'pipe_clamp_spec',rain_screw:'hanger_screw_spec',rain_seal:'seal_spec',twinWallCap:'wall_twin',twinRidgeEnd:'ridge_end_twin',twinBargeEnd:'verge_end_twin',twinApex4:'junction4_twin',cpacRidgeEnd:'ridge_end_cpac',cpacBargeEnd:'verge_end_cpac',cpacApex4:'junction4_cpac'};
 if(Object.hasOwn(direct,k))return direct[k];
 const ref=/^refboq_(cpac|twin120|twin150)_(\d+)(_v7)?$/.exec(k);
 if(!ref)return null;const n=Number(ref[2]),t=ref[1]!=='cpac';
 return ({0:t?'twin_tile':'cpac_tile',1:t?'ridge_twin':'ridge',2:t?'hip_twin':'hip',3:t?'verge_twin':'verge',4:'valley',5:'flashing_spec',6:t?'screw_twin':'screw',7:'underlay_spec',8:t?'batten_twin':'batten_spec',9:'gutter_spec',10:'pipe_spec',11:'gutter_outlet_spec',12:'gutter_cap_spec',13:t?'junction_twin':'junction',14:'dry_tech_spec',15:'closure_spec',16:'fascia_spec'})[n]||null;
}
function materialGroupForCatalog(row){
 if(row.brand==='SHERA'){
 if(row.colorCode)return null;const model=row.model.toLowerCase();
 if(row.family==='Wall / Plank')return 'shera_wall_spec';
 if(row.family==='Floor / Skirt')return 'shera_trim_spec';
 if(row.family==='Decorative / Decor wood')return 'shera_decor_spec';
 if(row.family==='Roof / Fascia')return 'fascia_spec';
 if(row.family==='Accessories / Screw, clip and plug'&&/screw/.test(model))return 'shera_screw_spec';
 return null;
 }
 if(row.brand==='TOA'){
 if(row.colorCode)return null;const m=row.model.toLowerCase();
 if(m==='shield-1 exterior matt')return 'toa_shield_spec';
 if(m==='shield-1 alkali resisting primer')return 'toa_shield_primer_spec';
 if(m==='fibercement primer t1000')return 'toa_fibercement_primer_spec';
 if(m==='hydroquick primer')return 'paint_hydroquick_spec';
 if(m==='4 seasons exterior & interior semi-gloss')return 'paint_4seasons_spec';
 return null;
 }
 if(row.brand!=='SCG')return null;
 if(row.family==='Ceramic Excella accessories'&&/reflective foil/i.test(row.model))return 'foil_spec';
 if(row.family==='Concrete CPAC'&&!/fittings/.test(row.family))return 'cpac_tile';
 if(row.family==='Fiber cement'&&/Roman \/ Twin Wave Hybrid/.test(row.model))return 'twin_tile';
 if(row.family==='Ceramic Excella fittings')return 'ceramic_excella_caps_original';
 if(!/fittings/.test(row.family))return null;
 const m=row.model.toLowerCase();
 if(row.family==='Fiber cement fittings'){if(m==='round ridge / hip')return 'ridge_twin';if(m==='barge / verge')return 'verge_twin';if(m==='scg screw')return 'screw_twin';if(m==='batten')return 'batten_twin';if(m==='wall ridge')return 'wall_twin';return null;}
 if(row.family==='Concrete CPAC fittings'&&m==='round ridge / hip')return 'ridge';
 if(m==='barge / verge'&&row.family==='Concrete CPAC fittings')return 'verge';
 return null;
}
function parseMaterialPack(text){
 if(typeof text!=='string'||text.length>2500000)throw Error('Invalid photo pack size');
 const p=JSON.parse(text);if(!p||p.format!=='SMART_ROOF_PRIVATE_MATERIAL_PHOTOS_V1'||!p.photos||Array.isArray(p.photos)||typeof p.photos!=='object')throw Error('Invalid photo pack format');
 const photos=Object.create(null);for(const [k,v] of Object.entries(p.photos)){if(!groupKeys.has(k)||typeof v!=='string'||v.length>350000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))throw Error('Invalid pack image');photos[k]=v;}
 if(!Object.keys(photos).length)throw Error('Empty photo pack');
 return photos;
}
// Viewport coordinates refer to the supplied original catalog sheet, not a new image.
const twinOriginalRegions={ridge_twin:[8,8,159,144],hip_twin:[197,8,160,144],ridge_end_twin:[386,8,160,144],verge_twin:[8,180,160,160],verge_end_twin:[197,180,160,160],junction_twin:[386,180,160,160],junction4_twin:[8,367,160,160],wall_twin:[197,367,160,160]};
function materialReference(k,photos){
 if(!k)return null;
 if(k==='twin_tile'&&photos.twin_tile_original)return {source:photos.twin_tile_original,original:true,group:'twin_tile_original'};
 if(twinOriginalRegions[k]&&photos.twin_caps_original)return {source:photos.twin_caps_original,region:twinOriginalRegions[k],sheet:[554,554],original:true,group:'twin_caps_original'};
 const fallback={gutter_spec:'gutter',pipe_spec:'pipe',pipe_join_spec:'fitting',pipe_elbow_spec:'fitting',batten_spec:'batten_twin'};
 const found=Object.hasOwn(photos,k)?k:Object.hasOwn(fallback,k)&&Object.hasOwn(photos,fallback[k])?fallback[k]:null;
 const source=found?photos[found]:null;
 return source?{source,original:k.endsWith('_original'),spec:found.endsWith('_spec'),illustration:found==='hanger_screw_spec'||found==='seal_spec',group:found}:null;
}
function mergeMaterialPacks(old,next){
 return Object.assign(Object.create(null),old||{},next);
}
global.SmartRoofOfflineCatalog={data,roof,qty,runs,search,key,hex,mergeToaSnapshot,materialGroupForBoq,materialGroupForCatalog,parseMaterialPack,materialReference,mergeMaterialPacks};
if(typeof module!=='undefined'&&module.exports){module.exports=global.SmartRoofOfflineCatalog;return;}
const $=id=>document.getElementById(id), el=(n,cls,txt)=>{let d=document.createElement(n);if(cls)d.className=cls;if(txt!==undefined)d.textContent=txt;return d};
let page=0,selectedPhoto=null,dbPromise,materialPack=Object.create(null),materialSources=Object.create(null);
function db(){if(!dbPromise)dbPromise=new Promise((res,rej)=>{const r=indexedDB.open('smartroof-offline-catalog-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbPromise;}
async function photoGet(k){const d=await db();return new Promise((res,rej)=>{const r=d.transaction('photos').objectStore('photos').get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}
async function photoWrite(k,v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('photos','readwrite');if(v)t.objectStore('photos').put(v,k);else t.objectStore('photos').delete(k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const privatePrefix='data:image/jpeg;base64,';
const packKey='pack|material-reference-v1',packSourcesKey='pack|material-sources-v1';
const groupPhoto=k=>materialReference(k,materialPack);
function updatePackInfo(){if($('ocPackStatus'))$('ocPackStatus').textContent=Object.keys(materialPack).length?'✓ '+Object.keys(materialPack).length+' ຮູບອ້າງອີງສ່ວນຕົວ · ສະແດງຕາມປະເພດອັດຕະໂນມັດ':'ເລືອກຊຸດຮູບຄັ້ງດຽວ; ບໍ່ອັບໂຫຼດ ຫຼືປ່ຽນຮູບສ່ວນຕົວເດີມ.';}
async function importMaterialPack(text){
 const photos=parseMaterialPack(text);
 for(const [key,source] of Object.entries(photos)){const im=new Image();im.src=source;await im.decode();if(im.naturalWidth>1600||im.naturalHeight>1600||!im.naturalWidth||key==='twin_caps_original'&&(im.naturalWidth!==554||im.naturalHeight!==554))throw Error('Invalid pack image dimensions');}
 const old=await photoGet(packKey),oldSources=await photoGet(packSourcesKey);const merged=mergeMaterialPacks(old,photos),incoming=JSON.parse(text).sources||{},meta=Object.create(null);for(const k of Object.keys(photos))if(Object.hasOwn(incoming,k)&&typeof incoming[k]==='string'&&incoming[k].length<=1200)meta[k]=incoming[k];const mergedSources=mergeMaterialPacks(oldSources,meta);await photoWrite(packKey,merged);await photoWrite(packSourcesKey,mergedSources);materialPack=merged;materialSources=mergedSources;updatePackInfo();renderPackGallery();render();refreshBoqPhotos();
}
global.smartRoofMaterialNativePack=(v)=>{if(v!==null)importMaterialPack(v).catch(()=>{$('ocPackStatus').textContent='ໄຟລ໌ຊຸດຮູບບໍ່ຖືກຕ້ອງ';});};
let packChunks=[];
global.smartRoofMaterialNativePackChunk=(index,total,chunk)=>{
 if(!Number.isInteger(index)||!Number.isInteger(total)||total<1||total>100||index<0||index>=total||typeof chunk!=='string'||chunk.length>36000){packChunks=[];return;}
 if(index===0)packChunks=[];
 if(packChunks.length!==index){packChunks=[];return;}
 packChunks.push(chunk);
 if(packChunks.length===total){const text=packChunks.join('');packChunks=[];global.smartRoofMaterialNativePack(text);}
};
const groupLabels={"foil_spec": "SCG ແຜ່ນສະທ້ອນຄວາມຮ້ອນ", "underlay_spec": "SCG ແຜ່ນຮອງຫຼັງຄາ", "closure_spec": "SCG ແຜ່ນປິດຊາຍຄາ", "batten_spec": "SCG ແປເຫຼັກ", "dry_tech_spec": "SCG Dry-Tech", "flashing_spec": "SCG ຊຸດປິດຮອຍຕໍ່ຝາ", "gutter_spec": "SCG Smart ຮາງນ້ຳ", "gutter_join_spec": "SCG ຂໍ້ຕໍ່ຮາງ", "gutter_outlet_spec": "SCG ປາກຮັບນ້ຳ", "gutter_cap_spec": "SCG ຝາປິດຮາງ", "gutter_hanger_spec": "SCG ຂໍຮັບຮາງ", "pipe_spec": "SCG ທໍ່ກົມ", "pipe_join_spec": "SCG ຂໍ້ຕໍ່ທໍ່", "pipe_clamp_spec": "SCG ຂໍຮັດທໍ່", "pipe_elbow_spec": "SCG ຂໍ້ງໍ 90° (ຕົວຢ່າງ)", "seal_spec": "SCG ຮູບປະກອບກາວປິດຮອຍຕໍ່", "hanger_screw_spec": "SCG ຮູບປະກອບສະກູຂໍຮັບຮາງ", "shera_trim_spec": "SHERA ໄມ້ບົວ", "shera_screw_spec": "SHERA FIX-W ສະກູ", "shera_decor_spec": "SHERA ໄມ້ຕົບແຕ່ງ", "shera_wall_spec": "SHERA ໄມ້ຝາ", "fascia_spec": "SHERA ໄມ້ເຊີງຊາຍ", "toa_shield_spec": "TOA Shield-1 Matt", "toa_shield_primer_spec": "TOA Shield-1 Primer", "toa_fibercement_primer_spec": "TOA Fibre Cement Primer", "paint_hydroquick_spec": "TOA HydroQuick Primer", "paint_roadline_spec": "TOA Roadline Non-reflective", "paint_homecote_spec": "TOA HOMECOTE Primer", "paint_epoguard_spec": "TOA EPOGUARD 100", "paint_4seasons_spec": "TOA 4 Seasons (ຕົວຢ່າງຕະກູນ)",cpac_tile:'CPAC ກະເບື້ອງ',twin_tile:'Hybrid ລອນຄູ່',ridge:'CPAC ຄອບສັນ',hip:'CPAC ຄອບຕະເຂ້',verge:'CPAC ຄອບຂອບ',junction:'CPAC 3 ທາງ',junction4_cpac:'CPAC 4 ທາງ',ridge_end_cpac:'CPAC ຄອບປິດສັນ',verge_end_cpac:'CPAC ຄອບປິດຂອບ',ridge_twin:'Hybrid ຄອບສັນ',hip_twin:'Hybrid ຄອບຕະເຂ້',verge_twin:'Hybrid ຄອບຂອບ',junction_twin:'Hybrid 3 ທາງ',junction4_twin:'Hybrid 4 ທາງ',ridge_end_twin:'Hybrid ຄອບປິດສັນ',verge_end_twin:'Hybrid ຄອບປິດຂອບ',batten_twin:'Hybrid ແປ',wall_twin:'Hybrid ຄອບຊົນຝາ',ceramic_excella_caps_original:'SCG Excella ເຊລາມິກ · ແຜ່ນອ້າງອີງຄອບ',twin_caps_original:'ລອນຄູ່ · ຊຸດຄອບຮູບຕົ້ນສະບັບ',twin_tile_original:'ກະເບື້ອງລອນຄູ່ · ຮູບຕົ້ນສະບັບ',waterproof:'ກັນຊຶມ',valley:'ຮ່ອງຕະເຂ້',pipe:'ທໍ່',fitting:'ຂໍ້ຕໍ່',gutter:'ຮາງນ້ຳ',screw:'ສະກູ',screw_twin:'Hybrid ສະກູ'};
function renderPackGallery(){const box=$('ocPackGallery');if(!box)return;const list=Object.entries(materialPack);box.replaceChildren(...list.map(([k,v])=>{const a=el('div','oc-card');const i=el('img','oc-photo');i.src=v;i.alt=groupLabels[k]||k;a.append(i,el('strong','',groupLabels[k]||k));if(materialSources[k]){const d=el('details');d.append(el('summary','oc-meta','ແຫຼ່ງສະເປັກ'),el('div','oc-source',materialSources[k]));a.append(d);}return a;}));$('ocPackGalleryDetails').hidden=!list.length;}

function beginPack(){if(location.hostname==='smartroof.local'){location.href='https://smartroof.local/catalog-photo-pack';}else{$('ocPackFile').value='';$('ocPackFile').click();}}

async function savePhoto(k,v){if(typeof v!=='string'||!v.startsWith(privatePrefix)||v.length>1800000)throw Error('ຮູບບໍ່ຮອງຮັບ');await photoWrite(k,v);if($('ocPhotoStatus'))$('ocPhotoStatus').textContent='ບັນທຶກຮູບໃນເຄື່ອງແລ້ວ';render();refreshBoqPhotos();}
global.smartRoofCatalogNativePhoto=(v)=>{const k=selectedPhoto;selectedPhoto=null;if(!k||!v)return;savePhoto(k,v).catch(()=>{$('ocPhotoStatus').textContent='ບັນທຶກຮູບບໍ່ໄດ້';});};
function beginPhoto(k){selectedPhoto=k;if(location.hostname==='smartroof.local'){location.href='https://smartroof.local/catalog-photo';}else{$('ocFile').value='';$('ocFile').click();}}
async function readFile(f,k){if(!f||!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>15000000)throw Error('ເລືອກ JPG, PNG ຫຼື WebP ≤ 15 MB');const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');const s=Math.min(1,960/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);await savePhoto(k,c.toDataURL('image/jpeg',.84));}finally{URL.revokeObjectURL(u);}}
function illustration(row){
 const box=el('div','oc-visual');box.title='ຮູບຈຳລອງປະເພດວັດສະດຸ';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 54');svg.setAttribute('aria-label',box.title);
 const add=(d,fill,stroke)=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);if(stroke)p.setAttribute('stroke',stroke);svg.append(p)};
 const t=(row.model+' '+row.family).toLowerCase();
 const screw=()=>{add('M8 17L23 7 31 17 18 27Z','#516672','#334155');add('M23 20L84 39 90 48 79 45 18 28Z','#7d909b','#405763');for(let i=0;i<6;i++)add('M'+(30+i*8)+' '+(20+i*3)+'L'+(27+i*8)+' '+(30+i*3),'none','#e1e7eb');};
 const paint=()=>{add('M28 11H72L68 46H32Z','#b5d9d7','#427977');add('M28 11Q50 1 72 11V17H28Z','#176e69','#135754');add('M31 21Q50 13 69 21V33Q50 40 31 33Z','#efeee7','#427977');};
 const roof=()=>{const flat=/prestige|flat|grace/i.test(t);const fiber=/fiber|wave|prolon/i.test(t);add('M8 13L70 6 92 35 30 45Z',fiber?'#a64a38':'#77584c','#74392f');if(flat){for(let i=1;i<4;i++)add('M'+(8+i*16)+' '+(13-i*1.7)+'L'+(30+i*16)+' '+(45-i*2.4),'none','#ead3bd');}else{for(let i=0;i<(fiber?2:3);i++){const x=8+i*(fiber?31:21);add('M'+x+' '+(13-i*2)+'Q'+(x+14)+' '+(1-i*2)+' '+(x+20)+' '+(11-i*2)+'L'+(x+42)+' '+(41-i*2)+'Q'+(x+31)+' '+(33-i*2)+' '+(x+22)+' '+(45-i*2)+'Z',i%2?'#bf7559':'#99553f','#674537');}}add('M8 13L30 45 92 35 92 38 30 49 8 16Z','#5c3730');};
 if(/screw|fastener|ສະກູ/.test(t))screw();
 else if(/paint|primer|coating|stain/.test(t)||row.category==='paint')paint();
 else if(/batten|steel profile|metal frame/.test(t)){add('M10 15L23 8 91 33 77 40Z','#bdc9d2','#556b78');add('M10 15L77 40V48L10 23Z','#68818f','#3c5969');}
 else if(/foil|reflective|roll/.test(t)){add('M15 16L58 5 89 29 44 46Z','#d1dde2','#829ca8');add('M15 16Q3 33 20 47L44 46Z','#91aab5','#637d8e');add('M55 7L86 30 45 43','none','#fff');}
 else if(row.category==='roof'&&/ridge|hip|verge|barge|fittings/.test(t)){const flat=/angle|verge|barge/.test(t);if(flat){add('M9 16L38 7 90 29 67 42Z','#b17858','#724333');add('M9 16L67 42V49L9 25Z','#824e3c','#613e2e');}else{add('M8 30Q18 7 35 9L88 28Q72 28 65 49Z','#b06a4c','#663e30');add('M8 30Q17 18 32 30L65 49 56 51Z','#7f4835','#663e30');add('M18 18L72 37','none','#db9971');}}
 else if(row.category==='roof'||(row.category==='shera'&&/roof/.test(t)))roof();
 else if(row.category==='shera'&&/door|vent|baluster/.test(t)){add('M27 5H74V50H27Z','#986a40','#61452d');add('M32 9H69V46H32Z','#d2aa7c','#61452d');for(let i=0;i<5;i++)add('M34 '+(15+i*6)+'H67','none','#916b4c');}
 else if(row.category==='shera'){const trim=/trim|moulding|cornice| fascia|skirting|decor/.test(t);const h=trim?6:10;for(let i=0;i<3;i++){const y=12+i*14;add('M9 '+y+'L82 '+(y-6)+' 92 '+(y+h-6)+' 20 '+(y+h)+'Z',i%2?'#c89965':'#af7844','#7e532d');add('M20 '+(y+h)+'L92 '+(y+h-6)+'V'+(y+h-3)+'L20 '+(y+h+3)+'Z','#835832');}}
 else paint();
 box.append(svg);return box;
}
function referenceViewport(image,cls){
 const box=el('div','oc-reference-viewport '+cls);box.hidden=true;box.append(image);return box;
}
function showReference(box,image,ref){
 const nextRef=ref?.source||'';const nextRegion=ref?.region?.join(',')||'';if(box.ocRef===nextRef&&box.ocRegion===nextRegion)return;box.ocRef=nextRef;box.ocRegion=nextRegion;box.hidden=!ref;image.hidden=!ref;
 box.classList.remove('oc-region');box.removeAttribute('role');box.removeAttribute('tabindex');box.removeAttribute('aria-label');box.onclick=null;box.onkeydown=null;box.style.aspectRatio='';image.style.cssText='';
 if(!ref){image.removeAttribute('src');return;}
 image.src=ref.source;
 if(!ref.region)return;
 let crop=true;const [x,y,w,h]=ref.region,[sw,sh]=ref.sheet;
 function layout(){
   box.classList.toggle('oc-region',crop);box.style.aspectRatio=crop?w+'/'+h:'';
   image.style.cssText=crop?'width:'+(100*sw/w)+'%;height:'+(100*sh/h)+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%;':'';
   box.setAttribute('aria-label',crop?'ແຕະເບິ່ງຮູບຕົ້ນສະບັບເຕັມ':'ແຕະເບິ່ງສະເພາະວັດສະດຸ');
 }
 const toggle=()=>{crop=!crop;layout();};box.setAttribute('role','button');box.tabIndex=0;box.onclick=toggle;box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};layout();
}
function photoCaption(own,ref){
 if(own)return 'ຮູບສ່ວນຕົວ';
 if(ref.region)return 'ຮູບຕົ້ນສະບັບ · ແຕະເບິ່ງເຕັມ (ກວດລຸ້ນ)';
 if(ref.illustration)return 'ຮູບປະກອບຈາກຄູ່ມື · ກວດລຸ້ນ';
 if(ref.spec)return 'ຮູບຈາກສະເປັກ · ຕົວຢ່າງ (ກວດລຸ້ນ)';
 return 'ຮູບອ້າງອີງຕາມປະເພດ (ກວດລຸ້ນຈິງ)';
}
function card(row){const d=el('article','oc-card'),k=key(row),color=hex(row.hex);let defaultVisual=null;
 if(color){const sw=el('div','oc-swatch');sw.style.backgroundColor=color;sw.setAttribute('aria-label',color+' digital reference');d.append(sw);}
 else if(row.colorCode){d.append(el('div','oc-placeholder','ບໍ່ມີຄ່າສີດິຈິຕອນທີ່ຢືນຢັນ'));}
 else{defaultVisual=illustration(row);d.append(defaultVisual);}
 d.append(el('div','oc-chip',row.brand+' · '+row.family),el('strong','',row.model));
 if(color)d.append(el('div','oc-meta',color+' · ສີຕົວຢ່າງດິຈິຕອນ (ບໍ່ແມ່ນສີທາຈິງ)'));
 for(const [label,v] of [['ຂະໜາດ',row.dimensions],['ອັດຕາໃຊ້',row.coverage],['ນ້ຳໜັກ',row.weightKg!=null?row.weightKg+' kg':null],['ໄລຍະແປ',row.battenCm?row.battenCm+' cm':null],['ມຸມລາດ',row.pitchMin!=null?row.pitchMin+'–'+row.pitchMax+'°':null],['ການໃຊ້',row.application]])if(v)d.append(el('div','oc-meta',label+': '+v));
 if(row.note)d.append(el('div','oc-meta',row.note));
 const source=el('details');source.append(el('summary','oc-meta','ແຫຼ່ງອ້າງອີງ'),el('div','oc-source',[row.sourceTitle,row.sourcePage?'p '+row.sourcePage:'',row.sourceUrl,row.extraSourceUrl].filter(Boolean).join(' · ')));d.append(source);
 if(Number.isFinite(row.rateMin)){const b=el('button','','ຄິດໄລ່ຮຸ່ນນີ້');b.type='button';b.onclick=()=>{$('ocRoofModel').value=String(roof.indexOf(row));calc();$('ocRoofModel').scrollIntoView({block:'center'});};d.append(b);}
 const image=el('img','oc-photo');image.alt='ຮູບສ່ວນຕົວ '+row.model;image.hidden=true;const imageBox=referenceViewport(image,'oc-catalog-reference');const photoLabel=el('small','oc-photo-label');photoLabel.hidden=true;const refGroup=materialGroupForCatalog(row);
 const controls=el('div','oc-select-photo');const add=el('button','','+ ຮູບຈິງ');add.type='button';add.onclick=()=>beginPhoto(k);const del=el('button','','ລຶບຮູບ');del.type='button';del.hidden=true;del.onclick=()=>{if(confirm('ລຶບຮູບສ່ວນຕົວນີ້?'))photoWrite(k,null).then(render);};controls.append(add,del);d.append(imageBox,photoLabel,controls);
 photoGet(k).then(v=>{const own=typeof v==='string'&&v.startsWith(privatePrefix),ref=groupPhoto(refGroup);if(own||ref){showReference(imageBox,image,own?{source:v}:ref);if(defaultVisual)defaultVisual.hidden=true;photoLabel.hidden=false;photoLabel.textContent=photoCaption(own,ref);photoLabel.title=own?'':materialSources[ref.group]||'';del.hidden=!own;add.textContent=own?'ປ່ຽນຮູບ':'ເພີ່ມຮູບລຸ້ນຈິງ';}}).catch(()=>{});
 return d;
}
function refreshBoqPhotos(){
 document.querySelectorAll('[data-oc-boq]').forEach(host=>{
   if(host.dataset.ocBound)return;host.dataset.ocBound='1';
   if(host.dataset.ocBoq.startsWith('shera')){const type=host.dataset.ocBoq;const def=illustration({category:'shera',model:type==='sheraScrew'?'screw':type==='sheraTrim'?'trim':'wall',family:'SHERA'});def.classList.add('oc-material-default','no-print');host.append(def);}

   const rowKey=host.dataset.ocBoq,paintId=host.dataset.ocPaintProduct||null,k='boq|'+(paintId?'paint-product|'+paintId:rowKey), image=el('img','oc-private-boq-photo'),add=el('button','oc-boq-button','+ ຮູບຈິງ');image.hidden=true;const imageBox=referenceViewport(image,'oc-boq-reference no-print');image.alt='ຮູບວັດສະດຸສ່ວນຕົວ';add.type='button';const photoLabel=el('small','oc-photo-label');photoLabel.hidden=true;const refGroup=materialGroupForBoq(rowKey,paintId);
   add.onclick=()=>beginPhoto(k);
   const del=el('button','oc-boq-button','ລຶບຮູບ');del.type='button';del.hidden=true;
   const sync=()=>photoGet(k).then(v=>{const own=typeof v==='string'&&v.startsWith(privatePrefix),ref=groupPhoto(refGroup);showReference(imageBox,image,own?{source:v}:ref);const symbol=host.closest('.boq-product')?.querySelector('.sr-boq-symbol')||host.querySelector('.oc-material-default');if(symbol&&!imageBox.hidden)symbol.style.display='none';else if(symbol)symbol.style.removeProperty('display');photoLabel.hidden=imageBox.hidden;if(!imageBox.hidden){photoLabel.textContent=photoCaption(own,ref);photoLabel.title=own?'':materialSources[ref.group]||'';}del.hidden=!own;add.textContent=own?'ປ່ຽນຮູບ':ref?'ເພີ່ມຮູບລຸ້ນຈິງ':'+ ຮູບຈິງ';}).catch(()=>{});
   del.onclick=()=>{if(confirm('ລຶບຮູບສ່ວນຕົວນີ້?'))photoWrite(k,null).then(sync);};
   const controls=el('details','oc-boq-photo-controls no-print');controls.append(el('summary','','ຈັດການຮູບ'),add,del);host.append(imageBox,photoLabel,controls);host.ocSync=sync;sync();
 });
 document.querySelectorAll('[data-oc-boq]').forEach(host=>host.ocSync?.());
}
function render(){const result=$('ocResults');if(!result)return;const list=search($('ocCategory').value,$('ocBrand').value,$('ocSearch').value);const total=Math.max(1,Math.ceil(list.length/24));page=Math.max(0,Math.min(page,total-1));result.replaceChildren(...list.slice(page*24,(page+1)*24).map(card));$('ocCount').textContent=fmt(list.length)+' ລາຍການ';$('ocPage').textContent=(page+1)+' / '+total;$('ocPrev').disabled=page===0;$('ocNext').disabled=page+1>=total;}
function calc(){try{const r=roof[Number($('ocRoofModel').value)];const a=Number($('ocArea').value),w=Number($('ocWaste').value),p=Number($('ocPitch').value);const q=qty(r,a,w);if(!$('ocPitch').value||!Number.isFinite(p)||p<0||p>=90)throw Error('ປ້ອນມຸມລາດ 0–89.9°');let msg=r.model+' · '+r.coverage+'\n'+fmt(q[0])+(q[0]!==q[1]?'–'+fmt(q[1]):'')+' ແຜ່ນ (ລວມເຜື່ອ)';if(p<r.pitchMin||p>r.pitchMax)msg+='\n⚠ ມຸມລາດນອກຊ່ວງແຄັດຕາລັອກ '+r.pitchMin+'–'+r.pitchMax+'°; ຢ່າໃຊ້ສັ່ງຊື້.';
 $('ocCapInputs').hidden=!r.caps;if(r.caps){const c=r.caps;msg+='\nຄອບຊຸດລາວ (ກວດຮຸ່ນ): ສັນ '+runs($('ocRidge').value,c.ridge)+' / ຕະເຂ້ '+runs($('ocHip').value,c.hip)+' / ຂອບ '+runs($('ocVerge').value,c.verge)+' ອັນ; ບໍ່ລວມປາຍ/ຈຸດຕໍ່/ເຜື່ອ.';if(c.pitchMin!=null&&(p<c.pitchMin||p>c.pitchMax))msg+='\n⚠ ຄອບໂຄ້ງຊຸດນີ້ '+c.pitchMin+'–'+c.pitchMax+'°';msg+='\n'+c.source;}
 $('ocCalcResult').textContent=msg;}catch(e){$('ocCalcResult').textContent=e.message||'ກວດຄ່າທີ່ປ້ອນ';}}
function init(){if(!$('srCatalog'))return;
 for(const brand of [...new Set(data.map(x=>x.brand))])$('ocBrand').add(new Option(brand,brand));
 $('ocPackImport').onclick=beginPack;$('ocPackFile').onchange=async()=>{const f=$('ocPackFile').files[0];if(!f)return;try{if(f.size>2500000)throw Error('photo pack too large');await importMaterialPack(await f.text());}catch(e){$('ocPackStatus').textContent='ໄຟລ໌ຊຸດຮູບບໍ່ຖືກຕ້ອງ';}};
 Promise.all([photoGet(packKey),photoGet(packSourcesKey)]).then(([v,src])=>{if(v&&typeof v==='object'){materialPack=v;materialSources=src&&typeof src==='object'?src:Object.create(null);updatePackInfo();renderPackGallery();render();refreshBoqPhotos();}}).catch(()=>{});

 for(const [i,r] of roof.entries())$('ocRoofModel').add(new Option(r.model,String(i)));
 $('ocDataset').textContent=fmt(data.length)+' ລາຍການ · '+fmt(data.filter(x=>hex(x.hex)).length)+' ສີຕົວຢ່າງ · TOA '+fmt(data.filter(x=>x.brand==='TOA'&&x.colorCode).length)+' · 2026-12-23';
 for(const id of ['ocCategory','ocBrand','ocSearch'])$(id).addEventListener('input',()=>{page=0;render();});
 for(const id of ['ocRoofModel','ocArea','ocWaste','ocPitch','ocRidge','ocHip','ocVerge'])$(id).addEventListener('input',calc);
 $('ocPrev').onclick=()=>{page--;render()};$('ocNext').onclick=()=>{page++;render()};
 $('ocFile').onchange=()=>{const k=selectedPhoto;selectedPhoto=null;if(k&&$('ocFile').files[0])readFile($('ocFile').files[0],k).catch(e=>{$('ocPhotoStatus').textContent=e.message});};
 if(typeof calculateRoofMetrics==='function'){$('ocUseRoof').hidden=false;$('ocUseRoof').onclick=()=>{const m=calculateRoofMetrics();$('ocArea').value=m.slopedArea.toFixed(4);$('ocPitch').value=(Math.min(m.legacyPitchMin??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg)).toFixed(2);if(typeof state!=='undefined')$('ocWaste').value=state.wastagePct;calc();};}
 for(const b of document.querySelectorAll('.oc-jump'))b.onclick=()=>{const section=$('srCatalog');if(typeof switchMobileTab==='function')switchMobileTab('boq');section.open=true;$('ocCategory').value=b.dataset.ocCategory; $('ocBrand').value='';$('ocSearch').value='';page=0;render();section.scrollIntoView({block:'start'});};
 render();calc();refreshBoqPhotos();for(const el of [$('boqTableBody'),$('rscBoqSummary'),$('rscResult')])if(el)new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('tr,[data-oc-boq]')||n.querySelector?.('[data-oc-boq]')))))refreshBoqPhotos();}).observe(el,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof globalThis!=='undefined'?globalThis:this);
