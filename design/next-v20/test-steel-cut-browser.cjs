// Real app integration test for a Playwright page loaded with assembled offline assets.
// Invoke from existing GitHub browser regression as await require('./.../test-steel-cut-browser.cjs')(page).
const assert=require('node:assert/strict');
module.exports=async function(page){
 const result=await page.evaluate(()=>{
  const $=id=>document.getElementById(id),saved=proSnapshot(),check=(ok,msg)=>{if(!ok)throw Error(msg)},set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input',{bubbles:true}));$(id).dispatchEvent(new Event('change',{bubbles:true}));};
  const main=()=>$('rf-cut-main'),tr=()=>$('rf-cut-truss'),run=root=>root.querySelector('[data-sc-run]'),output=root=>root.querySelector('[data-sc-output]'),confirm=root=>root.querySelector('[data-sc-confirm]');
  const grades=root=>{for(const x of root.querySelectorAll('[data-sc-grade]')){x.value='STKR400';x.dispatchEvent(new Event('input',{bubbles:true}));}};
  const generate=root=>{grades(root);confirm(root).click();run(root).click();return output(root).querySelectorAll('.sc-track').length};
  try{
   Object.assign(state,{shape:'gable',width:4,length:4,pitch:26,eave:.15});$('rf-panel').open=true;updateAllUI();SmartRoofFrameUI.sync(calculateRoofMetrics());$('rf-cut-main-details').open=true;
   SmartRoofFrameUI.reset();$('rf-demo').click();check(run(main()).disabled,'DEMO main should not emit count');check(!output(main()).querySelector('.sc-track'),'DEMO has cut tracks');
   set('rf-ps','.61');set('rf-rs','.76');SmartRoofFrameUI.sync(calculateRoofMetrics());
   const q=SmartRoofFrameUI.get(),p=SmartRoofFrame.cat.find(p=>p.kind==='RHS'&&p.size==='100×50');check(!!p,'catalog reference missing');
   for(const k of SmartRoofFrame.categories){if(q.quantities[k]<=1e-7)continue;const sel=$('rf-profile-'+k);check([...sel.options].some(o=>o.value===p.key),'required profile option unavailable');set(sel.id,p.key);}
   SmartRoofFrameUI.sync(calculateRoofMetrics());
   check(!run(main()).disabled,'main source unexpectedly unsupported or spec missing');check(!output(main()).querySelector('.sc-track'),'unconfirmed emitted tracks');
   const before=JSON.stringify(getBOQItems(calculateRoofMetrics())),count=generate(main());check(count>0,'confirmed ordinary gable no tracks');
   check(before===JSON.stringify(getBOQItems(calculateRoofMetrics())),'steel cut changed BOQ');
   // A setting edit invalidates plan/confirmation and no stock count persists.
   const kerf=main().querySelector('[data-sc-setting=kerfMm]');kerf.value='4';kerf.dispatchEvent(new Event('input',{bubbles:true}));check(!confirm(main()).checked&&!output(main()).querySelector('.sc-track'),'kerf edit retained confirmation');
   check(generate(main())>0,'reconfirm failed');
   $('rf-truss').open=true;if($('rf-tr-auto').checked)$('rf-tr-auto').click();
   for(const [k,v] of Object.entries({span:'4',rise:'1',depth:'4',frames:'3',panels:'2',pattern:'inward'}))set('rf-tr-'+k,v);
   for(const k of ['bottom','post','web'])set('rf-tr-profile-'+k,p.key);
   check(!run(tr()).disabled,'manual truss unsupported');const trCount=generate(tr());check(trCount>0,'manual truss no tracks');
   check(before===JSON.stringify(getBOQItems(calculateRoofMetrics())),'truss plan changed BOQ');
   $('rf-tr-auto').click();check(run(tr()).disabled&&!output(tr()).querySelector('.sc-track'),'truss Auto retained cut plan');
   set('proName','QA different project');check(!confirm(main()).checked&&!output(main()).querySelector('.sc-track'),'project change retained approval');
   return {mainBars:count,trussBars:trCount};
  }finally{proRestore(saved)}
 });
 assert(result.mainBars>0&&result.trussBars>0);
 console.log('PASS actual UI: main/truss 6m cut diagrams, DEMO/Auto guards, kerf and project reset, unchanged BOQ');
}
