from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a));s=s.replace(a,b,1)
once('<option value="formulas">ກວດວິທີຄຳນວນ</option>', '<option value="formulas">ກວດວິທີຄຳນວນ</option><option value="roofcalc">ຄຳນວນກະເບື້ອງ</option><option value="framecalc">ຄຳນວນໂຄງເຫຼັກ</option><option value="sheracalc">ຄຳນວນໄມ້ SHERA</option><option value="paintcalc">ຄຳນວນປະລິມານສີ</option>')
once('<ol id="srGuideSteps"></ol>', '''<ol id="srGuideSteps"></ol><div id="srNpcWorked" hidden style="border:1px solid #8ac2c1;background:#e4f6f3;border-radius:10px;padding:8px;margin:7px 0;font-size:12px;line-height:1.5"></div><label for="srTeachMode" style="font-size:12px;font-weight:700">ໂໝດຜູ້ຊ່ວຍ</label><select id="srTeachMode" class="sg-pick"><option value="offline">Offline · ຄູ່ມືທັນທີ</option><option value="online">Online · ຖາມ AI ເພີ່ມ</option></select><div id="srNpcOnline" hidden style="background:white;padding:8px;border:1px solid #bfd3da;border-radius:10px"><p style="font-size:11px">ພິມສະເພາະຄຳຖາມທົ່ວໄປ. ບໍ່ສົ່ງຮູບ, ລາຄາ ຫຼື ຂໍ້ມູນລູກຄ້າ; ຕ້ອງມີ API ຟຣີທີ່ກວດແລ້ວ.</p><textarea id="srNpcQuestion" maxlength="400" rows="2" style="width:100%;border:1px solid #b9ccd5;border-radius:8px;padding:7px" placeholder="ຖາມວິທີນຳໃຊ້..."></textarea><button id="srNpcAsk" type="button" class="sr-guide-chip">ຖາມ AI ອອນລາຍ</button><div id="srNpcAnswer" role="status" style="white-space:pre-wrap;font-size:12px;margin-top:5px"></div></div>''')
once('<script id="sr-guide-script">','<script>'+ (d/'npc-guide-teacher.js').read_text() +'</script><script id="sr-guide-script">')
once("function render(){steps.replaceChildren(...tips[pick.value].slice(1).map(t=>{const li=document.createElement('li');li.textContent=t;return li}));}", """function render(){Object.assign(tips,window.SmartRoofTeacher.topics);const list=tips[pick.value]||tips.studio;steps.replaceChildren(...list.slice(1).map(t=>{const li=document.createElement('li');li.textContent=t;return li}));const details=window.SmartRoofTeacher.details(pick.value),box=$('srNpcWorked');box.hidden=!details.length;box.replaceChildren(...details.map((v,i)=>{const el=document.createElement(i===0?'b':'div');el.textContent=v;return el}));}""")
i=s.rindex('</body>');s=s[:i]+'<script>'+(d/'npc-guide-online.js').read_text()+'</script>'+s[i:]
p.write_text(s)
