"""Offline SMART ROOF guide. Original vector artwork, no customer/photo data."""
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)

# Compact avatar inspired by a blue polo and gold trim, not a photograph or identity.
avatar='''<svg class="sr-guide-avatar" aria-hidden="true" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
<rect x="1" y="1" width="62" height="62" rx="20" fill="#e8f5fa"/><path fill="#cae8ee" d="M4 40L59 13V50Q59 60 49 61H16Q5 61 4 51Z"/>
<path fill="#132f58" d="M10 57Q12 46 24 43L40 43Q52 46 54 57V60H10Z"/><path fill="#1753c4" d="M12 57Q13 47 25 43L39 43Q51 47 53 57V60H12Z"/>
<path fill="#d99b75" d="M27 37H37V47Q32 51 27 47Z"/><path fill="#243f86" d="M25 43L32 49L28 54L23 46ZM39 43L32 49L36 54L41 46Z"/>
<path fill="none" stroke="#f3c94a" stroke-width="1.5" stroke-linecap="round" d="M23 46L28 53M41 46L36 53M15 55L15 58M49 55L49 58"/>
<path fill="#efb58b" d="M19 21Q15 23 18 29L21 30V22M45 21Q49 23 46 29L43 30V22"/>
<path fill="#f3bd96" d="M20 20Q20 11 32 11Q44 11 44 20V29Q43 41 32 42Q21 41 20 29Z"/>
<path fill="#182637" d="M19 23Q16 16 18 11Q22 6 33 5Q42 5 46 12Q48 16 44 24L42 17Q34 16 25 18L22 23Z"/>
<path fill="#314459" d="M21 12Q26 6 39 9Q29 9 24 15Z"/>
<path stroke="#263744" stroke-width="1.4" stroke-linecap="round" d="M25 25H27M37 25H39"/><path fill="none" stroke="#ae7258" stroke-width="1.2" stroke-linecap="round" d="M30 33Q32 35 34 33M28 37Q32 39 36 37"/>
<path fill="#f3c94a" d="M41 54L44 51L47 54V56H41Z"/><circle cx="32" cy="55" r="1" fill="#f7e19c"/>
</svg>'''
topics={
 'config':('ເລີ່ມອອກແບບ','ເລືອກແບບເຮືອນ ແລະ ຊະນິດກະເບື້ອງ.','ປ້ອນກວ້າງ, ຍາວ, ຊາຍຄາ ແລະ ຄວາມລາດຊັນຕາມການວັດໜ້າງານ.','ແບບຕົວຢ່າງບໍ່ແມ່ນຂະໜາດກໍ່ສ້າງຈິງ.'),
 'studio':('ສຳຫຼວດ 3D','ລາກເພື່ອໝຸນ; ໃຊ້ 2 ນິ້ວເພື່ອຂະຫຍາຍ.','ໃຊ້ປຸ່ມສີຂຽວເລືອກ 3D, ໂຄງຮ່າງ ຫຼື 2D. ກົດຂະໜາດ ຫຼື ເສັ້ນແດງເບິ່ງແຕ່ລະສ່ວນ.','ປ່ຽນສີ, SHERA ແລະແສງໄດ້ໃນແຖບດຽວ; ຮູບ 3D ເປັນພາບຈຳລອງ.'),
 'boq':('ກວດ BOQ','ກວດປະເພດວັດສະດຸ, ຂະໜາດ, ຈຳນວນ ແລະໜ່ວຍ.','ຢືນຢັນລາຄາແຕ່ລະລາຍການ ແລະສະກຸນເງິນ LAK / THB.','ລາຄາ 0 ອາດໝາຍເຖິງຍັງບໍ່ມີລາຄາ. ຢ່ານຳຍອດບໍ່ຄົບໄປສະເໜີລູກຄ້າ.'),
 'quote':('ໃບສະເໜີລາຄາ PDF','ປ້ອນຊື່ບໍລິສັດ, ລູກຄ້າ ແລະເລກທີເອກະສານ.','ກວດຈຳນວນ, ລາຄາ, ສ່ວນຫຼຸດ ແລະຄ່າຂົນສົ່ງກ່ອນຢືນຢັນ.','ກວດຕົວຢ່າງ PDF A4 ກ່ອນບັນທຶກ ຫຼື ສົ່ງ.'),
 'project':('ຈັດການໂຄງການ','ຕັ້ງຊື່ໂຄງການ ແລ້ວກົດບັນທຶກ.','ກົດ JSON ເພື່ອສຳຮອງໂຄງການໄວ້ກ່ອນອັບເດດ.','ເປີດໂຄງການເກົ່າເພື່ອກວດຄືນ; ບໍ່ຄວນລຶບແອັບຖ້າຍັງບໍ່ໄດ້ສຳຮອງ.'),
 'formulas':('ກວດວິທີຄຳນວນ','ເບິ່ງພື້ນທີ່ລາດ, ຈຳນວນແຜ່ນ ແລະຄ່າເຜື່ອ.','ປຽບທຽບກັບການວັດແທກໜ້າງານ ແລະຄູ່ມືຜູ້ຜະລິດ.','ຄ່າປະເມີນບໍ່ແມ່ນການຮັບຮອງດ້ານໂຄງສ້າງ.')
}
import json
def trigger(k):
 label=topics[k][0]
 return f'<button class="sr-guide-chip no-print" type="button" data-sr-guide="{k}" aria-haspopup="dialog">{avatar}<span><b>ROOF GUIDE</b><span>{label}</span></span><span aria-hidden="true" class="sr-guide-arrow">›</span></button>'
# Keep all guide controls out of toolbar/model and existing print output.
for id,k in [('paneConfig','config'),('paneStudio','studio'),('paneBOQ','boq'),('paneFormulas','formulas')]:
 import re
 pat=f'(<(?:aside|section) id="{id}"[^>]*>)'
 s,n=re.subn(pat,lambda m:m[0]+trigger(k),s,count=1)
 assert n==1
# Replace the existing brand container with a clickable 44px home help affordance.
old='''<div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 ring-1 ring-teal-400/50 flex items-center justify-center shadow shrink-0">'''
start=s.index(old); end=s.index('</div>',start)
brand=s[start+len(old):end].strip()
s=s[:start]+f'<button id="srGuideHome" class="sr-guide-home no-print" type="button" data-sr-guide="auto" aria-label="ຜູ້ຊ່ວຍ SMART ROOF" aria-haspopup="dialog">{avatar}<span class="sr-guide-badge">?</span></button>'+s[end+6:]
patch('<div id="projectDrawer" class="hidden bg-slate-800/95 border-t border-slate-700 px-3 sm:px-6 py-3">','<div id="projectDrawer" class="hidden bg-slate-800/95 border-t border-slate-700 px-3 sm:px-6 py-3">'+trigger('project'))
css='''<style id="sr-guide-style">
.sr-guide-avatar{display:block;width:34px;height:34px;flex:0 0 34px}
.sr-guide-home{position:relative;display:grid;place-items:center;flex:0 0 44px;width:44px;height:44px;padding:3px;border:0;border-radius:14px;background:#263a51;cursor:pointer}
.sr-guide-home .sr-guide-avatar{width:36px;height:36px}
.sr-guide-badge{position:absolute;right:0;bottom:0;border-radius:50%;width:16px;height:16px;display:grid;place-items:center;background:#f3cc65;color:#102337;font-size:11px;font-weight:900;border:1px solid #102337}
.sr-guide-chip{box-sizing:border-box;display:flex;align-items:center;gap:9px;width:100%;min-height:46px;max-width:100%;margin:0 0 6px;padding:5px 10px;border:1px solid #bfdbe2;border-radius:12px;background:linear-gradient(115deg,#e9f5f7,#f8fcfd);color:#183b55;text-align:left;cursor:pointer}
.sr-guide-chip>span:nth-child(2){min-width:0;flex:1;line-height:1.35}.sr-guide-chip b{display:block;letter-spacing:.08em;font-size:9px;font-weight:800;color:#0c6473}.sr-guide-chip span span{display:block;font-size:12px;font-weight:700;overflow-wrap:anywhere}.sr-guide-arrow{color:#0c6473;font-size:22px}
#srGuideDialog{width:min(92vw,440px);max-height:88dvh;overflow:auto;padding:0;border:1px solid #b9dde5;border-radius:22px;color:#183b55;background:#f7fbfd;box-shadow:0 24px 70px #0c21365c}
#srGuideDialog::backdrop{background:#10233799}#srGuideDialog[open]{display:block}
.sg-head{display:flex;align-items:center;gap:12px;padding:17px 17px 12px;background:#102337;color:#fff;border-radius:20px 20px 0 0}
.sg-head .sr-guide-avatar{width:66px;height:66px;flex-basis:66px}.sg-head h2{margin:0;font-size:17px;font-weight:800}.sg-head p{font-size:11px;margin:2px 0;color:#b4dce6}
.sg-close{margin-left:auto;flex:0 0 44px;width:44px;height:44px;border:1px solid #537084;border-radius:12px;font-size:21px;color:white;background:#243950;cursor:pointer}
.sg-content{padding:14px 16px 18px}.sg-pick{display:block;width:100%;min-height:44px;border:1px solid #a7c6d4;border-radius:12px;background:#fff;color:#183b55;padding:8px;font-size:13px;font-weight:700}
.sg-content ol{margin:12px 0;padding:0;list-style:none;counter-reset:srstep;display:grid;gap:8px}.sg-content li{counter-increment:srstep;display:flex;gap:9px;align-items:flex-start;font-size:13px;line-height:1.6;background:white;border:1px solid #ddebf0;border-radius:12px;padding:10px}.sg-content li::before{content:counter(srstep);flex:0 0 22px;border-radius:8px;background:#d5edf0;color:#126477;font-weight:800;text-align:center}
.sg-note{font-size:11px;color:#496575;margin:8px 0 0}.sr-guide-home:focus-visible,.sr-guide-chip:focus-visible,.sg-close:focus-visible,.sg-pick:focus-visible{outline:3px solid #16a7ae;outline-offset:2px}
@media print{.sr-guide-chip,.sr-guide-home,#srGuideDialog{display:none!important}}
</style>'''
dlg=f'''<dialog id="srGuideDialog" class="no-print" aria-labelledby="srGuideTitle"><header class="sg-head">{avatar}<div><h2 id="srGuideTitle">ROOF GUIDE</h2><p>ຜູ້ຊ່ວຍ SMART ROOF · Offline</p></div><button id="srGuideClose" type="button" class="sg-close" aria-label="ປິດ">×</button></header><div class="sg-content"><label for="srGuideTopic" style="font-size:11px;font-weight:700">ເລືອກຫົວຂໍ້</label><select id="srGuideTopic" class="sg-pick">{''.join(f'<option value="{k}">{v[0]}</option>' for k,v in topics.items())}</select><ol id="srGuideSteps"></ol><p class="sg-note">ຄູ່ມືໃນແອັບ · ບໍ່ໃຊ້ AI API ຫຼື ອິນເຕີເນັດ</p></div></dialog>'''
js='''<script id="sr-guide-script">
(()=>{const tips=TOPICS;const $=id=>document.getElementById(id);
function initGuide(){
 const dialog=$('srGuideDialog'),pick=$('srGuideTopic'),steps=$('srGuideSteps');
 let opener=null;
 function render(){steps.replaceChildren(...tips[pick.value].slice(1).map(t=>{const li=document.createElement('li');li.textContent=t;return li}));}
 function current(){for(const [id,key] of [['paneStudio','studio'],['paneConfig','config'],['paneBOQ','boq'],['paneFormulas','formulas']]){const el=$(id);if(el&& !el.classList.contains('hidden'))return key;}return 'studio';}
 document.addEventListener('click',ev=>{const b=ev.target.closest('[data-sr-guide]');if(!b)return;opener=b;pick.value=b.dataset.srGuide==='auto'?current():b.dataset.srGuide;render();if(!dialog.open)dialog.showModal();$('srGuideClose').focus();});
 pick.addEventListener('change',render);$('srGuideClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 const quote=$('salesDocuments');if(quote&&!quote.querySelector('[data-sr-guide]'))quote.insertAdjacentHTML('afterbegin',QUOTE);
}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGuide);else initGuide();
})();
</script>'''.replace('TOPICS',json.dumps(topics,ensure_ascii=False)).replace('QUOTE',json.dumps(trigger('quote'),ensure_ascii=False))
pos=s.rfind('</body>'); assert pos>=0; s=s[:pos]+css+dlg+js+s[pos:]
p.write_text(s)
