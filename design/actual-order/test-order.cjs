const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
const assets=path.resolve(process.argv[2]||'assets');
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://127.0.0.1').pathname;if(p==='/api/status'){res.setHeader('Content-Type','application/json');return res.end('{"configured":false,"providers":[]}')};const f=path.join(assets,({'/':'index.html','/offline-three.js':'offline-three.js','/offline-ui.css':'offline-ui.css'})[p]||'__missing__');if(!fs.existsSync(f)){res.statusCode=404;return res.end()}res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html;charset=utf-8');fs.createReadStream(f).pipe(res)});
(async()=>{let b;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});const page=await b.newPage({viewport:{width:390,height:844}}),errors=[],external=[];
page.on('pageerror',e=>errors.push(String(e)));let acceptDialog=true;page.on('dialog',d=>acceptDialog?d.accept():d.dismiss());await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});
await page.addInitScript(()=>{if(window.top!==window)return;localStorage.setItem('sr.actual.order.draft.v1',JSON.stringify({schema:1,fields:{srOrdProject:'QA legacy',srOrdCustomer:'QA legacy customer',srOrdMain:'123'},extras:[]}))});
await page.goto(origin+'/');await page.waitForFunction(()=>document.getElementById('srActualOrder'));
assert(await page.evaluate(()=>{selectRoofShape('gable');return document.getElementById('srActualOrder').hidden}));
const results=await page.evaluate(()=>{
 const $=id=>document.getElementById(id),set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}))},check=(v,m)=>{if(!v)throw Error(m)};
 selectRoofShape('photo_ref24');Object.assign(state,{width:12,length:14,pitch:25,eave:.7,wastagePct:5,tileSystem:'cpac',cpacSpacing:33});updateAllUI();switchMobileTab('boq');$('srActualOrder').open=true;
 const before=JSON.stringify(getBOQItems(calculateRoofMetrics()));
 check(JSON.parse(localStorage.getItem('sr.actual.order.draft.v1')).fields.srOrdMain==='123'&&JSON.parse(localStorage.getItem('sr.actual.order.draft.v2.legacy-v1')).fields.srOrdMain==='123','legacy preserved and copied');
 check(!$('srActualOrder').hidden&&$('srOrdArea_main').value===''&&$('srOrdMain').value==='','measured empty');
 $('srOrdMake').click();check($('srOrdPrint').hidden,'blocks blank');
 check($('salesMake').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))===false,'legacy provisional guard');
 for(const [id,v] of Object.entries({srOrdProject:'QA-FICTITIOUS',srOrdCustomer:'QA-customer <script>x</script>',srOrdSupplier:'QA dealer',srOrdDate:'2026-12-28',srOrdSource:'Fictional test measurements',srOrdSKU:'QA CPAC model',srOrdColor:'gray',srOrdCurrency:'LAK',srOrdArea_main:'100',srOrdArea_left:'25',srOrdArea_center:'25',srOrdArea_right:'25',srOrdCoverW:'30',srOrdCoverL:'33',srOrdCoverSource:'QA approved effective cover',srOrdWaste:'5',srOrdMainPrice:'11000',srOrdDelivery:'250000',srOrdTax:'QA tax terms'}))set(id,v);
 $('srOrdUseEst').click();check($('srOrdMain').value==='1857','actual measured estimate');
 for(const k of ['ridge','hip','valley','flashing','fix','foil'])set('srOrdQty_'+k,'0');
 set('srOrdQty_ridge','20');set('srOrdPrice_ridge','12000');set('srOrdSpec_ridge','QA matching ridge gray');set('srOrdQty_valley','2.5');set('srOrdPrice_valley','10000');set('srOrdSpec_valley','QA valley V1');
 $('srOrdConfirm').click();check(!$('srOrdConfirm').checked,'unconfirmed specialty caps blocked');set('srOrdSpecial_junction','none');set('srOrdSpecial_end','none');$('srOrdConfirm').click();$('srOrdMake').click();check(!$('srOrdPrint').hidden,'print enabled');
 const html=window.srActualOrderDocumentHtml;check(html.includes('1857')&&html.includes('20,942,000')&&html.includes('&lt;script&gt;x&lt;/script&gt;')&&!html.includes('<script>x</script>')&&$('srOrdPrint').href.includes('kind=order'),'total/escaping/native URL');
 // A new measured input invalidates approval and document, never silently reuses.
 set('srOrdMain','1900');$('srOrdConfirm').click();check(!$('srOrdConfirm').checked&&$('srOrdPrint').hidden,'requires difference reason');
 set('srOrdReason','QA actual dealer layout verified');$('srOrdConfirm').click();$('srOrdMake').click();check(!$('srOrdPrint').hidden,'explicit dealer confirmed quantity');
 set('srOrdQty_hip','');$('srOrdConfirm').click();check(!$('srOrdConfirm').checked,'blank accessory rejected');set('srOrdQty_hip','0');
 $('srOrdAdd').click();const x=document.querySelector('.sr-order-extra').dataset.key;for(const [k,v] of [['Name','QA tape'],['Unit','roll'],['Qty','2'],['Price','5000']])set('srOrdX'+k+'_'+x,v);
 $('srOrdSave').click();const idA=$('srOrdDraftPick').value;check(!!localStorage.getItem('sr.actual.order.draft.v2.'+idA),'offline save');
 $('srOrdClear').click();$('srOrdDraftPick').value=idA;$('srOrdRestore').click();check($('srOrdSKU').value==='QA CPAC model'&&document.querySelectorAll('.sr-order-extra').length===1&&!$('srOrdConfirm').checked,'restore requires fresh check');
 $('srOrdConfirm').click();$('srOrdMake').click();check(!$('srOrdPrint').hidden,'restored reviewed');
 state.width=13;updateAllUI();check($('srOrdPrint').hidden&&!$('srOrdConfirm').checked,'dimension stale guard');
 state.width=12;updateAllUI();
 check(before===JSON.stringify(getBOQItems(calculateRoofMetrics())),'unchanged model BOQ');
 $('srOrdConfirm').click();$('srOrdMake').click();check(!$('srOrdPrint').hidden,'final preview');
 const validHtml=window.srActualOrderDocumentHtml;
 // Save a second same-name job as an independent draft, then restore A without cross-project leakage.
 $('srOrdClear').click();set('srOrdProject','QA-FICTITIOUS');set('srOrdCustomer','QA-customer <script>x</script>');set('srOrdMain','2200');$('srOrdSave').click();const idB=$('srOrdDraftPick').value;check(idA!==idB,'distinct stable ids despite duplicate names');check(JSON.parse(localStorage.getItem('sr.actual.order.draft.v2.'+idA)).fields.srOrdMain==='1900','A preserved');
 $('srOrdDraftPick').value=idA;$('srOrdRestore').click();check($('srOrdMain').value==='1900'&&!$('srOrdConfirm').checked&&$('srOrdPrint').hidden,'restore A');$('srOrdDraftPick').value=idB;$('srOrdRestore').click();check($('srOrdMain').value==='2200','restore B');$('srOrdDraftPick').value=idA;$('srOrdRestore').click();
 // Currency change must clear every price and delivery, but not quantities.
 set('srOrdCurrency','THB');check($('srOrdMain').value==='1900'&&$('srOrdMainPrice').value===''&&$('srOrdDelivery').value===''&&$('srOrdPrice_ridge').value===''&&$('srOrdXPrice_0').value===''&&$('srOrdQty_ridge').value==='20','currency reset');
 $('srOrdConfirm').click();check(!$('srOrdConfirm').checked&&$('srOrdPrint').hidden,'fresh prices required');
 // Gross dimension is rejected, without replacing the actual measured source or count.
 set('srOrdCoverW','33');set('srOrdCoverL','42');$('srOrdUseEst').click();check($('srOrdMain').value==='1900'&&$('srOrdEstimate').textContent.includes('33 × 42'),'gross cover blocked');
 $('srOrdDraftPick').value=idA;$('srOrdRestore').click();
 set('srOrdSpecial_junction','needed');$('srOrdConfirm').click();check(!$('srOrdConfirm').checked,'special SKU missing');set('srOrdSpecialSKU_junction','QA apex gray');set('srOrdSpecialQty_junction','2');set('srOrdSpecialPrice_junction','30000');$('srOrdAdd').click();const bx=document.querySelector('.sr-order-extra:last-child').dataset.key;for(const [k,v] of [['Name','QA screw 100 pc/box'],['Unit','box'],['Qty','3'],['Price','45000']])set('srOrdX'+k+'_'+bx,v);$('srOrdConfirm').click();$('srOrdMake').click();check(window.srActualOrderDocumentHtml.includes('QA apex gray')&&window.srActualOrderDocumentHtml.includes('60,000')&&window.srActualOrderDocumentHtml.includes('135,000')&&window.srActualOrderDocumentHtml.includes('100 pc/box'),'special exact line and box pricing');
 return {html:window.srActualOrderDocumentHtml,qty:$('srOrdMain').value,estimate:$('srOrdEstimate').textContent};
});
acceptDialog=false;
await page.evaluate(()=>{const $=id=>document.getElementById(id);$('srOrdCurrency').value='THB';$('srOrdCurrency').dispatchEvent(new Event('change',{bubbles:true}));if($('srOrdCurrency').value!=='LAK'||$('srOrdMainPrice').value!=='11000'||$('srOrdPrint').hidden)throw Error('cancel currency switch changed existing reviewed order')});
acceptDialog=true;
assert(await page.frameLocator('#srOrdPreview').locator('body').innerText().then(t=>t.includes('QA-FICTITIOUS')));
const pdfPage=await b.newPage();await pdfPage.setContent(results.html);const pdf=await pdfPage.pdf({format:'A4',landscape:true});assert(pdf.subarray(0,5).toString()==='%PDF-'&&pdf.length>1000);assert(results.html.includes('@font-face')&&results.html.includes('data:font/ttf;base64'));if(process.env.ORDER_CAPTURE)fs.writeFileSync('fictional-order-test.pdf',pdf);
if(process.env.ORDER_CAPTURE)await page.locator('#srActualOrder').screenshot({path:'order-fixture.png'});
for(const width of [320,360,390,412,700]){await page.setViewportSize({width,height:844});assert(await page.locator('#srActualOrder').evaluate(e=>e.scrollWidth<=e.clientWidth+2),width+' overflow')}
assert.equal(errors.length,0,errors.join('\n'));assert.equal(external.length,0,external.join('\n'));
console.log('PASS ACTUAL_ORDER separate measured rows, missing data blocked, calculated 1857 fictional, explicitly confirmed total, escaping, stable separate drafts, currency confirmation/reset/cancel, coverage guard, specialty cap rows, A4 PDF and 5 mobile widths; original BOQ unchanged.');console.log('PDF bytes',pdf.length);
}finally{if(b)await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
