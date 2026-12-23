/* Local-only catalogue browser. Manufacturer facts and digital reference swatches, not an order or structural design. */
(function(global){
'use strict';
const data=global.SMART_ROOF_CATALOG_DATA||[];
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
function search(category,brand,query){const q=normalized(query);return data.filter(x=>(!category||(category==='swatches'?!!x.colorCode:x.category===category))&&(!brand||x.brand===brand)&&(!q||normalized([x.brand,x.family,x.model,x.colorCode,x.dimensions,x.coverage,x.note].join(' ')).includes(q)));}
global.SmartRoofOfflineCatalog={data,roof,qty,runs,search,key,hex};
if(typeof module!=='undefined'&&module.exports){module.exports=global.SmartRoofOfflineCatalog;return;}
const $=id=>document.getElementById(id), el=(n,cls,txt)=>{let d=document.createElement(n);if(cls)d.className=cls;if(txt!==undefined)d.textContent=txt;return d};
let page=0,selectedPhoto=null,dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((res,rej)=>{const r=indexedDB.open('smartroof-offline-catalog-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbPromise;}
async function photoGet(k){const d=await db();return new Promise((res,rej)=>{const r=d.transaction('photos').objectStore('photos').get(k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}
async function photoWrite(k,v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('photos','readwrite');if(v)t.objectStore('photos').put(v,k);else t.objectStore('photos').delete(k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
const privatePrefix='data:image/jpeg;base64,';
async function savePhoto(k,v){if(typeof v!=='string'||!v.startsWith(privatePrefix)||v.length>1800000)throw Error('ຮູບບໍ່ຮອງຮັບ');await photoWrite(k,v);if($('ocPhotoStatus'))$('ocPhotoStatus').textContent='ບັນທຶກຮູບໃນເຄື່ອງແລ້ວ';render();refreshBoqPhotos();}
global.smartRoofCatalogNativePhoto=(v)=>{const k=selectedPhoto;selectedPhoto=null;if(!k||!v)return;savePhoto(k,v).catch(()=>{$('ocPhotoStatus').textContent='ບັນທຶກຮູບບໍ່ໄດ້';});};
function beginPhoto(k){selectedPhoto=k;if(location.hostname==='smartroof.local'){location.href='https://smartroof.local/catalog-photo';}else{$('ocFile').value='';$('ocFile').click();}}
async function readFile(f,k){if(!f||!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>15000000)throw Error('ເລືອກ JPG, PNG ຫຼື WebP ≤ 15 MB');const u=URL.createObjectURL(f);try{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');const s=Math.min(1,960/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);await savePhoto(k,c.toDataURL('image/jpeg',.84));}finally{URL.revokeObjectURL(u);}}
function illustration(row){const box=el('div','oc-visual');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 54');const add=(d,fill,stroke)=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);if(stroke)p.setAttribute('stroke',stroke);svg.append(p)};
 if(row.category==='roof'){add('M8 13L70 6 92 35 30 45Z','#a64a38','#74392f');for(let i=0;i<4;i++)add('M'+(8+i*16)+' '+(13-i*1.7)+'L'+(30+i*16)+' '+(45-i*2.4),'none','#edd2bd');}
 else if(row.category==='shera'){add('M9 15L82 5 92 13 20 25Z','#af7844','#7e532d');add('M9 29L82 19 92 27 20 39Z','#c89965','#7e532d');add('M9 43L82 33 92 41 20 53Z','#9f6a3e','#7e532d');}
 else{add('M28 11H72L68 46H32Z','#b5d9d7','#427977');add('M28 11Q50 1 72 11V17H28Z','#176e69','#135754');}
 box.append(svg);return box;}
function card(row){const d=el('article','oc-card'),k=key(row),color=hex(row.hex);
 if(color){const sw=el('div','oc-swatch');sw.style.backgroundColor=color;sw.setAttribute('aria-label',color+' digital reference');d.append(sw);}
 else if(row.colorCode){d.append(el('div','oc-placeholder','ບໍ່ມີຄ່າສີດິຈິຕອນທີ່ຢືນຢັນ'));}
 else{d.append(illustration(row));}
 d.append(el('div','oc-chip',row.brand+' · '+row.family),el('strong','',row.model));
 if(color)d.append(el('div','oc-meta',color+' · ສີຕົວຢ່າງດິຈິຕອນ (ບໍ່ແມ່ນສີທາຈິງ)'));
 for(const [label,v] of [['ຂະໜາດ',row.dimensions],['ອັດຕາໃຊ້',row.coverage],['ນ້ຳໜັກ',row.weightKg!=null?row.weightKg+' kg':null],['ໄລຍະແປ',row.battenCm?row.battenCm+' cm':null],['ມຸມລາດ',row.pitchMin!=null?row.pitchMin+'–'+row.pitchMax+'°':null],['ການໃຊ້',row.application]])if(v)d.append(el('div','oc-meta',label+': '+v));
 if(row.note)d.append(el('div','oc-meta',row.note));
 const source=el('details');source.append(el('summary','oc-meta','ແຫຼ່ງອ້າງອີງ'),el('div','oc-source',[row.sourceTitle,row.sourcePage?'p '+row.sourcePage:'',row.sourceUrl,row.extraSourceUrl].filter(Boolean).join(' · ')));d.append(source);
 if(Number.isFinite(row.rateMin)){const b=el('button','','ຄິດໄລ່ຮຸ່ນນີ້');b.type='button';b.onclick=()=>{$('ocRoofModel').value=String(roof.indexOf(row));calc();$('ocRoofModel').scrollIntoView({block:'center'});};d.append(b);}
 const image=el('img','oc-photo');image.alt='ຮູບສ່ວນຕົວ '+row.model;image.hidden=true;
 const controls=el('div','oc-select-photo');const add=el('button','','+ ຮູບຈິງ');add.type='button';add.onclick=()=>beginPhoto(k);const del=el('button','','ລຶບຮູບ');del.type='button';del.hidden=true;del.onclick=()=>{if(confirm('ລຶບຮູບສ່ວນຕົວນີ້?'))photoWrite(k,null).then(render);};controls.append(add,del);d.append(image,controls);
 photoGet(k).then(v=>{if(v&&v.startsWith(privatePrefix)){image.src=v;image.hidden=false;del.hidden=false;add.textContent='ປ່ຽນຮູບ';}}).catch(()=>{});
 return d;
}
function refreshBoqPhotos(){
 document.querySelectorAll('[data-oc-boq]').forEach(host=>{
   if(host.dataset.ocBound)return;host.dataset.ocBound='1';
   const k='boq|'+host.dataset.ocBoq, image=el('img','oc-private-boq-photo'),add=el('button','oc-boq-button','+ ຮູບຈິງ');image.hidden=true;image.alt='ຮູບວັດສະດຸສ່ວນຕົວ';add.type='button';
   add.onclick=()=>beginPhoto(k);
   const del=el('button','oc-boq-button','ລຶບຮູບ');del.type='button';del.hidden=true;
   const sync=()=>photoGet(k).then(v=>{image.hidden=!(v&&v.startsWith(privatePrefix));if(!image.hidden)image.src=v;else image.removeAttribute('src');del.hidden=image.hidden;add.textContent=image.hidden?'+ ຮູບຈິງ':'ປ່ຽນຮູບ';}).catch(()=>{});
   del.onclick=()=>{if(confirm('ລຶບຮູບສ່ວນຕົວນີ້?'))photoWrite(k,null).then(sync);};
   host.append(image,add,del);host.ocSync=sync;sync();
 });
 document.querySelectorAll('[data-oc-boq]').forEach(host=>host.ocSync?.());
}
function render(){const result=$('ocResults');if(!result)return;const list=search($('ocCategory').value,$('ocBrand').value,$('ocSearch').value);const total=Math.max(1,Math.ceil(list.length/24));page=Math.max(0,Math.min(page,total-1));result.replaceChildren(...list.slice(page*24,(page+1)*24).map(card));$('ocCount').textContent=fmt(list.length)+' ລາຍການ';$('ocPage').textContent=(page+1)+' / '+total;$('ocPrev').disabled=page===0;$('ocNext').disabled=page+1>=total;}
function calc(){try{const r=roof[Number($('ocRoofModel').value)];const a=Number($('ocArea').value),w=Number($('ocWaste').value),p=Number($('ocPitch').value);const q=qty(r,a,w);if(!$('ocPitch').value||!Number.isFinite(p)||p<0||p>=90)throw Error('ປ້ອນມຸມລາດ 0–89.9°');let msg=r.model+' · '+r.coverage+'\n'+fmt(q[0])+(q[0]!==q[1]?'–'+fmt(q[1]):'')+' ແຜ່ນ (ລວມເຜື່ອ)';if(p<r.pitchMin||p>r.pitchMax)msg+='\n⚠ ມຸມລາດນອກຊ່ວງແຄັດຕາລັອກ '+r.pitchMin+'–'+r.pitchMax+'°; ຢ່າໃຊ້ສັ່ງຊື້.';
 $('ocCapInputs').hidden=!r.caps;if(r.caps){const c=r.caps;msg+='\nຄອບຊຸດລາວ (ກວດຮຸ່ນ): ສັນ '+runs($('ocRidge').value,c.ridge)+' / ຕະເຂ້ '+runs($('ocHip').value,c.hip)+' / ຂອບ '+runs($('ocVerge').value,c.verge)+' ອັນ; ບໍ່ລວມປາຍ/ຈຸດຕໍ່/ເຜື່ອ.';if(c.pitchMin!=null&&(p<c.pitchMin||p>c.pitchMax))msg+='\n⚠ ຄອບໂຄ້ງຊຸດນີ້ '+c.pitchMin+'–'+c.pitchMax+'°';msg+='\n'+c.source;}
 $('ocCalcResult').textContent=msg;}catch(e){$('ocCalcResult').textContent=e.message||'ກວດຄ່າທີ່ປ້ອນ';}}
function init(){if(!$('srCatalog'))return;
 for(const brand of [...new Set(data.map(x=>x.brand))])$('ocBrand').add(new Option(brand,brand));
 for(const [i,r] of roof.entries())$('ocRoofModel').add(new Option(r.model,String(i)));
 $('ocDataset').textContent=fmt(data.length)+' ລາຍການ · '+fmt(data.filter(x=>hex(x.hex)).length)+' ສີຕົວຢ່າງ · 2026-12-23';
 for(const id of ['ocCategory','ocBrand','ocSearch'])$(id).addEventListener('input',()=>{page=0;render();});
 for(const id of ['ocRoofModel','ocArea','ocWaste','ocPitch','ocRidge','ocHip','ocVerge'])$(id).addEventListener('input',calc);
 $('ocPrev').onclick=()=>{page--;render()};$('ocNext').onclick=()=>{page++;render()};
 $('ocFile').onchange=()=>{const k=selectedPhoto;selectedPhoto=null;if(k&&$('ocFile').files[0])readFile($('ocFile').files[0],k).catch(e=>{$('ocPhotoStatus').textContent=e.message});};
 if(typeof calculateRoofMetrics==='function'){$('ocUseRoof').hidden=false;$('ocUseRoof').onclick=()=>{const m=calculateRoofMetrics();$('ocArea').value=m.slopedArea.toFixed(4);$('ocPitch').value=(Math.min(m.legacyPitchMin??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg)).toFixed(2);if(typeof state!=='undefined')$('ocWaste').value=state.wastagePct;calc();};}
 for(const b of document.querySelectorAll('.oc-jump'))b.onclick=()=>{const section=$('srCatalog');if(typeof switchMobileTab==='function')switchMobileTab('boq');section.open=true;$('ocCategory').value=b.dataset.ocCategory; $('ocBrand').value='';$('ocSearch').value='';page=0;render();section.scrollIntoView({block:'start'});};
 render();calc();refreshBoqPhotos();const tbody=$('boqTableBody');if(tbody)new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('tr')||n.querySelector?.('[data-oc-boq]')))))refreshBoqPhotos();}).observe(tbody,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof globalThis!=='undefined'?globalThis:this);
