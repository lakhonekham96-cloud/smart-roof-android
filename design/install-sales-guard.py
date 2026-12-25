from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b,1)
# Persist only job-scoped draft data, never reviewed state or old preview HTML.
once("        paintQuote: paintQuote.slice(),\n        rain:", "        paintQuote: paintQuote.slice(),\n        salesDraft: window.SmartRoofSalesDraft?.snapshot()??null,\n        rain:")
# On rejected project/import keep current frame context intact.
once("      if(window.SmartRoofFrameUI)SmartRoofFrameUI.reset();\n      if (!p ||", "      if (!p ||")
once("if(t.accessoryTakeoff)accessoryEstimate(t.accessoryTakeoff);\n      Object.assign(state,", "if(t.accessoryTakeoff)accessoryEstimate(t.accessoryTakeoff);\n      if(window.SmartRoofFrameUI)SmartRoofFrameUI.reset();\n      Object.assign(state,")
once("      state.accessoryTakeoff=t.accessoryTakeoff?JSON.parse(JSON.stringify(t.accessoryTakeoff)):null;\n      camOrbit.preset = 'hero';", "      state.accessoryTakeoff=t.accessoryTakeoff?JSON.parse(JSON.stringify(t.accessoryTakeoff)):null;\n      window.SmartRoofSalesDraft?.restore(p.salesDraft);\n      camOrbit.preset = 'hero';")
once("return JSON.stringify([data,paintQuote,rain, ...['proName','proCustomer','proPhone']", "return JSON.stringify([data,paintQuote,rain,window.SmartRoofSalesDraft?.snapshot()??null, ...['proName','proCustomer','proPhone']")
# Pricing and PDF: the same exact minor-currency arithmetic for every sales-document type.
a=s.index('  function totals(items,pct,ship,currency){');b=s.index('  function money(n,c)',a)
s=s[:a]+"  function totals(items,pct,ship,currency){return quoteTotals(items,pct,ship,currency);}\n"+s[b:]
once("    const rows=srQuoteCategoryRows(t.lines,c,(x,i)=>'<tr><td>'+(i+1)", "    const missing=t.lines.filter(x=>x.qty>0&&!(x.unitPrice>0)).length;\n    const rows=srQuoteCategoryRows(t.lines,c,(x,i)=>'<tr><td>'+(i+1)")
once("+'</td><td class=\"num\">'+money(x.unitPrice,c)+'</td><td class=\"num\">'+money(x.amount,c)+'</td></tr>');", "+'</td><td class=\"num\">'+(x.unitPrice>0?money(x.unitPrice,c):'ລໍລາຄາ')+'</td><td class=\"num\">'+(x.unitPrice>0?money(x.amount,c):'—')+'</td></tr>');")
once("['ລວມສຸດທິ',t.total]].map", "[missing?'ຍອດສະເພາະລາຍການມີລາຄາ':'ລວມສຸດທິ',t.total]].map")
once("+'</p><table><thead><tr><th>#</th><th>ລາຍການວັດສະດຸ</th>", "+'</p>'+(missing?'<p style=\"color:#9a3412;font-weight:bold\">TOTAL INCOMPLETE · ຂາດລາຄາ '+missing+' ລາຍການ</p>':'')+'<table><thead><tr><th>#</th><th>ລາຍການວັດສະດຸ</th>")
once("+'</table><p>ທະນາຄານ: '+esc(p.bank)+'</p><p>ຊື່ບັນຊີ: '+esc(p.accountName)+' | ເລກບັນຊີ: '+esc(p.accountNo)+'</p><p>ຈຳນວນ", "+'</table><p>ຈຳນວນ")
once("const missing=isQuote()&&t.lines.some(x=>x.unitPrice===0);","const missing=t.lines.some(x=>x.unitPrice===0);")
once("$('salesPrint').textContent=draft?'PDF ສະບັບຮ່າງ':isQuote()?", "$('salesPrint').textContent=(draft||missing||kind==='invoice')?'PDF ສະບັບຮ່າງ':isQuote()?")
# Always-visible instructions and explicit new/same-job decision.
once('<p id="salesCurrency"></p><button id="salesMake" type="button">ກວດເອກະສານ</button>', '<p id="salesCurrency"></p><div id="salesOwnerWarning" hidden style="border:1px solid #fb923c;background:#fff4e5;padding:8px;border-radius:8px;margin:6px 0"><p>ຊື່ລູກຄ້າ ຫຼືໂຄງການປ່ຽນແລ້ວ; ກວດຂໍ້ມູນໃບເກົ່າກ່ອນ.</p><button type="button" id="salesSameJob">ຢືນຢັນວ່າແມ່ນງານດຽວກັນ</button></div><button type="button" id="salesNewDraft" style="padding:8px;border:1px solid #b5cbd5;border-radius:7px">ໃບສະເໜີລາຄາໃໝ່</button><p style="font-size:12px">ກົດກວດເອກະສານ ກ່ອນກົດ PDF.</p><button id="salesMake" type="button">ກວດເອກະສານ / ສ້າງ PDF</button>')
once("    const isQuote=()=>$('salesKind').value==='quote';",'''    let salesOwner=null;
    const owner=()=>['proName','proCustomer','proPhone'].map(id=>$(id)?.value.trim()||'');
    const ownerKey=o=>JSON.stringify(o);
    const hasSalesDetails=()=>$('salesRef').value.trim()||$('quoteTerms').value.trim()||$('quoteValidUntil').value||Number($('salesDiscount').value)!==0||Number($('salesDelivery').value)!==0;
    function ownerStale(){return !!(salesOwner&&hasSalesDetails()&&ownerKey(salesOwner)!==ownerKey(owner()));}
    function showOwnerWarning(){$('salesOwnerWarning').hidden=!ownerStale();}
    function clearSalesDraft(){
      for(const [id,v] of [['salesRef',''],['quoteTerms',''],['quoteValidUntil',''],['salesDiscount','0'],['salesDelivery','0'],['salesKind','quote']])$(id).value=v;
      salesOwner=null;reviewToken='';$('quoteReviewed').checked=false;currency=state.currency;$('salesCurrency').textContent=currency;
      $('salesStatus').textContent='';updateQuoteFields();showOwnerWarning();invalidate();
    }
    function draftSnapshot(){
      if(ownerStale()||!hasSalesDetails())return null;
      return {schema:'sr.sales.draft.v1',owner:owner(),currency:state.currency,kind:$('salesKind').value,reference:$('salesRef').value,validUntil:$('quoteValidUntil').value,terms:$('quoteTerms').value,discount:$('salesDiscount').value,delivery:$('salesDelivery').value};
    }
    function restoreDraft(d){
      clearSalesDraft();
      if(!d||d.schema!=='sr.sales.draft.v1'||!Array.isArray(d.owner)||ownerKey(d.owner)!==ownerKey(owner())||d.currency!==state.currency)return;
      const numeric=(v,max)=>typeof v==='string'&&v.trim()&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=max?v:'0';
      $('salesKind').value=['quote','boq','invoice'].includes(d.kind)?d.kind:'quote';
      $('salesRef').value=String(d.reference??'').slice(0,80);$('quoteTerms').value=String(d.terms??'').slice(0,1200);
      $('quoteValidUntil').value=/^\\d{4}-\\d{2}-\\d{2}$/.test(d.validUntil||'')?d.validUntil:'';
      $('salesDiscount').value=numeric(d.discount,100);$('salesDelivery').value=numeric(d.delivery,1e14);salesOwner=hasSalesDetails()?owner():null;
      updateQuoteFields();showOwnerWarning();invalidate();
    }
    window.SmartRoofSalesDraft={snapshot:draftSnapshot,restore:restoreDraft};
    $('salesNewDraft').onclick=()=>{if(hasSalesDetails()&&!confirm('ລ້າງຂໍ້ມູນໃບສະເໜີເກົ່າ (ບໍ່ລຶບ BOQ)?'))return;clearSalesDraft();};
    $('salesSameJob').onclick=()=>{salesOwner=owner();reviewToken='';$('quoteReviewed').checked=false;showOwnerWarning();invalidate();$('salesStatus').textContent='ກວດຂໍ້ມູນໃບສະເໜີລາຄາຄືນ.';};
    for(const id of ['salesRef','quoteTerms','quoteValidUntil','salesDiscount','salesDelivery'])for(const event of ['input','change'])$(id).addEventListener(event,()=>{if(!salesOwner||salesOwner.every(v=>!v))salesOwner=owner();if(!hasSalesDetails())salesOwner=null;showOwnerWarning()});
    for(const id of ['proName','proCustomer','proPhone'])for(const event of ['input','change'])$(id)?.addEventListener(event,()=>{if(salesOwner&&salesOwner.every(v=>!v))salesOwner=owner();showOwnerWarning();invalidate()});
    const isQuote=()=>$('salesKind').value==='quote';''')
once("    function preview(){\n      try{", "    function preview(){\n      try{\n        if(ownerStale()){showOwnerWarning();throw Error('ກວດຂໍ້ມູນລູກຄ້າ/ໂຄງການເກົ່າ ຫຼືສ້າງໃບໃໝ່');}\n        if(hasSalesDetails()&&!salesOwner)salesOwner=owner();")
once("          const p=JSON.parse(localStorage.getItem(key)||'{}')||{},snap=proSnapshot(),opts=quoteState();", "          if(ownerStale())throw Error('Stale quote details');\n          const p=JSON.parse(localStorage.getItem(key)||'{}')||{},snap=proSnapshot(),opts=quoteState();")
# Cap run separators: never silently treat a decimal comma as a second run.
once(" const segments=String(value).split(',').map(v=>v.trim());\n if(segments.length>100||segments.some(v=>!v||!Number.isFinite(Number(v))||Number(v)<=0||Number(v)>10000))throw Error('ປ້ອນຄວາມຍາວບວກ, ແຍກດ້ວຍ ,');",
""" if(String(value).includes(','))throw Error('ໃຊ້ . ສຳລັບທົດສະນິຍົມ ແລະ ; ແຍກແຕ່ລະເສັ້ນ (1.50; 2.40)');
 const segments=String(value).split(/[;\\n]/).map(v=>v.trim());
 if(segments.length>100||segments.some(v=>!/^\\d+(?:\\.\\d+)?$/.test(v)||!Number.isFinite(Number(v))||Number(v)<=0||Number(v)>10000))throw Error('ປ້ອນຄວາມຍາວບວກ, ແຍກດ້ວຍ ;');""")
once('<div id="ocCapInputs" class="oc-grid"><label>ສັນແຕ່ລະເສັ້ນ (m, ຂັ້ນດ້ວຍ ,)<input id="ocRidge" placeholder="5, 6" inputmode="decimal"></label><label>ຕະເຂ້ແຕ່ລະເສັ້ນ (m)<input id="ocHip" placeholder="4, 4" inputmode="decimal"></label><label>ຂອບແຕ່ລະເສັ້ນ (m)<input id="ocVerge" placeholder="3, 3" inputmode="decimal"></label></div>', '<div id="ocCapInputs" class="oc-grid"><label>ສັນແຕ່ລະເສັ້ນ (m; ແຍກດ້ວຍ ;)<input id="ocRidge" placeholder="5; 6" inputmode="text"></label><label>ຕະເຂ້ແຕ່ລະເສັ້ນ (m)<input id="ocHip" placeholder="4; 4" inputmode="text"></label><label>ຂອບແຕ່ລະເສັ້ນ (m)<input id="ocVerge" placeholder="3; 3" inputmode="text"></label></div>')
# Make incomplete pricing prominent on the BOQ screen, not only group header.
once("      document.getElementById('boqGrandTotal').textContent = `${fmtNum(grandTotal, state.currency === 'THB' ? 2 : 0)} ${currUnit}`;", """      const missingSales=items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length;
      document.getElementById('boqGrandTotal').textContent = `${fmtNum(grandTotal, state.currency === 'THB' ? 2 : 0)} ${currUnit}`+(missingSales?' · ຍອດຍັງບໍ່ຄົບ':'');
      if(missingSales)document.getElementById('estimateNotice').textContent+=' ຂາດລາຄາ '+missingSales+' ລາຍການ; ບໍ່ແມ່ນລາຄາສຸດທ້າຍ.';""")
# CSV and XML show incomplete warning rather than treating zero as free or final.
once("      write(['','','ລວມຫຼັງຄາ + ສີ (ບໍ່ລວມໄມ້ SHERA)','','','',grandTotal,'']);","      const missing=items.filter(x=>x.qty>0&&!(Number(x.unitPrice)>0)).length;\n      write(['','','ລວມຫຼັງຄາ + ສີ (ບໍ່ລວມໄມ້ SHERA)','','','',grandTotal,missing?'TOTAL INCOMPLETE: '+missing+' ລາຍການຂາດລາຄາ':'ກວດລາຄາຈິງກ່ອນສັ່ງ']);")
once("['ລວມທັງໝົດ', '', '', '', p.total, '']", "['ລວມທັງໝົດ', '', '', '', p.total, p.items.some(x=>x.qty>0&&!(Number(x.unitPrice)>0))?'TOTAL INCOMPLETE · ຂາດລາຄາ':'ກວດລາຄາຈິງກ່ອນສັ່ງ']")
p.write_text(s)
