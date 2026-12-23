"""Install the offline A4 quote renderer without replacing other sales documents."""
import base64
import shutil
import sys
from pathlib import Path

p=Path(sys.argv[1]); root=Path(__file__).parent; s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
font=root/'quote-font'/'NotoSansLao-Regular.ttf'
icons=(root/'boq-symbols.js').read_text()
template=icons+'\n'+(root/'quote-template.js').read_text().replace('__QUOTE_FONT__',base64.b64encode(font.read_bytes()).decode('ascii'))
assert '</script' not in template.lower()
(p.parent/'licenses').mkdir(exist_ok=True)
shutil.copyfile(root/'quote-font'/'OFL.txt',p.parent/'licenses'/'noto-sans-lao.txt')
patch('  function documentHtml(kind,p,t,c,meta){',template+'\n  function documentHtml(kind,p,t,c,meta){\n    if(kind===\'quote\')return quoteHtml(p,t,c,meta);')
patch("<option value=\"quote\">Quotation</option>","<option value=\"quote\">ໃບສະເໜີລາຄາ · Quotation</option>")
patch('<p id="salesCurrency"></p>','''<div id="quoteOptions" style="border-top:1px solid #d5e1e5;padding-top:5px">
 <label>ລາຄາມີຜົນເຖິງ (ບໍ່ບັງຄັບ)<input type="date" id="quoteValidUntil"></label>
 <label>ເງື່ອນໄຂ / ໝາຍເຫດ (ບໍ່ບັງຄັບ)<textarea id="quoteTerms" maxlength="1200" rows="2" style="display:block;width:100%;padding:8px;border:1px solid #94a3b8;border-radius:6px"></textarea></label>
 <label><input type="checkbox" id="quoteReviewed"> ຂ້ອຍກວດແລ້ວວ່າຈຳນວນ ແລະລາຄາຖືກຕ້ອງ</label>
 </div><p id="salesCurrency"></p>'''.replace('\n',''))
patch('<a id="salesPrint" hidden>PDF / Print</a>','<a id="salesPrint" hidden>PDF / ພິມ</a>')
patch("    let currency=state.currency;\n    $('salesCurrency')","""    $('quoteReviewed').style.cssText='width:18px;height:18px;vertical-align:middle;margin-right:5px';
    let currency=state.currency, reviewToken='';
    const isQuote=()=>$('salesKind').value==='quote';
    const quoteState=()=>({reference:$('salesRef').value.trim(),date:quoteToday(),validUntil:$('quoteValidUntil').value,terms:$('quoteTerms').value.trim()});
    function quoteToken(p,snap,t,opts){
      return JSON.stringify([p,snap.name,snap.customer,snap.phone,snap.currency,state.shape,snap.metrics.W,snap.metrics.L,snap.metrics.slopedArea,state.accessoryTakeoff??null,t,opts]);
    }
    function updateQuoteFields(){$('quoteOptions').hidden=!isQuote();}
    updateQuoteFields();
    $('salesCurrency')""")
patch("        const t=totals(snap.items,$('salesDiscount').value,$('salesDelivery').value,snap.currency);","""        const t=(isQuote()?quoteTotals:totals)(snap.items,$('salesDiscount').value,$('salesDelivery').value,snap.currency);
        const opts=quoteState();
        const reviewed=isQuote()&&$('quoteReviewed').checked&&reviewToken===quoteToken(p,snap,t,opts);
        if(isQuote()&&$('quoteReviewed').checked&&!reviewed){$('quoteReviewed').checked=false;reviewToken='';}""")
patch("{reference:$('salesRef').value,date:new Date().toLocaleDateString('en-CA'),customer:snap.customer", "{...opts,reviewed,customer:snap.customer")
patch("kind==='boq'||t.lines.some(x=>String(x.name).length>80)","kind==='boq'||(kind!=='quote'&&t.lines.some(x=>String(x.name).length>80))")
patch("        $('salesStatus').textContent='ລວມສຸດທິ '+money(t.total,snap.currency)+' '+snap.currency;return true;","""        const missing=isQuote()&&t.lines.some(x=>x.unitPrice===0);
        const draft=isQuote()&&(!reviewed||missing||!opts.reference||(opts.validUntil&&opts.validUntil<opts.date));
        $('salesPrint').textContent=draft?'PDF ສະບັບຮ່າງ':isQuote()?'PDF / ພິມ A4':'PDF / ພິມ';
        $('salesStatus').textContent=(missing?'ຍອດຍັງບໍ່ຄົບ · ':draft?'ສະບັບຮ່າງ · ':'ລວມສຸດທິ ')+money(t.total,snap.currency)+' '+snap.currency;return true;""")
patch("    $('salesMake').onclick=preview;","""    $('quoteReviewed').addEventListener('change',()=>{
      reviewToken='';
      if($('quoteReviewed').checked){
        try{
          if(currency!==state.currency){$('quoteReviewed').checked=false;preview();return;}
          const p=JSON.parse(localStorage.getItem(key)||'{}')||{},snap=proSnapshot(),opts=quoteState();
          const t=quoteTotals(snap.items,$('salesDiscount').value,$('salesDelivery').value,snap.currency);
          if(t.lines.some(x=>!x.unitPrice)||!opts.reference||(opts.validUntil&&opts.validUntil<opts.date))$('quoteReviewed').checked=false;
          else reviewToken=quoteToken(p,snap,t,opts);
        }catch(e){$('quoteReviewed').checked=false;reviewToken='';}
      }
      preview();
    });
    $('salesKind').addEventListener('change',updateQuoteFields);
    $('salesMake').onclick=preview;""")
patch("    document.addEventListener('input',invalidate);\n    document.addEventListener('change',invalidate);","""    function resetReview(e){if(e.target===$('quoteReviewed'))return;reviewToken='';$('quoteReviewed').checked=false;invalidate();}
    document.addEventListener('input',resetReview);
    document.addEventListener('change',resetReview);""")
patch("module.exports={totals,documentHtml}","module.exports={totals,documentHtml,quoteTotals,quoteHtml,quoteToday,boqMaterialKind}")
patch('function getBOQItems(m) {',icons+'\nfunction getBOQItems(m) {')
patch('<div class="boq-product"><div class="font-bold">${item.name}</div></div>',
 '<div class="boq-product"><div class="font-bold" style="display:flex;align-items:center;gap:8px">${boqCategoryIcon(item)}<span style="min-width:0">${boqItemNameHtml(item.name)}</span></div></div>')
patch('<!-- COMPACT STICKY TOP BAR -->','<style>.boq-product .sr-boq-symbol{display:inline-block;flex:0 0 49px;max-width:23%;height:auto;border:0}</style>\n  <!-- COMPACT STICKY TOP BAR -->')
patch('<p id="boqSubtitle"', '<p class="text-xs text-slate-500">ຮູບປະກອບຕາມປະເພດ; ສີ ແລະຮູບຊົງອາດຕ່າງຈາກສິນຄ້າຈິງ.</p><p id="boqSubtitle"')
patch("for(const row of [['Material / Spec','Qty','Unit'],...q.rows.map((r,i)=>[r[0]+' | '+ev[i].status+' · '+ev[i].note,r[1],r[2]])]){const tr=table.insertRow();for(const v of row){const td=tr.insertCell();td.textContent=v;td.style.padding='4px'}}",
 "for(const [n,row] of [['Material / Spec','Qty','Unit'],...q.rows.map((r,i)=>[r[0]+' | '+ev[i].status+' · '+ev[i].note,r[1],r[2]])].entries()){const tr=table.insertRow();for(const [c,v] of row.entries()){const td=tr.insertCell();if(n&&c===0)td.insertAdjacentHTML('afterbegin',boqCategoryIcon({key:audit.priceKey(pending.tile,n-1,pending.geometryRevision)}));td.append(document.createTextNode(v));td.style.padding='4px'}}")
p.write_text(s)

