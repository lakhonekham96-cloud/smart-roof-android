from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
once('function purchaseSummary(st,rows,print=false){',(d/'steel-preview-totals.js').read_text()+'\nfunction purchaseSummary(st,rows,print=false){')
once(" const vals=[['ຈຳນວນເຫຼັກເຕັມ',", """ const min=SmartRoofSteelPreview.preview(st,rows);
 const preliminary=(!ready||!v.complete)&&min;
 const hint=preliminary?'<div style="padding:9px;border:1px solid #e3cb91;background:#fff9e9;border-radius:8px;margin-bottom:8px"><b style="color:#815215">ຍອດຂັ້ນຕ່ຳ '+(!ready?'· ແບບຈຳລອງ/ຂໍ້ມູນບໍ່ຄົບ':'· ລໍກວດແຜນຕັດ')+'</b><div style="font-size:18px;font-weight:800;color:#815215">≥ '+fmt(min.bars,0)+' ເສັ້ນ</div><div>≥ '+fmt(min.kg,2)+' kg · '+(min.cost===null?'ລໍລາຄາ':('≥ '+fmt(min.cost,0)+' LAK'))+'</div><small>ສະເພາະແນວທີ່ມີສະເປັກ · ຄິດຕາມຄວາມຍາວລວມ, ບໍ່ແມ່ນຍອດສັ່ງຊື້.'+(min.overlong?' · '+min.overlong+' ແນວຍາວເກີນ '+stockText(st.stockM):'')+(min.missing?' · ຂາດສະເປັກ '+min.missing:'')+'</small></div>':'';
 const vals=[['ຈຳນວນເຫຼັກເຕັມ',""")
once(" const val=(x,unit,dec)=>x===null?'—':fmt(x,dec)+' '+unit;", " const val=(x,unit,dec)=>x===null?'ຍັງບໍ່ຄົບ':fmt(x,dec)+' '+unit;")
once(" return '<div class=\"rf-purchase-kpis\"", " return hint+'<div class=\"rf-purchase-kpis\"")
once("val(cost,'LAK',0)", "cost===null?'ລໍລາຄາ/ແຜນຕັດ':val(cost,'LAK',0)")
p.write_text(s)
