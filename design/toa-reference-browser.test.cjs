const {chromium}=require(process.argv[2]||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
(async()=>{
 const file=process.argv[3],server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(file).pipe(res)}res.statusCode=404;res.end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--single-process','--no-zygote']}: {})});const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{let u=r.request().url();if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return r.continue();external.push(u);return r.abort()});
 try{
 await p.goto(origin+'/');await p.waitForFunction(()=>window.SmartRoofPhotoPaint);
 const result=await p.evaluate(async()=>{
  const C=SmartRoofPhotoPaintCore,P=SmartRoofPhotoPaint,$=id=>document.getElementById(id),data=SmartRoofOfflineCatalog.data,colors=C.collectToa(data),refs=C.localProductRefs(data);
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});window.open=()=>{throw Error('Unexpected network opening')};window.confirm=()=>{throw Error('Unexpected consent')};
  const c=document.createElement('canvas');c.width=640;c.height=420;const g=c.getContext('2d');g.fillStyle='#B3A7A0';g.fillRect(0,0,640,420);
  await P.loadPhoto(c.toDataURL());const original=P.getState().original,prior=P.getState().palette.map(C.userPaintCode);
  $('ppCoverage').value='8';$('ppPack').value='5';$('ppArea1').value='100';
  const sets={};for(const b of document.querySelectorAll('.pp-style-preset')){b.click();sets[b.dataset.style]=P.getState().palette.map(C.userPaintCode);}
  $('ppUndo').click();const undo=P.getState().palette.map(C.userPaintCode);
  $('ppToaRefs').open=true;$('ppToaFamily').value='Fiber cement coating';$('ppToaFamily').dispatchEvent(new Event('change'));
  const labels=[...$('ppToaProduct').options].map(x=>x.textContent);
  const getProduct=model=>{const opt=[...$('ppToaProduct').options].find(x=>x.textContent===model);$('ppToaProduct').value=opt.value;$('ppToaProduct').dispatchEvent(new Event('change'));return $('ppToaSpec').innerText;};
  const opaque=getProduct('Fibercement Shield Waterborne Semi-Gloss'),transparent=getProduct('Fibercement Shield Waterborne Gloss');
  const untouched=P.getState().original.every((v,i)=>v===original[i])&&P.getState().labels.every(v=>v===0)&&!P.getState().onlineImported;
  return{codes:colors.length,refs:refs.length,cautions:colors.filter(x=>C.exteriorStatus(x)==='manufacturer-restricted').length,prior,sets,undo,labels,opaque,transparent,untouched,inputs:[$('ppCoverage').value,$('ppPack').value,$('ppArea1').value]};
 });
  assert.equal(result.codes,3632);assert.equal(result.cautions,62);assert(result.refs>=25);
 assert.deepEqual(result.sets,{modern:['N6412','N6410','8794'],warm:['8789','8455','8794'],blue:['8272','B4223','8794']});
 assert.deepEqual(result.undo,result.sets.warm);assert(result.opaque.includes('1/4 GL; 1 GL')&&result.opaque.includes('Opaque'));assert(result.transparent.includes('Transparent')&&result.transparent.includes('not an opaque white'));
 assert(result.untouched);assert.deepEqual(result.inputs,['8','5','100']);
 await p.locator('#ppToaRefs').evaluate(e=>e.open=true);await p.locator('#ppStyleExamples summary').click();
 for(const width of [320,360,390,412,768]){await p.setViewportSize({width,height:850});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS TOA_REFERENCE',result.codes,'distinct digital shades,',result.cautions,'cautions,',result.refs,'Laos product references, 3 style presets, undo, unchanged photo/BOQ, no network, 5 widths');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
