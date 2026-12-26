/* Offline question-and-answer matching. Deterministic, local inputs only.
   Questions are generated from selected topic; unsupported requests are not guessed. */
(function(root){
'use strict';
const f=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const A=[
 ['start','config','ເລີ່ມໃຊ້ງານແອັບແນວໃດ?',['ເລີ່ມ','ເລືອກແບບ','start','setup'],()=> 'ເລືອກແບບເຮືອນ, ປ້ອນຂະໜາດລວມຊາຍຄາທີ່ວັດຈິງ, ເລືອກຮຸ່ນກະເບື້ອງ, ເບິ່ງ 3D ແລະກວດ BOQ.'],
 ['size','config','ຂະໜາດໃນແບບລວມຊາຍຄາແລ້ວບໍ?',['ຊາຍຄາ','ຂະໜາດລວມ','eave','roof dimensions'],m=>'ຂະໜາດປັດຈຸບັນ '+f(m?.W)+' × '+f(m?.L)+' m ແມ່ນຂະໜາດລວມຊາຍຄາ. ຢ່າບວກຊາຍຄາຊ້ຳ. ກວດຂະໜາດໜ້າງານກ່ອນສະເໜີລາຄາ.'],
 ['pitch','config','ຄວາມຊັນສຳຄັນແນວໃດ?',['ຊັນ','ອົງສາ','pitch','slope angle'],m=>'ແບບໃນແອັບມີຄວາມຊັນ '+f(m?.thetaDeg,1)+'°. ປ່ຽນຄວາມຊັນຈະປ່ຽນເນື້ອທີ່ລາດ ແລະແນວໂຄງ. ອີງຄູ່ມືຮຸ່ນກະເບື້ອງ.'],
 ['orbit','studio','ໝູນ ຫຼື ຊູມ 3D ແນວໃດ?',['ຊູມ','ໝູນ','3d','zoom','rotate'],()=> 'ລາກໜ້າຈໍເພື່ອໝູນ ແລະໃຊ້ສອງນິ້ວເພື່ອຊູມ. ເລືອກ 3D, ໂຄງຮ່າງ ຫຼື 2D ຈາກປຸ່ມໂໝດດຽວ.'],
 ['edge','studio','ເສັ້ນສີແດງໃຊ້ແນວໃດ?',['ເສັ້ນແດງ','ເສັ້ນສີແດງ','red line','edge'],()=> 'ເປີດເສັ້ນແດງ ແລະແຕະແນວເພື່ອເບິ່ງຄວາມຍາວຫຼືປັບຂະໜາດຕາມແບບ. ກວດການຄິດໄລ່ໃໝ່ຫຼັງປ່ຽນ.'],
 ['npc','studio','NPC ຊ່ວຍຫຍັງໄດ້ແດ່?',['npc','ຜູ້ຊ່ວຍ','ນັກສອນ'],()=> 'ແຕະ NPC ຫຼືໄອຄອນຜູ້ຊ່ວຍເພື່ອເປີດຄູ່ມື, ຄຳຖາມທີ່ແນະນຳ ແລະການອະທິບາຍຄຳນວນຕາມໂໝດ.'],
 ['area','roofcalc','ເນື້ອທີ່ຫຼັງຄາຕອນນີ້ເທົ່າໃດ?',['ເນື້ອທີ່ຫຼັງຄາ','ພື້ນທີ່ຫຼັງຄາ','ກີ່ຕາແມັດ','ຈັກຕາແມັດ','roof area','m²'],m=>'ພື້ນທີ່ລາດຕາມໂມເດວປັດຈຸບັນ = '+f(m?.slopedArea)+' m². ຫຼັງຄາງ່າຍມຸມຊັນເທົ່າກັນໃຊ້ພື້ນທີ່ຮາບ ÷ cos(ອົງສາ); ຊົງປະສົມແຍກຜິວຕາມແບບ.'],
 ['tiles','roofcalc','ກະເບື້ອງຕ້ອງໃຊ້ຈັກແຜ່ນ?',['ກະເບື້ອງ','ຈັກແຜ່ນ','ຈຳນວນແຜ່ນ','tile count','tiles'],m=>'ຕາມແບບປັດຈຸບັນ: '+f(m?.baseMainTiles,0)+' ແຜ່ນພື້ນຖານ + '+f(m?.wastageTiles,0)+' ແຜ່ນເຜື່ອ = '+f(m?.totalMainTiles,0)+' ແຜ່ນຫຼັກ. ຍັງບໍ່ລວມຄອບສັນ ແລະອຸປະກອນ.'],
 ['caps','roofcalc','ຄອບສັນ ແລະ ຕະເຂ້ຄິດແນວໃດ?',['ຄອບສັນ','ຕະເຂ້','ridge cap','hip cap','verge'],m=>'ຄິດຕາມຄວາມຍາວແຍກແນວ ແລະອັດຕາຮຸ່ນສິນຄ້າ. ໃນແບບນີ້ ສັນ '+f(m?.ridgeLength)+' m, ຕະເຂ້ອກ '+f(m?.hipLength)+' m, ຮ່ອງຕະເຂ້ '+f(m?.valleyLength)+' m. ກວດຈຸດຕໍ່ຈິງ.'],
 ['waste','roofcalc','ເຫດໃດຕ້ອງເຜື່ອກະເບື້ອງ?',['ເສດເຜື່ອ','ຄ່າເຜື່ອ','ເຜື່ອ','waste','reserve'],m=>'ເຜື່ອຊິ້ນຕັດແລະແຕກເສຍ; ແອັບຄິດເພີ່ມຕາມຄ່າເຜື່ອທີ່ປ້ອນ. ຕອນນີ້ເພີ່ມ '+f(m?.wastageTiles,0)+' ແຜ່ນ. ຢ່າເຜື່ອຊ້ຳ.'],
 ['profile','framecalc','ໃຊ້ເຫຼັກຂະໜາດໃດ?',['ຂະໜາດເຫຼັກ','ເບີເຫຼັກ','ເຫຼັກກ່ອງ','50×100','50x100','steel profile'],()=> 'ໃຫ້ເລືອກເບີຕາມແບບຈິງ ແລະສະເປັກແຄັດຕາລ໊ອກ. 50×100 mm ແມ່ນຂະໜາດອ້າງອີງເທົ່ານັ້ນ; ຄວາມໜາ ແລະເກຣດແຍກຕາມສະເປັກ.'],
 ['bars','framecalc','ເຫຼັກ 6 m ຕ້ອງໃຊ້ຈັກເສັ້ນ?',['ຈັກເສັ້ນ','ຈຳນວນເສັ້ນ','6 m','6m','6 ແມັດ','stock bars'],()=> 'ເປີດ FRAME LIVE ແລະເລືອກສະເປັກ. ກວດຄວາມຍາວຂອງຊິ້ນແຕ່ລະຊິ້ນ ແລະແຜນຕັດຂອງເຫຼັກ 6 m. ຕົວຢ່າງ 4.2 m ສອງຊິ້ນ ຕ້ອງໃຊ້ 2 ເສັ້ນ 6 m ຖ້າບໍ່ຕໍ່.'],
 ['mass','framecalc','ນ້ຳໜັກເຫຼັກຄິດແນວໃດ?',['ນ້ຳໜັກເຫຼັກ','ນ້ຳຫນັກເຫລັກ','kg/m','steel weight','ນ້ຳໜັກ'],()=> 'ນ້ຳໜັກໃນແບບ = ລວມຄວາມຍາວ (m) × kg/m ຕາມແຄັດຕາລ໊ອກ. ຕົວຢ່າງ 8.4 m × 5.57 kg/m = 46.79 kg. ນ້ຳໜັກຊື້ເຕັມເສັ້ນຄິດແຍກ.'],
 ['truss','framecalc','ໂຄງຖັກດ້ານລຸ່ມໃສ່ຂໍ້ມູນໃດ?',['ໂຄງຖັກ','ຄ້ຳ','ຄານລຸ່ມ','truss','bracing'],()=> 'ໃສ່ໄລຍະຮອງຮັບ, ສູງ, ໄລຍະລວມ, ຈຳນວນຊຸດ ແລະຮູບແບບຄ້ຳຕາມແບບຈິງ. ໂມດູນຈົ່ວແຍກຄານລຸ່ມ, ຄ້ຳຕັ້ງ ແລະສະຫຼຽງ, ບໍ່ນັບແນວເທິງຊ້ຳ.'],
 ['safety','framecalc','ແອັບຢືນຢັນກຳລັງຮັບແຮງໄດ້ບໍ?',['ຮັບແຮງ','ຮັບນ້ຳໜັກ','ແຮງລົມ','ແຜ່ນດິນໄຫວ','load capacity','wind','safe','structural safety'],()=> 'ບໍ່. ໂໝດນີ້ເປັນການຄິດປະລິມານ ແລະນ້ຳໜັກຄົງທີ່ຕາມແບບ. ບໍ່ກວດແຮງລົມ, ແຜ່ນດິນໄຫວ, ກຳລັງຮັບແຮງ ຫຼືຈຸດຕໍ່; ຕ້ອງກວດແບບຈິງກ່ອນກໍ່ສ້າງ.'],
 ['boq','boq','BOQ ຕ້ອງກວດຫຍັງ?',['boq','ລາຍການວັດສະດຸ','ຈຳນວນວັດສະດຸ'],()=> 'ກວດໝວດຫຼັງຄາ, ໄມ້ SHERA, ສີ ແລະໂຄງເຫຼັກແຍກກັນ. ກວດໜ່ວຍ, ຈຳນວນ ແລະລາຄາແຕ່ລະລາຍການ; ຢ່າບວກຊ້ຳ.'],
 ['price','boq','ລາຄາລວມຄິດແນວໃດ?',['ລາຄາລວມ','ລາຄາ','ລາຄາຕໍ່ໜ່ວຍ','price','cost'],()=> 'ຈຳນວນ × ລາຄາຕໍ່ໜ່ວຍ ແລ້ວລວມທຸກລາຍການໃນໝວດດຽວ. ກວດ LAK/THB, ລາຄາທີ່ຂາດ, ສ່ວນຫຼຸດແລະຂົນສົ່ງກ່ອນສະເໜີລູກຄ້າ.'],
 ['missing','boq','ລາຄາ 0 ໝາຍເຖິງຫຍັງ?',['ລາຄາ 0','ລາຄາຂາດ','missing price','zero price'],()=> 'ລາຄາ 0 ອາດໝາຍເຖິງຍັງບໍ່ກຳນົດ ຫຼືໃຫ້ຟຣີ. ກວດກັບລາຄາຈາກຮ້ານ ແລະຢ່າໃຊ້ຍອດທີ່ຂາດ.'],
 ['pdf','quote','ສ້າງໃບສະເໜີລາຄາ PDF ຢູ່ໃສ?',['pdf','ໃບສະເໜີ','ໃບສະເຫນີ','quotation'],()=> 'ເປີດ BOQ → ເອກະສານການຂາຍ → ໃບສະເໜີລາຄາ. ປ້ອນຂໍ້ມູນຄົບ, ກວດຮ່າງ PDF A4 ແລະກົດບັນທຶກ.'],
 ['discount','quote','ສ່ວນຫຼຸດແລະຄ່າສົ່ງກວດແນວໃດ?',['ສ່ວນຫຼຸດ','ຄ່າສົ່ງ','discount','delivery'],()=> 'ກວດສ່ວນຫຼຸດວ່າເປັນ % ຫຼືຈຳນວນເງິນ, ຄ່າຂົນສົ່ງ ແລະສະກຸນເງິນຢູ່ໃນເອກະສານກ່ອນບັນທຶກ.'],
 ['quote-review','quote','ກວດຫຍັງກ່ອນສົ່ງລູກຄ້າ?',['ກ່ອນສົ່ງ','ກວດເອກະສານ','quote review'],()=> 'ກວດຊື່ລູກຄ້າ, ໂຄງການ, ຈຳນວນ, ລາຄາ, ສະກຸນເງິນ, ວັນທີ ແລະຂໍ້ກຳນົດ. ເບິ່ງໜ້າ PDF A4 ທຸກໜ້າ.'],
 ['save','project','ບັນທຶກໂຄງການແນວໃດ?',['ບັນທຶກໂຄງການ','ບັນທຶກ','save','ສຳຮອງ'],()=> 'ຕັ້ງຊື່ໂຄງການ, ກົດບັນທຶກແລະສົ່ງອອກ JSON ໄວ້ຕ່າງຫາກ. ກວດວ່າເປີດຄືນໄດ້ກ່ອນອັບເດດ.'],
 ['restore','project','ເປີດໂຄງການເກົ່າແນວໃດ?',['ເປີດໂຄງການ','ກູ້ຄືນ','json','restore','import'],()=> 'ເປີດໜ້າໂຄງການ ແລະເລືອກກູ້ຈາກ JSON ທີ່ສຳຮອງ. ກວດຂະໜາດ, BOQ ແລະລາຄາຄືນ.'],
 ['offline','project','ໃຊ້ງານອັອຟລາຍໄດ້ບໍ?',['ອັອຟລາຍ','ອອຟລາຍ','offline','ເນັດ','ອອນລາຍ','online'],()=> 'ໂມເດວ, ຄິດໄລ່, ແຄັດຕາລ໊ອກໃນແອັບ ແລະ NPC ຄູ່ມືໃຊ້ Offline ໄດ້. ຖາມ AI ອອນລາຍອາດຕ້ອງມີ API ຟຣີທີ່ກວດຢືນຢັນ.'],
 ['shera-area','sheracalc','ໄມ້ SHERA 200×4000 mm ປົກຄຸມເທົ່າໃດ?',['shera','ໄມ້','ປົກຄຸມໄມ້','200×4000','200x4000'],()=> '0.20 × 4 = 0.80 m² ໜ້າໄມ້ເຕັມ. ຖ້າຊ້ອນ 25 mm, ຕົວຢ່າງເນື້ອທີ່ສຸດທິ = 0.175 × 4 = 0.70 m². ກວດຮຸ່ນແລະໄລຍະຊ້ອນຈາກສະເປັກ.'],
 ['shera-open','sheracalc','ຫັກເນື້ອທີ່ປະຕູ ແລະປ່ອງຢ້ຽມແນວໃດ?',['ປະຕູ','ປ່ອງຢ້ຽມ','ຫັກເນື້ອທີ່','opening'],()=> 'ຄິດເນື້ອທີ່ຝາທັງໝົດ ແລ້ວຫັກພື້ນທີ່ເປີດຕາມຂະໜາດແລະຕຳແໜ່ງຈິງ. ແຜນຕັດໄມ້ຕ້ອງກວດຊິ້ນເຫຼືອ.'],
 ['trim','sheracalc','ໄມ້ບົວແລະໄມ້ຕົບແຕ່ງຄິດແນວໃດ?',['ໄມ້ບົວ','ໄມ້ຕົບແຕ່ງ','trim'],()=> 'ແຍກວັດຄວາມຍາວແຕ່ລະແນວ, ຮຸ່ນໄມ້, ຄວາມຍາວຕໍ່ແຜ່ນ, ເສດຕັດ ແລະລາຄາ. ບໍ່ລວມກັບໄມ້ປູຝາ.'],
 ['paint','paintcalc','ໃຊ້ສີຈັກລິດ?',['ລິດ','ຈັກກະປ໋ອງ','ປະລິມານສີ','paint coverage','paint liters'],()=> 'ເນື້ອທີ່ທາສີ × ຈຳນວນຮອບ ÷ ອັດຕາປົກຄຸມ m²/L. ຕົວຢ່າງ 80 m² × 2 ÷ 10 = 16 L ກ່ອນເຜື່ອ. ກວດສະເປັກແທ້ກ່ອນຊື້.'],
 ['primer','paintcalc','ສີຮອງພື້ນຄິດແຍກບໍ?',['ສີຮອງ','ຮອງພື້ນ','primer'],()=> 'ຄິດແຍກສີຮອງພື້ນ ແລະສີທັບໜ້າ ຕາມອັດຕາປົກຄຸມ ແລະຈຳນວນຮອບຂອງແຕ່ລະລຸ້ນ.'],
 ['swatch','paintcalc','ສີໃນໜ້າຈໍຄືສີຈິງບໍ?',['ລະຫັດສີ','ສີຈິງ','ສີໃນ','toa','color code','swatch'],()=> 'ສີໃນຈໍແມ່ນຄ່າດິຈິຕອນອ້າງອີງ. ກວດຊິບສີຈິງ, ລຸ້ນສີ, ຜິວງານ ແລະແສງຈິງກ່ອນສັ່ງຊື້.']
];
const items=A.map(([id,topic,q,terms,a])=>({id,topic,q,terms,a}));
const norm=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[?？!！.,;:]/g,' ').replace(/\s+/g,' ').trim();
const mapTopic=t=>t==='formulas'?'roofcalc':t;
function suggest(topic){const key=mapTopic(topic);return items.filter(x=>x.topic===key).slice(0,3).map(({id,q})=>({id,q}));}
function reply(id,m){const x=items.find(v=>v.id===id);return x?{ok:true,id:x.id,question:x.q,answer:x.a(m)}:{ok:false};}
function search(q,topic,m){
 const s=norm(q);
 if(!s||s.length>400)return {ok:false,reason:'empty'};
 // Safety phrases always route to limitations, even if steel/profile terms also appear.
 const safety=items.find(x=>x.id==='safety');if(safety.terms.some(t=>s.includes(norm(t))))return reply('safety',m);
 const exact=items.find(x=>norm(x.q)===s);if(exact)return reply(exact.id,m);
 // Material-specific guard before generic count/area terms. Never infer product geometry
 // from roof metrics or substitute the 200 x 4000 reference for other explicit dimensions.
 const explicitShera=/(shera|ເຊີຣ່າ|ເຊີລ່າ|ໄມ້)/iu.test(s);
 const explicitRoof=/(ກະເບື້ອງ|roof tile|tile count|tiles|ຫຼັງຄາ|ຫລັງຄາ|roof area)/iu.test(s);
 const explicitPaint=/(ສີທາ|ທາສີ|ສີຮອງ|paint|primer|ລະຫັດສີ|toa)/iu.test(s);
 const explicitSteel=/(ເຫຼັກ|ເຫລັກ|steel|ໂຄງຖັກ|truss)/iu.test(s);
 const countOrArea=/(ຈັກແຜ່ນ|ຈັກເສັ້ນ|ຈຳນວນ|ປະລິມານ|ປົກຄຸມ|ເນື້ອທີ່|ພື້ນທີ່|ກີ່ຕາແມັດ|ຈັກຕາແມັດ|how many|quantity|count|coverage|area|m²)/iu.test(s);
 const domains=[explicitShera,explicitRoof,explicitPaint,explicitSteel].filter(Boolean).length;
 if(domains>1&&countOrArea)return {ok:true,id:'material-clarify',question:String(q),answer:'ກະລຸນາເລືອກວັດສະດຸໝວດດຽວກ່ອນ: ຫຼັງຄາ, ເຫຼັກ, ໄມ້ SHERA ຫຼື ສີ. ຍອດແຕ່ລະໝວດບໍ່ລວມກັນ.'};
 const sheraDomain=explicitShera||(!domains&&mapTopic(topic)==='sheracalc');
 const raw=String(q).normalize('NFKC').toLowerCase();
 const dimPairs=[...raw.matchAll(/(?<![\d.,])([0-9]+(?:[.,][0-9]+)?)\s*(mm|cm|m|ມມ|ຊມ|ແມັດ)?\s*[×x*]\s*([0-9]+(?:[.,][0-9]+)?)\s*(mm|cm|m|ມມ|ຊມ|ແມັດ)?/giu)];
 const dimensional=dimPairs.length>0;
 const pair=dimPairs[0];
 const vetted=dimPairs.length===1&&pair[1]==='200'&&pair[3]==='4000'&&(!pair[2]||pair[2]==='mm')&&pair[4]==='mm'&&!/[×x*]\s*\d+(?:[.,]\d+)?\s*(?:mm|cm|m)?\s*[×x*]\s*\d+/iu.test(raw);
 if(sheraDomain){
  if(dimensional&&!vetted)return {ok:true,id:'shera-dimensions',question:String(q),answer:'ຂະໜາດທີ່ປ້ອນບໍ່ກົງກັບຕົວຢ່າງໃນຄູ່ມື. ກະລຸນາຢືນຢັນຄວາມກວ້າງໜ້າໄມ້ × ຄວາມຍາວ (ບໍ່ແມ່ນຄວາມໜາ), ເລືອກຮຸ່ນແລະໄລຍະຊ້ອນຈາກແຄັດຕາລ໊ອກ. ຈຶ່ງຄິດເນື້ອທີ່ ຫຼືຈຳນວນແຜ່ນໄດ້.'};
  if(vetted&&!/(ຈັກແຜ່ນ|how many|quantity|count|ຈຳນວນແຜ່ນ)/iu.test(s))return reply('shera-area',m);
  if(/(ປະຕູ|ປ່ອງຢ້ຽມ|opening)/iu.test(s))return reply('shera-open',m);
  if(/(ໄມ້ບົວ|ໄມ້ຕົບແຕ່ງ|trim)/iu.test(s)&&!countOrArea)return reply('trim',m);
  if(explicitShera||countOrArea||dimensional)return {ok:true,id:'shera-quantity',question:String(q),answer:'ເປີດໝວດໄມ້ SHERA ເພື່ອເລືອກຮຸ່ນ, ຂະໜາດ, ເນື້ອທີ່ຝາ, ຊ່ອງເປີດ, ການຊ້ອນ ແລະແຜນຕັດ. ຈຳນວນແຜ່ນໃຊ້ຜົນຄຳນວນ SHERA ແຍກ; ບໍ່ໃຊ້ຍອດກະເບື້ອງຫຼັງຄາ.'};
 }
 const eligible=items.filter(x=>!(x.topic==='roofcalc'&&!explicitRoof&&(explicitSteel||explicitPaint||(['sheracalc','framecalc','paintcalc'].includes(mapTopic(topic))&&countOrArea))));
 const hits=eligible.map(x=>({x,score:Math.max(0,...x.terms.filter(t=>s.includes(norm(t))).map(t=>norm(t).length))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 if(!hits.length)return{ok:false,reason:'unknown'};
 const top=hits.filter(h=>h.score===hits[0].score),same=top.filter(h=>h.x.topic===mapTopic(topic));
 if(top.length===1)return reply(top[0].x.id,m);
 if(same.length===1)return reply(same[0].x.id,m);
 return {ok:false,reason:'ambiguous',choices:top.slice(0,3).map(h=>({id:h.x.id,q:h.x.q}))};
}
const api={suggest,reply,search,count:items.length};root.SmartRoofGuideQuestions=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
