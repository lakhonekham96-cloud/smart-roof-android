  const quoteCssFont='__QUOTE_FONT__';
  function quoteToday(now=new Date()){
    const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Vientiane',year:'numeric',month:'2-digit',day:'2-digit'});
    const e=Object.fromEntries(f.formatToParts(now).map(p=>[p.type,p.value]));
    return [e.year,e.month,e.day].join('-');
  }
  const quoteDisplayDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.split('-').reverse().join('/'):'—';
  function quoteTotals(items,pct,ship,c){
    if(!['LAK','THB'].includes(c))throw Error('ສະກຸນເງິນບໍ່ຖືກຕ້ອງ');
    const scale=c==='THB'?100n:1n, limit=100000000000000n;
    function rational(v){
      if((typeof v!=='number'&&typeof v!=='string')||(typeof v==='string'&&!v.trim()))throw Error('ຈຳນວນ ຫຼື ລາຄາບໍ່ຖືກຕ້ອງ');
      const n=Number(v);if(!Number.isFinite(n)||n<0||n>1e14)throw Error('ຈຳນວນ ຫຼື ລາຄາເກີນຂອບເຂດ');
      const [s,e='0']=n.toString().split('e'),[a,b='']=s.split('.');
      const exp=Number(e)-b.length, k=BigInt(a+b);
      return exp>=0?[k*10n**BigInt(exp),1n]:[k,10n**BigInt(-exp)];
    }
    const round=(n,d)=>(n*2n+d)/(d*2n);
    const toMinor=v=>{const [n,d]=rational(v);return round(scale*n,d)};
    const checked=x=>{if(x>limit)throw Error('ຍອດລວມເກີນຂອບເຂດ');return x};
    let subtotal=0n;
    const lines=[];
    for(const x of items){
      const [n,d]=rational(x.qty);if(n===0n)continue;
      const price=checked(toMinor(x.unitPrice)),amount=checked(round(price*n,d));
      subtotal=checked(subtotal+amount);
      lines.push({...x,qty:Number(x.qty),unitPrice:Number(price)/Number(scale),amount:Number(amount)/Number(scale)});
    }
    if(!lines.length)throw Error('ບໍ່ມີລາຍການສະເໜີລາຄາ');
    const [n,d]=rational(pct);if(n>100n*d)throw Error('ສ່ວນຫຼຸດຕ້ອງຢູ່ລະຫວ່າງ 0–100%');
    const discount=round(subtotal*n,d*100n),delivery=checked(toMinor(ship));
    const major=v=>Number(v)/Number(scale);
    return {lines,subtotal:major(subtotal),discount:major(discount),delivery:major(delivery),total:major(checked(subtotal-discount+delivery))};
  }
  function quoteHtml(p,t,c,m){
    const missing=t.lines.filter(x=>x.unitPrice===0).length;
    const ref=String(m.reference||'').trim(), valid=m.validUntil||'', expired=valid&&valid<m.date;
    const reviewed=!!m.reviewed&&!missing&&!!ref&&!expired;
    const note=String(m.terms||'').trim();
    const val=x=>esc(String(x??'').trim()||'—');
    const moneyCell=x=>money(x,c);
    const dash='—';
    const f=(label,x)=>'<div><dt>'+label+'</dt><dd>'+val(x)+'</dd></div>';
    const rows=t.lines.map((x,i)=>'<tr><td class="idx">'+(i+1)+'</td><td class="description">'+boqCategoryIcon(x)+val(x.name)+(x.note?'<small>'+esc(x.note)+'</small>':'')+'</td><td class="num">'+esc(x.qty)+'</td><td>'+val(x.unit)+'</td><td class="num">'+(x.unitPrice?moneyCell(x.unitPrice):'<span class="unpriced">ລໍລາຄາ</span>')+'</td><td class="num'+(x.unitPrice?'':' unpriced')+'">'+(x.unitPrice?moneyCell(x.amount):dash)+'</td></tr>').join('');
    const sub=(label,v)=>'<div class="sumrow"><span>'+label+'</span><b>'+v+'</b></div>';
    const partial=missing?'ຍອດສະເພາະລາຍການທີ່ມີລາຄາ':'ລວມສຸດທິ';
    const reason=[missing?('ຂາດລາຄາ '+missing+' ລາຍການ. ບໍ່ໃຫ້ໃຊ້ຍອດນີ້ເປັນລາຄາສຸດທ້າຍ.'):null,!ref?'ຍັງບໍ່ມີເລກທີເອກະສານ.':null,!m.reviewed?'ຍັງບໍ່ໄດ້ຢືນຢັນຈຳນວນ ແລະລາຄາ.':null,expired?'ວັນໝົດອາຍຸກ່ອນວັນອອກເອກະສານ.':null].filter(Boolean).join(' ');
    const logo='<svg aria-hidden="true" viewBox="0 0 40 40" width="36" height="36"><rect width="40" height="40" rx="9" fill="#12344a"/><path d="M7 20 20 10l13 10-3 4-10-8-10 8z" fill="#ecf9fb"/><path d="m11 26 9-7 9 7-3 3-6-5-6 5z" fill="#40d9bf"/></svg>';
    const bank=reviewed&&p.bank&&p.accountNo?'<div class="box bank"><h2>ຂໍ້ມູນຊຳລະເງິນ</h2><div>'+val(p.bank)+' · '+val(p.accountName)+' · '+val(p.accountNo)+'</div></div>':'';
    const sign=(label,name)=>'<div><div class="sigline"></div><strong>'+label+'</strong>'+(name?'<div>'+val(name)+'</div>':'')+'</div>';
    const css='@font-face{font-family:QuoteLao;src:url(data:font/ttf;base64,'+quoteCssFont+') format("truetype");font-display:block}'+
      '@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}html{color:#142e40;background:#fff}body{margin:0;padding:16px;font:11px/1.42 QuoteLao,Arial,sans-serif;overflow-wrap:anywhere}main{max-width:850px;margin:auto}header{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #157d76;padding-bottom:10px}header h2{margin:0}.seller{display:flex;gap:10px;align-items:center;min-width:0}.seller svg{flex:none}.issuer{color:#425b66}.tag{font:700 10px/1.1 Arial,sans-serif;letter-spacing:1.15px;color:#11635f;white-space:nowrap}.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,143px);gap:12px;align-items:end;padding:14px 0 9px}h1{font-size:24px;color:#12344a;margin:0}.en{font-size:10px;letter-spacing:1.8px;color:#49636c;font-weight:bold}.badge{display:inline-block;padding:2px 6px;border:1px solid #157d76;color:#11635f;border-radius:4px;margin-top:4px;font-size:9px}.draft{color:#873419;border-color:#aa5131}.meta,dl,dd,p{margin:0}dt{color:#46616b;font-size:9px}dd{font-weight:700}.cards{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:4px 0 10px}.box{border:1px solid #cbdcdc;border-radius:7px;padding:8px 10px}.box h2{margin:0 0 3px;font-size:11px;color:#0c625f}.notice{margin:6px 0 9px;border-left:3px solid #a34f2a;background:#fff5ed;padding:6px 8px;color:#753314}.lineTable{width:100%;border-collapse:collapse;table-layout:fixed}.lineTable thead{display:table-header-group}.lineTable th{font-size:9px;text-align:left;background:#e8f2f2;color:#12414c;border-bottom:1px solid #85afb0}.lineTable td,.lineTable th{padding:5px 4px;vertical-align:top;overflow-wrap:anywhere}.lineTable td{border-bottom:1px solid #dce7e7}.lineTable tr:nth-child(even) td{background:#f8fbfb}.lineTable .num{text-align:right;font-variant-numeric:tabular-nums}.idx{color:#5b737b}.description{font-weight:700}.description .sr-boq-symbol{width:28px;height:24px;vertical-align:middle;margin-right:5px}.lineTable small{font-weight:400;display:block;color:#506974;font-size:8px}.unpriced{color:#953f26}.totals{margin:10px 0 7px auto;border:1px solid #b9d2d4;border-radius:7px;padding:4px 8px;width:min(100%,280px);break-inside:avoid}.sumrow{display:flex;justify-content:space-between;gap:8px;padding:3px 2px}.sumrow b{text-align:right;font-variant-numeric:tabular-nums}.final{border-top:2px solid #157d76;margin-top:2px;color:#12344a;font-size:13px;font-weight:700}.terms,.bank{margin-top:6px}.terms p{white-space:pre-wrap}.sign{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:14px 8px 9px;text-align:center;break-inside:avoid;page-break-inside:avoid}.sigline{border-top:1px solid #718a92;margin:14px auto 4px;width:88%}.foot{border-top:1px solid #bfd5d5;padding-top:6px;color:#536c76;font-size:8px}.sign strong{font-size:10px}@media print{body{padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.lineTable tr,header,.hero,.cards,.notice,.bank{break-inside:avoid;page-break-inside:avoid}}@media screen and (max-width:450px){body{padding:8px;font-size:10px}.hero{grid-template-columns:minmax(0,1fr) 90px}h1{font-size:17px}.tag{display:none}.lineTable td,.lineTable th{padding:4px 2px}.lineTable th{font-size:8px}}';
    return '<!doctype html><html lang="lo"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SMART ROOF Quotation</title><style>'+css+'</style></head><body><main id="smartroofQuotation2027"><header><div class="seller">'+logo+'<div><h2>'+val(p.company)+'</h2><p class="issuer">'+val(p.address)+(p.companyPhone?' · '+val(p.companyPhone):'')+(p.tax?' · ເລກພາສີ '+val(p.tax):'')+'</p></div></div><span class="tag">SMART ROOF</span></header>'+
      '<section class="hero"><div><div class="en">QUOTATION</div><h1>ໃບສະເໜີລາຄາ</h1><span class="badge'+(reviewed?'':' draft')+'">'+(reviewed?'ກວດທົບທວນແລ້ວ':'ສະບັບຮ່າງ · DRAFT')+'</span></div><dl class="meta">'+f('ເລກທີ',ref)+f('ວັນອອກເອກະສານ',quoteDisplayDate(m.date))+(valid?f('ລາຄາມີຜົນເຖິງ',quoteDisplayDate(valid)):'')+'</dl></section>'+
      '<div class="cards"><div class="box"><h2>ສະເໜີໃຫ້</h2><b>'+val(m.customer)+'</b>'+(m.phone?'<p>'+val(m.phone)+'</p>':'')+'</div><div class="box"><h2>ໂຄງການ</h2><b>'+val(m.project)+'</b><p>'+val(m.roof)+'</p></div></div>'+
      (reviewed?'':'<p class="notice">'+esc(reason)+' '+(missing?'TOTAL INCOMPLETE':'')+'</p>')+
      '<table class="lineTable"><colgroup><col style="width:5%"><col style="width:38%"><col style="width:9%"><col style="width:10%"><col style="width:18%"><col style="width:20%"></colgroup><thead><tr><th>#</th><th>ລາຍການ</th><th class="num">ຈຳນວນ</th><th>ໜ່ວຍ</th><th class="num">ລາຄາ/ໜ່ວຍ</th><th class="num">ຈຳນວນເງິນ ('+c+')</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<section class="totals">'+sub('ລວມວັດສະດຸ',moneyCell(t.subtotal))+sub('ສ່ວນຫຼຸດ',t.discount?'−'+moneyCell(t.discount):moneyCell(0))+sub('ຂົນສົ່ງ',moneyCell(t.delivery))+'<div class="sumrow final"><span>'+partial+'</span><b>'+moneyCell(t.total)+' '+c+'</b></div></section>'+
      '<p class="foot">ຮູບປະກອບຕາມປະເພດ ບໍ່ແມ່ນຮູບສິນຄ້າຈິງ. ລວມສະເພາະລາຍການທີ່ລະບຸ; ບໍ່ໄດ້ຄິດພາສີເພີ່ມອັດຕະໂນມັດ. ກວດຂະໜາດໜ້າວຽກ ແລະສະເປັກກ່ອນສັ່ງ.</p>'+
      (note?'<div class="box terms"><h2>ເງື່ອນໄຂ / ໝາຍເຫດ</h2><p>'+esc(note)+'</p></div>':'')+bank+
      '<div class="sign">'+sign('ຜູ້ສະເໜີລາຄາ',p.summarizer||p.branch)+sign('ຜູ້ຮັບໃບສະເໜີ',m.customer)+'</div></main></body></html>';
  }

