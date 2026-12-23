"""Install constrained tap-to-edit red lines and category-organized toolbar."""
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
script=Path(__file__).with_name('roof-edge-edit.js').read_text()
patch('function roofModelEdges(m){',script+'\nfunction roofModelEdges(m){')
# A calculation-only probe uses the same geometry branches but no expensive tile
# tessellation, materials or display scene, then restores every touched value.
patch('      restoreRoofHologramMaterials();\n      if (!houseGroup) return;','      if(!roofEdgeProbe)restoreRoofHologramMaterials();\n      if (!houseGroup) return;')
patch('function buildRainSystem(isWire) {','function buildRainSystem(isWire) {\nif(roofEdgeProbe)return;')
patch('      const p0 = new THREE.Vector3(...eaveStartPt);','      if(roofEdgeProbe)return new THREE.Mesh(new THREE.BufferGeometry(),material);\n      const p0 = new THREE.Vector3(...eaveStartPt);')
patch('function createRoofTileTextures(colorObj) {','function createRoofTileTextures(colorObj) {\n      if(roofEdgeProbe)return {map:null,bumpMap:null};')
for name,arg in [('createVerticalWoodTexture','woodObj'),('createClapboardWallTexture','wallHex'),('createStonePlinthTexture',''),('createBrickChimneyTexture','')]:
 marker='function '+name+'('+arg+') {'
 patch(marker,marker+'\n      if(roofEdgeProbe)return null;')
# Separate categories without adding large tool buttons.
patch(' <div id="roofToolsToggles" aria-label="ເຄື່ອງມືວັດແທກ ແລະ ທິວທັດ">',''' <div id="roofToolsToggles" aria-label="ເຄື່ອງມືວັດແທກ ແລະ ທິວທັດ">
  <section class="rt-category rt-measure"><span class="rt-cat-label">ວັດແທກ · ແກ້ໄຂ</span><div class="rt-cat-buttons">''')
patch('  <button id="roofLandscapeToggle"', '''  </div></section><section class="rt-category rt-environment"><span class="rt-cat-label">ທິວທັດ</span><div class="rt-cat-buttons">
  <button id="roofLandscapeToggle"''')
patch(' </div>\n  <div class="rt-mode-picker"><select','''  </div></section>
 </div>
  <div class="rt-mode-picker"><label class="rt-cat-label" for="roofViewSelect">ມຸມມອງ</label><select''')
patch('<details id="roofStyleTools" class="rt-style"><summary>ສີ · SHERA · ແສງ</summary>', '<details id="roofStyleTools" class="rt-style"><summary><span class="rt-cat-label">ວັດສະດຸ · ຕົບແຕ່ງ</span> ສີ · SHERA · ແສງ</summary>')
patch(' <div id="roofCanvasStage">',''' <style>
#roofToolsToggles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
.rt-category{min-width:0;padding:2px 3px;border:1px solid #2e4459;border-radius:10px}
.rt-category.rt-environment:not(:has(button:not([hidden]))){display:none}
#roofToolsToggles:not(:has(.rt-environment button:not([hidden]))) .rt-measure{grid-column:1/-1}
.rt-cat-label{display:block;color:#a7c7d8;font-size:10px;line-height:1.2;font-weight:700;padding:3px 5px}
.rt-cat-buttons{display:flex;gap:2px;min-width:0}
#roofToolDock .rt-mode-picker{display:block;border:1px solid #2e4459;border-radius:10px;padding:1px}
#roofToolDock .rt-mode-picker::before{inset:24px 3px 7px}
#roofToolDock .rt-mode-picker::after{top:33px}
#roofToolDock .rt-style{border:1px solid #2e4459;border-radius:10px}
#roofToolDock .rt-style>summary{min-height:60px;padding:3px 6px;align-content:center}
#roofToolDock .rt-style>summary .rt-cat-label{display:inline-block;padding:3px 0;width:calc(100% - 18px)}
#roofCanvasStage svg [data-edge-edit]{cursor:pointer;touch-action:none}
#roofCanvasStage svg .roof-edit-hit{pointer-events:none}
#roofCanvasStage svg .roof-edit-badge,#roofCanvasStage svg .roof-edit-badge rect,#roofCanvasStage svg .roof-edit-badge text{pointer-events:none}
#roofEdgeEditDialog{max-width:min(92vw,430px);max-height:88dvh;overflow:auto;border:0;padding:16px;border-radius:20px;color:#17344b;box-shadow:0 16px 50px #0006;background:white}
#roofEdgeEditDialog::backdrop{background:#071a30aa}
#roofEdgeEditDialog h3{font-size:17px;font-weight:800;margin:0 0 6px}
#roofEdgeEditDialog label{display:block;font-size:12px;margin:10px 0 3px;font-weight:700}
#roofEdgeEditDialog input,#roofEdgeEditDialog select{display:block;width:100%;box-sizing:border-box;padding:10px;min-height:44px;border:1px solid #a5b8c8;border-radius:10px;background:#f8fafc;color:#0f3244}
#roofEdgeEditResult{white-space:pre-line;font-size:12px;line-height:1.6;background:#edf8f7;padding:10px;border-radius:10px;margin:10px 0;overflow-wrap:anywhere}
#roofEdgeEditDialog .re-actions{display:flex;flex-wrap:wrap;gap:6px}
#roofEdgeEditDialog button{flex:1;min-height:44px;border:0;border-radius:10px;padding:7px;color:white;font-size:13px;font-weight:800;background:#116b6b}
#roofEdgeEditDialog button:disabled{background:#94a3b8;color:#f8fafc}
#roofEdgeEditDialog #roofEdgeEditClose{background:#475569}
 </style>
 <dialog id="roofEdgeEditDialog" aria-labelledby="roofEdgeEditTitle">
  <h3 id="roofEdgeEditTitle">ແກ້ເສັ້ນແດງ</h3>
  <p style="font-size:12px;color:#475569">ປັບຮູບຊົງຈິງຂອງແບບ ແລະຄຳນວນ BOQ ໃໝ່; ບໍ່ແມ່ນແກ້ສະເພາະຕົວເລກ.</p>
  <label for="roofEdgeEditValue">ຄວາມຍາວໃໝ່ (ມ.)</label><input id="roofEdgeEditValue" type="number" min=".01" max="200" step=".01" inputmode="decimal">
  <label for="roofEdgeEditDriver">ເລືອກຕົວປັບຮູບຊົງ</label>
  <select id="roofEdgeEditDriver"><option value="auto">ອັດຕະໂນມັດ</option><option value="width">ກວ້າງລວມ</option><option value="length">ຍາວລວມ</option><option value="pitch">ຄວາມຊັນ</option><option value="eave">ຊາຍຄາ</option></select>
  <div id="roofEdgeEditResult" role="status" aria-live="polite"></div>
  <div class="re-actions"><button type="button" id="roofEdgeEditClose">ຍົກເລີກ</button><button type="button" id="roofEdgeEditPreview">ກວດຂະໜາດ</button><button type="button" id="roofEdgeEditApply" disabled>ນຳໃຊ້</button></div>
 </dialog>
 <div id="roofCanvasStage">''')
# Tap a rendered edge or its badge. SVG is otherwise non-interactive so orbit remains usable.
patch("items.push('<path data-3d-edge=", "items.push('<path class=\"roof-edit-hit\" data-edge-edit=\"'+e.id+'\" d=\"'+path+'\" fill=\"none\" stroke=\"transparent\" stroke-width=\"20\"/><path data-3d-edge=")
patch("badges.push('<rect x=\"'+(x-38)", "badges.push('<g class=\"roof-edit-badge\" data-edge-edit=\"'+e.id+'\" role=\"button\" tabindex=\"0\" aria-label=\"ແກ້ '+e.id+'\"><rect x=\"'+(x-38)")
patch("e.length.toFixed(2)+' ມ.</text>');break;", "e.length.toFixed(2)+' ມ.</text></g>');break;")
patch('id="roofEdgeOverlay" aria-hidden="true"', 'id="roofEdgeOverlay" aria-label="ເສັ້ນແດງ: ແຕະແກ້ຂະໜາດ"')
# All edges (including crowded/hidden badge) remain editable via list.
patch("onclick=\"pickRoofEdge(\\''+e.id+'\\')\" aria-label=\"ເລືອກ '+e.id", "onclick=\"openRoofEdgeEdit(\\''+e.id+'\\')\" aria-label=\"ແກ້ '+e.id")
patch('ເລືອກເສັ້ນສະແດງໃນ 3D / ແປນ','ເລືອກເສັ້ນໃນ 3D / ແປນ · ແຕະຕົວອັກສອນເພື່ອແກ້')
# Match the precision of the constrained geometry solver.
for id in ['inputWidth','inputLength','inputEave']:
 patch('id="'+id+'" type="number" step="0.1"', 'id="'+id+'" type="number" step="0.001"')
p.write_text(s)
