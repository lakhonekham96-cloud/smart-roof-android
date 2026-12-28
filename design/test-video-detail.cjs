const {chromium}=require('playwright');const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assets=path.resolve(process.argv[2]||'project/app/src/main/assets'),old=process.argv[3];
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname==='/api/status'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({configured:false,providers:[]}));}
 const f=u.pathname==='/before'?old:path.join(assets,({'/':'index.html','/offline-three.js':'offline-three.js','/offline-ui.css':'offline-ui.css'})[u.pathname]||'__missing__');
 if(!fs.existsSync(f)){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8');fs.createReadStream(f).pipe(res)
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await b.newPage({viewport:{width:1150,height:850}}),errors=[],external=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});
 async function ready(url){await page.goto(origin+url,{waitUntil:'load'});await page.waitForFunction(()=>document.querySelector('#threeCanvasContainer canvas')&&typeof calculateRoofMetrics==='function');}
 const oldShapes=['gable','hip','manila','lean','modern_gable','gold_manila','split_shed','u_hip','l_hip_porch','thai_porch_hip','modern_2shed','photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip','photo_ref17','photo_ref18','photo_ref19','photo_ref20','photo_ref21','photo_ref22','photo_ref23','photo_ref24'];
 const snapshot=shapes=>page.evaluate(shapes=>{
   const out={};for(const shape of shapes){state.shape=shape;Object.assign(state,{width:10.5,length:12,pitch:30,eave:.5});const m=calculateRoofMetrics();out[shape]=JSON.stringify([m,getBOQItems(m)]);if(shape==='photo_ref24'){out.extra=[];for(const [width,length,pitch,eave] of [[12,14,27,.5],[2,2,3,0],[6,8,17,1],[20,9,45,1.2]]){Object.assign(state,{width,length,pitch,eave});const q=calculateRoofMetrics();out.extra.push(JSON.stringify([q,getBOQItems(q),roofPartsResult(q),roofModelEdges(q)]))}}}
   return out;
 },shapes);
 await ready('/before');const before=await snapshot(oldShapes);
 await ready('/');const current=await snapshot(oldShapes);assert.deepEqual(current,before,'24 existing models parity + 4 alternate #24 dimensions');
 // Select via actual GUI button (user-facing Family 17 / Model 24).
 await page.locator('[data-qshape="photo_ref24"]').click();
 const results=await page.evaluate(()=>{
  const out=[];switchMobileTab('studio');
  const id_=state.shape,partKeys=new Set();
  if(id_!=='photo_ref24')throw new Error('button selection failed '+id_);
  if(document.getElementById('srProvisionalThreeFront').hidden)throw new Error('missing provisional label');
  const slope=state.pitch,eaveBefore=state.eave;document.getElementById('srThreeFrontPreset1214').click();if(state.width!==12||state.length!==14||state.pitch!==slope||state.eave!==eaveBefore)throw new Error('12x14 preset failed');
  const clamp=()=>document.getElementById('salesMake').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  if(clamp()!==false)throw new Error('quote export guard did not prevent action');
  for(const [width,length,pitch,eave] of [[8.5,11,25,.7],[10.5,12,30,.5],[6,8,17,1],[2,2,3,0],[20,9,45,1.2]]){
   Object.assign(state,{width,length,pitch,eave});updateAllUI();const m=calculateRoofMetrics(),p=roofPartsResult(m),g=m.photoGeometry,parts=p.rows;
   const mesh=[];houseGroup.traverse(o=>{if(o.isMesh&&o.name.startsWith('photo-roof-face-'))mesh.push(o)});
   const nodes=[];houseGroup.traverse(o=>{if(o.isMesh&&o.name.startsWith('classic24-'))nodes.push(o)});
   const near=(a,b)=>Math.abs(a-b)<1e-5*Math.max(1,Math.abs(a));
   const finite=nodes.every(o=>[...o.geometry.attributes.position.array,...o.position.toArray()].every(Number.isFinite));
   const edges=roofModelEdges(m);
   const items=getBOQItems(m);
   const detailNames=['left-arched-window-frame','right-arched-window-frame','portal-arch','raised-center-cornice-layer','circular-door-ornament','recessed-sidelight-frame','double-door-leaf','chandelier-ring','center-step'];
   if(width>=6) for(const tag of detailNames)if(!nodes.some(n=>n.name==='classic24-'+tag))throw new Error('missing '+tag);
   if(!(mesh.length===g.faces.length&&nodes.length>70&&finite&&parts.length===4&&near(m.slopedArea,g.m.slopedArea)&&near(p.slope,m.slopedArea)&&near(p.plan,m.planArea)&&edges.length>12&&edges.every(e=>e.length>0&&Number.isFinite(e.length))&&items.every(r=>Number.isFinite(r.qty)&&r.qty>=0)))throw new Error(JSON.stringify({width,length,mesh:mesh.length,faces:g.faces.length,nodes:nodes.length,finite,area:m.slopedArea,parts,project:p.plan,plan:m.planArea,edges:edges.length}));
   out.push({width,length,pitch,eave,roofFaces:g.faces.length,parts:parts.length,edges:edges.length,facadeMeshes:nodes.length,projectedArea:m.planArea,roofArea:m.slopedArea,boqCount:items.length});
  }
  // Measured roof model move from 3D to plan and back while preserving quantity.
  Object.assign(state,{width:12,length:14,pitch:27,eave:.50});updateAllUI();
  const B=()=>JSON.stringify(getBOQItems(calculateRoofMetrics())),prev=B();const view=document.getElementById('roofViewSelect');view.value='plan2d';view.dispatchEvent(new Event('change',{bubbles:true}));if(prev!==B()||state.viewMode!=='plan2d')throw new Error('2D parity');
  view.value='realistic';view.dispatchEvent(new Event('change',{bubbles:true}));if(prev!==B()||state.viewMode!=='realistic')throw new Error('3D return parity');
  const p=roofPartsResult(calculateRoofMetrics());if(p.rows.length!==4)throw new Error('parts return');
  applyCameraPreset('front');renderer.render(scene,camera);return out;
 });
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(external.length,0,external.join('\n'));
 if(process.env.CAPTURE_VIDEO_DETAIL)await page.locator('#roofCanvasStage').screenshot({path:'video-detail-front.png'});
 await page.evaluate(()=>{applyCameraPreset('hero');renderer.render(scene,camera)});if(process.env.CAPTURE_VIDEO_DETAIL)await page.locator('#roofCanvasStage').screenshot({path:'video-detail-hero.png'});
 await page.evaluate(()=>{applyCameraPreset('top');renderer.render(scene,camera)});if(process.env.CAPTURE_VIDEO_DETAIL)await page.locator('#roofCanvasStage').screenshot({path:'video-detail-top.png'});
 console.log(JSON.stringify(results,null,2));
 console.log('PASS: 24 exact pre-existing model parity; #24 actual selector, 5 dimension/BOQ/mesh/roof-part tests, provisional quote blocked, 2D/3D parity, 3 views; no network/errors.');
 }finally{if(b)await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
