const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assets=path.resolve(process.argv[2]||'project/app/src/main/assets'),before=process.argv[3],capture=process.env.SIZE_CAPTURE;
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname==='/api/status'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({configured:false,providers:[]}));}
 const f=u.pathname==='/before'&&before?before:path.join(assets,({'/':'index.html','/index.html':'index.html','/offline-three.js':'offline-three.js','/offline-ui.css':'offline-ui.css'})[u.pathname]||'__missing__');
 if(!fs.existsSync(f)){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8');fs.createReadStream(f).pipe(res)
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await b.newPage({viewport:{width:390,height:850}}),errors=[],external=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});
 const ready=async(url)=>{await page.goto(origin+url,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#threeCanvasContainer canvas')&&typeof calculateRoofMetrics==='function');};
 const ids=['inputWidth','inputLength','inputEave','inputPitchNum','inputWastageNum'];
 const dump=()=>page.evaluate(()=>({width:state.width,length:state.length,eave:state.eave,pitch:state.pitch,wastage:state.wastagePct,shape:state.shape,metrics:calculateRoofMetrics().slopedArea,rows:JSON.stringify(getBOQItems(calculateRoofMetrics()))}));
 const controls=async()=>{for(const [id,value] of Object.entries({inputWidth:'10.5',inputLength:'12',inputEave:'0.5',inputPitchNum:'30',inputWastageNum:'8'})){await page.locator('#'+id).fill(value);}};
 await ready('/');
 assert(await page.evaluate(ids=>ids.every(id=>document.querySelectorAll('#'+id).length===1&&document.getElementById('srLiveSize').contains(document.getElementById(id))),ids));
 for(const width of [320,360,390,412,700]){
  await page.setViewportSize({width,height:850});
  assert(await page.locator('#srLiveSize').evaluate(p=>{const r=p.getBoundingClientRect(),grid=p.querySelector('.sr-size-grid');const canvas=document.querySelector('#srSizeCanvas').getBoundingClientRect();return p.open&&r.left>=0&&r.right<=innerWidth+1&&r.top>=canvas.bottom-1&&canvas.width>=280&&grid.scrollWidth<=grid.clientWidth+1&&[...p.querySelectorAll('.sr-size-controls input,.sr-size-controls button')].every(e=>{let q=e.getBoundingClientRect();return q.width>=30&&q.height>=34&&q.left>=r.left&&q.right<=r.right})}),'size panel '+width);
 }
 await page.setViewportSize({width:390,height:850});
 await page.evaluate(()=>selectRoofShape('gable'));await controls();
 const updated=await dump();assert.equal(updated.width,10.5);assert.equal(updated.length,12);assert.equal(updated.eave,.5);assert.equal(updated.pitch,30);assert.equal(updated.wastage,8);
 assert(Math.abs(updated.metrics-(10.5*12/Math.cos(Math.PI/6)))<1e-5);
 const inc=page.locator('#srLiveSize button[data-step-target="inputWidth"][data-step-delta="0.5"]');await inc.click();const plus=await dump();assert.equal(plus.width,11);assert(plus.metrics>updated.metrics&&plus.rows!==updated.rows);assert(await page.evaluate(()=>document.getElementById("srLiveTileCount").textContent.trim()===document.getElementById("pillTiles").textContent.trim()));
 await page.locator('#srLiveSize>summary').click();assert(!(await page.locator('#srLiveSize').evaluate(e=>e.open)));assert(await page.evaluate(()=>document.querySelector('#srSizeCanvas').clientWidth===document.querySelector('#srSizeStage').clientWidth));
 await page.locator('#srLeftMenu').click();await page.locator('[data-mobtab="config"]').click();await page.locator('#srOpenLiveSize').click();await page.waitForFunction(()=>state.activeMobileTab==='studio'&&document.querySelector('#srLiveSize').open);
 await page.locator('#srLeftMenu').click();await page.locator('#srToolFinderNav').click();await page.locator('[data-tool="config"]').click();assert(await page.evaluate(()=>state.activeMobileTab==='studio'&&document.querySelector('#srLiveSize').open));
 await page.evaluate(()=>window.scrollTo(0,document.querySelector('#srSizeStage').getBoundingClientRect().top+window.scrollY-80));
 if(capture)await page.screenshot({path:capture});
 if(before){
  const snap=await dump();await ready('/before');await page.evaluate(()=>{switchMobileTab('config');selectRoofShape('gable')});await controls();await page.locator('button[data-step-target="inputWidth"][data-step-delta="0.5"]').click();const old=await dump();assert.deepEqual({metrics:snap.metrics,rows:snap.rows},{metrics:old.metrics,rows:old.rows});
 }
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(external.length,0,external.join('\n'));
 console.log('PASS BOTTOM_SIZE 5 widths, one canonical set, actual input and stepper update state/area/BOQ, settings and finder routes, no external requests'+(before?', original UI metric/BOQ parity':''));
 }finally{if(b)await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
