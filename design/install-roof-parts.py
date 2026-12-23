"""Show model-derived roof sections without changing the sales takeoff."""
import sys
from pathlib import Path
p=Path(sys.argv[1]); root=Path(__file__).parent; s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)

code='\n'.join((root/name).read_text() for name in ['roof-parts.js','roof-parts-ui.js'])
assert '</script' not in code.lower()
patch('    function rebuild3DScene(m) {', code+'\n    function rebuild3DScene(m) {\n      resetRoofParts();')
patch('if (material.userData.roofDrain) eaveLog.push({ a: eaveStartPt, b: eaveEndPt, pts: trianglesPoints });',
'''if (material.userData.roofDrain) {
  eaveLog.push({ a: eaveStartPt, b: eaveEndPt, pts: trianglesPoints });
  collectRoofPart(trianglesPoints);
}''')
patch('          buildRainSystem(isWire);\n          return;', '          buildRainSystem(isWire);\n          roofPartKey=roofPartsKey(m);\n          return;')
patch('buildRainSystem(isWire);\n      } catch (err)', 'buildRainSystem(isWire);\n        roofPartKey=roofPartsKey(m);\n      } catch (err)')
patch('          const porchRoofTris = [','          roofPartGroup="porch";\n          const porchRoofTris = [')
patch('          // Watertight Equal-Span L-Shaped Cross-Hip Roof','          roofPartGroup="leftWing";\n          // Watertight Equal-Span L-Shaped Cross-Hip Roof')
patch('          houseGroup.add(createSculptedRoofMesh(rRightHip,','          roofPartGroup="rightWing";\n          houseGroup.add(createSculptedRoofMesh(rRightHip,')
patch("if (state.shape === 'thai_porch_hip') {\nconst roof =", "if (state.shape === 'thai_porch_hip') {\nroofPartGroup='main';\nconst roof =")
patch('roof([G1, F1, K, G1, K, J], G1, F1);','roofPartGroup="porch";\nroof([G1, F1, K, G1, K, J], G1, F1);')
patch('slab(rx0, rx1, -d - m.E,','roofPartGroup=wx0<0?"leftWing":"rightWing";\nslab(rx0, rx1, -d - m.E,')
patch('slab(-hx, hx, d, hi, zEnd, lo);','roofPartGroup="porch";\nslab(-hx, hx, d, hi, zEnd, lo);')
patch("          const brkBL = [-xGable, yBreak, -zBreak];","          const brkBL = [-xGable, yBreak, -zBreak];\n          if(state.shape==='gold_manila')roofPartGroup='low';")
patch('            const upperDrainStart = eaveLog.length;', '            roofPartGroup="high";\n            const upperDrainStart = eaveLog.length;')
patch('          const effHipTan = Math.min(m.tanT, 0.36);','          roofPartGroup="main";\n          const effHipTan = Math.min(m.tanT, 0.36);')
patch('[-houseX / 2 + wingWallW / 2, houseX / 2 - wingWallW / 2].forEach((wxCenter) => {','[-houseX / 2 + wingWallW / 2, houseX / 2 - wingWallW / 2].forEach((wxCenter) => {\n            roofPartGroup=wxCenter<0?"leftWing":"rightWing";')
patch('      rebuild3DScene(m);\nconst items = getBOQItems(m);', '      rebuild3DScene(m);\n      if(roofEdgeOn)roofModelEdges(m);\n      renderRoofParts(m);\nconst items = getBOQItems(m);')
patch(' <!-- Floating Glass KPI Pill -->',"""
 <button id="roofEdgeToggle" type="button" aria-pressed="false" aria-controls="roofParts roofEdgeOverlay" onclick="setRoofEdgeMode(!roofEdgeOn)"
 style="position:absolute;top:116px;left:50%;transform:translateX(-50%);z-index:12;min-height:40px;padding:0 12px;border-radius:11px;background:#991b1b;color:white;border:1px solid #fecaca;font-size:12px;font-weight:800;white-space:nowrap">ເສັ້ນແດງ: ປິດ</button>
 <svg id="roofEdgeOverlay" aria-hidden="true" style="display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8"></svg>
 <!-- Floating Glass KPI Pill -->""")
patch('        drawRoofDimensions();', '        drawRoofDimensions();\n        drawRoofEdgeOverlay();')
patch(' roofDimsOn=!roofDimsOn;', ' roofDimsOn=!roofDimsOn;\n if(roofDimsOn&&typeof roofEdgeOn!=="undefined"&&roofEdgeOn)setRoofEdgeMode(false);')
patch(' <!-- Geometry Measurement Footer Strip -->','''
 <style>
 #roofParts{padding:10px 12px;background:#fff;border-top:1px solid #cbdce5;color:#153248;font-size:12px;overflow-wrap:anywhere}
 #roofParts>summary{font-weight:800;font-size:14px;min-height:38px;align-content:center;cursor:pointer;color:#0b655d}
 #roofParts .rp-small{color:#456171;margin:6px 0;line-height:1.45}
 #roofParts .rp-diagram{display:block;width:min(100%,400px);height:auto;margin:8px auto}
 #roofParts .rp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:7px}
 #roofParts article{padding:8px;border:1px solid #d4e3e9;border-radius:10px;min-width:0}
 #roofParts .rp-num{display:inline-grid;place-items:center;vertical-align:middle;color:#fff;border-radius:50%;width:20px;height:20px;margin-right:6px}
 #roofParts dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 6px;margin:5px 0 0}
 #roofParts dd{margin:0;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
 #roofParts .rp-red{margin:8px 0;padding:9px;background:#fff5f4;border:1px solid #fecaca;border-radius:10px}
 #roofParts .rp-red select{display:block;width:100%;min-height:44px;background:white;border:1px solid #c97575;border-radius:7px;padding:4px;color:#522222;font-size:12px}
 #roofParts .rp-red button{cursor:pointer;border:0}
 #roofParts .rp-red strong{color:#991b1b}
 #roofParts .rp-red dl{align-items:center;row-gap:6px}
 #roofParts .rp-red .rp-num{background:#b91c1c}
 #roofParts .rp-red small{display:block;font-weight:400;color:#456171}
 #roofParts .rp-total{background:#e8f7f4;padding:8px;border-radius:8px;margin-top:8px;display:flex;flex-wrap:wrap;gap:4px 12px}
 </style>
 <details id="roofParts" class="no-print" ontoggle="if(this.open)renderRoofParts(calculateRoofMetrics())">
   <summary>ຄຳນວນແຍກແຕ່ລະສ່ວນຫຼັງຄາ</summary>
   <div id="roofPartsResult"></div>
 </details>
 <!-- Geometry Measurement Footer Strip -->''')
p.write_text(s)
