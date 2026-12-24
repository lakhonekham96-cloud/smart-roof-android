"""Add five independent original procedural reference houses after existing features."""
from pathlib import Path
import sys
root=Path(__file__).parent;p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b,count=1):
 global s
 assert s.count(a)==count,(a,s.count(a))
 s=s.replace(a,b)
spec=[
 ('photo_ref17','10. ປັ້ນຫຍາມຸກດຽວ · ແບບໃໝ່','M5 33L25 10H65L85 33ZM12 41L31 21L58 41Z',25),
 ('photo_ref18','11. ເພີງ + ບ່ອນຈອດລົດ · ແບບໃໝ່','M8 19L82 7V14L8 26ZM8 39L82 28V35L8 46Z',8),
 ('photo_ref19','2. ປັ້ນຫຍາລະບຽງກວ້າງ · ແບບໃໝ່','M6 36L34 10H56L84 36Z',25),
 ('photo_ref20','9. ປັ້ນຫຍາຕົວ L · ສອງຊັ້ນ','M5 27L25 8H65L85 27ZM12 35L29 17L55 35ZM18 36V50H74V36',25),
 ('photo_ref21','1. ຈົ່ວບ້ານສວນ · ແບບໃໝ່','M5 34L45 8L85 34ZM14 36V48H76V36',30)]
# Inject geometry globals in head and render functions in existing application script.
code='\n'.join((root/f).read_text() for f in ['roof-ref-kit.js']+[f'roof-ref{i}.js' for i in range(17,22)])
assert '</script' not in code.lower()
s=s.replace('</head>','<script>\n'+code+'\n</script>\n</head>',1)
render=(root/'roof-ref-render.js').read_text();assert '</script' not in render.lower()
patch('function photoRoofThree(m,wire,colorObj,wallObj,woodObj){',render+'\nfunction photoRoofThree(m,wire,colorObj,wallObj,woodObj){\n if(m.photoId>=5){referenceRoofThree(m,wire,colorObj,wallObj,woodObj);return;}')
old="const PHOTO_SHAPES=['photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip'];"
patch(old,old[:-2]+','+','.join(repr(x[0]) for x in spec)+'];')
patch(' if(id<0)return null;\n const porchPitch='," if(id<0)return null;\n if(id>=5){const g=[roofRef17,roofRef18,roofRef19,roofRef20,roofRef21][id-5](w,d,pitch,eave,SmartRoofReferenceKit);return {...g,porchPitch:g.porchPitch??pitch,totalFootprint:true};}\n const porchPitch=")
# Keep old photo presets unchanged; new reference palette independent.
patch("const enabled=state.shape==='photo_video_hip'?videoHipReference:state.shape==='photo_video_modern'?videoHouseReference:photoLookEnabled;","const enabled=photoShapeId(state.shape)>=5?fiveReferenceLook:state.shape==='photo_video_hip'?videoHipReference:state.shape==='photo_video_modern'?videoHouseReference:photoLookEnabled;")
patch("if(state.shape==='photo_video_hip')videoHipReference=!videoHipReference;else if(state.shape==='photo_video_modern')videoHouseReference=!videoHouseReference;else photoLookEnabled=!photoLookEnabled;","if(photoShapeId(state.shape)>=5)fiveReferenceLook=!fiveReferenceLook;else if(state.shape==='photo_video_hip')videoHipReference=!videoHipReference;else if(state.shape==='photo_video_modern')videoHouseReference=!videoHouseReference;else photoLookEnabled=!photoLookEnabled;")
# Keep sixteen visible roof families. New references are selectable versions
# under five matching existing categories. A saved old shape key is unchanged.
families={'thai_porch_hip':'photo_ref17','modern_2shed':'photo_ref18','hip':'photo_ref19','l_hip_porch':'photo_ref20','gable':'photo_ref21'}
import json
groupJS=f"""const roofReferenceFamilies=Object.freeze({json.dumps(families)});
function roofShapeFamily(shape){{return Object.keys(roofReferenceFamilies).find(k=>roofReferenceFamilies[k]===shape)||shape}}
function selectRoofFamily(shape){{selectRoofShape(roofReferenceFamilies[shape]||shape)}}
function selectRoofReferenceVersion(shape){{
 const family=roofShapeFamily(state.shape);if(shape!==family&&shape!==roofReferenceFamilies[family])return;
 // Version switch preserves all user-entered inputs, pitch, paint and prices.
 // Old saved projects retain their actual stored shape and inputs.
 videoHouseInterior=false;state.shape=shape;camOrbit.preset='hero';updateAllUI();showToast('ເລືອກແບບ: '+shapeNamesLao[shape]);
}}
function syncRoofReferenceVersion(){{
 const row=document.getElementById('roofReferenceVersion'),select=document.getElementById('roofReferenceSelect'),family=roofShapeFamily(state.shape),variant=roofReferenceFamilies[family];
 if(!row||!select)return;row.hidden=!variant;if(!variant)return;
 if(select.dataset.family!==family){{select.replaceChildren();for(const [key,label] of [[variant,'ແບບໃໝ່ຕາມຮູບ'],[family,'ແບບເກົ່າ']]){{const o=document.createElement('option');o.value=key;o.textContent=label;select.append(o)}}select.dataset.family=family;}}
 select.value=state.shape;
}}
"""
patch("function selectRoofShape(shapeKey) {",groupJS+"\nfunction selectRoofShape(shapeKey) {")
patch("            <!-- 3D / 2D Interactive Viewport -->",'<div id="roofReferenceVersion" hidden style="background:#142234;color:#dcebef;padding:6px 10px;display:flex;align-items:center;gap:8px;font-size:12px"><label for="roofReferenceSelect" style="flex:0 0 auto;font-weight:700">ແບບເຮືອນ</label><select id="roofReferenceSelect" onchange="selectRoofReferenceVersion(this.value)" style="min-width:0;flex:1;color:#f1f5f9;background:#20404d;border:1px solid #526c7b;border-radius:9px;padding:6px 8px;min-height:40px"></select></div><style>#roofReferenceVersion[hidden]{display:none!important}</style>\n            <!-- 3D / 2D Interactive Viewport -->')
patch("const active = btn.getAttribute('data-qshape') === state.shape;", "const active = btn.getAttribute('data-qshape') === roofShapeFamily(state.shape);")
patch("const active = btn.getAttribute('data-shape') === state.shape;", "const active = btn.getAttribute('data-shape') === roofShapeFamily(state.shape);")
patch("document.getElementById('tileSystemBadge').textContent = isCpac", "syncRoofReferenceVersion();\n      document.getElementById('tileSystemBadge').textContent = isCpac")
patch("btn.addEventListener('click', () => selectRoofShape(btn.getAttribute('data-shape')));", "btn.addEventListener('click', () => selectRoofFamily(btn.getAttribute('data-shape')));")
patch("btn.addEventListener('click', () => selectRoofShape(btn.getAttribute('data-qshape')));", "btn.addEventListener('click', () => selectRoofFamily(btn.getAttribute('data-qshape')));")
patch('const shapeNamesLao = {','const shapeNamesLao = {\n'+''.join(f"{k}: '{n}',\n" for k,n,path,pitch in spec))
patch("state.pitch=shapeKey==='photo_video_hip'?25:", "state.pitch=photoShapeId(shapeKey)>=5?[25,8,25,25,30][photoShapeId(shapeKey)-5]:shapeKey==='photo_video_hip'?25:")
# All new reference roof layouts use explicit ownership and real geometric edges.
patch("const label=m.photoId===4?g.faceLabels[index]:", "const label=m.photoId>=4?g.faceLabels[index]:")
patch("m.photoId===4?compoundHipEdges(m):SmartRoofParts.modelEdges", "m.photoId>=5?referenceRoofEdges(m):m.photoId===4?compoundHipEdges(m):SmartRoofParts.modelEdges",3)
patch("ridgeEdge:'ສັນຫຼັງຄາ',low:", "ridgeEdge:'ສັນຫຼັງຄາ',vergeEdge:'ຂອບຈົ່ວ',flashingEdge:'ແນວຮອຍຕໍ່',highEdgeEdge:'ຂອບສູງ',low:")
patch("if(m.photoId!==4)ctx.stroke()", "if(m.photoId<4)ctx.stroke()")
patch("m.slopedArea.toFixed(2)+' m² • ມຸກ +2 m • ຄ່າປະເມີນ'", "m.slopedArea.toFixed(2)+(m.photoId>=5?' m² • ຂະໜາດລວມ • ຄ່າປະເມີນ':' m² • ມຸກ +2 m • ຄ່າປະເມີນ')")
patch("if(m.photoGeometry)document.getElementById('estimateNotice').textContent+=' ແບບໃໝ່: ມຸກຍາວສົມມຸດ 2 m,", "if(m.photoId>=5)document.getElementById('estimateNotice').textContent+=' ແບບໃໝ່ຕາມຮູບ: ຂະໜາດລວມຊາຍຄາແລະມຸກ; ສັດສ່ວນຈຳລອງຈາກຮູບ ບໍ່ແມ່ນແບບວັດແທກ. ບໍ່ລວມລະບຽງພື້ນຮາບ/ສະລັບເສີມໃນຈຳນວນກະເບື້ອງ. ກວດວັດຕົວຈິງກ່ອນສັ່ງ. ';\n      else if(m.photoGeometry)document.getElementById('estimateNotice').textContent+=' ແບບໃໝ່: ມຸກຍາວສົມມຸດ 2 m,")
patch("metrics.photoGeometry?2:0", "metrics.photoGeometry&&metrics.photoId<5?2:0")
patch("m.photoGeometry?2:.45","m.photoGeometry&&m.photoId<5?2:.45")
# Camera angles for the five visible facades, with full height already from geometry.
patch("} else if (state.shape === 'photo_video_hip') {","} else if (metrics.photoId>=5) {\n          camOrbit.theta=[-.58,.52,.06,-.52,-.58][metrics.photoId-5];camOrbit.phi=[1.12,1.30,1.39,1.08,1.27][metrics.photoId-5];camOrbit.radius=fullFitDist*(metrics.photoId===8?.87:.81);\n        } else if (state.shape === 'photo_video_hip') {")
# For new models use the actual wall-block extents, not the nominal rectangular input.
patch("const roofX=x1-x0, roofZ=z1-z0, swap=m.W<m.L;", """const roofX=x1-x0, roofZ=z1-z0, swap=m.W<m.L;
 const bs=m.photoId>=5?m.photoGeometry.blocks:null;
 const bx0=bs?Math.min(...bs.map(b=>b.x0)):-m.houseX/2,bx1=bs?Math.max(...bs.map(b=>b.x1)):m.houseX/2,bz0=bs?Math.min(...bs.map(b=>b.z0)):-m.houseZ/2,bz1=bs?Math.max(...bs.map(b=>b.z1)):m.houseZ/2;
 const wallX=bx1-bx0,wallZ=bz1-bz0;""")
patch("[swap?m.houseZ:m.houseX,swap?m.houseX:m.houseZ].map(roofDimsM)", "[swap?wallZ:wallX,swap?wallX:wallZ].map(roofDimsM)")
patch("{a:[-hx,.15,houseFront],b:[hx,.15,houseFront],n:m.houseX", "{a:[bx0,.15,houseFront],b:[bx1,.15,houseFront],n:wallX")
patch("{a:[houseSide,.15,-hz],b:[houseSide,.15,hz],n:m.houseZ", "{a:[houseSide,.15,bz0],b:[houseSide,.15,bz1],n:wallZ")
patch("const houseFront=z1>hz?Math.min(z1+.30,hz+2.4):hz+.55;", "const houseFront=bs?z1+.30:z1>hz?Math.min(z1+.30,hz+2.4):hz+.55;")
patch("ຂະໜາດລວມຊາຍຄາ = (${m.houseX.toFixed(1)} + 2×${m.E.toFixed(1)}) × (${m.houseZ.toFixed(1)} + 2×${m.E.toFixed(1)}) = ${m.totalX.toFixed(1)} × ${m.totalZ.toFixed(1)} ມ.<br/>","""${m.photoId>=5?'ຂະໜາດລວມຂອງແບບຫຼັງຄາ = '+m.totalX.toFixed(1)+' × '+m.totalZ.toFixed(1)+' ມ. (ຄຳນວນແຕ່ລະຜິວ)': 'ຂະໜາດລວມຊາຍຄາ = ('+m.houseX.toFixed(1)+' + 2×'+m.E.toFixed(1)+') × ('+m.houseZ.toFixed(1)+' + 2×'+m.E.toFixed(1)+') = '+m.totalX.toFixed(1)+' × '+m.totalZ.toFixed(1)+' ມ.'}<br/>""")

# Fixed roof count label wherever existing static UI claims 16 models (do not alter previous QA).
p.write_text(s)
