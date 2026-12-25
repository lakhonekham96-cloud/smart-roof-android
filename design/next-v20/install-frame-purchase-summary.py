from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
once('<div id="rf-stock-result" role="status">','<div id="rf-purchase-summary" role="status"></div><div id="rf-stock-result" role="status">')
once('function renderStock(){',(d/'frame-purchase-summary.js').read_text()+'''
function purchaseSummary(st,rows,print=false){
 const v=SmartRoofPurchaseSummary.estimate(st,rows),ready=spacing('ps')>0&&spacing('rs')>0&&!demo;
 const bars=v.complete&&ready?v.bars:null, mass=v.complete&&ready?v.stockKg:null,cost=ready?v.stockCost:null;
 const val=(x,unit,dec)=>x===null?'—':fmt(x,dec)+' '+unit;
 const vals=[['ຈຳນວນເຫຼັກເຕັມ',val(bars,'ເສັ້ນ',0)],['ນ້ຳໜັກຊື້ເຕັມເສັ້ນ',val(mass,'kg',2)],['ຄ່າເຫຼັກຊື້ເຕັມເສັ້ນ',val(cost,'LAK',0)]];
 return '<div class="rf-purchase-kpis" style="display:grid;gap:5px;background:#e7f3f1;border:1px solid #b5d9d6;border-radius:8px;padding:8px;margin:5px 0">'+vals.map(([k,x])=>'<div style="display:flex;align-items:start;justify-content:space-between;gap:8px;flex-wrap:wrap"><span style="font-size:12px">'+k+'</span><b style="color:#145e57;font-size:14px">'+x+'</b></div>').join('')+'<small style="font-size:11px;color:#526c78">'+(ready?'ປະເມີນຊື້ເຕັມເສັ້ນ · ລໍກວດຖ້າມີແນວຕໍ່, ສະເປັກຫຼືລາຄາຂາດ/ຕ່າງກັນ':'ລໍໃສ່ໄລຍະແປ ແລະຈັນທັນຈາກແບບຈິງ; DEMO ບໍ່ແມ່ນຍອດສັ່ງຊື້')+'</small></div>';
}
function renderStock(){''')
once(" $('stock-unit').textContent=stockText(stockM())+' / ເສັ້ນ';"," $('stock-unit').textContent=stockText(stockM())+' / ເສັ້ນ';\n $('purchase-summary').innerHTML=purchaseSummary(st,F.categories.map(record));")
once("$('stock-result').textContent='—';$('point-spec')","$('stock-result').textContent='—';$('purchase-summary').textContent='—';$('point-spec')")
once("ຍອດສະເພາະທີ່ປ້ອນ: ","ຄ່າຕາມຄວາມຍາວແນວ 3D (ບໍ່ແມ່ນເຕັມເສັ້ນ): ")
once("+'</section></div>'+boardStockNote()+","+'</section></div>'+purchaseSummary(SV.groups(F,F.categories.map(record),stockM()),F.categories.map(record),true)+boardStockNote()+")
once('ຍອດສະເພາະທີ່ປ້ອນ ','ຄ່າຕາມຄວາມຍາວແນວ 3D ')
once("const vals=[['ແບບ',","const vals=[['ແຂວງອ້າງອີງ','ສະຫວັນນະເຂດ'],['ແບບ',")
once("</style>\n<details id=\"rf-panel\"","""@media(max-width:560px){
.rf-board-row{grid-template-columns:minmax(0,1fr) auto!important;gap:6px;padding:9px 6px}
.rf-board-role{grid-column:1/-1;font-size:13px}.rf-board-role svg{width:48px;flex-basis:48px;height:40px}
.rf-board-spec{font-size:12px;overflow-wrap:normal!important}.rf-board-spec small{font-size:11px}
.rf-board-num{font-size:14px}.rf-stock-card .rf-spec{font-size:13px}
}
#paneBOQ #boqTableBody tr:not(.sr-boq-band) td:nth-child(3),#paneBOQ #boqTableBody tr:not(.sr-boq-band) td:nth-child(4){grid-column:1/-1!important;text-align:left!important;}
#paneBOQ #boqTableBody tr:not(.sr-boq-band) td{overflow-wrap:break-word!important;word-break:normal!important}
</style>
<details id="rf-panel\"""")
p.write_text(s)
