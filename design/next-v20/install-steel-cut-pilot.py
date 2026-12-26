#!/usr/bin/env python3
"""Independent patch installer for assembled SMART ROOF #128 HTML."""
from pathlib import Path
import sys
root=Path(__file__).parent
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit(f'Expected one anchor: {a[:90]!r}; found {s.count(a)}')
 s=s.replace(a,b,1)
if 'SMART CUT · ແຜນຕັດຕາມເສັ້ນ' in s:raise SystemExit('Already installed')
once('</head>\n<body class="min-h-[100dvh]', '<style id="rf-cut-css">'+(root/'steel-cut.css').read_text()+'</style></head>\n<body class="min-h-[100dvh]')
a='<div id="rf-summary">—</div>'
once(a,a+'<details class="sc-panel" id="rf-cut-main-details"><summary style="font-weight:700;color:#174c5d">SMART CUT · ແຜນຕັດເຫຼັກ</summary><aside id="rf-cut-main"></aside></details>')
a='<div id="rf-tr-stock" style="padding:8px;border:1px solid #c2d6db;border-radius:8px;background:white;margin-top:8px"></div>'
once(a,a+'<aside id="rf-cut-truss" class="sc-panel"></aside>')
a='/* Independent preliminary roof-frame quantity module. No structural sizing or procurement certification. */'
once(a,(root/'steel-cut-core.js').read_text()+'\n'+(root/'steel-cut-render.js').read_text()+'\n'+a)
a='function reset(){trReset();'
once(a,(root/'steel-cut-ui.js').read_text()+'\nfunction reset(){scReset("main");trReset();')
once('function renderStock(){\n const st=','function renderStock(){\n scRefresh("main",scMainSource());\n const st=')
once('function failure(e){q=null;','function failure(e){scReset("main");scReset("truss");q=null;')
once("function trReset(){$('tr-auto').checked=true;","function trReset(){scReset('truss');$('tr-auto').checked=true;")
once("if(trOwner!==null&&trOwner!==trIdentity()){\n  $('tr-results')","if(trOwner!==null&&trOwner!==trIdentity()){\n  scRefresh('truss',scTrussSource(null,null));$('tr-results')")
once("if(!g.ok){$('tr-results').textContent=","if(!g.ok){scRefresh('truss',scTrussSource(null,null));$('tr-results').textContent=")
once("if(!e.ok){$('tr-results').textContent=","if(!e.ok){scRefresh('truss',scTrussSource(null,null));$('tr-results').textContent=")
once(" renderTrussBoard(g,e);\n $('tr-results').innerHTML="," renderTrussBoard(g,e);scRefresh('truss',scTrussSource(g,e));\n $('tr-results').innerHTML=")
p.write_text(s)
print('SMART CUT private pilot installed; existing BOQ/geometry/stock report arithmetic unchanged.')
