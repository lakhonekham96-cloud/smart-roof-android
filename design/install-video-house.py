"""Add video-inspired architectural model and optional roof-off view."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(Path(__file__).parent/'video-house-modern.js').read_text()
assert '</script' not in code.lower()
patch('function photoRoofThree(m,wire,colorObj,wallObj,woodObj){',code+'\nfunction photoRoofThree(m,wire,colorObj,wallObj,woodObj){\n if(m.photoId===3){videoHouseThree(m,wire,colorObj,wallObj,woodObj);return;}')
patch(" {roof:'#643638',wall:'#8ca1af',wood:'#365e6e',frame:'#f4f1e8',glass:'#3c5365'}"," {roof:'#643638',wall:'#8ca1af',wood:'#365e6e',frame:'#f4f1e8',glass:'#3c5365'},\n {roof:'#484a4f',wall:'#e5e3e1',wood:'#e9701c',frame:'#212327',glass:'#525655'}")
# Add compact only-this-model interior button in the existing categorized tool row.
patch('<button id="roofEdgeToggle"','<button id="videoHouseInteriorToggle" type="button" hidden aria-pressed="false" onclick="toggleVideoHouseInterior()" title="ຜັງພາຍໃນຈຳລອງຈາກວີດີໂອ; ບໍ່ແມ່ນແບບກໍ່ສ້າງ">ພາຍໃນ 3D</button>\n  <button id="roofEdgeToggle"')
patch("      if(webglAvailable)refreshRoofLandscape(m);","      if(webglAvailable)refreshRoofLandscape(m);\n      syncVideoHouseControl();")
patch("        state.viewMode = mode;\n        syncRoofGuideNpc","        state.viewMode = mode;\n        syncVideoHouseControl();\n        syncRoofGuideNpc")
patch("      state.shape = shapeKey;","      videoHouseInterior=false;\n      state.shape = shapeKey;")
patch("if(m.photoGeometry)document.getElementById('estimateNotice').textContent+=","if(m.photoId===3)document.getElementById('estimateNotice').textContent+=' ແບບ 15: ສັດສ່ວນ ແລະ ຜັງ 3 ຫ້ອງນອນ 2 ຫ້ອງນ້ຳ ຈຳລອງຈາກວີດີໂອ; ບໍ່ແມ່ນຂະໜາດວັດຈິງ. ';\n      if(m.photoGeometry)document.getElementById('estimateNotice').textContent+=")
patch("        } else if (state.shape === 'lean') {\n          camOrbit.theta", "        } else if (state.shape === 'photo_video_modern') {\n          camOrbit.theta = .43; camOrbit.phi=1.36; camOrbit.radius=fullFitDist*.92; camOrbit.target.z=.7;\n        } else if (state.shape === 'lean') {\n          camOrbit.theta")
patch(" button.setAttribute('aria-pressed',String(photoLookEnabled));\n button.textContent=photoLookEnabled?", " const enabled=state.shape==='photo_video_modern'?videoHouseReference:photoLookEnabled;\n button.setAttribute('aria-pressed',String(enabled));\n button.textContent=enabled?")
patch(" photoLookEnabled=!photoLookEnabled;", " if(state.shape==='photo_video_modern')videoHouseReference=!videoHouseReference;else photoLookEnabled=!photoLookEnabled;")
p.write_text(s)
