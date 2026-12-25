/* Offline tool finder. It routes to existing controls, never changes prices or model calculations. */
(function(){
"use strict";
const $=id=>document.getElementById(id),dialog=$('srToolFinder'),query=$('srToolQuery'),result=$('srToolResults');
const icon={
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
 ruler:'<path d="m3 15 12-12 6 6L9 21zM8 10l3 3m1-7 3 3m-11 5 3 3"/>',
 edge:'<path d="m3 19 7-14 11 14H3zm7-14 3 14"/>',
 frame:'<path d="m2 20 10-16 10 16H2zm4-6h12M9 9l6 11m0-11-6 11"/>',
 door:'<path d="M5 21V4h14v17M5 21l10-3V2L5 4m6 9h.1"/>',
 leaf:'<path d="M20 4C9 3 3 9 3 16c0 3 2 5 5 5 7 0 13-6 12-17zM5 19 17 7"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.3-3.5 1.5 1.5 0 0 1 1-2.5H18a3 3 0 0 0 3-3c0-5-4-9-9-9zm-4 8h.01M10 7h.01M15 7h.01M17 11h.01"/>',
 paint:'<path d="M4 5h12v7H4zM16 8h4v6h-8v7m-2 0h4"/>',
 wood:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M8 4v5m-2 6v5m9-11v6"/>',
 files:'<path d="M3 5h7l2 3h9v13H3zM7 13h10m-10 4h7"/>',
 list:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h8"/>',
 book:'<path d="M3 4h7c2 0 2 2 2 2s0-2 2-2h7v15h-7c-2 0-2 2-2 2s0-2-2-2H3zM12 6v15"/>',
 pdf:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 3h6"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 5h.1m4 0h.1m4 0h.1m-8 4h.1m4 0h.1m4 0h.1"/>',
 sliders:'<path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3" fill="white"/><circle cx="16" cy="17" r="3" fill="white"/>'
};
const svg=k=>'<svg aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewBox="0 0 24 24">'+icon[k]+'</svg>';
const iconMap={roofDimToggle:'ruler',roofEdgeToggle:'edge','rf-open':'frame',videoHouseInteriorToggle:'door',roofLandscapeToggle:'leaf',photoLookToggle:'palette'};
for(const [id,k] of Object.entries(iconMap)){const el=$(id);if(el){const src=svg(k).replace('aria-hidden="true" focusable="false"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#000');el.style.setProperty('--rt-icon','url("data:image/svg+xml,'+encodeURIComponent(src)+'")')}}
const groups=[
 {label:'3D · ວັດແທກ',color:'#155f73',bg:'#dff4f7',items:[
 ['models','cube','ແບບເຮືອນ 3D','ຮູບຊົງ · Model','3d model house roof ແບບເຮືອນ','studio','quickShapeStrip'],
 ['mode','cube','ມຸມມອງ','3D · Hologram · 2D','view 2d hologram wireframe ໂຄງຮ່າງ','studio','roofViewSelect'],
 ['dimensions','ruler','ຂະໜາດ','ເຮືອນ · ຫຼັງຄາ','dimension measure width length ວັດແທກ','studio','roofDimPanel'],
 ['edge','edge','ເສັ້ນແດງ','ຄຳນວນແຍກສ່ວນ','edge red ແນວສັນ ຕະເຂ້','studio','roofParts'],
 ['frame','frame','ໂຄງຫຼັງຄາ','ເຫຼັກ · FRAME LIVE','steel frame ແປ ຈັນທັນ ໂຄງເຫຼັກ','studio','rf-panel']
 ]},
 {label:'ວັດສະດຸ · ຕົບແຕ່ງ',color:'#704197',bg:'#f0e8fb',items:[
 ['style','palette','ຕົບແຕ່ງ 3D','ສີ · SHERA · ແສງ','style landscape colors shera ທິວທັດ','studio','roofStyleTools'],
 ['paint','paint','ປ່ຽນສີເຮືອນ','ຮູບພາບ · ລົບສິ່ງກີດຂວາງ','paint photo ai repaint ສີເຮືອນ','config','ppStudio'],
 ['shera','wood','SMART SHERA','ຄິດໄລ່ໄມ້','wood plank shera ໄມ້ບົວ ໄມ້ຝາ','studio','roofSheraCalc'],
 ['catalog','book','Catalog Offline','ສະເປັກ · ວັດສະດຸ','catalog toa cpac beger denzo u90 ແຄັດຕາລ໊ອກ','boq','srCatalog']
 ]},
 {label:'ລາຄາ · ໂຄງການ',color:'#985d13',bg:'#fff0d6',items:[
 ['config','sliders','ຕັ້ງຄ່າຂະໜາດ','ຄວາມຊັນ · ຊາຍຄາ','width length pitch eave config ກວ້າງ ຍາວ','config','inputWidth'],
 ['boq','list','BOQ','ຫຼັງຄາ · SHERA · ສີ','boq bill materials ລາຍການວັດສະດຸ','boq','boqTableBody'],
 ['quote','pdf','ໃບສະເໜີລາຄາ PDF','ກວດເບິ່ງ · ພິມ','pdf quote invoice ລາຄາ ເອກະສານ','boq','salesDocuments'],
 ['projects','files','ໂຄງການ','ບັນທຶກ · ນຳເຂົ້າ JSON','save load backup project json ບັນທຶກ','none','projectDrawer'],
 ['formula','calc','ສູດຄິດໄລ່','ລາຍລະອຽດ','formula calculator ສູດ','formulas','paneFormulas']
 ]}
];
const items=groups.flatMap(g=>g.items);
let opener=null,timer=null;
const searchKey=value=>value.normalize('NFC').replace(/[\u200B\uFEFF]/g,'').toLocaleLowerCase();
function render(){const terms=searchKey(query.value).trim().split(/\s+/).filter(Boolean);result.replaceChildren();let count=0;
 for(const group of groups){const matches=group.items.filter(item=>terms.every(t=>searchKey(item.slice(2,5).join(' ')).includes(t)));if(!matches.length)continue;
  const heading=document.createElement('h3');heading.className='sr-finder-group';heading.textContent=group.label;result.append(heading);
  const cards=document.createElement('div');cards.className='sr-finder-cards';
  for(const item of matches){const b=document.createElement('button');b.type='button';b.className='sr-tool-card';b.dataset.tool=item[0];b.style.setProperty('--sr-color',group.color);b.style.setProperty('--sr-bg',group.bg);b.innerHTML=svg(item[1])+'<span><b>'+item[2]+'</b><small>'+item[3]+'</small></span>';cards.append(b);count++}result.append(cards)
 }
 if(!count){const p=document.createElement('p');p.className='sr-finder-empty';p.textContent='ບໍ່ພົບ · ລອງຄຳວ່າ 3D, BOQ, ສີ, SHERA';result.append(p)}
 $('srToolCount').textContent=count+' ເຄື່ອງມື';
}
function open(trigger){opener=trigger;query.value='';render();dialog.showModal();$('srToolClose').focus({preventScroll:true})}
function go(item){if(!item)return;const [key,,,,,tab,targetId]=item;dialog.close();if(timer)clearTimeout(timer);
 if(tab!=='none'&&matchMedia('(max-width: 767px)').matches&&typeof switchMobileTab==='function')switchMobileTab(tab);
 const target=$(targetId);if(!target)return;
 if(key==='dimensions'&&!roofDimsOn)toggleRoofDimensions();
 if(key==='edge'&&!roofEdgeOn)setRoofEdgeMode(true);
 if(key==='projects'&&target.classList.contains('hidden'))$('btnToggleProjectBar').click();
 if(key==='frame'){target.open=true;SmartRoofFrameUI.sync(calculateRoofMetrics())}
 if(target.tagName==='DETAILS')target.open=true;
 // Allow the existing mobile selector's smooth scroll to finish before jumping.
 timer=setTimeout(()=>{target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});target.classList.add('sr-tool-spotlight');setTimeout(()=>target.classList.remove('sr-tool-spotlight'),950)},360);
}
document.addEventListener('click',e=>{const trigger=e.target.closest('.sr-find-trigger');if(trigger){e.preventDefault();open(trigger)}});
$('srToolClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true})});
query.addEventListener('input',render);result.addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b)go(items.find(x=>x[0]===b.dataset.tool))});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
function syncNav(){document.querySelectorAll('[data-mobtab]').forEach(b=>{if(b.dataset.mobtab===state.activeMobileTab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
syncNav();const frame=$('rf-panel'),frameButton=$('rf-open');const syncFrame=()=>frameButton.setAttribute('aria-expanded',String(frame.open));frame.addEventListener('toggle',syncFrame);syncFrame();window.SmartRoofToolFinder={syncNav,open:()=>open($('srToolFinderNav')),items:items.map(x=>({key:x[0],target:x[6]}))};
})();
