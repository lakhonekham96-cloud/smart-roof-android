const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function(page,browser,origin){
 const initial=await page.evaluate(()=>proSnapshot());
 try{
  const tr=await page.evaluate(()=>{
   const $=id=>document.getElementById(id),sync=()=>{updateAllUI();SmartRoofFrameUI.sync(calculateRoofMetrics());},fields=['span','rise','depth','frames','panels','pattern'],read=()=>Object.fromEntries(fields.map(k=>[k,$('rf-tr-'+k).value]));
   Object.assign(state,{shape:'gable',width:10.5,length:12,pitch:30,eave:.25});$('rf-panel').open=true;sync();SmartRoofFrameUI.reset();$('rf-truss').open=true;
   const auto=$('rf-tr-auto');if(!auto.checked)auto.click();auto.click();const empty=Object.values(read()).every(v=>!v);
   const manual={span:'9.60',rise:'2.50',depth:'12.00',frames:'5',panels:'2',pattern:'inward'};
   for(const k of fields){const el=$('rf-tr-'+k);el.value=manual[k];el.dispatchEvent(new Event('input',{bubbles:true}));}
   const original=read(),spacing=$('rf-tr-spacing').textContent,results=$('rf-tr-results').textContent;
   auto.click();const model=read();state.length=15;sync();const resized=read(),draft=SmartRoofFrameUI.snapshot();
   const before=JSON.stringify(getBOQItems(calculateRoofMetrics()));auto.click();const restored=read(),gap=$('rf-tr-spacing').textContent,again=$('rf-tr-results').textContent;
   SmartRoofFrameUI.restoreDraft(draft);sync();auto.click();const afterRestore=read(),unchanged=before===JSON.stringify(getBOQItems(calculateRoofMetrics()));
   $('rf-panel').open=false;
   return {empty,original,spacing,results,model,resized,restored,gap,again,afterRestore,unchanged};
  });
  assert(tr.empty);assert.deepEqual(tr.original,tr.restored);assert.deepEqual(tr.original,tr.afterRestore);assert.equal(tr.spacing,tr.gap);assert.match(tr.gap,/3\.000 m/);assert.match(tr.results,/48\.00 m/);assert.equal(tr.results,tr.again);assert.equal(tr.model.depth,'11.5');assert.equal(tr.resized.depth,'14.5');assert(tr.unchanged);
  console.log('PASS maintenance manual truss survives Auto resize and draft restore; BOQ unchanged');
  await page.evaluate(v=>proRestore(v),initial);
 }catch(e){await page.evaluate(v=>proRestore(v),initial);throw e;}
 // A UI test of the actual NPC input and timer, not merely the static router.
 try{
  const before=await page.evaluate(()=>JSON.stringify(getBOQItems(calculateRoofMetrics())));
  await page.locator('#srGuideHome').click();await page.locator('#srGuideTopic').selectOption('sheracalc');
  await page.locator('#srQAInput').fill('ບໍລິມາໄມ້ shera ຂະນາດ 20 mm x 400 mm ບໍ່ອມ່ນ 0.8 ບໍ');await page.locator('#srQAAsk').click();
  assert.match(await page.locator('#srQAResponse').innerText(),/ຂະໜາດທີ່ປ້ອນບໍ່ກົງ/);assert(!(await page.locator('#srQAResponse').innerText()).includes('0.80 m²'));
  await page.locator('#srQAInput').fill('ໄມ້ SHERA ຈັກແຜ່ນ?');await page.waitForFunction(()=>document.getElementById('srQAResponse').textContent.includes('ຈຳນວນແຜ່ນໃຊ້ຜົນຄຳນວນ SHERA'));
  await page.locator('#srQAInput').fill('ກະເບື້ອງຈັກແຜ່ນ?');await page.locator('#srQAAsk').click();assert.match(await page.locator('#srQAResponse').innerText(),/ແຜ່ນພື້ນຖານ/);
  await page.locator('#srQAInput').fill('SHERA 200 × 4000 mm ປົກຄຸມ?');await page.locator('#srQAAsk').click();assert.match(await page.locator('#srQAResponse').innerText(),/0\.80 m²/);
  await page.locator('#srGuideClose').click();assert.equal(before,await page.evaluate(()=>JSON.stringify(getBOQItems(calculateRoofMetrics()))));
  console.log('PASS maintenance NPC SHERA dimensions, count and timed input; roof BOQ unchanged');
  const sales=await page.evaluate(()=>{
   const $=id=>document.getElementById(id),set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));};
   Object.assign(state,{shape:'gable',currency:'LAK',tileSystem:'cpac',accessoryTakeoff:null,width:10.5,length:12,pitch:30,eave:.25});paintQuote=[];rain.on=false;updateAllUI();$('btnResetPrices').click();
   SmartRoofSalesDraft.restore(null);set('proName','QA-SALES-128');set('proCustomer','QA Customer 128');set('salesRef','QA-128');localStorage.setItem('smartroof.sales.profile.v1',JSON.stringify({company:'QA Company',bank:'QA TEST BANK',accountNo:'12345'}));
   // All fictional active material rows must have prices for the final-quote case.
   for(const x of getBOQItems(calculateRoofMetrics()).filter(x=>x.qty>0&&!(x.unitPrice>0))){const el=document.querySelector('[data-price-key="'+x.key+'"]');if(el){el.value='1000';el.dispatchEvent(new Event('change',{bubbles:true}));}}
   $('salesMake').click();const before=window.salesDocumentHtml;$('quoteReviewed').click();const general=window.salesDocumentHtml;
   $('quotePricesConfirmed').click();$('quoteReviewed').click();const final=window.salesDocumentHtml;
   const confirmed=$('quotePricesConfirmed').checked&&$('quoteReviewed').checked;
   $('btnResetPrices').click();$('salesMake').click();const reset=window.salesDocumentHtml;
   return {beforeDraft:before.includes('DRAFT'),generalDraft:general.includes('DRAFT')&&!general.includes('QA TEST BANK'),final:confirmed&&!final.includes('DRAFT')&&final.includes('QA TEST BANK')&&!final.includes('<img'),reset:!$('quotePricesConfirmed').checked&&reset.includes('DRAFT')&&!reset.includes('QA TEST BANK'),html:final};
  });
  const {html,...checks}=sales;assert(Object.values(checks).every(Boolean),JSON.stringify(checks));const pdfPage=await browser.newPage();try{await pdfPage.setContent(html);const pdf=await pdfPage.pdf({format:'A4'});assert(pdf.subarray(0,5).toString()==='%PDF-'&&pdf.length>1000)}finally{await pdfPage.close()}
  console.log('PASS maintenance explicit price confirmation, reset and photo-free actual browser PDF');
 }finally{await page.evaluate(v=>proRestore(v),initial);}
 const oldDir=path.join(process.env.RUNNER_TEMP,'sr127-assets');
 if(!fs.existsSync(path.join(oldDir,'index.html'))){console.log('MIGRATION BACKUP CHECK NOT ASSESSED: prior APK unavailable');return}
 const old=await browser.newPage({viewport:{width:390,height:900}});let fixture;
 try{
  await old.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin!==origin)return r.abort();
   const files={'/':'index.html','/index.html':'index.html','/offline-three.js':'offline-three.js','/offline-ui.css':'offline-ui.css'},file=files[url.pathname];
   if(file)return r.fulfill({path:path.join(oldDir,file),contentType:file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'application/javascript':'text/css'});
   if(url.pathname==='/api/status')return r.fulfill({json:{configured:false,providers:[]}});
   return r.fulfill({status:404,body:''});
  });
  await old.goto(origin+'/');await old.waitForFunction(()=>window.SmartRoofFrameUI&&document.getElementById('salesMake')&&renderer);
  fixture=await old.evaluate(()=>{
   const $=id=>document.getElementById(id),set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));};
   Object.assign(state,{shape:'gable',currency:'LAK',tileSystem:'cpac',width:9.6,length:12,pitch:30,eave:.25,accessoryTakeoff:null});updateAllUI();
   set('proName','QA migration old 127');set('proCustomer','QA fictional customer');set('salesRef','BACKUP-127');set('quoteTerms','Fiction only');
   const rows=getBOQItems(calculateRoofMetrics()).filter(x=>x.qty>0).slice(0,2);
   rows.forEach((x,i)=>{const el=document.querySelector('[data-price-key="'+x.key+'"]');if(!el)throw Error('Missing test input');el.value=String(13500+i*500);el.dispatchEvent(new Event('change',{bubbles:true}));});
   $('rf-panel').open=true;SmartRoofFrameUI.sync(calculateRoofMetrics());$('rf-truss').open=true;if($('rf-tr-auto').checked)$('rf-tr-auto').click();
   for(const [k,v] of Object.entries({span:'9.6',rise:'2.5',depth:'12',frames:'5',panels:'2',pattern:'inward'}))set('rf-tr-'+k,v);
   return proSnapshot();
  });
 }finally{await old.close()}
 try{
  const v=await page.evaluate(f=>{proRestore(JSON.parse(JSON.stringify(f)));const s=proSnapshot();return {name:s.name,customer:s.customer,shape:s.state.shape,width:s.state.width,length:s.state.length,items:s.items.map(x=>[x.key,x.qty,x.unitPrice]),reference:s.salesDraft?.reference,terms:s.salesDraft?.terms,manual:s.frameDraft?.trussMeasured?.manualFields}},fixture);
  assert.equal(v.name,fixture.name);assert.equal(v.customer,fixture.customer);assert.equal(v.shape,fixture.state.shape);assert.equal(v.width,fixture.state.width);assert.equal(v.length,fixture.state.length);assert.deepEqual(v.items,fixture.items.map(x=>[x.key,x.qty,x.unitPrice]));assert.equal(v.reference,'BACKUP-127');assert.equal(v.terms,'Fiction only');assert.equal(v.manual?.span,'9.6');assert.equal(v.manual?.depth,'12');assert.equal(v.manual?.frames,'5');
  console.log('PASS real #127 APK assets to new build: copied fictional job backup, dimensions, prices, quote metadata and manual truss restored; not handset install');
 }finally{await page.evaluate(v=>proRestore(v),initial)}
}
