from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:160],s.count(a));s=s.replace(a,b,1)
once("function getBOQItems(m) {", """function srSalesBill(items,c=state.currency){
 const scale=c==='THB'?100:1;
 if(items.some(x=>!Number.isFinite(Number(x.qty))||Number(x.qty)<0||!Number.isFinite(Number(x.unitPrice))||Number(x.unitPrice)<0))return {lines:[],subtotal:NaN};
 const positive=items.filter(x=>Number(x.qty)>0);
 if(!positive.length)return {lines:[],subtotal:0};
 if(window.SmartRoofSalesNumbers){try{return window.SmartRoofSalesNumbers(positive,0,0,c);}catch(_){return {lines:[],subtotal:NaN};}}
 const lines=positive.map(x=>({...x,unitPrice:Math.round(Number(x.unitPrice)*scale)/scale,amount:Math.round(Math.round(Number(x.unitPrice)*scale)*Number(x.qty))/scale}));
 return {lines,subtotal:lines.reduce((a,b)=>a+Math.round(b.amount*scale),0)/scale};
}
function srSalesLineAmount(item,c=state.currency){return Number(item.qty)>0?srSalesBill([item],c).subtotal:0;}
function srSalesUnitPrice(item,c=state.currency){return srSalesBill([{...item,qty:1}],c).subtotal;}
function getBOQItems(m) {""")
once("  function srQuoteCategoryRows(lines,c,render){", "  if(typeof window!=='undefined')window.SmartRoofSalesNumbers=quoteTotals;\n  function srQuoteCategoryRows(lines,c,render){")
once("""      let subTiles = 0;
      let subAcc = 0;
      items.forEach((item) => {
        const lineTotal = item.qty * item.unitPrice;
        if (item.category === 'tiles') subTiles += lineTotal;
        else subAcc += lineTotal;
      });
      const grandTotal = subTiles + subAcc;""", """      const subTiles=srSalesBill(items.filter(x=>x.category==='tiles')).subtotal;
      const subAcc=srSalesBill(items.filter(x=>x.category!=='tiles')).subtotal;
      const grandTotal=srSalesBill(items).subtotal;""")
once("].map(g=>({...g,total:g.items.reduce((total,x)=>total+x.qty*x.unitPrice,0),", "].map(g=>({...g,total:srSalesBill(g.items).subtotal,")
once("        const lineTotal = item.qty * item.unitPrice;\n        return `", "        const lineTotal = srSalesLineAmount(item);\n        return `")
once("boqGroups[0].items.filter(x=>x.category!=='tiles').reduce((a,x)=>a+x.qty*x.unitPrice,0)", "srSalesBill(boqGroups[0].items.filter(x=>x.category!=='tiles')).subtotal")
once("        total: items.reduce((a, b) => a + b.qty * b.unitPrice, 0),", "        total: srSalesBill(items).subtotal,")
once("...p.items.map((i) => [i.name, i.qty, i.unit, i.unitPrice, i.qty * i.unitPrice, i.note]),", "...p.items.map((i) => [i.name, i.qty, i.unit, srSalesUnitPrice(i,p.currency), srSalesLineAmount(i,p.currency), i.note]),")
once("      let grandTotal=0;\n      for(const [label,rows]", "      const grandTotal=srSalesBill(items,curr).subtotal;\n      for(const [label,rows]")
once("        let subtotal=0;\n        for(const [idx,item] of rows.entries()){\n          const total=item.qty*item.unitPrice;subtotal+=total;grandTotal+=total;", "        const subtotal=srSalesBill(rows,curr).subtotal;\n        for(const [idx,item] of rows.entries()){\n          const total=srSalesLineAmount(item,curr);")
once("      if(missingSales)document.getElementById('estimateNotice').textContent+=' ຂາດລາຄາ '+missingSales+' ລາຍການ; ບໍ່ແມ່ນລາຄາສຸດທ້າຍ.';", "      if(missingSales)document.getElementById('estimateNotice').textContent+=' ຂາດລາຄາ '+missingSales+' ລາຍການ; ບໍ່ແມ່ນລາຄາສຸດທ້າຍ.';\n      if(!Number.isFinite(grandTotal)){document.getElementById('boqGrandTotal').textContent='—';document.getElementById('estimateNotice').textContent+=' ຕົວເລກລາຄາເກີນຂອບເຂດ; ກວດຄືນກ່ອນຂາຍ.';}")
once('                value="${item.unitPrice}"', '                value="${Number.isFinite(srSalesUnitPrice(item))?srSalesUnitPrice(item):String()}"')
once("write([label,idx+1,item.name,item.qty,item.unit,item.unitPrice,total,item.note]);","write([label,idx+1,item.name,item.qty,item.unit,srSalesUnitPrice(item,curr),total,item.note]);")
once("      const grandTotal=srSalesBill(items,curr).subtotal;\n      for(const [label,rows]", "      const grandTotal=srSalesBill(items,curr).subtotal;\n      if(!Number.isFinite(grandTotal)){showToast('ກວດລາຄາທີ່ຜິດພາດກ່ອນສົ່ງອອກ');return;}\n      for(const [label,rows]")
once("    function proExcel() {\n      const p = proSnapshot();", "    function proExcel() {\n      const p = proSnapshot();\n      if(!Number.isFinite(p.total))throw Error('ກວດລາຄາທີ່ຜິດພາດກ່ອນສົ່ງອອກ');")
once("zero:g.items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length", "zero:g.items.filter(x=>x.qty>0&&!(srSalesUnitPrice(x)>0)).length")
once("const missingSales=items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length", "const missingSales=items.filter(x=>x.qty>0&&!(srSalesUnitPrice(x)>0)).length")
once("const missing=items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length", "const missing=items.filter(x=>x.qty>0&&!(srSalesUnitPrice(x,curr)>0)).length")
once("p.items.some(x=>x.qty>0&&!(Number(x.unitPrice)>0))", "p.items.some(x=>x.qty>0&&!(srSalesUnitPrice(x,p.currency)>0))")
p.write_text(s)
