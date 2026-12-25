from pathlib import Path
import sys,re
p=Path(sys.argv[1]);s=p.read_text();base=Path(__file__).parent
assert 'id="rf-panel"' not in s
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
# Retain original measures; additionally retain 3D upper-envelope polygons for the
# separate frame view. The same clipping code has already produced these pieces.
once('const faces=inputs.map((f,i)=>plane(i,f.label,f.points)).filter(Boolean),rows=new Map();','const faces=inputs.map((f,i)=>plane(i,f.label,f.points)).filter(Boolean),rows=new Map(),visibleFaces=[];')
once('  row.polys.push(...pieces);','  row.polys.push(...pieces);\n  for(const p of pieces)visibleFaces.push(p.map(([x,z])=>[x,f.gx*x+f.gz*z+f.bias,z]));')
once('return {rows:result,plan:result.reduce','return {rows:result,visibleFaces,plan:result.reduce')
once('    function proRestore(p) {','    function proRestore(p) {\n      if(window.SmartRoofFrameUI)SmartRoofFrameUI.reset();')
once('      renderRoofParts(m);','      renderRoofParts(m);\n      if(window.SmartRoofFrameUI)SmartRoofFrameUI.sync(m);')
once('  <button id="roofEdgeToggle"', '  <button id="rf-open" type="button" aria-controls="rf-panel">ໂຄງຫຼັງຄາ</button>\n  <button id="roofEdgeToggle"')
once(' <!-- Geometry Measurement Footer Strip -->',(base/'roof-frame-panel.html').read_text()+'\n <!-- Geometry Measurement Footer Strip -->')
font=re.search(r"const quoteCssFont='([A-Za-z0-9+/=]+)'",s)
assert font
js=(base/'roof-frame-core.js').read_text()+'\n'+(base/'roof-frame-ui.js').read_text().replace('__FONT__',font[1])
once('\n</body>','\n<script>\n'+js+'\n</script>\n</body>')
p.write_text(s)
