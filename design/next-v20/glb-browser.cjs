/* Invoke from existing offline Playwright CI runner after page is initialized: await test(page). */
const assert=require('node:assert/strict'),fs=require('node:fs');
const validate=require('./validate-glb.cjs');
module.exports=async function test(page){
 const saved=await page.evaluate(()=>proSnapshot());
 try{
  await page.setViewportSize({width:390,height:900});await page.evaluate(()=>{switchMobileTab('studio');const s=document.getElementById('roofViewSelect');s.value='realistic';s.dispatchEvent(new Event('change',{bubbles:true}));selectRoofShape('photo_ref23');});
  const dlg=page.locator('#srGlbExport');await dlg.locator('summary').click();
  const before=await page.evaluate(()=>JSON.stringify([state,getBOQItems(calculateRoofMetrics()),camera.position.toArray()]));
  await page.locator('#srGlbPart').selectOption('house');await page.locator('#srGlbMake').click();
  assert(await page.locator('#srGlbSave').isVisible());
  let d=page.waitForEvent('download');await page.locator('#srGlbSave').click();let downloaded=await d;
  let b=await downloaded.path();let stats=validate(fs.readFileSync(b));assert(stats.groups.includes('House architecture')&&stats.groups.includes('Roof surfaces and trim'));
  assert.equal(await page.evaluate(()=>JSON.stringify([state,getBOQItems(calculateRoofMetrics()),camera.position.toArray()])),before);
  await page.locator('#srGlbPart').selectOption('roof');await page.locator('#srGlbMake').click();
  d=page.waitForEvent('download');await page.locator('#srGlbSave').click();downloaded=await d;b=await downloaded.path();let roof=validate(fs.readFileSync(b));assert.deepEqual(roof.groups,['Roof surfaces and trim']);assert(roof.bytes<stats.bytes);
  await page.evaluate(()=>{selectRoofShape('gable')});assert(!(await page.locator('#srGlbSave').isVisible()));
  await page.evaluate(()=>{const s=document.getElementById('roofViewSelect');s.value='wireframe';s.dispatchEvent(new Event('change',{bubbles:true}));});
  await page.locator('#srGlbMake').click();assert(!(await page.locator('#srGlbSave').isVisible()));
  console.log('PASS GLB browser download, both groups, roof-only, snapshot invalidation and no camera/BOQ/project changes');
 }finally{await page.evaluate(p=>proRestore(p),saved);}
}
