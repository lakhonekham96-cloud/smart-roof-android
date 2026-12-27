const {chromium}=require(process.argv[2]||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
(async()=>{
 const file=process.argv[3],server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(file).pipe(res)}res.statusCode=404;res.end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--single-process','--no-zygote']}: {})});const p=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{let u=r.request().url();if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return r.continue();external.push(u);return r.abort()});
 try{
 await p.goto(origin+'/');await p.waitForFunction(()=>window.SmartRoofPhotoPaint);
 const results=await p.evaluate(async()=>{
  const P=SmartRoofPhotoPaint,C=SmartRoofPhotoPaintCore,$=id=>document.getElementById(id);
  window.open=()=>null;window.confirm=()=>true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});
  const c=document.createElement('canvas');c.width=640;c.height=420;const g=c.getContext('2d');
  g.fillStyle='#9EC1DC';g.fillRect(0,0,640,420);g.fillStyle='#80A077';g.fillRect(0,360,640,60);g.fillStyle='#B3A7A0';g.fillRect(70,105,510,255);g.fillStyle='#444850';g.beginPath();g.moveTo(40,110);g.lineTo(320,25);g.lineTo(610,110);g.closePath();g.fill();g.fillStyle='#122838';g.fillRect(350,185,100,100);const original=c.toDataURL();
  g.fillStyle='#96A6B7';g.fillRect(70,125,510,235);g.fillStyle='#122838';g.fillRect(350,185,100,100);const result=c.toDataURL();
  const setCode=(i,code)=>{$('ppCode'+i).value=code;$('ppCode'+i).dispatchEvent(new Event('input'));$('ppCode'+i).dispatchEvent(new Event('change'));};
  const start=()=>{$('ppModeOnline').click();$('ppPrimaryPaint').click()};
  const wait=()=>new Promise(requestAnimationFrame),trace=[];const old=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...args){trace.push(String(s));return old.call(this,s,...args)};
  const board=()=>{trace.length=0;return{allowed:!!P.exportCanvas(true),text:trace.slice()}};
  const statuses=()=>P.getState().palette.map(x=>x.exteriorStatus);
  const data=window.SmartRoofOfflineCatalog.data;const colors=C.collectToa(data);
  const oldWarnings=data.filter(x=>x.brand==='TOA'&&x.colorCode&&/avoid exterior|interior color only/i.test(x.note||'')).map(x=>x.colorCode).sort();
  const marked=colors.filter(x=>x.exteriorStatus==='manufacturer-restricted').map(x=>x.code).sort();
  await P.loadPhoto(original);setCode(1,'N6268');setCode(2,'B4039');setCode(3,'B4094');
  const direct=statuses();const labels=[...document.querySelectorAll('.pp-exterior-status')].map(x=>x.textContent);
  start();const prompt=$('ppOnlinePrompt').value;await P.loadOnlineResult(result);await wait();
  $('ppIncludeMeasured').checked=false;const simulation=board();
  for(const [id,v] of Object.entries({ppArea1:86,ppArea2:43,ppArea3:14,ppCoverage:10,ppCoats:2,ppWaste:10,ppPack:5,ppPrimerCoverage:10,ppPrimerCoats:1,ppPrimerPack:5}))$(id).value=String(v);
  $('ppIncludeMeasured').checked=true;const purchase=board(),photo=!!P.exportCanvas(false);
  $('ppIncludeMeasured').checked=false;
  // Pasted prompt and picker: same structured warning. Undo restores the restricted code.
  $('ppPrompt').value='60% N6268\n30% B4039\n10% B4094';$('ppUsePrompt').click();const pasted=statuses(),pasteNotice=$('ppStatus').textContent;
  $('ppRole').value='1';$('ppSearch').value='8272';$('ppSearch').dispatchEvent(new Event('input'));$('ppColorSelect').value='8272';$('ppColorApply').click();const pickerUnknown=statuses();
  $('ppUndo').click();const undo=statuses();$('ppSearch').value='N6268';$('ppSearch').dispatchEvent(new Event('input'));const restrictedPicker=$('ppColorSelect').options[0].textContent;
  await P.loadPhoto(original);setCode(1,'8272');setCode(2,'B4223');setCode(3,'AG1000');const unknown=statuses();start();await P.loadOnlineResult(result);await wait();
  $('ppIncludeMeasured').checked=true;const estimate=board();
  let conflict=false;try{C.parsePrompt('60% N6268 Whale Grey\n30% B4039\n10% B4094',colors)}catch(e){conflict=true;}
  return{oldWarnings,marked,direct,labels,prompt,simulation,purchase,photo,pasted,pasteNotice,pickerUnknown,undo,restrictedPicker,unknown,estimate,conflict};
 });
 assert.deepEqual(results.marked,results.oldWarnings);assert.equal(results.marked.length,62);
 for(const k of ['direct','pasted','undo'])assert.deepEqual(results[k],Array(3).fill('manufacturer-restricted'),k);
 assert(results.labels.every(x=>x.includes('TOA')));assert(results.prompt.includes('N6268, B4039, B4094 as avoid exterior use')&&results.prompt.includes('VISUAL SIMULATION ONLY'));
 assert(results.simulation.allowed&&results.simulation.text.some(x=>x.includes('ບໍ່ແນະນຳຊື້'))&&!results.purchase.allowed&&results.photo);
 assert(results.pasteNotice.includes('TOA')&&results.restrictedPicker.includes('⚠'));
 assert.equal(results.pickerUnknown[0],'product-base-unverified');assert.deepEqual(results.unknown,Array(3).fill('product-base-unverified'));assert(results.estimate.allowed&&results.estimate.text.some(x=>x.includes('ຄາດຄະເນ'))&&results.estimate.text.some(x=>x.includes('ລໍກວດຮຸ່ນ')));
 assert(results.conflict);
 for(const width of [320,360,390,412,768]){await p.setViewportSize({width,height:850});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS exterior status 62 exact pinned warnings; direct, pasted, picker, undo, AI prompt, restricted simulation/no BOQ, unverified local product estimate, 5 widths, no external requests');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
