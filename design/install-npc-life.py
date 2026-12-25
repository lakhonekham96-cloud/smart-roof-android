from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a));s=s.replace(a,b,1)
once('      requestAnimationFrame(animateThreeJS);','      requestAnimationFrame(animateThreeJS);\n      window.SmartRoofNpcLife?.tick();')
once('    function disposeHouseGroup() {','    function disposeHouseGroup() {\n      window.SmartRoofNpcLife?.beforeDispose();')
once('function syncRoofGuideNpc(m){','function syncRoofGuideNpc(m){\n window.SmartRoofNpcLife?.sync();')
once('function applySceneLighting() {','function applySceneLighting() {\n window.SmartRoofNpcLife?.sync();')
once('    function switchMobileTab(tabName) {','    function switchMobileTab(tabName) {\n      if(tabName!=="studio")window.SmartRoofNpcLife?.sync();')
# Tag only individual modeled window pane and wooden door leaf. Movable facade is explicitly a visual demonstration.
once('          pane.position.z = 0.055;', '          pane.position.z = 0.055; pane.userData.npcLifeLeaf="window";pane.userData.npcLifeGlass=true;')
once('          leaf.position.z = 0.045;', '          leaf.position.z = 0.045;leaf.userData.npcLifeLeaf="door";')
i=s.rindex('</body>');s=s[:i]+'<script>'+Path(__file__).with_name('npc-life.js').read_text()+'</script>\n'+s[i:]
p.write_text(s)
