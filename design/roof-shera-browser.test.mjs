import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
// Existing offline browser QA dependencies; no browser/API downloads.
const req=createRequire(process.env.ROOF_BROWSER_DEP_ROOT ? path.resolve(process.env.ROOF_BROWSER_DEP_ROOT,'package.json') : '/tmp/roof-design-browser/package.json');
const cm=req('@sparticuz/chromium'),pm=req('puppeteer-core'),chromium=cm.default||cm,puppeteer=pm.default||pm;
const assets=path.resolve(process.argv[2] || './qa/project/app/src/main/assets');
const server=http.createServer((q,r)=>{
 if(q.url.startsWith('/api/')){r.setHeader('Content-Type','application/json');r.end(JSON.stringify({configured:false}));return}
 const name=path.basename(q.url.split('?')[0])||'index.html';
 try{const d=fs.readFileSync(path.join(assets,name));r.setHeader('Content-Type',name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':'text/html');r.end(d)}catch{r.writeHead(404);r.end()}
});
const browser=await puppeteer.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'],headless:true});
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage(),errors=[],outside=[];
 page.on('dialog',d=>d.accept());
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url+'/'))outside.push(r.url())});
 await page.setViewport({width:390,height:800,deviceScaleFactor:1});
 await page.goto(url+'/',{waitUntil:'networkidle0'});
 await page.waitForFunction(()=>document.getElementById('roofSheraCalc').dataset.initialized==='true');
 const result=await page.evaluate(()=>{
  const $=id=>document.getElementById(id),root=$('roofSheraCalc'),set=(el,v,ev='input')=>{el.value=v;el.dispatchEvent(new Event(ev,{bubbles:true}))},find=s=>root.querySelector(s),click=id=>$(id).click(),snap=()=>JSON.stringify([calculateRoofMetrics(),getBOQItems(calculateRoofMetrics()),JSON.stringify(state)]);
  const before=snap(),initialQuote=window.salesDocumentHtml,bgQuote=$('salesMake')?.closest('fieldset');
  $('roofStyleTools').open=true;
  const launch=$('roofSheraCalcLaunch');launch.click();const opened=root.open; $('roofStyleTools').open=false;
  const rootWall=find('[data-rsc-wall="0"]');set(rootWall.querySelector('[data-key="width"]'),'4');set(rootWall.querySelector('[data-key="a"]'),'2');
  click('rscCalculate');const full=$('rscResult').textContent;
  find('[data-open-add]').click();
  const o=find('[data-rsc-opening="0"]');set(o.querySelector('[data-key="x"]'),'1');set(o.querySelector('[data-key="y"]'),'.5');set(o.querySelector('[data-key="width"]'),'1');set(o.querySelector('[data-key="height"]'),'1');
  const staleHidden=$('rscResult').hidden;
  $('rscTrim').open=true;set($('rscTrimL'),'3000');click('rscTrimAdd');
  const t0=find('[data-rsc-trim="0"]');set(t0.querySelector('[data-key="m"]'),'2');set(t0.querySelector('[data-key="qty"]'),'2');
  click('rscTrimAdd');const t1=find('[data-rsc-trim="1"]');set(t1.querySelector('[data-key="m"]'),'.997');set(t1.querySelector('[data-key="qty"]'),'2');
  click('rscCalculate');const withTrim=$('rscResult').textContent;
  $('rscPrices').open=true;set($('rscBoardPrice'),'35000');set($('rscScrewPrice'),'500');set($('rscTrimPrice'),'30000');click('rscCalculate');
  const priced=$('rscResult').textContent;
  $('rscCutDetails').open=true;const pages=$('rscPage').textContent;const cut=$('rscCuts').textContent;
  set(find('[data-rsc-opening="0"] [data-key="x"]'),'3.5');click('rscCalculate');const bad=$('rscStatus').classList.contains('rsc-error')&&$('rscResult').hidden&&$('rscCutDetails').hidden;
  set(find('[data-rsc-opening="0"] [data-key="x"]'),'1');click('rscCalculate');
  // Currency switch does not reinterpret prices.
  set($('rscCurrency'),'THB','change');const cleared=$('rscBoardPrice').value==='';set($('rscCurrency'),'LAK','change');const preserved=$('rscBoardPrice').value==='35000';click('rscCalculate');
  $('rscIncludeWall').click();click('rscCalculate');const trimOnly=!$('rscResult').hidden&&$('rscCutDetails').hidden&&!$('rscResult').textContent.includes('ໄມ້ຝາ / ແຜ່ນ')&&$('rscResult').textContent.includes('90,000 LAK');$('rscIncludeWall').click();click('rscCalculate');
  const boq=$('rscBoqSummary').textContent,boqCard=boq.includes('672,500 LAK');
  $('rscBackup').open=true;click('rscSaveDraft');const stored=localStorage.getItem('smartroof.shera.draft.v1'),saved=JSON.parse(stored).format==='SMART-ROOF-SHERA-DRAFT';
  click('rscExportJson');const portable=$('rscJson').value,exported=JSON.parse(portable).data.walls[0].width===4;
  set($('rscJson'),'{"format":"INVALID"}');click('rscImportText');const reject=$('rscBackupStatus').classList.contains('rsc-error')&&$('rscResult').textContent.includes('672,500 LAK');
  set(find('[data-rsc-wall="0"] [data-key="width"]'),'6');click('rscCalculate');click('rscRestoreDraft');const restored=$('rscResult').textContent.includes('672,500 LAK')&&find('[data-rsc-wall="0"] [data-key="width"]').value==='4';
  set(find('[data-rsc-wall="0"] [data-key="width"]'),'6');set($('rscJson'),portable);click('rscImportText');const imported=$('rscResult').textContent.includes('672,500 LAK')&&find('[data-rsc-wall="0"] [data-key="width"]').value==='4';
  $('rscBackup').open=false;
  return {boqCard,saved,exported,reject,restored,imported,trimOnly,opened,full,staleHidden,withTrim,priced,pages,cut,bad,cleared,preserved,roofUnchanged:before===snap(),quoteUnchanged:window.salesDocumentHtml===initialQuote};
 });
 console.log(JSON.stringify(Object.fromEntries(Object.entries(result).filter(([k,v])=>typeof v==='boolean'))));
 assert(result.boqCard&&result.saved&&result.exported&&result.reject&&result.restored&&result.imported&&result.trimOnly&&result.opened&&result.staleHidden&&result.bad&&result.cleared&&result.preserved&&result.roofUnchanged&&result.quoteUnchanged);
 assert(result.full.includes('8.00 m²')&&result.full.includes('15 ແຜ່ນ'));
 assert(result.withTrim.includes('7.00 m²')&&result.withTrim.includes('5.99 m')&&result.withTrim.includes('3 ແຜ່ນ')&&result.withTrim.includes('ບໍ່ແມ່ນລາຄາລວມ'));
 assert(result.priced.includes('672,500 LAK'));assert(result.priced.includes('ລວມ SHERA'));assert(result.cut.includes('mm'));
 const openedFromBoq=await page.evaluate(()=>{switchMobileTab('boq');document.getElementById('rscBoqOpen').click();return document.getElementById('roofSheraCalc').open&&state.activeMobileTab==='studio'});assert(openedFromBoq);
 for(const width of [320,360,390,412,700]){
  await page.setViewport({width,height:850,deviceScaleFactor:1});
  const fit=await page.evaluate(()=>{
   const e=document.getElementById('roofSheraCalc'),r=e.getBoundingClientRect();
   return e.scrollWidth<=e.clientWidth+2&&r.width<=innerWidth&&Array.from(e.querySelectorAll('input,select,button')).filter(n=>n.getClientRects().length).every(n=>n.getBoundingClientRect().right<=r.right+1);
  });assert(fit,'layout '+width);
 }
 if(process.env.ROOF_SHERA_PREVIEW){await page.setViewport({width:390,height:850,deviceScaleFactor:1});await page.evaluate(()=>document.getElementById('rscResult').scrollIntoView());await page.screenshot({path:process.env.ROOF_SHERA_PREVIEW})}
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 console.log('PASS packaged offline SHERA browser UI, separate roof BOQ/quote, openings, trim, pricing, invalid result clearing, 5 widths');
}finally{await browser.close();server.closeAllConnections();server.close();}
