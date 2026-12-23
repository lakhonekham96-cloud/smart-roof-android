"""Give viewing controls a responsive toolbar outside the 3D model stage."""
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
start=s.index('            <div id="viewport3DWrapper"')
end=s.index('            <div id="roofCladdingControls"',start)
s=s[:start]+'''
<style>
#viewport3DWrapper{width:100%;min-width:0;background:#0e1c2e;color:#f8fafc;overflow:hidden}
#roofKpi{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.26fr);gap:6px;padding:10px 8px;background:#162338}
#roofKpi>div{min-width:0;padding:0 3px;overflow-wrap:anywhere}
#roofKpi>div+div{border-left:1px solid #435369;padding-left:8px}
#roofKpi .rk-label{font-size:11px;font-weight:600;color:#cbd5e1;line-height:1.4}
#roofKpi .rk-value{font-size:clamp(12px,3.5vw,18px);font-weight:800;font-variant-numeric:tabular-nums;line-height:1.3}
#roofToolsToggles{display:flex;gap:6px;align-items:stretch;padding:0;background:#101e30}
#roofToolsToggles button{flex:1 1 0;min-width:0;min-height:44px;padding:5px 4px;border-radius:9px;border:1px solid #4a5a6e;font-size:12px;font-weight:800;line-height:1.25;white-space:normal;overflow-wrap:anywhere;background:#253349;color:white}
#roofToolsToggles button[hidden]{display:none!important}
#roofToolsToggles button[aria-pressed=true]{border-color:#5eead4;background:#036879}
#roofToolsToggles #roofEdgeToggle[aria-pressed=true]{border-color:#fda4af;background:#991b1b}
#roofToolsToggles #roofEdgeToggle[aria-pressed=false]{color:#fecaca;border-color:#a35c62}
#roofCanvasStage{position:relative;isolation:isolate;height:clamp(320px,43dvh,470px);width:100%;overflow:hidden;background:#c9dfe4}
#roofCanvasStage svg{pointer-events:none}
#roofToolDock{display:grid;gap:7px;padding:8px;background:#101e30;color:white;border-top:1px solid #43536a}
#roofToolDock .rt-style{min-width:0;grid-column:1/-1;border-top:1px solid #43536a}
#roofToolDock .rt-style>summary{min-height:44px;padding:8px 5px;align-content:center;font-weight:700;font-size:12px;color:#dce9f5;cursor:pointer}
#roofToolDock .rt-style-body{display:grid;gap:6px;min-width:0}
#roofToolDock #roofCladdingControls{color:#162338;border-radius:8px;min-width:0}
#roofToolDock #roofCladdingControls[hidden]{display:none!important}
#roofToolDock .rt-row{display:grid;gap:5px;min-width:0}
#roofToolDock .rt-modes{grid-template-columns:repeat(3,minmax(0,1fr))}
#roofToolDock .rt-camera{grid-template-columns:repeat(4,minmax(0,1fr))}
#roofToolDock .rt-quick{grid-template-columns:repeat(2,minmax(0,1fr))}
#roofToolDock .rt-row>button,#roofToolDock .rt-scroll{min-width:0;min-height:44px;padding:5px 3px;border-radius:8px;border:1px solid #43536a;font-size:12px;line-height:1.25;white-space:normal;overflow-wrap:anywhere;font-weight:700}
#roofToolDock .rt-palette{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:5px}
#roofToolDock .rt-scroll{background:#253349;color:#e2e8f0;font-size:16px}
#dockColorGrid{display:flex;gap:5px;align-items:center;min-width:0;overflow-x:auto;overscroll-behavior-inline:contain;padding:4px 5px;scrollbar-width:thin;scrollbar-color:#64748b #17263b}
#dockColorGrid button{width:44px;height:44px;min-width:44px;min-height:44px}
#roofToolDock #dockColorLabel{display:block;max-width:none;font-size:11px;color:#cbd5e1;overflow-wrap:anywhere}
#viewport2DWrapper>div:first-child{flex-wrap:wrap;gap:6px}
#viewport2DWrapper>div:first-child>span{flex:1 0 100%}
#viewport2DWrapper>div:first-child>button{flex:1 1 0;min-height:44px;margin:0}
@media(min-width:640px){
 #roofCanvasStage{height:clamp(360px,53dvh,520px)}
 #roofToolDock{grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}
 #roofToolsToggles{grid-column:1/-1}
}
</style>
<div id="viewport3DWrapper">
 <div id="roofKpi" aria-label="ສະຫຼຸບຫຼັງຄາ">
  <div><div class="rk-label">ພື້ນທີ່ຫຼັງຄາ</div><div class="rk-value text-teal-300"><span id="pillArea">123.4</span> ມ²</div></div>
  <div><div class="rk-label" id="pillTileTypeLabel">ກະເບື້ອງຊີເພັກ</div><div class="rk-value text-amber-300"><span id="pillTiles">1,322</span> ແຜ່ນ</div></div>
  <div><div class="rk-label">ງົບປະມານລວມ</div><div class="rk-value text-emerald-300"><span id="pillBudget">29,399,000</span> <span class="curr-short">₭</span></div></div>
 </div>
 <div id="roofToolDock" aria-label="ແຖບເຄື່ອງມື 3D">
 <div id="roofToolsToggles" aria-label="ເຄື່ອງມືວັດແທກ ແລະ ທິວທັດ">
  <button id="roofDimToggle" type="button" aria-pressed="false" aria-controls="roofDimPanel roofDimOverlay" onclick="toggleRoofDimensions()">ຂະໜາດ</button>
  <button id="roofEdgeToggle" type="button" aria-pressed="false" aria-controls="roofParts roofEdgeOverlay" onclick="setRoofEdgeMode(!roofEdgeOn)">ເສັ້ນແດງ: ປິດ</button>
  <button id="roofLandscapeToggle" type="button" aria-pressed="true" onclick="roofLandscapeEnabled=!roofLandscapeEnabled;applySceneLighting();refreshRoofLandscape(calculateRoofMetrics())">🌿 ທິວທັດ: ເປີດ</button>
  <button id="photoLookToggle" type="button" aria-pressed="false" hidden onclick="switchPhotoLook()" title="ສີຈຳລອງຈາກຮູບ, ບໍ່ປ່ຽນລາຍການວັດສະດຸ">ສີອ້າງອີງ: ປິດ</button>
 </div>
  <div class="rt-row rt-modes">
   <button type="button" data-viewmode="realistic" class="viewmode-btn bg-teal-600 text-white">3D ສົມຈິງ</button>
   <button type="button" data-viewmode="wireframe" class="viewmode-btn text-slate-300">ໂຄງຮ່າງ</button>
   <button type="button" data-viewmode="plan2d" class="viewmode-btn text-slate-300">ແປນ 2D</button>
  </div>
  <div class="rt-row rt-camera">
   <button type="button" data-cam="hero" class="cam-btn bg-teal-600 text-white font-bold">ມຸມຕົ້ນສະບັບ</button>
   <button type="button" data-cam="front" class="cam-btn bg-slate-800 text-slate-200">ໜ້າບ້ານ</button>
   <button type="button" data-cam="top" class="cam-btn bg-slate-800 text-slate-200">ມຸມສູງ</button>
   <button type="button" data-cam="eave" class="cam-btn bg-slate-800 text-slate-200">ຊູມລອນ</button>
  </div>
  <details id="roofStyleTools" class="rt-style"><summary>ສີ · SHERA · ແສງ</summary>
   <div class="rt-style-body">
  <div class="rt-color-label"><span id="dockColorLabel">ແດງດິນເຜົາ</span></div>
  <div class="rt-palette">
   <button type="button" class="rt-scroll" aria-label="ສີກ່ອນໜ້າ" onclick="document.getElementById('dockColorGrid').scrollBy({left:-147,behavior:'smooth'})">‹</button>
   <div id="dockColorGrid" aria-label="ສີຫຼັງຄາ"></div>
   <button type="button" class="rt-scroll" aria-label="ສີຕໍ່ໄປ" onclick="document.getElementById('dockColorGrid').scrollBy({left:147,behavior:'smooth'})">›</button>
  </div>
  <div class="rt-row rt-quick">
   <button type="button" id="btnQuickTrimToggle" class="bg-slate-800 text-slate-100">SCG ຂາວ</button>
   <button type="button" id="btnQuickLightingToggle" class="bg-slate-800 text-sky-300" title="ປ່ຽນແສງກາງເວັນ / ແສງອົບອຸ່ນ">☀️ ກາງເວັນ</button>
  </div>
   <!-- Unified SHERA controls -->
   </div>
  </details>
 </div>
 <div id="roofCanvasStage">
  <div id="threeCanvasContainer" class="w-full h-full cursor-grab active:cursor-grabbing select-none" style="touch-action:none"></div>
  <svg id="roofDimOverlay" aria-hidden="true" hidden style="display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8"></svg>
  <svg id="roofEdgeOverlay" aria-hidden="true" style="display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8"></svg>
 </div>
</div>

'''+s[end:]
cs=s.index('            <div id="roofCladdingControls"')
ce=s.index('            <!-- 2D Technical',cs)
clad=s[cs:ce]
s=s[:cs]+s[ce:]
patch('   <!-- Unified SHERA controls -->',clad)
# Background and camera are aligned to the unobstructed canvas, not the toolbar.
patch("const viewport=document.getElementById('viewport3DWrapper');","const viewport=document.getElementById('roofCanvasStage');")
# Broaden overlay label positions now that there are no floating controls.
patch("y<116||y>h-91","y<20||y>h-20")
patch("y>h-86||used.some","y>h-20||used.some")
patch("y<150||y>h-98","y<16||y>h-16")
patch("const w = Math.max(300, rect.width || container.clientWidth || 640);","const w = Math.max(1, rect.width || container.clientWidth || 640);")
p.write_text(s)
