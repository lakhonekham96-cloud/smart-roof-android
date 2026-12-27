const {chromium}=require(process.argv[2]||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
(async()=>{
 const file=process.argv[3],server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(file).pipe(res)}res.statusCode=404;res.end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--single-process','--no-zygote']}: {})});const p=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[],network=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return r.continue();network.push(u);return r.abort()});
 try{
 await p.goto(origin+'/');await p.waitForFunction(()=>window.SmartRoofPhotoPaint);
 await p.evaluate(v=>window.__fullProvenanceTest=v,!process.env.BASELINE);
 const observed=await p.evaluate(async()=>{
  const P=SmartRoofPhotoPaint,$=id=>document.getElementById(id);
  window.open=()=>null;window.confirm=()=>true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});
  const c=document.createElement('canvas');c.width=640;c.height=420;const g=c.getContext('2d');
  g.fillStyle='#9EC1DC';g.fillRect(0,0,640,420);g.fillStyle='#80A077';g.fillRect(0,360,640,60);g.fillStyle='#B3A7A0';g.fillRect(70,105,510,255);g.fillStyle='#444850';g.beginPath();g.moveTo(40,110);g.lineTo(320,25);g.lineTo(610,110);g.closePath();g.fill();g.fillStyle='#122838';g.fillRect(350,185,100,100);const original=c.toDataURL();
  g.fillStyle='#ADB3B5';g.fillRect(70,125,510,235);g.fillStyle='#122838';g.fillRect(350,185,100,100);const result=c.toDataURL();
  const setCode=code=>{$('ppCode1').value=code;$('ppCode1').dispatchEvent(new Event('input'));$('ppCode1').dispatchEvent(new Event('change'));};
  const start=action=>{$('ppModeOnline').click();$(action==='clean'?'ppPrimaryClean':'ppPrimaryPaint').click()};
  const wait=()=>new Promise(requestAnimationFrame),trace=[];const old=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...args){trace.push(String(s));return old.call(this,s,...args)};
  const exportBoard=()=>{trace.length=0;return{allowed:!!P.exportCanvas(true),text:trace.slice()}};
  // Start A, switch to B: pending palette rejects and leaves original.
  await P.loadPhoto(original);setCode('N6412');start('paint');setCode('N6410');let mismatch=false;
  try{await P.loadOnlineResult(result)}catch(e){mismatch=true;}
  const originalIntact=!P.getState().onlineImported;
  // Reload destroys pending provenance; imported preview must not borrow B.
  await P.loadPhoto(original);await P.loadOnlineResult(result);await wait();
  const unbound=exportBoard(),photo=!!P.exportCanvas(false);
  if(!window.__fullProvenanceTest)return{mismatch,originalIntact,unbound,photo};
  // Unbound board button refuses even when reviewed; photo remains downloadable.
  $('ppReview').checked=true;
  // A fresh bound request: board labels requested, not verified; can render measured estimates.
  await P.loadPhoto(original);setCode('N6412');start('paint');await P.loadOnlineResult(result);await wait();
  const bound=exportBoard();const boundFlag=P.getState().importBound;
  // Re-import after success should not inherit a consumed context. Undo restores original binding.
  await P.loadOnlineResult(result);await wait();const consumed=exportBoard();$('ppUndo').click();await wait();const undo=exportBoard();
  setCode('N6410');const afterEdit=exportBoard(),photoAfterEdit=!!P.exportCanvas(false);
  // No approved launch from copied prompt or cancelled action.
  await P.loadPhoto(original);setCode('N6412');$('ppModeOnline').click();$('ppOnlineMake').click();await P.loadOnlineResult(result);await wait();const promptOnly=exportBoard();
  await P.loadPhoto(original);window.confirm=()=>false;start('paint');await P.loadOnlineResult(result);await wait();const cancelled=exportBoard();window.confirm=()=>true;
  // Existing exclusions remain intact.
  await P.loadPhoto(original);$('ppDirection').value='A custom instruction';start('paint');await P.loadOnlineResult(result);await wait();const custom=exportBoard();$('ppDirection').value='';
  await P.loadPhoto(original);start('clean');await P.loadOnlineResult(result);await wait();const cleanup=exportBoard();
  // Retest unbound photo through actual Save Photo UI.
  await P.loadPhoto(original);await P.loadOnlineResult(result);await wait();$('ppReview').checked=true;
  return {mismatch,originalIntact,unbound,photo,bound,boundFlag,consumed,undo,afterEdit,photoAfterEdit,promptOnly,cancelled,custom,cleanup};
 });
 if(process.env.BASELINE){assert(observed.mismatch&&observed.originalIntact&&observed.photo&&observed.unbound.allowed&&observed.unbound.text.includes('TOA N6410'));console.log('REPRO baseline borrows N6410 after reloading source');return;}
 assert(observed.mismatch&&observed.originalIntact&&observed.photo);
 for(const n of ['unbound','consumed','afterEdit','promptOnly','cancelled','custom','cleanup'])assert(!observed[n].allowed,n);
 assert(observed.bound.allowed&&observed.boundFlag&&observed.bound.text.includes('TOA N6412')&&observed.bound.text.includes('ສີທີ່ຂໍ · ບໍ່ຢືນຢັນຈາກຮູບ'));
 assert(observed.undo.allowed&&observed.photoAfterEdit);
 const saved=p.waitForEvent('download');await p.locator('#ppSavePhoto').click();const dl=await saved;const stream=await dl.createReadStream(),parts=[];for await(const part of stream)parts.push(part);const png=Buffer.concat(parts);assert.equal(png.readUInt32BE(16),640);assert.equal(png.readUInt32BE(20),420);
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 console.log('PASS provenance: bound requested codes, mismatch/reload, consumed context, undo, palette change, prompt-only, cancelled, custom/cleanup, reviewed photo-only PNG, no external network');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
