"""Build embedded offline product registry, private per-item photos and a portable reference HTML."""
import base64,json,sys
from pathlib import Path
root=Path(__file__).parent
files=['scg-catalog-data.json','shera-catalog-data.json','toa-beger-catalog-data.json','denzo-u90-catalog-data.json']
rows=[r for f in files for r in json.loads((root/f).read_text())]
assert len(rows)>600 and {r['brand'] for r in rows}=={'SCG','SHERA','TOA','Beger','Denzo','U-90'}
# JSON text is embedded in local script; guard against closing script markup.
data='window.SMART_ROOF_CATALOG_DATA='+json.dumps(rows,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';'
# SMART PAINT snapshot contains only the three color fields, not private projects/photos.
legacy=json.loads((root/'toa-smart-paint-snapshot.json').read_text())
assert len(legacy)==len({r['code'] for r in legacy})==3627
data+='window.SMART_ROOF_TOA_SNAPSHOT='+json.dumps(legacy,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';'

script='<script>'+data+'\n'+(root/'offline-catalog.js').read_text()+'</script>'
css='<style>'+(root/'offline-catalog.css').read_text()+'</style>'
markup=(root/'offline-catalog.html').read_text()
assert '</script' not in data.lower()
if len(sys.argv)==3 and sys.argv[1]=='--standalone':
    font=base64.b64encode((root/'quote-font/NotoSansLao-Regular.ttf').read_bytes()).decode()
    page='<!doctype html><html lang="lo"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SMART MATERIALS · Offline</title><style>@font-face{font-family:Lao;src:url(data:font/ttf;base64,'+font+')}body{font-family:Lao,system-ui,sans-serif;background:#e5f1ef;color:#183d42;margin:0;padding:10px;max-width:1040px;margin:auto}button,input,select{font:inherit}</style>'+css+'<body><h1>SMART MATERIALS</h1>'+markup+script+'</body></html>'
    Path(sys.argv[2]).write_text(page)
    raise SystemExit
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
    global s
    assert s.count(a)==1,(a[:120],s.count(a))
    s=s.replace(a,b,1)
patch('<p id="estimateNotice"',markup.replace('class="no-print" open','class="no-print"')+'<p id="estimateNotice"')
patch('<div id="colorReport"','<button class="oc-jump no-print" type="button" data-oc-category="swatches">🎨 Catalog ລະຫັດສີ Offline</button><div id="colorReport"')
patch('<button type="button" id="rscBoqOpen"','<button class="oc-jump no-print" type="button" data-oc-category="shera">Catalog SHERA Offline</button><button type="button" id="rscBoqOpen"')
# Keep the prior regional profile available but label its actual market explicitly.
patch('SCG ລອນຄູ່ Hybrid ຄອບໂຄ້ງ: 2.2 / 3.15 / 2','SCG Hybrid (ຄູ່ມືໄທ): 2.2 / 3.15 / 2')
patch('const minPitch = isCpac ? 17 : 15;','const minPitch = isCpac ? 17 : state.twinAccessoryProfile===\'scgHybrid\'?20:15;')
patch('if (Math.min(m.legacyPitchMin??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg) < minPitch) {','if (Math.min(m.legacyPitchMin??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg) < minPitch || (!isCpac && state.twinAccessoryProfile===\'scgHybrid\' && Math.max(m.legacyPitchMax??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg)>40)) {')
patch(': `<strong>ຄຳແນະນຳກະເບື້ອງລອນຄູ່:</strong>', ': state.twinAccessoryProfile===\'scgHybrid\' ? `<strong>SCG Hybrid ຄອບໂຄ້ງ:</strong> ຊຸດຄອບແນະນຳ 20–40°; ກວດຄູ່ມືກ່ອນໃຊ້.` : `<strong>ຄຳແນະນຳກະເບື້ອງລອນຄູ່:</strong>')
# Private user photo on-screen only, not part of BOQ item model, PDF, project export or quote.
patch('${boqItemNameHtml(item.name)}</span></div></div>','${boqItemNameHtml(item.name)}</span></div><div class="no-print" data-oc-boq="${boqItemNameHtml(String(item.key).replace(/"/g,\'\'))}" data-oc-paint-product="${String(item.key).startsWith(\'paint_\') ? (paintProducts.find(p=>p[1]===item.name)?.[0] || \'\') : \'\'}"></div></div>')
# Actual online sources are reference text only. Disable the old market-search surface in offline-first release.
patch('id="marketPanel"','id="marketPanel" hidden style="display:none!important"')
# Sales document template must contain no material image or SVG. Existing live illustrations stay.
if "'+boqCategoryIcon(x)+val(x.name)" in s: patch("'+boqCategoryIcon(x)+val(x.name)","'+val(x.name)") 
# Add private metadata screen only; app print CSS suppresses illustrations.
patch('</body>\n</html>',css+script+'\n</body>\n</html>')
p.write_text(s)
