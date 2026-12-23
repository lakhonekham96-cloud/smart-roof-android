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
#roofToolsToggles{grid-column:1/-1;display:flex;gap:3px;align-items:stretch;padding:0;background:#101e30}
#roofToolsToggles button{flex:1 1 0;min-width:0;min-height:44px;padding:7px 2px;border-radius:14px;border:0;font-size:11px;font-weight:700;line-height:1.15;white-space:normal;overflow-wrap:anywhere;background:#253349;color:white;background-clip:content-box!important}
#roofToolsToggles button[hidden]{display:none!important}
#roofToolsToggles button[aria-pressed=true]{background:#0b746c}
#roofToolsToggles #roofEdgeToggle[aria-pressed=true]{background:#991b1b}
#roofToolsToggles #roofEdgeToggle[aria-pressed=false]{color:#fecaca}
#roofCanvasStage{position:relative;isolation:isolate;height:clamp(320px,43dvh,470px);width:100%;overflow:hidden;background:#c9dfe4}
#roofCanvasStage svg{pointer-events:none}
#roofToolDock{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px 6px;padding:4px 7px;background:#101e30;color:white;border-top:1px solid #43536a}
#roofToolDock .rt-style{min-width:0;grid-column:2;border-top:0}
#roofToolDock .rt-style[open]{grid-column:1/-1;border-top:1px solid #43536a}
#roofToolDock:has(.rt-style[open]) .rt-mode-picker{grid-column:1/-1}
#roofToolDock .rt-mode-picker{grid-column:1;min-width:0;position:relative;min-height:44px;display:flex;align-items:center}
#roofToolDock .rt-mode-picker::before{content:"";position:absolute;inset:7px 2px;border-radius:10px;background:#0b746c;pointer-events:none}
#roofViewSelect{appearance:none;position:relative;z-index:1;min-width:0;width:100%;height:44px;padding:7px 24px 7px 12px;border:0;border-radius:14px;background:transparent!important;color:white;font-size:11px!important;font-weight:800;line-height:1.2;cursor:pointer;text-align:center}
#roofViewSelect option{color:#162338;background:white}
#roofToolDock .rt-mode-picker::after{content:"▾";pointer-events:none;position:absolute;z-index:2;right:12px;top:14px;color:#b3f9ef;font-size:13px}
#roofViewSelect:focus-visible{outline:2px solid #67e8f9;outline-offset:-2px}

#roofToolDock .rt-style>summary{min-height:44px;padding:6px 7px;align-content:center;font-weight:700;font-size:11px;color:#dce9f5;cursor:pointer}
#roofToolDock .rt-style-body{display:grid;gap:6px;min-width:0}
#roofToolDock #roofCladdingControls{color:#162338;border-radius:8px;min-width:0}
#roofToolDock #roofCladdingControls[hidden]{display:none!important}
#roofToolDock .rt-row{display:grid;gap:2px;min-width:0}
#roofToolDock .rt-quick{grid-template-columns:repeat(2,minmax(0,1fr))}
#roofToolDock .rt-row>button,#roofToolDock .rt-scroll{min-width:0;min-height:44px;padding:7px 2px;border-radius:14px;border:0;font-size:11px;line-height:1.15;background-clip:content-box!important;white-space:normal;overflow-wrap:anywhere;font-weight:700}
#roofToolDock .rt-palette{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:5px}
#roofToolDock .rt-scroll{background:#253349;color:#e2e8f0;font-size:16px}
#dockColorGrid{display:flex;gap:5px;align-items:center;min-width:0;overflow-x:auto;overscroll-behavior-inline:contain;padding:4px 5px;scrollbar-width:thin;scrollbar-color:#64748b #17263b}
#dockColorGrid button{position:relative;width:44px;height:44px;min-width:44px;min-height:44px;padding:7px;border:0;border-radius:50%;background-clip:content-box!important;box-shadow:none!important;transform:none!important}
#dockColorGrid button::after{content:"";position:absolute;inset:6px;border:1px solid #ffffff55;border-radius:50%;pointer-events:none}
#dockColorGrid button.ring-2::after{inset:4px;border:2px solid #2dd4bf}
#roofToolDock button:focus-visible,#roofToolDock summary:focus-visible{outline:2px solid #67e8f9;outline-offset:-2px}
#roofToolDock button:active{filter:brightness(1.15)}
#roofToolDock button.bg-teal-600{background-color:#0b746c}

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
  <button id="roofLandscapeToggle" type="button" aria-pressed="true" onclick="roofLandscapeEnabled=!roofLandscapeEnabled;applySceneLighting();refreshRoofLandscape(calculateRoofMetrics())">ທິວທັດ: ເປີດ</button>
  <button id="photoLookToggle" type="button" aria-pressed="false" hidden onclick="switchPhotoLook()" title="ສີຈຳລອງຈາກຮູບ, ບໍ່ປ່ຽນລາຍການວັດສະດຸ">ສີອ້າງອີງ: ປິດ</button>
 </div>
  <div class="rt-mode-picker"><select id="roofViewSelect" aria-label="ເລືອກໂໝດ 3D, ໂຄງຮ່າງ, ຫຼື 2D">
   <option value="realistic">3D ສົມຈິງ</option>
   <option value="wireframe">ໂຄງຮ່າງ</option>
   <option value="plan2d">ແປນ 2D</option>
  </select></div>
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
  <div id="threeCanvasContainer" class="w-full h-full cursor-grab active:cursor-grabbing select-none" aria-label="ລາກເພື່ອໝຸນ 3D; ໃຊ້ 2 ນິ້ວເພື່ອຊູມ" style="touch-action:none"></div>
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
ps=s.index('            <!-- 2D Technical')
pe=s.index('            <section id="roofDimPanel"',ps)
plan=s[ps:pe]
plan_start=plan.index('                <button id="roofDimToggle2D"')
plan_end=plan.index('              </div>',plan_start)
plan=plan[:plan_start]+plan[plan_end:]
s=s[:ps]+s[pe:]
patch(' </div>\n</div>\n\n            <section id="roofDimPanel"', ' </div>\n'+plan+'</div>\n\n            <section id="roofDimPanel"')
patch("for(const id of ['roofDimToggle','roofDimToggle2D'])", "for(const id of ['roofDimToggle'])")
# Reuse the existing model transition but keep the toolbar visible in 2D.
patch("const v3d = document.getElementById('viewport3DWrapper');", "const v3d = document.getElementById('roofCanvasStage');")
patch("        state.viewMode = mode;\n        document.getElementById('roofCladdingControls')", "        state.viewMode = mode;\n        document.getElementById('roofViewSelect').value=mode;\n        document.getElementById('roofLandscapeToggle').hidden=mode!=='realistic';\n        updatePhotoLookButton();\n        document.getElementById('roofCladdingControls')")
patch("""      document.querySelectorAll('.viewmode-btn').forEach((btn) => {
        btn.addEventListener('click', () => setViewMode(btn.getAttribute('data-viewmode')));
      });
      document.getElementById('btnBackTo3D').addEventListener('click', () => setViewMode('realistic'));""",
"""      document.getElementById('roofViewSelect').addEventListener('change', e=>setViewMode(e.target.value));""")
# Background and camera are aligned to the unobstructed canvas, not the toolbar.
patch("const viewport=document.getElementById('viewport3DWrapper');","const viewport=document.getElementById('roofCanvasStage');")
# Broaden overlay label positions now that there are no floating controls.
patch("y<116||y>h-91","y<20||y>h-20")
patch("y>h-86||used.some","y>h-20||used.some")
patch("y<150||y>h-98","y<16||y>h-16")
patch("const w = Math.max(300, rect.width || container.clientWidth || 640);","const w = Math.max(1, rect.width || container.clientWidth || 640);")
patch("button.textContent=roofLandscapeEnabled?'🌿 ທິວທັດ: ເປີດ':'🌿 ທິວທັດ: ປິດ';", "button.textContent=roofLandscapeEnabled?'ທິວທັດ: ເປີດ':'ທິວທັດ: ປິດ';")
p.write_text(s)
