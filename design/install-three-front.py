"""Private #24 extension, provisional three-front hip reference. No existing model altered."""
from pathlib import Path
import sys,re
p=Path(sys.argv[1]);root=Path(__file__).parent;s=p.read_text()
assert 'photo_ref24' not in s
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(root/'roof-ref24.js').read_text()
assert '</script' not in code.lower()
s=s.replace('</head>','<script>\n'+code+'\n</script>\n</head>',1)
patch("'photo_ref22','photo_ref23'];","'photo_ref22','photo_ref23','photo_ref24'];")
patch('roofRef22,roofRef23][id-5]','roofRef22,roofRef23,roofRef24][id-5]')
patch('roofRef22Facade,roofRef23Facade][m.photoId-5]','roofRef22Facade,roofRef23Facade,roofRef24Facade][m.photoId-5]')
patch("{roof:'#e5e5df',wall:'#f0eee7',wood:'#d6b48a',trim:'#f9f8f4'}","{roof:'#e5e5df',wall:'#f0eee7',wood:'#d6b48a',trim:'#f9f8f4'},\n {roof:'#555961',wall:'#f1f0ea',wood:'#503421',trim:'#fbfaf7'}")
patch('[209,178,136]][m.photoId-5]','[209,178,136],[80,52,33]][m.photoId-5]')
patch('[25,8,25,25,30,25,30][photoShapeId','[25,8,25,25,30,25,30,27][photoShapeId')
patch('[-.58,.52,.06,-.52,-.58,-.48,.20][metrics.photoId-5]','[-.58,.52,.06,-.52,-.58,-.48,.20,.23][metrics.photoId-5]')
patch('[1.12,1.30,1.39,1.08,1.27,1.04,1.32][metrics.photoId-5]','[1.12,1.30,1.39,1.08,1.27,1.04,1.32,1.24][metrics.photoId-5]')
patch('const shapeNamesLao = {','const shapeNamesLao = {\nphoto_ref24: "17. ປັ້ນຫຍາ 3 ມຸກໜ້າ · Classic (24)",')
# Add distinct model buttons to both shape entry points. No fake photograph asset.
def appendButton(attr,button):
 global s
 m=re.search(r'<button type="button" '+attr+r'="photo_video_hip"[^>]*>.*?</button>',s,re.S)
 assert m is not None and len(re.findall(attr+r'="photo_video_hip"',s))==1
 s=s[:m.end()]+'\n'+button+s[m.end():]
appendButton('data-shape','<button type="button" data-shape="photo_ref24" class="shape-btn p-2 rounded-xl border-2 border-slate-200 bg-slate-50/60 flex flex-col items-center gap-1"><svg class="w-14 h-9" viewBox="0 0 90 56" aria-hidden="true"><path d="M4 30L16 9H75L86 30ZM4 42L15 25L29 42ZM33 49L45 26L58 49ZM62 42L75 25L86 42Z" fill="#576472" stroke="#15283a" stroke-width="1.3"/></svg><span class="text-[11px] font-bold">17. ປັ້ນຫຍາ 3 ມຸກໜ້າ (24)</span></button>')
appendButton('data-qshape','<button type="button" data-qshape="photo_ref24" class="qshape-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-200">17. ປັ້ນຫຍາ 3 ມຸກໜ້າ · Classic</button>')
# The new inferred model has an essential explicit warning. All measurements
# derive from the same geometry, but customer quotation/CSV/PDF blocked.
warn='ແບບ 24 ສົມມຸດຈາກຮູບດ້ານໜ້າ · ມຸກຊ້າຍ / ກາງ / ຂວາ · ຍັງບໍ່ວັດຂະໜາດແຍກແຕ່ລະມຸກ. BOQ ແມ່ນຄ່າຈຳລອງເທົ່ານັ້ນ; ຫ້າມນຳໄປສັ່ງຊື້ ຫຼື ສະເໜີລາຄາໃຫ້ລູກຄ້າ.'
patch('const quickShapeStrip','const quickShapeStrip') if 'const quickShapeStrip' in s else None
patch('<div id="roofCanvasStage">','<div id="srProvisionalThreeFront" hidden style="padding:9px 12px;font-size:12px;font-weight:700;background:#fff0c7;color:#713c0a;line-height:1.55">'+warn+'</div>\n<div id="roofCanvasStage">')
patch('id="estimateNotice"','id="estimateNotice"')  # anchor only; warning appended after existing calculator notices
# Keep UI safe in native and browser; capture actual user export controls.
js='''<script id="srThreeFrontProvisionalUI">
(function(){
 const warn='''+repr(warn)+''',keys=new Set(['salesMake','salesPrint','btnHeaderPrint','btnPrintBOQ','btnExportCSV','rf-make','rf-pdf']);
 const sync=()=>{
 const active=state.shape==='photo_ref24';
 document.getElementById('srProvisionalThreeFront').hidden=!active;
 const n=document.getElementById('estimateNotice');if(active&&n&&!n.textContent.includes(warn))n.textContent+=' '+warn;
 };
 const original=updateAllUI;updateAllUI=function(...args){const result=original.apply(this,args);sync();return result};
 document.addEventListener('click',e=>{if(state.shape!=='photo_ref24')return;const target=e.target.closest('button,a');if(target&&keys.has(target.id)){e.preventDefault();e.stopImmediatePropagation();showToast(warn);}},true);
 sync();
})();
</script>'''
a=s.rindex('</body>');s=s[:a]+js+s[a:]
p.write_text(s)
print('PASS private three-front model 24 installed with distinct Family 17 controls and provisional export guard')
