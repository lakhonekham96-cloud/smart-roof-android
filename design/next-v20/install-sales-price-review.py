from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
once('<label><input type="checkbox" id="quoteReviewed">', '''<p id="quotePriceStatus" role="status" style="font-size:12px;color:#815215">ລາຄາອ້າງອີງ · ກວດລາຄາຮ້ານກ່ອນອອກໃບຈິງ</p><label><input type="checkbox" id="quotePricesConfirmed"> ຢືນຢັນລາຄາປັດຈຸບັນທຸກລາຍການສຳລັບວຽກນີ້ (ບໍ່ແມ່ນລາຄາອ້າງອີງເທົ່ານັ້ນ)</label><label><input type="checkbox" id="quoteReviewed">''')
once("$('quoteReviewed').style.cssText='width:18px;height:18px;vertical-align:middle;margin-right:5px';","for(const id of ['quoteReviewed','quotePricesConfirmed'])$(id).style.cssText='width:18px;height:18px;vertical-align:middle;margin-right:5px';")
once("let currency=state.currency, reviewToken='';","let currency=state.currency, reviewToken='', priceToken='';")
once("const ownerKey=o=>JSON.stringify(o);","""const ownerKey=o=>JSON.stringify(o);
    // Explicit, session-only confirmation of the actual unit prices for this job.
    // A starter price may be confirmed unchanged; no invented supplier or date.
    const priceSignature=(snap,t)=>JSON.stringify([snap.name,snap.customer,snap.phone,snap.currency,t.lines.map(x=>[x.key??'',x.name,x.unit,x.unitPrice])]);
    function clearPriceConfirmation(){
      priceToken='';$('quotePricesConfirmed').checked=false;
      let count='';try{count=' '+getBOQItems(calculateRoofMetrics()).filter(x=>Number(x.qty)>0).length+' ລາຍການ';}catch(e){}
      $('quotePriceStatus').textContent='ລາຄາຍັງບໍ່ຢືນຢັນ'+count+' · ກວດລາຄາປັດຈຸບັນກ່ອນອອກໃບຈິງ';
    }
    function verifiedPrices(snap,t){
      const missing=t.lines.filter(x=>!(x.unitPrice>0)).length;
      const verified=!missing&&t.lines.length>0&&$('quotePricesConfirmed').checked&&priceToken===priceSignature(snap,t);
      if(!verified){priceToken='';$('quotePricesConfirmed').checked=false;}
      $('quotePriceStatus').textContent=verified?'ຢືນຢັນລາຄາ '+t.lines.length+' ລາຍການແລ້ວ':'ລາຄາຍັງບໍ່ຢືນຢັນ '+t.lines.length+' ລາຍການ (ລວມລາຄາອ້າງອີງ)'+(missing?' · ຂາດລາຄາ '+missing:'')+' · ລາຄານີ້ໃຊ້ປະເມີນກ່ອນ';
      return verified;
    }""")
once("salesOwner=null;reviewToken='';$('quoteReviewed').checked=false;currency=state.currency;", "salesOwner=null;reviewToken='';clearPriceConfirmation();$('quoteReviewed').checked=false;currency=state.currency;")
once("$('salesSameJob').onclick=()=>{salesOwner=owner();reviewToken='';", "$('salesSameJob').onclick=()=>{salesOwner=owner();reviewToken='';clearPriceConfirmation();")
once("if(currency!==state.currency){currency=state.currency;$('salesCurrency')", "if(currency!==state.currency){clearPriceConfirmation();currency=state.currency;$('salesCurrency')")
once("    updateQuoteFields();\n    $('salesCurrency').textContent=currency;", "    updateQuoteFields();clearPriceConfirmation();\n    $('salesCurrency').textContent=currency;")
once("const reviewed=isQuote()&&$('quoteReviewed').checked", "const priceOK=isQuote()&&verifiedPrices(snap,t);\n        const reviewed=priceOK&&$('quoteReviewed').checked")
once("if(t.lines.some(x=>!x.unitPrice)||!opts.reference", "if(!verifiedPrices(snap,t)||t.lines.some(x=>!x.unitPrice)||!opts.reference")
once("    $('quoteReviewed').addEventListener('change',()=>{","""    $('quotePricesConfirmed').addEventListener('change',()=>{
      const checked=$('quotePricesConfirmed').checked;
      priceToken='';reviewToken='';$('quoteReviewed').checked=false;
      if(checked)try{
        if(currency!==state.currency||ownerStale()||!isQuote())throw Error('Check current job and currency');
        const snap=proSnapshot(),t=quoteTotals(snap.items,$('salesDiscount').value,$('salesDelivery').value,snap.currency);
        if(!t.lines.length||t.lines.some(x=>!(x.unitPrice>0)))throw Error('Missing price');
        priceToken=priceSignature(snap,t);
      }catch(e){$('quotePricesConfirmed').checked=false;}
      preview();
    });
    $('quoteReviewed').addEventListener('change',()=>{""")
once("function resetReview(e){if(e.target===$('quoteReviewed'))return;reviewToken='';$('quoteReviewed').checked=false;invalidate();}","""function resetReview(e){if(e.target===$('quoteReviewed')||e.target===$('quotePricesConfirmed'))return;
      // Preserve price confirmation through editing quotation metadata, not job/material inputs.
      if(!panel.contains(e.target))clearPriceConfirmation();
      reviewToken='';$('quoteReviewed').checked=false;invalidate();
    }
    document.addEventListener('click',e=>{
      if(e.target.closest?.('#btnResetPrices,.curr-btn')){clearPriceConfirmation();reviewToken='';$('quoteReviewed').checked=false;invalidate();}
    },true);""")
once("+' '+snap.currency;return true;", "+' '+snap.currency+(isQuote()&&!priceOK?' · ລໍຢືນຢັນລາຄາ':'');return true;")
p.write_text(s)
