"""Private candidate to apply only AFTER approved GLB installer; no new model/BOQ logic."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
once('let studioFloor;', 'let studioFloor;\n'+(d/'studio-look.js').read_text())
once('<button id="photoLookToggle" type="button"', '<button id="srStudioLookToggle" type="button" aria-pressed="false" onclick="srStudioToggle()" title="ສະແດງຊົງເຮືອນດ້ວຍແສງ Studio ບໍ່ປ່ຽນ BOQ">Studio 3D</button>\n  <button id="photoLookToggle" type="button"')
once('roofGuideNpc.visible=real&&roofGuideNpcEnabled;', 'roofGuideNpc.visible=real&&roofGuideNpcEnabled&&!srStudioActive();')
once(" b.hidden=!real;b.setAttribute('aria-pressed',String(roofGuideNpcEnabled));"," b.hidden=!real||srStudioActive();b.setAttribute('aria-pressed',String(roofGuideNpcEnabled));")
once(' button.hidden=!realistic;\n button.setAttribute',' button.hidden=!realistic;button.disabled=srStudioActive();\n button.setAttribute')
once("&&roofGuideNpcEnabled&&state.activeMobileTab==='studio'", "&&roofGuideNpcEnabled&&!srStudioActive()&&state.activeMobileTab==='studio'")
once('function applySceneLighting() {\n window.SmartRoofNpcLife?.sync();', 'function applySceneLighting() {\n srStudioRestore();window.SmartRoofNpcLife?.sync();')
once('function refreshRoofLandscape(m){\n syncRoofGuideNpc(m);', 'function refreshRoofLandscape(m){\n srStudioRestore();syncRoofGuideNpc(m);')
once(' if(!scene||!studioFloor)return;\n studioFloor.visible=!show;', """ const sb=document.getElementById('srStudioLookToggle');if(sb){sb.hidden=!realistic||videoHouseInterior;sb.setAttribute('aria-pressed',String(srStudioActive()));sb.textContent=srStudioActive()?'Studio: ເປີດ':'Studio 3D';}
 if(!scene||!studioFloor)return;
 if(srStudioActive()&&srStudioApply())return;
 studioFloor.visible=!show;""")
once('function rebuild3DScene(m){if(!roofEdgeProbe)window.SmartRoofGlbInvalidate?.();', 'function rebuild3DScene(m){if(!roofEdgeProbe){srStudioRestore();window.SmartRoofGlbInvalidate?.();}')
p.write_text(s)
