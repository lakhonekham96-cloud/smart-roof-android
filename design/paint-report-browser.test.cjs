/* CI synthetic photo only; no customer images. Full paint Studio entry. */
const {chromium}=require(process.argv[2]||'playwright'), assert=require('node:assert/strict'), fs=require('node:fs'), http=require('node:http');
(async()=>{
 const file=process.argv[3]||'studio-paint-candidate.html';
 const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return fs.createReadStream(file).pipe(res)}res.statusCode=404;res.end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--single-process','--no-zygote']}: {})});
  const p=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errs=[],external=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return r.continue();external.push(u);return r.abort()});
  await p.goto(origin+'/');await p.waitForFunction(()=>window.SmartRoofPhotoPaint);
  const fixture=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=420;const g=c.getContext('2d');g.fillStyle='#9EC1DC';g.fillRect(0,0,640,420);g.fillStyle='#80A077';g.fillRect(0,360,640,60);g.fillStyle='#B3A7A0';g.fillRect(70,105,510,255);g.fillStyle='#444850';g.beginPath();g.moveTo(40,110);g.lineTo(320,25);g.lineTo(610,110);g.closePath();g.fill();g.fillStyle='#122838';g.fillRect(350,185,100,100);return c.toDataURL('image/png').split(',')[1]});
  await p.locator('#ppFile').setInputFiles({name:'fictional-house.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});await p.waitForFunction(()=>window.SmartRoofPhotoPaint.getState().w>10);
  await p.locator('#ppPreviewReport').click();assert(await p.locator('#ppReportPanel').isHidden());
  await p.locator('#ppModeOffline').click();
  await p.locator('#ppPrimaryPaint').click();await p.locator('#ppCanvas').scrollIntoViewIfNeeded();const b=await p.locator('#ppCanvas').boundingBox();
  for(const [x,y] of [[.25,.4],[.48,.4],[.48,.72],[.25,.72]])await p.mouse.click(b.x+x*b.width,b.y+y*b.height);
  await p.locator('#ppPoly').click();await p.waitForFunction(()=>SmartRoofPhotoPaint.getState().labels.some(x=>x>0));
  const before=await p.evaluate(()=>{let d=SmartRoofPhotoPaint.getState();return {sum:Array.from(d.labels).reduce((a,b)=>a+b,0),size:d.w*d.h,palette:d.palette.map(x=>x.code)}});
  await p.locator('#ppPreviewReport').click();await p.locator('#ppReportPanel canvas').waitFor({state:'visible'});assert.equal(await p.locator('#ppReportPanel canvas').evaluate(c=>c.height),924);
  await p.locator('#ppSaveBoard').click();assert((await p.locator('#ppStatus').innerText()).includes('ກວດທຽບ'));
  await p.locator('#ppMeasured summary').click();await p.locator('#ppIncludeMeasured').check();await p.locator('#ppPreviewReport').click();assert(await p.locator('#ppReportPanel').isHidden());
  for(const [id,v] of Object.entries({ppArea1:86,ppArea2:43,ppArea3:14,ppCoverage:10,ppCoats:2,ppWaste:10,ppPack:5,ppPrimerCoverage:10,ppPrimerCoats:1,ppPrimerPack:5}))await p.locator('#'+id).fill(String(v));
  await p.locator('#ppPreviewReport').click();await p.locator('#ppReportPanel canvas').waitFor({state:'visible'});assert.equal(await p.locator('#ppReportPanel canvas').evaluate(c=>c.height),1222);
  const after=await p.evaluate(()=>{let d=SmartRoofPhotoPaint.getState();return {sum:Array.from(d.labels).reduce((a,b)=>a+b,0),size:d.w*d.h,palette:d.palette.map(x=>x.code)}});assert.deepEqual(before,after);
  for(const width of [320,360,390,412,768]){await p.setViewportSize({width,height:850});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2))}
  await p.locator('#ppWaste').fill('12');assert(await p.locator('#ppReportPanel').isHidden());
  await p.locator('#ppWaste').fill('10');await p.locator('#ppPreviewReport').click();await p.locator('#ppReportPanel canvas').waitFor({state:'visible'});await p.locator('#ppReview').check();
  const saved=p.waitForEvent('download');await p.locator('#ppSaveBoard').click();const d=await saved;const stream=await d.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const png=Buffer.concat(chunks);
  assert(png.length>10000&&png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));assert.equal(png.readUInt32BE(16),1600);assert.equal(png.readUInt32BE(20),1222);
  // New two-picture UI and auto route; no real provider call or images.
  await p.locator('#ppFile').setInputFiles({name:'fictional-house.png',mimeType:'image/png',buffer:Buffer.from(fixture,'base64')});
  await p.waitForFunction(()=>window.SmartRoofPhotoPaint.getState().source?.length>0 && window.SmartRoofPhotoPaint.getState().labels.every(v=>v===0));
  await p.evaluate(()=>{window.__consentCount=0;window.confirm=()=>{window.__consentCount++;return false};Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});document.getElementById('ppAutoSwitch').checked=true;document.getElementById('ppAutoSwitch').dispatchEvent(new Event('change'));});
  await p.locator('#ppPrimaryPaint').click();
  assert.equal(await p.evaluate(()=>window.__consentCount),0);
  assert.equal(await p.evaluate(()=>SmartRoofPhotoPaint.getState().labels.some(v=>v)),false);
  await p.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true}));
  await p.locator('#ppPrimaryClean').click();assert.equal(await p.evaluate(()=>window.__consentCount),1);
  await p.locator('#ppPrimaryPaint').click();assert.equal(await p.evaluate(()=>window.__consentCount),2);
  const check=await p.evaluate(async()=>{
   const p=SmartRoofPhotoPaint,s=p.getState(),can=document.createElement('canvas');
   can.width=s.w;can.height=s.h;const g=can.getContext('2d');
   g.putImageData(new ImageData(s.original,s.w,s.h),0,0);
   let same=false,wrong=false;try{await p.loadOnlineResult(can.toDataURL());}catch(e){same=e.message.includes('ບໍ່ມີຜົນການປັບແກ້');}
   // Repaint result type; don't reuse cleanup intent.
   document.getElementById('ppOnlineRemove').checked=false;document.getElementById('ppOnlineMake').click();
   for(let y=0;y<s.h;y+=30)for(let x=0;x<s.w;x+=30){g.fillStyle=((x/30+y/30)%2)?'#fff':'#111';g.fillRect(x,y,30,30);}
   try{await p.loadOnlineResult(can.toDataURL());}catch(e){wrong=true;}
   const noChange=p.getState().source.every((v,i)=>v===s.source[i]);
   const pixels=new Uint8ClampedArray(s.original);
   for(let i=0;i<pixels.length;i+=4){for(let c=0;c<3;c++)pixels[i+c]=Math.round(pixels[i+c]*.75+30);}
   g.putImageData(new ImageData(pixels,s.w,s.h),0,0);await p.loadOnlineResult(can.toDataURL());
   const imported=p.getState();return {same,wrong,noChange,imported:imported.onlineImported,original:imported.original.every((v,i)=>v===s.original[i])};
  });
  assert.deepEqual(check,{same:true,wrong:true,noChange:true,imported:true,original:true});
  await p.waitForFunction(()=>!document.getElementById('ppOriginalPanel').hidden);
  assert(!await p.locator('#ppReview').isChecked());
  for(const width of [320,360,412,768]){await p.setViewportSize({width,height:850});const q=await p.evaluate(()=>{let a=document.getElementById('ppOriginalCanvas').getBoundingClientRect(),b=document.getElementById('ppCanvas').getBoundingClientRect();return{stack:b.top>a.bottom,side:b.left>a.right-2,overflow:document.documentElement.scrollWidth>innerWidth+2}});assert(!q.overflow&&(width<700?q.stack:q.side));}
  await p.locator('#ppUndo').click();await p.waitForFunction(()=>document.getElementById('ppOriginalPanel').hidden);
  console.log('PASS PAINT_REVIEW_TEST offline refusal, online consent, duplicate and mismatched import refusal, before/after responsive and undo');
  assert.deepEqual(errs,[]);assert.deepEqual(external,[]);
  console.log('PASS PAINT_REPORT actual standalone entry, no/incomplete/measured estimate, review guard, 5 widths, PNG and no external requests');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
