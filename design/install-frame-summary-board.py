from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:180],s.count(a));s=s.replace(a,b,1)
# Keep the original interactive canvas, stock summary, all existing input/control IDs.
once('<p id="rf-status" role="status" style="font-weight:700;font-size:13px"></p>','''<section id="rf-summary-board" aria-label="ສະຫຼຸບໂຄງເຫຼັກ">
<header class="rf-board-header"><span>SMART ROOF · FRAME LIVE</span><h3>ສະຫຼຸບໂຄງເຫຼັກ</h3><p id="rf-status" role="status"></p></header>
<div class="rf-board-grid"><div class="rf-board-figure">''')
once('<section id="rf-stock-estimate">','</div><aside class="rf-board-sidebar"><section id="rf-stock-estimate">')
# close the moved stock section and board, insert compact read-only report table and job info
a=s.index('<section id="rf-stock-estimate">');b=s.index('</section>',a)+len('</section>')
s=s[:b]+'''</aside></div><div class="rf-board-bottom"><section class="rf-board-table"><h4 class="rf-board-subhead">ຈຳນວນເຫຼັກຕາມສ່ວນ</h4><div id="rf-board-rows"></div><p class="rf-caption">ຈຳນວນຕັດແຍກແຕ່ລະໝວດ; ໃຊ້ຍອດລວມຂ້າງເທິງເພື່ອບໍ່ນັບຊ້ຳ.</p></section><section class="rf-board-data"><h4 class="rf-board-subhead">ຂໍ້ມູນແບບ</h4><div id="rf-board-meta"></div></section></div></section>'''+s[b:]
once('#rf-panel [hidden]{display:none!important}', '''#rf-panel [hidden]{display:none!important}
#rf-summary-board{border:1px solid #bcdae0;border-radius:12px;background:#f7fafb;overflow:hidden;margin:8px 0 14px;container-type:inline-size}
.rf-board-header{background:#14344b;color:white;padding:12px 12px 8px}
.rf-board-header>span{color:#a8d7dc;font-size:10px;font-weight:750;letter-spacing:.06em}
.rf-board-header h3{font-size:19px;font-weight:800;margin:3px 0}
.rf-board-header #rf-status{color:#d8e6eb;font-size:11px;font-weight:600;margin:4px 0;overflow-wrap:anywhere}
.rf-board-grid,.rf-board-bottom{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:8px;align-items:start}
.rf-board-figure,.rf-board-table,.rf-board-data,.rf-board-sidebar{min-width:0;background:#fff;border-radius:10px;border:1px solid #d1e1e5;overflow:hidden}
.rf-board-figure{padding:7px}
.rf-board-sidebar #rf-stock-estimate{margin:0;border:0;background:#fff;padding:9px}
.rf-board-subhead{background:#173c55;color:#fff;padding:8px 9px;margin:0;font-size:13px;font-weight:800}
#rf-board-rows,#rf-board-meta{padding:6px}
.rf-board-table .rf-caption{padding:0 8px 6px}
.rf-board-row{display:grid;grid-template-columns:minmax(72px,1fr) minmax(100px,1.3fr) minmax(46px,.62fr);gap:5px;align-items:center;border-bottom:1px solid #dce6e9;padding:6px 3px;min-width:0}
.rf-board-row:last-child{border-bottom:0}
.rf-board-row>div{min-width:0;overflow-wrap:anywhere}
.rf-board-role{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:800}
.rf-board-role svg{flex:0 0 35px;width:35px;height:30px}
.rf-board-spec{font-size:11px;font-weight:700}
.rf-board-spec small{display:block;font-size:10px;color:#526c78;font-weight:500}
.rf-board-num{text-align:right;font-size:12px;font-weight:800;color:#08796f}
.rf-board-num small{display:block;font-size:10px;font-weight:500;color:#526c78}
.rf-board-meta-row{display:flex;justify-content:space-between;gap:6px;font-size:11px;padding:6px 3px;border-bottom:1px solid #e0e9ec}
.rf-board-meta-row b{text-align:right}
@container (min-width:640px){.rf-board-grid,.rf-board-bottom{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}}
@media(max-width:360px){.rf-board-row{grid-template-columns:minmax(65px,1fr) minmax(85px,1.2fr) minmax(42px,.6fr);gap:3px}.rf-board-role svg{flex-basis:25px;width:25px}}
''')
once(' renderStock();renderPicked();',' renderStock();renderPicked();renderSummaryBoard();')
once("$('point-spec').textContent='—';$('edges').replaceChildren();","$('point-spec').textContent='—';$('board-rows').textContent='—';$('board-meta').textContent='—';$('edges').replaceChildren();")
once('function record(k){',Path(__file__).with_name('roof-frame-board-ui.js').read_text()+'\nfunction record(k){')
# Update existing generated frame document with a report-style hero + material legend,
# and keep same text values and grouped stock estimate table. Native PDF chooses landscape.
once('id="rf-pdf" href="/sales-print?kind=frame&amp;wide=0"','id="rf-pdf" href="/sales-print?kind=frame&amp;wide=1"')
# Limit replacements to frame document function, not the main quotation engine.
a=s.index("function documentHtml(){if(!q)return '';draw();");b=s.index("\n}\n$('make').onclick",a);d=s[a:b]
def in_doc(x,y):
 global d
 assert d.count(x)==1,(x[:150],d.count(x));d=d.replace(x,y,1)
in_doc('@page{size:A4 portrait;margin:12mm}', '@page{size:A4 landscape;margin:8mm}')
in_doc('header{border-bottom:3px solid #087c71;padding-bottom:8px}.hero{display:grid;grid-template-columns:56% 44%;gap:8px;margin:8px 0}.hero img{width:100%;max-height:175px;object-fit:contain}', 'header{background:#14344b;color:white;padding:10px;border-radius:7px;margin-bottom:7px}.hero{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:8px;margin:8px 0}.hero img,.rp-frame-svg{width:100%;max-height:285px;object-fit:contain;background:#eef4f6;border-radius:6px;display:block}.rp-title{background:#173c55;color:#fff;font-weight:bold;padding:5px;border-radius:4px;margin:4px 0}.rp-legend{border:1px solid #c4d8dd;border-radius:7px;padding:6px}.rp-legend-item{display:grid;grid-template-columns:39px 1fr;align-items:center;gap:4px;border-bottom:1px solid #dce5e8;padding:3px;break-inside:avoid}.rp-legend-item svg{width:39px;height:27px}.rp-legend-item b{font-size:11px;color:#163b51}.rp-legend-item small{display:block}.rp-details{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:8px}.rp-meta{border:1px solid #c4d8dd;border-radius:7px;padding:5px}.rf-board-meta-row{display:flex;justify-content:space-between;gap:8px;padding:3px;border-bottom:1px solid #dce5e8}.rp-meta .rf-board-meta-row b{text-align:right}@media(max-width:640px){.hero,.rp-details{grid-template-columns:1fr}}@media print{body{margin:0;font-size:10.5px;line-height:1.3}.hero,.rp-details{grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:6px}.rp-frame-svg{max-height:205px}.rf-board-meta-row{padding:2px}.rp-title{break-after:avoid}.rp-legend-item{break-inside:avoid}thead{display:table-header-group}tr{break-inside:avoid}.rp-meta{padding:4px}.tot,.warn{padding:5px;margin:5px 0}header{padding:7px}.rp-stock-note{margin:6px 0;font-size:9px;line-height:1.4}}')
in_doc("<img src=\"'+c.toDataURL('image/png')+'\">","'+reportFrame()+'")
in_doc('<div><b>'+ "'+esc(q.model)+'"+'</b><p>'+ "'+esc(q.dimensions.slice(0,2).join(' × '))+'"+' m · '+ "'+fmt(q.area)+'"+' m²</p><p>ລູກຄ້າ: '+ "'+esc($('customer').value||'—')+'"+'</p><p>ແປ '+ "'+(spacing('ps')||'—')+'"+' m · ຈັນທັນ '+ "'+(spacing('rs')||'—')+'"+' m</p><b>'+ "'+ (demo?'SCHEMATIC DEMO · '+esc(exampleLabel()):'PRELIMINARY ESTIMATE')+'"+'</b></div></div><table>', '<div class="rp-legend"><div class="rp-title">ປະເພດເຫຼັກ · '+ "'+esc(stockText(stockM()))+'"+' / ເສັ້ນ</div>'+ "'+reportLegend()+'"+'<b>'+ "'+(demo?'SCHEMATIC DEMO · '+esc(exampleLabel()):'PRELIMINARY ESTIMATE')+'"+'</b></div></div><div class="rp-details"><section><div class="rp-title">ລາຍລະອຽດແຕ່ລະສ່ວນ</div><table>')
in_doc("<tr><td>'+names[r.k]+'</td>","<tr><td><span style=\"color:'+colors[r.k]+'\">●</span> '+names[r.k]+'</td>")
in_doc("</tbody></table>'+stockPrint()+'<p class=\"tot\">","</tbody></table></section><section class=\"rp-meta\"><div class=\"rp-title\">ຂໍ້ມູນແບບ</div>'+boardMeta(true)+'</section></div>'+boardStockNote()+'<p class=\"tot\">")
s=s[:a]+d+s[b:]
p.write_text(s)
