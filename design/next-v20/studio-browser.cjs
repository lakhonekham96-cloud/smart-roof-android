const assert=require('node:assert/strict');
const SHAPES=['gable','hip','manila','lean','modern_gable','gold_manila','split_shed','u_hip','l_hip_porch','thai_porch_hip','modern_2shed','photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip','photo_ref17','photo_ref18','photo_ref19','photo_ref20','photo_ref21','photo_ref22','photo_ref23'];
module.exports=async function(page){
 const saved=await page.evaluate(()=>proSnapshot());
 try{
  await page.setViewportSize({width:390,height:900});
  await page.evaluate(()=>{switchMobileTab('studio');state.viewMode='realistic';videoHouseInterior=false;updateAllUI();});
  await page.locator('#srBlenderGallery summary').click();
  for(const shape of SHAPES){
   await page.evaluate(k=>selectRoofShape(k),shape);
   const check=await page.evaluate(async k=>{
    const g=document.getElementById('srBlenderGallery'),img=document.getElementById('srBlenderReference'),btn=document.getElementById('srStudioLookToggle');
    g.open=true;srBlenderPhotoSync();await img.decode();
    const before=JSON.stringify([state,getBOQItems(calculateRoofMetrics()),camera.position.toArray()]);
    const matching=state.shape===k&&img.src===srBlenderGalleryAssets[k]&&img.naturalWidth===800&&img.naturalHeight===560&&!img.hidden;
    btn.click();const on=srStudioActive()&&btn.getAttribute('aria-pressed')==='true'&&srStudioSaved!==null&&studioFloor.visible&&!roofGuideNpc.visible&&(!roofLandscape||!roofLandscape.visible)&&renderer.info.render.calls>0;
    btn.click();const off=!srStudioActive()&&srStudioSaved===null&&btn.getAttribute('aria-pressed')==='false';
    return {matching,on,off,unchanged:before===JSON.stringify([state,getBOQItems(calculateRoofMetrics()),camera.position.toArray()])};
   },shape);
   assert.deepEqual(check,{matching:true,on:true,off:true,unchanged:true},shape);
  }
  await page.locator('#srBlenderGallery summary').click();
  await page.waitForFunction(()=>document.getElementById('srBlenderReference').hidden&&!document.getElementById('srBlenderReference').hasAttribute('src'));
  await page.evaluate(()=>{state.viewMode='wireframe';updateAllUI()});
  assert(!(await page.locator('#srStudioLookToggle').isVisible()));
  console.log('PASS BLENDER STUDIO BROWSER 23 actual model images decoded offline, real-time Studio toggles, unchanged project/BOQ/camera and closed image cleanup');
 }finally{await page.evaluate(p=>{srStudioEnabled=false;srStudioRestore();const d=document.getElementById('srBlenderGallery');d.open=false;srBlenderPhotoSync();proRestore(p)},saved);}
};
