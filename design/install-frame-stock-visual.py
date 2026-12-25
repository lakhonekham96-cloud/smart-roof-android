from pathlib import Path
import sys,re
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:180],s.count(a))
 s=s.replace(a,b,1)
# Preserve model and all existing control IDs, moving the grouped stock summary above input detail.
a=s.index('<section id="rf-stock-estimate"');b=s.index('</section>',a)+len('</section>')
s=s[:a]+s[b:]
once('<div id="rf-edges" class="rf-toolbar"></div>', '''<div id="rf-point-spec" aria-live="polite"></div>
<details id="rf-edge-list"><summary>ລາຍລະອຽດແນວ A–Z</summary><div id="rf-edges" class="rf-toolbar"></div></details>
<section id="rf-stock-estimate"><div class="rf-stock-heading"><span>ລາຍການເຫຼັກທີ່ໃຊ້</span><b id="rf-stock-unit">6 m / ເສັ້ນ</b></div><p class="rf-caption">ລວມຕາມສະເປັກເຫຼັກດຽວກັນ · ຈຳນວນປະເມີນຈາກແນວ 3D, ບໍ່ແມ່ນຈຳນວນສັ່ງຊື້ຢືນຢັນ</p><div id="rf-stock-result" role="status">ລໍເລືອກສະເປັກ</div></section>''')
once('<h3 style="font-weight:800">BOQ ໂຄງເຫຼັກ · ແຍກຈາກ BOQ ຫຼັງຄາ</h3>', '<h3 style="font-weight:800">ເລືອກເຫຼັກຕາມຈຸດ · BOQ ໂຄງເຫຼັກ</h3><p class="rf-caption">ສີໃນຮູບຈະກົງກັບແນວໃນ 3D. ຈຳນວນແຕ່ລະຈຸດຄິດແຍກ; ໃຊ້ລາຍການລວມຕາມສະເປັກດ້ານເທິງ.</p>')
marker='#rf-panel [hidden]{display:none!important}'
once(marker,marker+'''
#rf-stock-estimate{margin:10px 0 14px;border:1px solid #a8cacc;background:#f0f9f7;border-radius:13px;padding:10px}
.rf-stock-heading{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:800;color:#0e6258;font-size:14px}
.rf-stock-heading b{background:#d3eee8;border-radius:7px;padding:5px 8px;font-size:12px;white-space:nowrap}
.rf-caption{font-size:11px;line-height:1.5;color:#526c78;margin:5px 0}
.rf-stock-card{display:grid;grid-template-columns:64px minmax(0,1fr) auto;align-items:center;gap:8px;background:#fff;border:1px solid #c9e0de;border-radius:10px;margin:7px 0;padding:8px}
.rf-stock-card .rf-spec{margin:0;font-size:12px;font-weight:800;color:#173649}.rf-stock-card small{display:block;color:#486675;font-size:10px;line-height:1.5}.rf-stock-card strong{display:block;font-size:20px;color:#086b61;text-align:right;line-height:1.05}.rf-stock-card .rf-count small{text-align:right;font-weight:700;margin-top:3px}
.rf-stock-card svg{width:64px;max-width:100%;height:48px}.rf-role-hero{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;background:#edf5f6;padding:5px;border-radius:9px}
.rf-role-hero svg{width:100%;height:73px}.rf-role-hero small{text-align:center;font-size:10px}.rf-role-hero div{min-width:0}
.rf-role-amount{background:#e2f4ef;border-radius:8px;padding:7px;margin:5px 0;font-size:12px;color:#15564d;font-weight:700}
#rf-point-spec{font-size:12px;line-height:1.55;background:#eef6f7;padding:8px;border-radius:9px;margin:4px 0 7px}
#rf-edge-list summary{font-size:12px}
#rf-panel #rf-rows article{background:#fff;padding:10px;box-shadow:0 1px 3px #234b5914}
#rf-panel #rf-rows h4{font-size:15px}
#rf-panel #rf-rows label,#rf-panel #rf-rows select{font-size:12px}
.rf-unknown{color:#985b19!important}
@media(max-width:360px){.rf-stock-card{grid-template-columns:48px minmax(0,1fr) auto;gap:4px;padding:6px}.rf-stock-card svg{width:48px}.rf-stock-card strong{font-size:18px}}
''')
# Existing row structure and per-role price unchanged; add visual role and stock count.
once("'<article id=\"rf-row-'+k+'\"><h4 style=\"color:'+colors[k]+'\">'+names[k]+'</h4><b id=\"rf-length-'+k+'\">", "'<article id=\"rf-row-'+k+'\"><h4 style=\"color:'+colors[k]+'\">'+names[k]+'</h4><div id=\"rf-visual-'+k+'\" class=\"rf-role-hero\"></div><div id=\"rf-count-'+k+'\" class=\"rf-role-amount\"></div><b id=\"rf-length-'+k+'\">")
# Load independent planning helper inside the existing frame script, ahead of runtime UI.
marker='/* Independent preliminary roof-frame quantity module. No structural sizing or procurement certification. */'
once(marker,Path(__file__).with_name('roof-frame-stock-visual.js').read_text()+'\n'+marker)
# UI helper functions within the frame closure, using the exact same record(), geometry and spec.
marker='function record(k){'
ui=Path(__file__).with_name('roof-frame-visual-ui.js').read_text()
once(marker,ui+'\n'+marker)
once("$('stock-result').textContent='—';$('edges').replaceChildren();","$('stock-result').textContent='—';$('point-spec').textContent='—';$('edges').replaceChildren();")
once("  kg+=r.kg??0;cost+=r.amount??0;", "  renderRole(r);kg+=r.kg??0;cost+=r.amount??0;")
a=s.index(" const st=F.stockSummary(F.categories.map(record)");b=s.index(" $('summary').textContent=",a)
s=s[:a]+" renderStock();renderPicked();\n"+s[b:]
once("renderEdges();draw()}\nfunction draw()", "renderEdges();renderPicked();draw()}\nfunction draw()")
# Selected point's compact specification is INSIDE its diagram, with room reserved
# under the geometry. Full details remain in the adjacent text card.
once("sc=Math.min(w,h)/(span*1.45)*zoom","sc=Math.min(w,h-(selected?38:0))/(span*1.45)*zoom")
once("y:h/2+(b*sp-y*cp)*sc","y:(h-(selected?38:0))/2+(b*sp-y*cp)*sc")
once(" ctx.fillStyle='#7e2f24';ctx.font='bold 11px system-ui';ctx.fillText('DRAFT · MODEL GEOMETRY ONLY',w/2,h-13);",
""" const chosen=q.edges.find(e=>e.id===selected);
 if(chosen){const r=record(chosen.k),m=stockM(),pl=r.profile,valid=Number.isFinite(m)&&m>0&&m<=100;
 ctx.fillStyle='#f7fcfd';ctx.fillRect(0,h-43,w,43);ctx.font='bold 11px system-ui';ctx.fillStyle=colors[chosen.k];ctx.fillText(chosen.id+' · '+(pl?pl.kind+' '+pl.size+' × '+pl.t+' mm':'ລໍເລືອກເຫຼັກ')+' · '+fmt(chosen.length)+' m',w/2,h-32,w-12);
 ctx.font='10px system-ui';ctx.fillStyle='#284c62';ctx.fillText(pl&&valid?(chosen.length>m+1e-7?'≥ '+Math.ceil(chosen.length/m-1e-9)+' ເສັ້ນທຽບ · ລໍກວດຮອຍຕໍ່':'1 ຊິ້ນຕັດ · '+stockText(m)+' / ເສັ້ນ'):'ກວດສະເປັກ/ຄວາມຍາວ',w/2,h-19,w-12);
 }
 ctx.fillStyle='#7e2f24';ctx.font='bold 9px system-ui';ctx.fillText('DRAFT · MODEL GEOMETRY ONLY',w/2,h-6,w-12);""")

# A4 technical document includes stock grouping, no third-party product images. Existing totals/prices unchanged.
once("<th>m</th><th>ສະເປັກ mm</th><th>kg</th>","<th>m</th><th>ສະເປັກ mm</th><th>ເສັ້ນ*</th><th>kg</th>")
once("</td><td>'+fmt(r.kg)+'</td><td>'+fmt(r.price,0)", "</td><td>'+esc(roleNumber(r,true))+'</td><td>'+fmt(r.kg)+'</td><td>'+fmt(r.price,0)")
once("</tbody></table><p class=\"tot\">ຍອດສະເພາະທີ່ປ້ອນ", "</tbody></table>'+stockPrint()+'<p class=\"tot\">ຍອດສະເພາະທີ່ປ້ອນ")
p.write_text(s)
