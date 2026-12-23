"""Add offline scale-reference NPC, independent of all estimation geometry."""
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
script=Path(__file__).with_name('roof-guide-npc.js').read_text()
patch('function refreshRoofLandscape(m){',script+'\nfunction refreshRoofLandscape(m){\n syncRoofGuideNpc(m);')
patch("state.viewMode = mode;\n        document.getElementById('roofViewSelect').value=mode;","state.viewMode = mode;\n        syncRoofGuideNpc(calculateRoofMetrics());\n        document.getElementById('roofViewSelect').value=mode;")
patch('  <!-- Unified SHERA controls -->','  <!-- Unified SHERA controls -->') if '  <!-- Unified SHERA controls -->' in s else None
marker='  <div class="rt-row rt-quick">\n   <button type="button" id="btnQuickTrimToggle"'
patch(marker,'''  <div class="rt-row"><button type="button" id="roofNpcToggle" aria-pressed="true" class="bg-slate-800 text-sky-200" title="ຕົວລະຄອນຈຳລອງສູງປະມານ 1.7 ມ. ບໍ່ກະທົບ BOQ" onclick="roofGuideNpcEnabled=!roofGuideNpcEnabled;syncRoofGuideNpc(calculateRoofMetrics())">ຕົວລະຄອນ: ເປີດ</button></div>
'''+marker)
p.write_text(s)
