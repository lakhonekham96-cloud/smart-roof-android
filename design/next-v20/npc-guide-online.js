/* Separate typed questions only; no images, project values, personal data or silent network requests.
   Native/live provider remains NOT CONFIGURED until a protected approved server is available. */
(function(){
'use strict';
const $=id=>document.getElementById(id), mode=$('srTeachMode'),ask=$('srNpcAsk'),question=$('srNpcQuestion'),out=$('srNpcAnswer'),panel=$('srNpcOnline');let n=0;
function offline(){n++;ask.disabled=false;panel.hidden=mode.value!=='online';out.textContent='ອອນລາຍເລືອກໃຊ້ເອງ · ບໍ່ສົ່ງແບບລູກຄ້າ';}
mode.addEventListener('change',offline);
$('srGuideDialog').addEventListener('close',()=>{mode.value='offline';question.value='';offline()});
ask.onclick=async()=>{
 const q=question.value.trim();if(!q||q.length>400){out.textContent='ພິມຄຳຖາມ 1–400 ໂຕອັກສອນ';return}
 if(navigator.onLine===false){out.textContent='ບໍ່ມີສັນຍານ · ໃຊ້ຄູ່ມື Offline ໄດ້';return}
 const id=++n;ask.disabled=true;out.textContent='ກຳລັງກວດການເຊື່ອມຕໍ່…';
 try{
  const status=await fetch('/api/guide/status',{cache:'no-store',credentials:'same-origin'});if(!status.ok)throw Error('not configured');
  const config=await status.json();if(!config.configured||config.freeOnly!==true)throw Error('not configured');
  if(id!==n||mode.value!=='online')return;
  const r=await fetch('/api/guide/text',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,language:'lo',topic:$('srGuideTopic').value}),credentials:'same-origin'});
  if(!r.ok)throw Error('unavailable');const data=await r.json();
  if(id===n&&mode.value==='online')out.textContent=typeof data.answer==='string'?data.answer.slice(0,6000):'ບໍ່ມີຄຳຕອບ';
 }catch(e){if(id===n)out.textContent='ຍັງບໍ່ໄດ້ຢືນຢັນ API ຟຣີ ຫຼື ສັນຍານບໍ່ພ້ອມ. ໃຊ້ຄູ່ມື Offline ໄດ້.'}
 finally{if(id===n)ask.disabled=false}
};
offline();
})();
