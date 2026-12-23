"""Extend model-specific facade accents and illustrative roof-off interiors."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(Path(__file__).parent/'all-house-architecture.js').read_text()
assert '</script' not in code.lower()
patch('    function rebuild3DScene(m) {',code+'\n    function rebuild3DScene(m){rebuild3DSceneBase(m);try{houseArchitectureDetail(m);}catch(err){console.error("3D Build Error: house architecture",err);}}\n    function rebuild3DSceneBase(m) {')
patch('        function applySharedCottageDetails() {\n          if (isWire) return;', '''        function applySharedCottageDetails() {
          if (isWire) return;
          for(const o of houseGroup.children)if(o.isMesh&&o.material===wallMat&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height>=2&&o.geometry.parameters.width>0&&o.geometry.parameters.depth>0)o.userData.architectureShell=true;''')
patch(" const available=state.shape==='photo_video_modern'&&state.viewMode==='realistic';"," const available=Boolean(houseDetailProfiles[state.shape])&&state.viewMode==='realistic';")
patch(" if(!available)videoHouseInterior=false;"," if(!available)videoHouseInterior=false;\n const hint=document.getElementById('houseInteriorHint');if(hint)hint.hidden=!available||!videoHouseInterior;")
patch(" if(state.shape!=='photo_video_modern'||state.viewMode!=='realistic')return;"," if(!houseDetailProfiles[state.shape]||state.viewMode!=='realistic')return;")
patch("title=\"ຜັງພາຍໃນຈຳລອງຈາກວີດີໂອ; ບໍ່ແມ່ນແບບກໍ່ສ້າງ\"","title=\"ຜັງພາຍໃນຕົວຢ່າງຕາມຊົງອາຄານ; ບໍ່ແມ່ນແບບກໍ່ສ້າງ\"")
patch('<div class="rt-mode-picker">','<p id="houseInteriorHint" hidden style="grid-column:1/-1;margin:0;padding:3px 8px;font-size:10px;color:#d4edef">ຜັງພາຍໃນຕົວຢ່າງ · ຂະໜາດຫ້ອງບໍ່ແມ່ນແບບກໍ່ສ້າງ · BOQ ບໍ່ປ່ຽນ</p>\n  <div class="rt-mode-picker">')
# When selecting another model, the original selection hook already resets cutaway.
patch("function setRoofEdgeMode(on){\n roofEdgeOn=on;", "function setRoofEdgeMode(on){\n if(on&&videoHouseInterior)toggleVideoHouseInterior();\n roofEdgeOn=on;")
p.write_text(s)
