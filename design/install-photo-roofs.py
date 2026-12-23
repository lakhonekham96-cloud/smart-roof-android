"""Install photo-inspired roof shapes into existing 3D and 2D studio and selectors."""
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'project/app/src/main/assets/index.html')
s=p.read_text()
root=Path(__file__).parent
engine=(root/'photo-roof-models.js').read_text()
adapter=(root/'photo-roof-primary.js').read_text()
def patch(old,new):
 global s
 assert s.count(old)==1, (old,s.count(old))
 s=s.replace(old,new,1)
assert 'SmartRoofPhotoModels' not in s
names=[('photo_double_gable','12. ຈົ່ວຄູ່ມຸກໜ້າ'),('photo_nordic_gable','13. ຈົ່ວສອງທິດ Nordic'),('photo_shed_canopy','14. ເພີງ + ກັນສາດ'),('photo_video_modern','15. ໂມເດີນ 3 ນອນ 2 ນ້ຳ'),('photo_video_hip','16. ປັ້ນຫຍາຊ້ອນມຸກ ໂມເດີນ')]
paths=['M12 36L45 8L78 36H12ZM7 40L29 22L51 40H7Z','M8 34L24 15H52L67 34ZM44 36L65 10L84 36Z','M8 17L80 7V14L8 24ZM12 39L75 30V36L12 45Z','M8 10H38V16H8ZM38 17H82V23H38ZM38 32H82V38H38ZM11 18H34V46H11Z','M6 32L25 11H65L85 32ZM18 41L39 21L61 41ZM52 41L68 24L84 41Z']
markup=''.join(f'<button type="button" data-shape="{k}" class="shape-btn p-2 rounded-xl border-2 border-slate-200 bg-slate-50/60 flex flex-col items-center gap-1"><svg class="w-14 h-9" viewBox="0 0 90 56"><path d="{v}" fill="#526779" stroke="#17283a" stroke-width="1.3"/></svg><span class="text-[11px] font-bold">{n}</span></button>\n' for (k,n),v in zip(names,paths))
a=s.index('<!-- Card 2: Realistic 3D Color')
b=s.rfind('            </button>',0,a)+len('            </button>')
assert b>0
s=s[:b]+'\n'+markup+s[b:]
a=s.index('id="quickShapeStrip"')
b=s.index('</div>',a)
s=s[:b]+''.join(f'<button type="button" data-qshape="{k}" class="qshape-btn shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-200">{n}</button>\n' for k,n in names)+s[b:]
patch('const shapeNamesLao = {','const shapeNamesLao = {\n'+''.join(f"{k}: '{n}',\n" for k,n in names))
patch('function calculateRoofMetrics() {',adapter+'\nfunction calculateRoofMetrics() {')
# calculation remains in existing engine, with exact area and edges of the new model planes.
patch("if (state.shape === 'thai_porch_hip') {\nconst a = totalZ", """const photoId=photoShapeId(state.shape);
const photoGeometry=photoRoofGeometry(state.shape,totalX,totalZ,thetaDeg,effEave);
if(photoGeometry){
 const g=photoGeometry.m;
 effectivePlanArea=g.projectedArea;
 slopeFactor=g.slopedArea/g.projectedArea;
 roofHeight=Math.max(...photoGeometry.faces.flat().map(p=>p[1]))-3.24;
 ridgeLength=g.ridgeLength;hipLength=g.hipLength;valleyLength=g.valleyLength;vergeLength=g.vergeLength;
 apexJunctionCount=0; // actual end fittings depend on the selected system
}else if (state.shape === 'thai_porch_hip') {
const a = totalZ""")
patch('W, L, E: effEave, thetaDeg, tanT,','W, L, E: effEave, thetaDeg, tanT, photoId, photoGeometry,')
patch('const centerY = (3.24 + metrics.roofHeight) * 0.46;','const centerY = (3.24 + metrics.roofHeight) * 0.46;')
patch('metrics.totalZ * 0.56, (3.24','(metrics.totalZ+(metrics.photoGeometry?2:0)) * 0.56, (3.24')
# reuse existing THREE scene, orbit controls, colors, plan canvas and disposal.
patch('const houseX = m.houseX;\n        const houseZ = m.houseZ;',"""if(m.photoGeometry){photoRoofThree(m,isWire,colorObj,wallObj,woodObj);return;}
        const houseX = m.houseX;
        const houseZ = m.houseZ;""")
patch("const pad = 48;\n      const availW", """if(m.photoGeometry){photoRoofPlan(m,ctx,cw,ch,colorObj.hex);return;}
      const pad = 48;
      const availW""")
# Existing shape selection applies pitch preset after its normal switch.
patch("document.getElementById('inputEave').value = state.eave;\n      document.getElementById('inputPitchRange')", """if(photoShapeId(shapeKey)>=0){state.pitch=shapeKey==='photo_video_hip'?25:shapeKey==='photo_video_modern'?8:shapeKey==='photo_shed_canopy'?12:30;}
      document.getElementById('inputEave').value = state.eave;
      document.getElementById('inputPitchRange')""")
# Make assumption and incomplete takeoff visible; never auto-apply a manual accessory BOM.
patch("const isCpac = state.tileSystem === 'cpac';\n      const currUnit", """if(m.photoGeometry)document.getElementById('estimateNotice').textContent+=' ແບບໃໝ່: ມຸກຍາວສົມມຸດ 2 m, ຄວາມຊັນມຸກ '+m.photoGeometry.porchPitch+'°. ຄ່າປະເມີນຈາກຮູບ; ບໍ່ລວມຮອຍຕໍ່/ຮາງນ້ຳ/ອຸປະກອນພິເສດ; ກວດວັດສະດຸແລະແບບຈິງກ່ອນສັ່ງ.';
      const isCpac = state.tileSystem === 'cpac';
      const currUnit""")
patch('if (m.thetaDeg < minPitch) {','if (Math.min(m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg) < minPitch) {')
# old formula regression already runs before this adapter is installed.
assert '</script' not in engine.lower() and '</script' not in adapter.lower()
assert '</head>' in s
s=s.replace('</head>','<script>'+engine+'</script>\n</head>',1)
p.write_text(s)
