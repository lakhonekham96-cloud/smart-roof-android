"""Fourth compact view mode; a purely local simulated projection."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
patch('<option value="wireframe">ໂຄງຮ່າງ</option>', '<option value="hologram">Hologram 3D</option>\n   <option value="wireframe">ໂຄງຮ່າງ</option>')
patch('aria-label="ເລືອກໂໝດ 3D, ໂຄງຮ່າງ, ຫຼື 2D"', 'aria-label="ເລືອກໂໝດ 3D, Hologram, ໂຄງຮ່າງ, ຫຼື 2D"')
patch(' <div id="roofCanvasStage">', ''' <style>
#roofHologramCaption{padding:6px 10px;background:#082034;color:#a5f3fc;display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10px;line-height:1.45}
#roofHologramCaption[hidden],#roofStyleTools[hidden]{display:none!important}
#roofHologramCaption b{letter-spacing:.09em;color:#e0fbff;font-size:11px}
#roofToolDock.holo-dock .rt-mode-picker{grid-column:1/-1}
#roofCanvasStage.roof-holo-active{background:radial-gradient(ellipse at 50% 70%,#123f58 0%,#071b30 46%,#030c19 84%)}
 </style>
 <div id="roofHologramCaption" hidden><b>◈ HOLOGRAM</b><span>ຈຳລອງແສງ 3D · Offline</span></div>
 <div id="roofCanvasStage">''')
script=Path(__file__).with_name('roof-hologram.js').read_text()
patch('function refreshRoofLandscape(m){',script+'\nfunction refreshRoofLandscape(m){')
# Refresh after ordinary landscape logic, including its early returns.
patch('if(webglAvailable)refreshRoofLandscape(m);','if(webglAvailable){refreshRoofLandscape(m);syncRoofHologram(m);}')
# Original materials must be restored before normal disposal/rebuild.
patch('function disposeHouseGroup() {\n      if (!houseGroup) return;', 'function disposeHouseGroup() {\n      restoreRoofHologramMaterials();\n      if (!houseGroup) return;')
# Immediate exit even when transitioning straight from hologram to 2D (no rebuild).
patch("if (mode === 'plan2d') {\n          v3d.classList.add('hidden');","if (mode === 'plan2d') {\n          syncRoofHologram(calculateRoofMetrics());\n          v3d.classList.add('hidden');")
# prepare fallback state if WebGL failed; mode still selectable to 2D.
patch('if(webglAvailable){refreshRoofLandscape(m);syncRoofHologram(m);}','if(webglAvailable)refreshRoofLandscape(m);\n      syncRoofHologram(m);')
p.write_text(s)
