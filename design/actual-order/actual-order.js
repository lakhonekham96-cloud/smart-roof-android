(function(){
'use strict';
const $=id=>document.getElementById(id), pane=$('paneBOQ');
if(!pane||$('srActualOrder'))return;
const order=document.createElement('details');order.id='srActualOrder';order.className='sr-order';order.hidden=true;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(id,v,step='any',max='1000000000')=>'<input id="'+id+'" type="number" inputmode="decimal" min="0" max="'+max+'" step="'+step+'" placeholder="'+v+'">';
const field=(label,id,html)=>'<label for="'+id+'">'+label+html+'</label>';
const txt=(id,ph)=>'<input id="'+id+'" maxlength="160" placeholder="'+ph+'">';
const areas=[['main','ຫຼັງຄາຫຼັກ'],['left','ມຸກຊ້າຍ'],['center','ມຸກກາງ'],['right','ມຸກຂວາ']];
const accessory=[['ridge','ຄອບສັນຫຼັງຄາ','ແຜ່ນ'],['hip','ຄອບສັນຕະເຂ້ອກ','ແຜ່ນ'],['valley','ຮາງຕະເຂ້ໃນ','ມ.'],['flashing','ແຜ່ນກັນນ້ຳຮອຍຕໍ່','ມ.'],['fix','ສະກູ/ອຸປະກອນຍຶດ','ອັນ'],['foil','ແຜ່ນກັນຄວາມຮ້ອນ','ມ້ວນ']];
order.innerHTML='<summary>📋 ລາຍການກຽມສັ່ງຊື້ຈິງ • CPAC</summary><div class="sr-order-body"><p class="sr-order-info">ແຍກຈາກ BOQ ຈຳລອງ. ຄ່າຈາກ 3D ບໍ່ໄດ້ຕື່ມໃນຄ່າວັດຈິງ. ບັນຊີນີ້ບໍ່ສົ່ງຄຳສັ່ງຊື້ອັດຕະໂນມັດ.</p><p id="srOrderModelRef" class="sr-order-ref"></p>'+
'<h3>1. ຂໍ້ມູນໜ້າວຽກ ແລະ ຜູ້ຂາຍ</h3><div class="sr-order-grid">'+field('ໂປຣເຈັກ','srOrdProject',txt('srOrdProject','ຊື່ໂປຣເຈັກ'))+field('ລູກຄ້າ','srOrdCustomer',txt('srOrdCustomer','ຊື່ລູກຄ້າ'))+field('ຮ້ານ/ຜູ້ຂາຍ','srOrdSupplier',txt('srOrdSupplier','ຮ້ານທີ່ຢືນຢັນ'))+field('ວັນກວດວັດ/ລາຄາ','srOrdDate','<input type="date" id="srOrdDate">')+field('ແຫຼ່ງຄ່າວັດ/ເລກໃບອ້າງອີງ','srOrdSource',txt('srOrdSource','ເລກແບບ / ຊື່ຜູ້ວັດ'))+field('ລຸ້ນ CPAC / ລະຫັດສິນຄ້າ','srOrdSKU',txt('srOrdSKU','ລຸ້ນຈິງ'))+field('ສີ','srOrdColor',txt('srOrdColor','ສີ/ລະຫັດ'))+field('ສະກຸນເງິນ','srOrdCurrency','<select id="srOrdCurrency"><option value="LAK">LAK</option><option value="THB">THB</option></select>')+'</div>'+
'<h3>2. ພື້ນທີ່ວັດຈິງ (ຜິວລາດ ມ² ລວມຊາຍຄາ ບໍ່ນັບຊ້ຳ)</h3><div class="sr-order-grid">'+areas.map(([k,l])=>field(l,'srOrdArea_'+k,num('srOrdArea_'+k,'ມ²','any','100000'))).join('')+field('ຄວາມກວ້າງປົກຄຸມ ຊມ.','srOrdCoverW',num('srOrdCoverW','ຕາມລຸ້ນ','any','100'))+field('ຄວາມຍາວປົກຄຸມ/ໄລຍະແປ ຊມ.','srOrdCoverL',num('srOrdCoverL','ຕາມລຸ້ນ','any','100'))+field('ເຜື່ອເສດ %','srOrdWaste',num('srOrdWaste','0–30','any','30'))+'</div>'+
'<div id="srOrdEstimate" class="sr-order-ref" role="status"></div><button type="button" id="srOrdUseEst">ໃຊ້ຈຳນວນຄຳນວນເປັນຮ່າງ</button>'+
'<h3>3. ຈຳນວນທີ່ຮ້ານ/ຜູ້ວັດຢືນຢັນ</h3><p>ຈຳນວນ 0 ໝາຍວ່າກວດແລ້ວບໍ່ໃຊ້; ຊ່ອງຫວ່າງແມ່ນຍັງບໍ່ຮູ້. ຢ່າໃຊ້ຈຳນວນຄຳນວນແທນແຜນປູຈິງໂດຍບໍ່ກວດ.</p><div class="sr-order-grid">'+field('CPAC ແຜ່ນຫຼັກຢືນຢັນ','srOrdMain',num('srOrdMain','ແຜ່ນ','1','10000000'))+field('ລາຄາ/ແຜ່ນ','srOrdMainPrice',num('srOrdMainPrice','ລາຄາ','.01','100000000000'))+field('ໝາຍເຫດການຢືນຢັນຈຳນວນ','srOrdReason',txt('srOrdReason','ຖ້າຕ່າງຈາກປະເມີນ ລະບຸເຫດຜົນ'))+'</div>'+
'<div class="sr-order-access">'+accessory.map(([k,l,u])=>'<div class="sr-order-row"><strong>'+l+' ('+u+')</strong>'+field('ຈຳນວນ','srOrdQty_'+k,num('srOrdQty_'+k,'0 ຫຼືຄ່າຈິງ',u==='ມ.'?'0.01':'1','10000000'))+field('ລາຄາ/ໜ່ວຍ','srOrdPrice_'+k,num('srOrdPrice_'+k,'ລາຄາ','.01','100000000000'))+'</div>').join('')+'</div>'+
'<h3>4. ລາຍການອື່ນ (ຖ້າມີ)</h3><div id="srOrdExtraRows"></div><button type="button" id="srOrdAdd">+ ເພີ່ມລາຍການວັດສະດຸ</button>'+
'<div class="sr-order-grid">'+field('ຄ່າຂົນສົ່ງ (0 ຖ້າບໍ່ມີ)','srOrdDelivery',num('srOrdDelivery','0 ຫຼືຄ່າຈິງ','.01','100000000000'))+field('ໝາຍເຫດພາສີ/ລາຄາ','srOrdTax',txt('srOrdTax','ລວມ/ບໍ່ລວມພາສີ'))+'</div>'+
'<label class="sr-order-confirm"><input type="checkbox" id="srOrdConfirm"> ຂ້ອຍກວດວັດໜ້າວຽກ, ລຸ້ນ, ຈຳນວນອຸປະກອນ ແລະລາຄາກັບຜູ້ຂາຍແລ້ວ; ເປັນຂໍ້ມູນຂອງໂປຣເຈັກນີ້.</label><div class="sr-order-actions"><button type="button" id="srOrdMake">ກວດ / ສ້າງລາຍການ</button><a id="srOrdPrint" hidden>PDF / ພິມ</a><button type="button" id="srOrdSave">ບັນທຶກຮ່າງ</button><button type="button" id="srOrdRestore">ໂຫຼດຮ່າງ</button><button type="button" id="srOrdClear">ເລີ່ມໃໝ່</button></div><p id="srOrdStatus" role="status"></p><iframe id="srOrdPreview" title="Actual order draft" sandbox hidden></iframe></div>';
pane.prepend(order);
const style=document.createElement('style');style.textContent='.sr-order{background:#fff;border:1px solid #a7ccc7;border-radius:12px;margin:10px 0;color:#123642;overflow:hidden}.sr-order summary{font-weight:800;padding:15px;background:#e5f5ef;color:#125b56;cursor:pointer}.sr-order-body{padding:12px}.sr-order-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px}.sr-order label{display:block;font-size:13px;font-weight:600}.sr-order input:not([type=checkbox]),.sr-order select{display:block;width:100%;max-width:100%;min-width:0;border:1px solid #a9b9c4;border-radius:8px;padding:9px;margin:4px 0;font:inherit;font-size:16px;background:white;color:#123642;box-sizing:border-box}.sr-order h3{font-weight:800;margin:16px 0 8px}.sr-order-info{background:#fff3cf;padding:9px;border-radius:8px;font-size:13px}.sr-order-ref{background:#edf8f5;padding:10px;margin:8px 0;border-radius:8px;overflow-wrap:anywhere}.sr-order-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:8px;border:1px solid #d6e4e8;border-radius:8px;margin:6px 0}.sr-order-row strong{grid-column:1/-1;font-size:13px}.sr-order-confirm{display:flex!important;align-items:flex-start;gap:9px;margin:12px 0;padding:9px;background:#f1f5f9;border-radius:8px}.sr-order-confirm input{margin-top:4px;min-width:18px;height:18px}.sr-order-actions{display:flex;flex-wrap:wrap;gap:7px}.sr-order button,.sr-order a{display:inline-block;background:#126b65;color:white;border-radius:8px;padding:10px 12px;font-weight:700;text-decoration:none}.sr-order button:disabled{opacity:.45}.sr-order [hidden]{display:none!important}.sr-order iframe{width:100%;height:420px;border:1px solid #b4c6ce;border-radius:8px}.sr-order #srOrdStatus{overflow-wrap:anywhere}.sr-order-extra{padding:8px;border:1px solid #d6e4e8;border-radius:8px;margin:6px 0}.sr-order-extra button{background:#7e3434}';document.head.append(style);
const fields=()=>[...order.querySelectorAll('input:not([type=checkbox]),select')];
const value=id=>$(id).value.trim();
function finite(id,min=0,max=1e12,integer=false){
 const raw=value(id),n=Number(raw);if(!raw||!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw Error('ກວດຄ່າ: '+($(id).labels?.[0]?.textContent||id));return n;
}
function required(id){const v=value(id);if(!v)throw Error('ຂໍ້ມູນຍັງບໍ່ຄົບ: '+($(id).labels?.[0]?.textContent||id));return v}
function estimate(){
 const vals=areas.map(([k])=>finite('srOrdArea_'+k,.01,100000)),area=vals.reduce((a,b)=>a+b,0);
 const w=finite('srOrdCoverW',1,100),l=finite('srOrdCoverL',1,100),waste=finite('srOrdWaste',0,30),base=Math.ceil(area/((w*l)/10000)-1e-9),qty=Math.ceil(base*(1+waste/100)-1e-9);
 if(!Number.isSafeInteger(qty)||qty>10000000)throw Error('ຈຳນວນເກີນຂອບເຂດ');return {vals,area,w,l,waste,base,qty};
}
const extras=$('srOrdExtraRows');let next=0,reviewToken='';
function addExtra(v={}){
 if(extras.children.length>=20)return;
 const k=next++,d=document.createElement('div');d.className='sr-order-extra';d.dataset.key=k;
 d.innerHTML='<div class="sr-order-grid">'+field('ຊື່ວັດສະດຸ','srOrdXName_'+k,txt('srOrdXName_'+k,'ຊື່/ລຸ້ນ'))+field('ໜ່ວຍ','srOrdXUnit_'+k,txt('srOrdXUnit_'+k,'ແຜ່ນ / ອັນ / ມ.'))+field('ຈຳນວນ','srOrdXQty_'+k,num('srOrdXQty_'+k,'ຈຳນວນ','any','10000000'))+field('ລາຄາ','srOrdXPrice_'+k,num('srOrdXPrice_'+k,'ລາຄາ','.01','100000000000'))+'</div><button type="button">ລຶບລາຍການ</button>';
 extras.append(d);for(const [id,s] of [['Name',v.name],['Unit',v.unit],['Qty',v.qty],['Price',v.price]])$('srOrdX'+id+'_'+k).value=String(s??'');
 d.querySelector('button').onclick=()=>{d.remove();invalidate()};
 $('srOrdAdd').disabled=extras.children.length>=20;
}
function rawDraft(){return {schema:1,fields:Object.fromEntries(fields().filter(e=>!e.id.startsWith('srOrdX')).map(e=>[e.id,e.value])),extras:[...extras.children].map(d=>{const k=d.dataset.key;return {name:value('srOrdXName_'+k),unit:value('srOrdXUnit_'+k),qty:value('srOrdXQty_'+k),price:value('srOrdXPrice_'+k)}})}}
const sig=()=>JSON.stringify([rawDraft(),state.shape,state.width,state.length,state.pitch,state.eave,$('proName')?.value||'',$('proCustomer')?.value||'']);
function showEstimate(){try{const e=estimate();$('srOrdEstimate').textContent='ພື້ນທີ່ '+e.area.toFixed(2)+' ມ² · ຄ່າປະເມີນ '+e.qty.toLocaleString('en-US')+' ແຜ່ນ (ລວມເຜື່ອ) · ກວດຈຳນວນປູຈິງກັບຮ້ານ';}catch(e){$('srOrdEstimate').textContent='ປ້ອນພື້ນທີ່ວັດຈິງຄົບ 4 ສ່ວນ ແລະສະເປັກປົກຄຸມກ່ອນ';}}
function invalidate(){reviewToken='';$('srOrdConfirm').checked=false;$('srOrdPrint').hidden=true;$('srOrdPreview').hidden=true;window.srActualOrderDocumentHtml='';$('srOrdStatus').textContent='';$('srOrdAdd').disabled=extras.children.length>=20;showEstimate()}
function read(){
 if(state.shape!=='photo_ref24')throw Error('ໃຊ້ສຳລັບແບບ 24');
 const job=required('srOrdProject'),customer=required('srOrdCustomer'),supplier=required('srOrdSupplier'),source=required('srOrdSource'),sku=required('srOrdSKU'),color=required('srOrdColor'),date=required('srOrdDate'),cur=value('srOrdCurrency'),tax=required('srOrdTax');
 if(!['LAK','THB'].includes(cur)||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('ກວດວັນທີ/ສະກຸນເງິນ');
 const est=estimate(),qty=finite('srOrdMain',1,10000000,true),price=finite('srOrdMainPrice',.01,1e11),reason=value('srOrdReason');
 if(qty!==est.qty&&!reason)throw Error('ຈຳນວນຢືນຢັນຕ່າງຄ່າປະເມີນ: ລະບຸເຫດຜົນ');
 const items=[{name:'CPAC '+sku+' · '+color,unit:'ແຜ່ນ',qty,price}];
 for(const [k,name,unit] of accessory){const q=finite('srOrdQty_'+k,0,10000000,unit!=='ມ.');const p=q>0?finite('srOrdPrice_'+k,.01,1e11):0;items.push({name,unit,qty:q,price:p})}
 for(const d of extras.children){const k=d.dataset.key;items.push({name:required('srOrdXName_'+k),unit:required('srOrdXUnit_'+k),qty:finite('srOrdXQty_'+k,.001,10000000),price:finite('srOrdXPrice_'+k,.01,1e11)})}
 const delivery=finite('srOrdDelivery',0,1e11),digits=cur==='LAK'?0:2,factor=10**digits;
 const minor=x=>{const n=Math.round(x*factor);if(!Number.isSafeInteger(n))throw Error('ຍອດເງິນເກີນຂອບເຂດ');return n};
 // Do not silently accept fractional kip or excess currency precision.
 for(const it of items)if(Math.abs(it.price*factor-minor(it.price))>1e-5)throw Error('ກວດຫນ່ວຍລາຄາ '+cur);
 if(Math.abs(delivery*factor-minor(delivery))>1e-5)throw Error('ກວດລາຄາຂົນສົ່ງ');
 for(const it of items){it.minor=minor(it.price*it.qty)}
 const totalMinor=items.reduce((x,a)=>x+a.minor,0)+minor(delivery);if(!Number.isSafeInteger(totalMinor))throw Error('ຍອດລວມເກີນຂອບເຂດ');return {job,customer,supplier,source,sku,color,date,cur,tax,est,items,qty,reason,delivery,totalMinor,factor,digits};
}
function documentFor(o){
 const money=x=>Number(x).toLocaleString('en-US',{minimumFractionDigits:o.digits,maximumFractionDigits:o.digits});
 const rows=o.items.filter(i=>i.qty>0).map((i,j)=>'<tr><td>'+(j+1)+'</td><td>'+esc(i.name)+'</td><td>'+esc(i.qty)+'</td><td>'+esc(i.unit)+'</td><td>'+money(i.price)+'</td><td>'+money(i.minor/o.factor)+'</td></tr>').join('');
 return '<!doctype html><html lang="lo"><meta charset="utf-8"><style>'+ (window.srActualOrderFont?'@font-face{font-family:OrderLao;src:url(data:font/ttf;base64,'+window.srActualOrderFont+') format("truetype");font-display:block}':'')+'@page{size:A4 landscape;margin:12mm}body{font-family:OrderLao,Arial,sans-serif;color:#193a42;font-size:12px;line-height:1.5;margin:14px}h1{font-size:19px;color:#126b65}table{width:100%;border-collapse:collapse}th{background:#e4f1ed;color:#164f4a;print-color-adjust:exact;-webkit-print-color-adjust:exact}td,th{padding:7px;border:1px solid #b7caca;vertical-align:top}td:nth-child(n+3){text-align:right}.note{background:#fff3cf;padding:8px}.sum{font-size:17px;color:#126b65;font-weight:bold;text-align:right}</style><body><h1>ລາຍການກຽມສັ່ງຊື້ CPAC • SMART ROOF</h1><p class="note">ຂໍ້ມູນທີ່ຜູ້ໃຊ້ຢືນຢັນ; ບໍ່ແມ່ນການສົ່ງຄຳສັ່ງຊື້ ຫຼື ການຢືນຢັນສະຕັອກຈາກຮ້ານ.</p><p>ໂປຣເຈັກ: '+esc(o.job)+' | ລູກຄ້າ: '+esc(o.customer)+' | ຜູ້ຂາຍ: '+esc(o.supplier)+' | ວັນກວດ: '+esc(o.date)+'</p><p>ແຫຼ່ງອ້າງອີງ: '+esc(o.source)+' | ລຸ້ນ/ສີ: '+esc(o.sku)+' / '+esc(o.color)+'</p><p>ພື້ນທີ່ຜິວລາດວັດຈິງ '+o.est.area.toFixed(2)+' ມ² (ຫຼັກ '+o.est.vals[0]+' / ຊ້າຍ '+o.est.vals[1]+' / ກາງ '+o.est.vals[2]+' / ຂວາ '+o.est.vals[3]+') · ປົກຄຸມ '+o.est.w+' × '+o.est.l+' ຊມ. · ເຜື່ອ '+o.est.waste+'% · ຄ່າປະເມີນ '+o.est.qty+' ແຜ່ນ · ຈຳນວນຢືນຢັນ '+o.qty+' ແຜ່ນ.</p>'+(o.reason?'<p>ໝາຍເຫດຈຳນວນ: '+esc(o.reason)+'</p>':'')+'<table><thead><tr><th>#</th><th>ວັດສະດຸ</th><th>ຈຳນວນ</th><th>ໜ່ວຍ</th><th>ລາຄາ/ໜ່ວຍ '+o.cur+'</th><th>ລວມ '+o.cur+'</th></tr></thead><tbody>'+rows+'</tbody></table><p>ລາຍການຈຳນວນ 0 ຖືວ່າຜູ້ໃຊ້ກວດແລ້ວບໍ່ຕ້ອງສັ່ງ.</p><p>ຂົນສົ່ງ '+money(o.delivery)+' '+o.cur+' · ພາສີ/ລາຄາ: '+esc(o.tax)+'</p><p class="sum">ລວມ '+money(o.totalMinor/o.factor)+' '+o.cur+'</p><p>ຜູ້ກວດ/ອະນຸມັດ: ____________________ ຜູ້ຂາຍຢືນຢັນ: ____________________</p></body></html>';
}
function preview(){
 try{const o=read();if(!$('srOrdConfirm').checked||reviewToken!==sig())throw Error('ຕ້ອງຢືນຢັນການກວດວັດ ແລະລາຄາກ່ອນ');const html=documentFor(o);window.srActualOrderDocumentHtml=html;$('srOrdPreview').srcdoc=html;$('srOrdPreview').hidden=false;$('srOrdPrint').href='/sales-print?kind=order&wide=1';$('srOrdPrint').hidden=false;$('srOrdStatus').textContent='ລາຍການກຽມສັ່ງຊື້ · ລວມ '+(o.totalMinor/o.factor).toLocaleString('en-US',{maximumFractionDigits:o.digits})+' '+o.cur;return true;}
 catch(e){window.srActualOrderDocumentHtml='';$('srOrdPreview').hidden=true;$('srOrdPrint').hidden=true;$('srOrdStatus').textContent=e.message;return false}
}
order.addEventListener('input',e=>{if(e.target!==$('srOrdConfirm'))invalidate()});
order.addEventListener('change',e=>{if(e.target!==$('srOrdConfirm'))invalidate()});
$('srOrdConfirm').onchange=()=>{reviewToken='';if($('srOrdConfirm').checked){try{read();reviewToken=sig()}catch(e){$('srOrdConfirm').checked=false;$('srOrdStatus').textContent=e.message}}else{$('srOrdPrint').hidden=true;$('srOrdPreview').hidden=true;window.srActualOrderDocumentHtml='';}};
$('srOrdMake').onclick=preview;$('srOrdPrint').onclick=e=>{if(!preview())e.preventDefault()};
$('srOrdAdd').onclick=()=>{addExtra();invalidate()};
$('srOrdUseEst').onclick=()=>{try{$('srOrdMain').value=String(estimate().qty);invalidate();$('srOrdStatus').textContent='ຈຳນວນປະເມີນເທົ່ານັ້ນ · ກວດກັບຮ້ານກ່ອນຢືນຢັນ'}catch(e){$('srOrdStatus').textContent=e.message}};
const key='sr.actual.order.draft.v1';
$('srOrdSave').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(rawDraft()));$('srOrdStatus').textContent='ບັນທຶກສະບັບຮ່າງໃນເຄື່ອງ · ຕ້ອງຢືນຢັນຄືນກ່ອນພິມ'}catch(e){$('srOrdStatus').textContent='ບັນທຶກບໍ່ສຳເລັດ'}};
function clear(){for(const f of fields())f.value=f.tagName==='SELECT'?'LAK':'';extras.replaceChildren();next=0;invalidate()}
$('srOrdRestore').onclick=()=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');if(!v||v.schema!==1)throw Error('ບໍ່ພົບຮ່າງ');if(fields().some(f=>f.tagName!=='SELECT'&&f.value)&&!confirm('ໂຫຼດຮ່າງເກົ່າແທນຂໍ້ມູນທີ່ກຳລັງປ້ອນບໍ?'))return;clear();for(const f of fields())if(Object.hasOwn(v.fields||{},f.id))f.value=String(v.fields[f.id]).slice(0,160);for(const x of (v.extras||[]).slice(0,20))addExtra(x);invalidate();$('srOrdStatus').textContent='ໂຫຼດຮ່າງ '+value('srOrdProject')+' · ກວດແລະຢືນຢັນຄືນ'}catch(e){$('srOrdStatus').textContent=e.message}};
$('srOrdClear').onclick=()=>{if(confirm('ລ້າງແບບຟອມປັດຈຸບັນ? ຮ່າງທີ່ບັນທຶກໄວ້ຍັງຄົງຢູ່.'))clear()};
function sync(){const active=state.shape==='photo_ref24';order.hidden=!active;if(!active){if(reviewToken)invalidate();return;}const m=calculateRoofMetrics();$('srOrderModelRef').textContent='ແບບຈຳລອງເທົ່ານັ້ນ: '+m.totalX.toFixed(2)+' × '+m.totalZ.toFixed(2)+' ມ. · ພື້ນທີ່ '+m.slopedArea.toFixed(2)+' ມ² · '+m.totalMainTiles+' ແຜ່ນ (ຕາມເງື່ອນໄຂແອັບ)';if(reviewToken&&reviewToken!==sig())invalidate();}
for(const id of ['proName','proCustomer'])$(id)?.addEventListener('input',()=>{if(reviewToken&&reviewToken!==sig())invalidate()});
const prior=updateAllUI;updateAllUI=function(...args){const x=prior.apply(this,args);sync();return x};sync();showEstimate();
})();
