"""Integrate local photo recoloring into the existing color studio; no network/BOQ mutations."""
from pathlib import Path
import sys,json,base64
root=Path(__file__).parent
if len(sys.argv)==3 and sys.argv[1]=='--standalone':
    catalog=[x for x in json.loads((root/'toa-beger-catalog-data.json').read_text()) if x['brand']=='TOA']
    direct=[x for x in catalog if x.get('colorCode')]
    known={x['colorCode']:x for x in direct}
    for x in json.loads((root/'toa-smart-paint-snapshot.json').read_text()):
        if x['code'] in known:
            assert known[x['code']]['hex'].upper()==x['hex'].upper()
            continue
        known[x['code']]={'brand':'TOA','colorCode':x['code'],'model':x['code']+' — '+x['name'],'hex':x['hex'],'note':'SMART PAINT 2026-12-21 reference; verify physical chip, product and exterior suitability.'}
    assert len(known)==3632
    font=base64.b64encode((root/'quote-font/NotoSansLao-Regular.ttf').read_bytes()).decode()
    data=json.dumps({'data':list(known.values())+[x for x in catalog if not x.get('colorCode')]},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    html='<!doctype html><html lang="lo"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SMART ROOF Paint Studio</title><style>@font-face{font-family:Lao;src:url(data:font/ttf;base64,'+font+')}body{font-family:Lao,Arial,sans-serif;margin:0 auto;padding:10px;max-width:900px;background:#edf4f3;color:#143a45}</style><style>'+(root/'photo-paint.css').read_text()+'</style><body>'+(root/'photo-paint.html').read_text().replace('id="ppStudio" class="no-print"','id="ppStudio" class="no-print" open')+'<script>window.SmartRoofOfflineCatalog='+data+';'+(root/'photo-paint-core.js').read_text()+'\n'+(root/'photo-paint-ui.js').read_text()+'</script></body></html>'
    Path(sys.argv[2]).write_text(html)
    raise SystemExit
p=Path(sys.argv[1]);s=p.read_text()
anchor='<div id="colorReport"'
assert s.count(anchor)==1
s=s.replace(anchor,(root/'photo-paint.html').read_text()+anchor,1)
end='</body>\n</html>'
assert s.count(end)==1
script='<style>'+(root/'photo-paint.css').read_text()+'</style><script>'+(root/'photo-paint-core.js').read_text()+'\nwindow.SMART_ROOF_LOCAL_MODEL_AVAILABLE=true;\n'+(root/'photo-paint-precision.js').read_text()+'\n'+(root/'photo-paint-inpaint.js').read_text()+'\n'+(root/'photo-paint-ui.js').read_text()+'</script>\n'
assert '</script' not in (root/'photo-paint-core.js').read_text().lower()
assert '</script' not in (root/'photo-paint-ui.js').read_text().lower()
p.write_text(s.replace(end,script+end))
