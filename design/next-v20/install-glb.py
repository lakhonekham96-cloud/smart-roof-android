"""Add local GLB export to the exact SMART ROOF #128 assembled HTML."""
from pathlib import Path
import sys,re
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(old,new):
 global s
 assert s.count(old)==1,(old[:80],s.count(old));s=s.replace(old,new,1)
# Only explicit procedural CanvasTextures created by the 3D model may be serialized.
pat=r'(const\s+(\w+)\s*=\s*new\s+(?:THREE|T)\.CanvasTexture\([^;]+\);)'
s,n=re.subn(pat,lambda m:m.group(1)+m.group(2)+'.srGlbProcedural=true;',s)
assert n==11,n
# Exclude yard objects built into the legacy house group (separate scene landscape and NPC never traversed).
once('        addLandscapingYard();','        const srGlbYardStart=houseGroup.children.length;\n        addLandscapingYard();\n        for(const o of houseGroup.children.slice(srGlbYardStart))o.userData.srGlbExclude=true;')
# Tag roof surface / soffits, ridge caps and separately modeled fascia.
once('      const mesh = new THREE.Mesh(geo, material);\n      mesh.castShadow = true;\n      mesh.receiveShadow = true;\n      return mesh;', '      const mesh = new THREE.Mesh(geo, material);\n      mesh.userData.srGlbRoof=true;\n      mesh.castShadow = true;\n      mesh.receiveShadow = true;\n      return mesh;')
once('      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());\n      mesh.castShadow = true;', '      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());\n      mesh.userData.srGlbRoof=true;\n      mesh.castShadow = true;')
for key,end,name in [('function addFasciaZ(','function addFasciaX(','board'),('function addFasciaX(','function addSlopedRakeFascia(','board'),('function addSlopedRakeFascia(','function applySharedCottageDetails(','mesh')]:
 a=s.index(key);b=s.index(end,a);t=s[a:b];q=f'houseGroup.add({name});';assert t.count(q)==1;s=s[:a]+t.replace(q,f'{name}.userData.srGlbRoof=true;{q}')+s[b:]
once('function rebuild3DScene(m){rebuild3DSceneBase(m);','function rebuild3DScene(m){if(!roofEdgeProbe)window.SmartRoofGlbInvalidate?.();rebuild3DSceneBase(m);')
# Full model and roof-only option. This separate disclosure fits above 3D viewport.
anchor='<div id="viewport3DWrapper">'
ui='''<details id="srGlbExport" class="no-print" style="margin:6px 0;padding:10px;border:1px solid #94b8b9;background:#eaf5f4;border-radius:12px;color:#163743">
<summary style="font-weight:800;cursor:pointer;color:#155e67">ສົ່ງອອກ 3D · GLB <small style="font-weight:500">Offline</small></summary>
<div style="display:grid;gap:6px;padding-top:9px">
<label for="srGlbPart" style="font-size:12px">ເລືອກແບບຈຳລອງ</label>
<select id="srGlbPart" style="padding:8px;border:1px solid #acc6c7;border-radius:8px;background:white;min-height:42px"><option value="house">ເຮືອນ + ຫຼັງຄາ</option><option value="roof">ຫຼັງຄາເທົ່ານັ້ນ (ຜິວ, ຄອບ, ຂອບ)</option></select>
<button type="button" id="srGlbMake" style="background:#126981;color:white;padding:10px;border-radius:8px;font-weight:bold;min-height:44px">ກຽມ 3D GLB</button>
<button type="button" id="srGlbSave" hidden style="background:#176f4d;color:white;padding:10px;border-radius:8px;font-weight:bold;min-height:44px">ບັນທຶກ .GLB</button>
<div id="srGlbStatus" role="status" style="font-size:12px;overflow-wrap:anywhere"></div>
<small style="font-size:11px">ໄຟລ໌ຈຳລອງພາຍນອກ 3D · ບໍ່ແມ່ນແບບກໍ່ສ້າງ · ບໍ່ລວມທິວທັດ, NPC ຫຼື BOQ. ເປີດໃນແອັບ 3D Viewer.</small>
</div></details>'''
once(anchor,ui+anchor)
assert '</body>' in s
s=s.rsplit('</body>',1)[0]+'<script id="srGlbCore">'+(d/'glb-core.js').read_text()+'</script><script id="srGlbUi">'+(d/'glb-ui.js').read_text()+'</script></body>'+s.rsplit('</body>',1)[1]
p.write_text(s)
