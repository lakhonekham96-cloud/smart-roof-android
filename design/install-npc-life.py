from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a));s=s.replace(a,b,1)
marker='  <div class="rt-row rt-quick">'
once(marker,'''  <details id="npcLifePanel" hidden style="background:#e5f3f5;color:#12394c;border-radius:9px;padding:7px;margin:4px 0"><summary style="font-weight:bold;min-height:38px;padding:8px">ຊີວິດ NPC · ສາທິດ</summary>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px"><button type="button" id="npcLifeStart">ເລີ່ມສາທິດ</button><button type="button" id="npcLifeWalk" aria-pressed="false">ຍ່າງຊົມ</button><button type="button" id="npcLifeDoor" aria-pressed="false">ບານປະຕູ</button><button type="button" id="npcLifeWindow" aria-pressed="false">ບານປ່ອງຢ້ຽມ</button><button type="button" id="npcLifeNight" aria-pressed="false">ແສງຄ່ຳ / ໄຟ</button><button type="button" id="npcLifeStop">ຢຸດ / ຄືນຄ່າ</button></div><p id="npcLifeStatus" role="status" style="font-size:11px">ສາທິດພາຍນອກ · ບໍ່ແມ່ນຜັງເຮືອນຈິງ</p><style>#npcLifePanel button{min-height:44px;background:#fff;color:#16465b;border:1px solid #a4c9d0;border-radius:6px;font-size:11px;padding:4px}#npcLifePanel button[aria-pressed=true]{background:#0f766e;color:white}#npcLifePanel button:disabled{opacity:.43}</style></details>
'''+marker)
once('      requestAnimationFrame(animateThreeJS);','      requestAnimationFrame(animateThreeJS);\n      window.SmartRoofNpcLife?.tick();')
once('    function disposeHouseGroup() {','    function disposeHouseGroup() {\n      window.SmartRoofNpcLife?.beforeDispose();')
once(' bindRoofGuideNpcTap();\n}', ' bindRoofGuideNpcTap();\n window.SmartRoofNpcLife?.sync();\n}')
# Tag only individual modeled window pane and wooden door leaf. Movable facade is explicitly a visual demonstration.
once('          pane.position.z = 0.055;', '          pane.position.z = 0.055; pane.userData.npcLifeLeaf="window";pane.userData.npcLifeGlass=true;')
once('          leaf.position.z = 0.045;', '          leaf.position.z = 0.045;leaf.userData.npcLifeLeaf="door";')
i=s.rindex('</body>');s=s[:i]+'<script>'+Path(__file__).with_name('npc-life.js').read_text()+'</script>\n'+s[i:]
p.write_text(s)
