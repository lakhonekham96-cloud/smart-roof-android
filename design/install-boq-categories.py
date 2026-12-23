"""Apply roof/paint BOQ grouping without changing existing item/quote engines."""
from pathlib import Path
import sys

target = Path(sys.argv[1])
s = target.read_text()
if "sr-boq-category-layout" in s:
    raise SystemExit("BOQ category installer already applied")

def patch(old, new):
    global s
    assert s.count(old) == 1, (old[:100], s.count(old))
    s = s.replace(old, new)

# Override only the existing card table, never a SHERA-owned table.
patch('</style><script>/* Photo-inspired roof geometries: shared primary viewer geometry, no measured plans. */', '''</style><style id="sr-boq-category-layout">
#paneBOQ #boqTableBody tr.sr-boq-band{grid-column:1/-1!important;display:block!important;color:#fff!important;border:0!important;box-shadow:none!important;margin:8px 0 0!important;padding:0!important;break-after:avoid}
#paneBOQ #boqTableBody tr.sr-boq-band:first-child{margin-top:0!important}
#paneBOQ #boqTableBody tr.sr-boq-band td{grid-column:1/-1!important;padding:0!important;display:block!important;min-width:0}
.sr-boq-band-inner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px;padding:12px;border-radius:12px;background:#164f50;color:#fff}
.sr-boq-band[data-boq-section="paint"] .sr-boq-band-inner{background:#53466e}
.sr-boq-band-title{font-size:14px;font-weight:800}.sr-boq-band-total{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.sr-boq-band-meta{flex-basis:100%;font-size:11px;line-height:1.45;color:#f0f8ff;overflow-wrap:anywhere}
.sr-boq-band-meta span{font-weight:800;color:#ffefae}
.sr-boq-band-meta small{display:block;font:inherit}
#paneBOQ #boqTableBody tr[data-boq-item="paint"]{border-inline-start:3px solid #78678f!important}
#paneBOQ #boqTableBody tr[data-boq-item="roof"]{border-inline-start:3px solid #26847b!important}
#paneBOQ #boqTableBody + tfoot{display:table!important;width:100%!important;margin-top:8px}
#paneBOQ #boqTableBody + tfoot td{overflow-wrap:anywhere}
@media print{
 .sr-boq-band-inner{background:#e9f1f2!important;color:#16343d!important;border:1px solid #9fbfc1}
 .sr-boq-band-meta,.sr-boq-band-meta span{color:#16343d!important}
}
</style><script>/* Photo-inspired roof geometries: shared primary viewer geometry, no measured plans. */''')

# Keep data-model category values (tiles / acc) untouched. Separate using stable paint IDs.
patch("    document.getElementById('boqTableBody').innerHTML = items.map((item, idx) => {", """    const boqGroups = [
        {id:'roof',title:'BOQ ຫຼັງຄາ',items:items.filter(x=>!x.key.startsWith('paint_'))},
        {id:'paint',title:'BOQ ສີ',items:items.filter(x=>x.key.startsWith('paint_'))}
      ].map(g=>({...g,total:g.items.reduce((total,x)=>total+x.qty*x.unitPrice,0),
        active:g.items.filter(x=>x.qty>0).length,zero:g.items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length}));
    document.getElementById('boqTableBody').innerHTML = boqGroups.map(group=>{
      const header='<tr class="sr-boq-band" data-boq-section="'+group.id+'"><td colspan="6"><div class="sr-boq-band-inner"><strong class="sr-boq-band-title">'+group.title+'</strong><b class="sr-boq-band-total" id="boqCategoryTotal-'+group.id+'">'+fmtNum(group.total,state.currency==='THB'?2:0)+' '+currUnit+'</b><div class="sr-boq-band-meta">'+group.active+' ລາຍການທີ່ມີຈຳນວນ'+(group.zero?' · <span>ກວດລາຄາ 0: '+group.zero+' ລາຍການ</span>':'')+(!group.active&&group.id==='paint'?'<small>ຍັງບໍ່ມີລາຍການ. ເພີ່ມສີຈາກເມນູ TOA.</small>':'')+'</div></div></td></tr>';
      return header+group.items.map((item, idx) => {""")
patch('<tr class="hover:bg-slate-50 ${item.qty === 0 ? \'opacity-40\' : \'\'}">', '<tr data-boq-item="${group.id}" class="hover:bg-slate-50 ${item.qty === 0 ? \'opacity-40\' : \'\'}">')
patch("""      }).join('');

      document.getElementById('boqSubTiles').textContent""", """      }).join('');
    }).join('');

      document.getElementById('boqSubTiles').textContent""")
patch("ລວມຄ່າອຸປະກອນ ແລະ ສີທີ່ເພີ່ມ:", "ລວມຄ່າອຸປະກອນຫຼັງຄາ:")
patch("""                  <tr class="bg-teal-50 text-teal-950 text-sm sm:text-base">
                    <td colspan="5" class="py-3 px-3 text-right font-extrabold">ລວມມູນຄ່າທັງໝົດ (Grand Total):</td>""", """                  <tr>
                    <td colspan="5" class="py-2 px-3 text-right text-xs text-slate-600">ລວມຄ່າສີ:</td>
                    <td id="boqSubPaint" class="py-2 px-3 text-right font-mono text-slate-800">0</td>
                  </tr>
                  <tr class="bg-teal-50 text-teal-950 text-sm sm:text-base">
                    <td colspan="5" class="py-3 px-3 text-right font-extrabold">ລວມຫຼັງຄາ + ສີ (ບໍ່ລວມໄມ້ SHERA):</td>""")
patch("document.getElementById('boqSubAcc').textContent = `${fmtNum(subAcc, state.currency === 'THB' ? 2 : 0)} ${currUnit}`;", """document.getElementById('boqSubAcc').textContent = `${fmtNum(boqGroups[0].items.filter(x=>x.category!=='tiles').reduce((a,x)=>a+x.qty*x.unitPrice,0), state.currency === 'THB' ? 2 : 0)} ${currUnit}`;
      document.getElementById('boqSubPaint').textContent = `${fmtNum(boqGroups[1].total, state.currency === 'THB' ? 2 : 0)} ${currUnit}`;""")
patch('<div class="rk-label">ງົບປະມານລວມ</div><div class="rk-value text-emerald-300">', '<div class="rk-label">ງົບຫຼັງຄາ + ສີ</div><div class="rk-value text-emerald-300">')
patch('<div class="text-[11px] font-semibold text-slate-500">ງົບປະມານ (<span class="curr-label">ກີບ</span>)</div>', '<div class="text-[11px] font-semibold text-slate-500">ຫຼັງຄາ + ສີ (<span class="curr-label">ກີບ</span>)</div>')
patch('<div class="text-[10px] text-slate-500 mt-0.5">ກະເບື້ອງ & ຄອບຄົບຊຸດ</div>', '<div class="text-[10px] text-slate-500 mt-0.5">ບໍ່ລວມໄມ້ SHERA</div>')

# CSV remains one downloadable file, with explicit category + subtotal records.
start = s.index("      let csv = '\\uFEFF';", s.index('    function exportBOQToCSV()'))
end = s.index("      const blob = new Blob([csv]", start)
s = s[:start] + '''      let csv = '\\uFEFF';
      const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
      const write=row=>{csv+=row.map(cell).join(',')+'\\n'};
      write(['ໝວດ','ລຳດັບ','ລາຍການວັດສະດຸ','ຈຳນວນ','ໜ່ວຍ','ລາຄາ/ໜ່ວຍ ('+curr+')','ລວມເງິນ ('+curr+')','ໝາຍເຫດ']);
      let grandTotal=0;
      for(const [label,rows] of [['ຫຼັງຄາ',items.filter(x=>!x.key.startsWith('paint_'))],['ສີ',items.filter(x=>x.key.startsWith('paint_'))]]){
        let subtotal=0;
        for(const [idx,item] of rows.entries()){
          const total=item.qty*item.unitPrice;subtotal+=total;grandTotal+=total;
          write([label,idx+1,item.name,item.qty,item.unit,item.unitPrice,total,item.note]);
        }
        write([label,'','ລວມໝວດ','','','',subtotal,'']);
      }
      write(['','','ລວມຫຼັງຄາ + ສີ (ບໍ່ລວມໄມ້ SHERA)','','','',grandTotal,'']);

''' + s[end:]

# PDF/quote grouping: input t.lines already has exact approved quote amounts,
# unlike live calculator preview; use those amounts unchanged. Keep single-category
# quote formatting unchanged if no paint was added. Group display only.
patch("  function quoteHtml(p,t,c,m){", """  function srQuoteCategoryRows(lines,c,render){
    const groups=[['ຫຼັງຄາ',lines.filter(x=>!String(x.key||'').startsWith('paint_'))],['ສີ',lines.filter(x=>String(x.key||'').startsWith('paint_'))]];
    if(!groups[1][1].length)return lines.map(render).join('');
    let i=0;
    return groups.filter(g=>g[1].length).map(([label,rows])=>{
      const subtotal=rows.reduce((total,x)=>total+Number(x.amount),0);
      const warning=rows.some(x=>x.unitPrice===0)?' · ກວດລາຄາ 0':'';
      return '<tr data-quote-boq-section="'+(label==='ສີ'?'paint':'roof')+'"><td colspan="6" style="background:#e2eeee;color:#163e44;font-weight:bold;padding:6px">BOQ '+label+' · '+rows.length+' ລາຍການ · '+money(subtotal,c)+' '+c+warning+'</td></tr>'+rows.map(x=>render(x,i++)).join('');
    }).join('');
  }
  function quoteHtml(p,t,c,m){""")
# Both original row render closures are preserved verbatim, but sections are
# inserted in their generated HTML when paint exists.
for signature in ['  function quoteHtml(p,t,c,m){','  function documentHtml(kind,p,t,c,meta){']:
    begin=s.index('const rows=t.lines.map((x,i)=>',s.index(signature))
    finish=s.index(".join('');",begin)+len(".join('');")
    old=s[begin:finish]
    assert old.endswith(").join('');"), old[-50:]
    new=old.replace('const rows=t.lines.map((x,i)=>','const rows=srQuoteCategoryRows(t.lines,c,(x,i)=>',1)[:-len(").join('');")]+');'
    s=s[:begin]+new+s[finish:]

# Add an explicit scope warning at the sale-document UI, not inside customer quote.
patch('SMART ROOF SALES PRO • ເອກະສານຂາຍ</h2><p>', 'SMART ROOF SALES PRO • ເອກະສານຂາຍ</h2><p>BOQ ຫຼັງຄາ + ສີ; BOQ ໄມ້ SHERA ແຍກຕ່າງຫາກ.</p><p>')
# Accessible shortcuts between the three independent material sections.
patch('<article id="roofSheraBoqCard"', '''<style>
#roofBoqNav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:4px 0}
#roofBoqNav button{min-height:44px;border:1px solid #b8d3d3;background:#fff;border-radius:10px;font-size:12px;font-weight:800;color:#155a5b;min-width:0;padding:5px;overflow-wrap:anywhere}
#roofBoqNav button:active{background:#d8f0ed}
#roofSheraBoqCard,#boqTableBody .sr-boq-band{scroll-margin-top:130px}
</style><nav id="roofBoqNav" class="no-print" aria-label="ເລືອກໝວດ BOQ">
<button type="button" onclick="document.querySelector('[data-boq-section=roof]').scrollIntoView({block:'start'})">ຫຼັງຄາ</button>
<button type="button" onclick="document.getElementById('roofSheraBoqCard').scrollIntoView({block:'start'})">ໄມ້ SHERA</button>
<button type="button" onclick="document.querySelector('[data-boq-section=paint]').scrollIntoView({block:'start'})">ສີ</button>
</nav><article id="roofSheraBoqCard"''')
target.write_text(s)
print('Installed SMART ROOF BOQ roof/paint categories (no calculation engine changes)')
