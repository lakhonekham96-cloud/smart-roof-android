package la.smartroof.app;
import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.print.PrintJob;
import android.webkit.WebView;
import org.json.JSONObject;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Native print-job smoke, without adding any QA interface to the shipped APK. */
public final class PdfSmokeRunner extends Instrumentation {
  @Override public void onCreate(Bundle args) { super.onCreate(args); start(); }
  private Object field(Object o,String n) throws Exception {
    Field f=o.getClass().getDeclaredField(n); f.setAccessible(true); return f.get(o);
  }
  private String eval(WebView web,String js) throws Exception {
    CountDownLatch done=new CountDownLatch(1); AtomicReference<String> result=new AtomicReference<>();
    runOnMainSync(()->web.evaluateJavascript(js,v->{result.set(v);done.countDown();}));
    if(!done.await(60,TimeUnit.SECONDS))throw new AssertionError("WebView JS timeout");
    return result.get();
  }
  @Override public void onStart() {
    Bundle report=new Bundle();
    try {
      Intent i=new Intent(Intent.ACTION_MAIN).setClassName(getTargetContext().getPackageName(),"la.smartroof.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      Activity a=startActivitySync(i); WebView web=(WebView)field(a,"web");
      int icon=a.getApplicationInfo().icon;
      if(!"smart_roof_launcher_2027".equals(a.getResources().getResourceEntryName(icon)))
        throw new AssertionError("AndroidManifest is not using the SMART ROOF 2027 launcher icon");
      android.graphics.drawable.Drawable drawable=a.getDrawable(icon);
      if(!(drawable instanceof android.graphics.drawable.AdaptiveIconDrawable))
        throw new AssertionError("Adaptive launcher icon not loaded on Android 35");
      if(android.os.Build.VERSION.SDK_INT>=33 &&
         ((android.graphics.drawable.AdaptiveIconDrawable)drawable).getMonochrome()==null)
        throw new AssertionError("Missing Android themed icon layer");
      int portraitId=a.getResources().getIdentifier("smart_roof_launcher_2027_foreground","drawable",a.getPackageName());
      if(portraitId==0||!(a.getDrawable(portraitId) instanceof android.graphics.drawable.BitmapDrawable))
        throw new AssertionError("Missing original portrait launcher foreground");
      Bundle iconResult=new Bundle();
      iconResult.putString("stream","\nPASS ANDROID_LAUNCHER_ICON_2027 adaptive and themed layers\n");sendStatus(0,iconResult);
      boolean ready=false;
      for(int n=0;n<40;n++){
        if("true".equals(eval(web,"Boolean(document.getElementById('salesMake')&&document.getElementById('ab-calc')&&typeof proSnapshot==='function')"))){ready=true;break;}
        SystemClock.sleep(1000);
      }
      if(!ready)throw new AssertionError("Offline UI not ready");
      String guide=eval(web,"(()=>{const d=document.getElementById('srGuideDialog'),p=document.getElementById('srGuideTopic'),before=JSON.stringify(getBOQItems(calculateRoofMetrics()));if(!d||!p||p.options.length!==6||d.open||d.querySelector('img.sr-guide-avatar')?.naturalWidth!==240)return false;for(const k of ['studio','config','boq','quote','formulas','project']){const b=document.querySelector('[data-sr-guide='+k+']');if(!b)return false;b.click();if(!d.open||p.value!==k||document.querySelectorAll('#srGuideSteps li').length!==3)return false;document.getElementById('srGuideClose').click();if(d.open)return false;}document.getElementById('srGuideHome').click();p.value='quote';p.dispatchEvent(new Event('change',{bubbles:true}));const ok=d.open&&document.getElementById('srGuideSteps').textContent.includes('PDF');document.getElementById('srGuideClose').click();return ok&&!d.open&&before===JSON.stringify(getBOQItems(calculateRoofMetrics()))&&!document.querySelector('#roofCanvasStage [data-sr-guide]');})()");
      if(!"true".equals(guide))throw new AssertionError("Offline character guide context, close, and BOQ regression");
      Bundle guideResult=new Bundle();guideResult.putString("stream","\nPASS ANDROID_ROOF_GUIDE six offline guide topics and unchanged BOQ\n");sendStatus(0,guideResult);
      String[] shapes={"gable","hip","manila","lean","modern_gable","gold_manila","split_shed","u_hip","l_hip_porch","thai_porch_hip","modern_2shed","photo_double_gable","photo_nordic_gable","photo_shed_canopy","photo_video_modern"};
      String init=eval(web,"(()=>{if(!webglAvailable||!renderer||!houseGroup)return false;Object.assign(state,{width:7,length:8,eave:.7,pitch:30,viewMode:'realistic'});window.roofNativeErrors=[];const old=console.error;console.error=(...args)=>{window.roofNativeErrors.push(args.map(String).join(' '));old.apply(console,args);};return true;})()");
      if(!"true".equals(init))throw new AssertionError("Android WebView WebGL unavailable");
      int modelsPassed=0;
      for(String shape:shapes){
        String js="(()=>{const key="+JSONObject.quote(shape)+";window.roofNativeErrors.length=0;const btn=document.querySelector('[data-qshape=\"'+key+'\"]');if(!btn)return {ok:false,reason:'selector missing'};btn.click();const m=calculateRoofMetrics();renderer.render(scene,camera);let meshes=0,vertices=0,finite=true;houseGroup.traverse(o=>{if(!o.isMesh)return;const p=o.geometry?.attributes?.position;if(!p)return;meshes++;vertices+=p.count;for(let i=0;i<p.array.length;i++){if(!Number.isFinite(p.array[i])){finite=false;break;}}});const b=new THREE.Box3().setFromObject(houseGroup);const bounds=[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite)&&!b.isEmpty();const faces=houseGroup.children.filter(o=>o.name.startsWith('photo-roof-face-')).length;const gl=renderer.getContext(),parts=roofPartsResult(m);const sectionCount=parts?.rows?.length||0;const want={gable:2,hip:4,lean:1,modern_gable:2,gold_manila:2,split_shed:2,u_hip:3,l_hip_porch:3,thai_porch_hip:2,modern_2shed:3,photo_double_gable:3,photo_nordic_gable:3,photo_shed_canopy:2,photo_video_modern:3};const edges=roofModelEdges(m),boqBefore=JSON.stringify(getBOQItems(m));const pane=document.getElementById('roofParts');pane.open=true;renderRoofParts(m);const edgeOk=edges.length>=3&&edges.every(e=>e.length>0&&Number.isFinite(e.length)&&e.length+1e-6>=e.plan)&&pane.querySelectorAll('[data-edge-result]').length===edges.length&&boqBefore===JSON.stringify(getBOQItems(m));const partsOk=edgeOk&&sectionCount===(want[key]||4)&&parts.rows.every(r=>r.plan>=0&&r.slope>=0&&Number.isFinite(r.slope))&&parts.slope>0&&parts.slope<=parts.gross+1e-6;return {sectionCount,ok:partsOk&&state.shape===key&&meshes>0&&vertices>0&&finite&&bounds&&m.slopedArea>0&&renderer.info.render.calls>0&&renderer.info.render.triangles>0&&!gl.isContextLost()&&renderer.domElement.width>0&&renderer.domElement.height>0&&(!m.photoGeometry||faces===m.photoGeometry.faces.length)&&window.roofNativeErrors.length===0,meshes,vertices,faces,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,errors:window.roofNativeErrors.slice(0,3)};})()";
        JSONObject check=new JSONObject(eval(web,js));
        if(!check.optBoolean("ok"))throw new AssertionError("Android 3D "+shape+" "+check);
        String npc=eval(web,"(()=>{const n=roofGuideNpc;if(!n||!n.visible||n.parent!==scene||houseGroup.getObjectByName('roof-guide-npc'))return false;const b=new THREE.Box3().setFromObject(n),h=new THREE.Box3().setFromObject(houseGroup),size=b.max.y-b.min.y;return size>=1.6&&size<=1.9&&b.min.y>=-.02&&b.min.y<=.1&&b.min.z>h.max.z+.2&&!!n.getObjectByName('npc-head')&&!!n.getObjectByName('npc-shoe-1')&&!!n.getObjectByName('npc-clipboard');})()");
        if(!"true".equals(npc))throw new AssertionError("Full body NPC position or geometry "+shape);

        String hologram=eval(web,"(()=>{const sel=document.getElementById('roofViewSelect'),choose=v=>{sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));},snap=()=>JSON.stringify([calculateRoofMetrics().slopedArea,getBOQItems(calculateRoofMetrics()),new THREE.Box3().setFromObject(houseGroup)]),before=snap();choose('hologram');renderer.render(scene,camera);const holo=roofHoloOriginals.size>0&&[...roofHoloOriginals].every(([o,x])=>o.material===roofHoloMaterial&&x.material!==roofHoloMaterial)&&roofHoloStage.visible&&roofHoloOutline.visible&&roofHoloOutline.geometry.attributes.position.count>0&&!studioFloor.visible&&!roofGuideNpc.visible&&!roofLandscape.visible&&before===snap()&&renderer.info.render.calls>0;choose('plan2d');const plan=!roofHoloStage.visible&&!roofHoloOutline.visible&&!roofHoloOriginals.size;choose('realistic');return holo&&plan&&!roofHoloStage.visible&&!roofHoloOriginals.size&&roofGuideNpc.visible&&roofLandscape.visible&&snap()===before&&!renderer.getContext().isContextLost()&&window.roofNativeErrors.length===0;})()");
        if(!"true".equals(hologram))throw new AssertionError("Hologram BOQ, geometry or mode restoration "+shape);
        String editedEdge=eval(web,"(()=>{const saved=edgeEditParams(),snapshot=()=>JSON.stringify([state,calculateRoofMetrics().slopedArea,getBOQItems(calculateRoofMetrics())]),before=snapshot(),m=calculateRoofMetrics(),edges=roofModelEdges(m),baseline=edgeEditProbe(saved),targetSet=edgeEditProbe({...saved,length:saved.length+.35});if(!baseline||!targetSet||!edges.every((e,i)=>Math.abs(e.length-baseline.edges[i].length)<.00001)||before!==snapshot())return false;const candidate=edges.find(e=>{const t=edgeEditMatching({m,edges,edge:e},targetSet);return t&&Math.abs(t.length-e.length)>.02;});if(!candidate)return false;const goal=Number(targetSet.edges.find(e=>e.id===candidate.id).length.toFixed(2));openRoofEdgeEdit(candidate.id);document.getElementById('roofEdgeEditValue').value=goal;document.getElementById('roofEdgeEditDriver').value='length';previewRoofEdgeEdit();if(!roofEdgeEditProposal||before!==snapshot())return false;applyRoofEdgeEdit();const actual=roofModelEdges(calculateRoofMetrics()).find(e=>e.id===candidate.id);const ok=actual&&actual.length.toFixed(2)===goal.toFixed(2)&&state.length!==saved.length&&!document.getElementById('roofEdgeEditDialog').open&&before!==snapshot();Object.assign(state,saved);for(const [k,id] of Object.entries({width:'inputWidth',length:'inputLength',pitch:'inputPitchNum',eave:'inputEave'}))document.getElementById(id).value=state[k];document.getElementById('inputPitchRange').value=state.pitch;updateAllUI();setRoofEdgeMode(false);return !!ok&&before===snapshot();})()");
        if(!"true".equals(editedEdge))throw new AssertionError("Constrained roof edge edit "+shape);
        modelsPassed++;
        Bundle step=new Bundle();step.putString("stream","\nPASS ANDROID_3D "+shape+" "+check+"\n");sendStatus(0,step);
        SystemClock.sleep(150);
      }
      if(modelsPassed!=15)throw new AssertionError("Incomplete Android 3D model coverage");
      Bundle editResult=new Bundle();editResult.putString("stream","\nPASS ANDROID_EDGE_EDIT_ALL_15 constrained target, changed geometry and BOQ, isolated preview and restoration\n");sendStatus(0,editResult);
      Bundle holoResult=new Bundle();holoResult.putString("stream","\nPASS ANDROID_HOLOGRAM_ALL_15 same geometry and BOQ, real draw and Hologram to 2D to Realistic\n");sendStatus(0,holoResult);
      String interior=eval(web,"(()=>{document.querySelector('[data-qshape=photo_video_modern]').click();const snap=()=>JSON.stringify([calculateRoofMetrics().slopedArea,getBOQItems(calculateRoofMetrics())]);const before=snap(),b=document.getElementById('videoHouseInteriorToggle');if(b.hidden)return false;b.click();renderer.render(scene,camera);const yes=houseGroup.getObjectByName('video-house-interior')&&['video-bed-1-base','video-bed-2-base','video-bed-3-base','video-bath-1-toilet','video-bath-2-toilet'].every(n=>houseGroup.getObjectByName(n))&&!houseGroup.getObjectByName('video-house-exterior').visible&&houseGroup.children.filter(o=>o.name.startsWith('photo-roof-face-')).every(o=>!o.visible)&&before===snap();b.click();renderer.render(scene,camera);return !!yes&&!houseGroup.getObjectByName('video-house-interior')&&houseGroup.getObjectByName('video-house-exterior').visible&&before===snap();})()");
      if(!"true".equals(interior))throw new AssertionError("Video-inspired interior and exterior mode restoration");
      Bundle videoResult=new Bundle();videoResult.putString("stream","\nPASS ANDROID_VIDEO_HOUSE_INTERIOR 3 beds, 2 bathrooms, display-only cutaway, unchanged BOQ\n");sendStatus(0,videoResult);
      String groups=eval(web,"(()=>{const $=id=>document.getElementById(id),root=$('roofSheraCalc'),snap=()=>JSON.stringify([state,calculateRoofMetrics().slopedArea,getBOQItems(calculateRoofMetrics())]),before=snap();if(!root||root.dataset.initialized!=='true')return false;const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};root.open=true;const wall=root.querySelector('[data-rsc-wall=\"0\"]');set(wall.querySelector('[data-key=\"width\"]'),'4');set(wall.querySelector('[data-key=\"a\"]'),'2');$('rscCalculate').click();const full=$('rscResult').textContent.includes('8.00 m²')&&$('rscResult').textContent.includes('15 ແຜ່ນ');wall.querySelector('[data-open-add]').click();const o=root.querySelector('[data-rsc-opening=\"0\"]');for(const [k,v] of Object.entries({x:1,y:.5,width:1,height:1}))set(o.querySelector('[data-key=\"'+k+'\"]'),v);$('rscCalculate').click();const opening=$('rscResult').textContent.includes('7.00 m²')&&$('roofSheraBoqCard')&&$('rscBoqSummary').textContent.includes('15');const separate=before===snap();root.open=false;const prev=paintQuote.slice(),roofBefore=JSON.stringify(getBOQItems(calculateRoofMetrics()).filter(x=>!x.key.startsWith('paint_')));paintQuote=[{id:paintProducts[0][0],qty:2,thb:450,lak:270000,liters:18}];updateAllUI();const paint=$('boqCategoryTotal-paint').textContent.includes(state.currency==='LAK'?'540,000':'900')&&document.querySelectorAll('[data-boq-item=\"paint\"]').length===1&&roofBefore===JSON.stringify(getBOQItems(calculateRoofMetrics()).filter(x=>!x.key.startsWith('paint_')))&&document.querySelectorAll('[data-boq-section]').length===2;paintQuote=prev;updateAllUI();return full&&opening&&separate&&paint&&before===snap();})()");
      if(!"true".equals(groups))throw new AssertionError("Separated SHERA / roof / paint BOQ calculation");
      Bundle groupResult=new Bundle();groupResult.putString("stream","\nPASS ANDROID_BOQ_3_CATEGORIES distinct SHERA walls and openings, roof and paint quantity and total, unchanged roof data\n");sendStatus(0,groupResult);
      String npcToggle=eval(web,"(()=>{const n=roofGuideNpc,b=document.getElementById('roofNpcToggle'),sel=document.getElementById('roofViewSelect'),before=JSON.stringify(getBOQItems(calculateRoofMetrics())),choose=v=>{sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));};b.click();const off=!n.visible&&b.getAttribute('aria-pressed')==='false';b.click();const on=n.visible;choose('wireframe');const wire=!n.visible&&b.hidden;choose('plan2d');const plan=!n.visible&&b.hidden;choose('realistic');return off&&on&&wire&&plan&&n.visible&&roofGuideNpc===n&&before===JSON.stringify(getBOQItems(calculateRoofMetrics()));})()");
      if(!"true".equals(npcToggle))throw new AssertionError("NPC toggle, 2D or BOQ regression");
      String npcGuide=eval(web,"(()=>{document.querySelector('[data-qshape=photo_shed_canopy]').click();applyCameraPreset('hero');renderer.render(scene,camera);const el=renderer.domElement,r=el.getBoundingClientRect(),v=roofGuideNpc.getObjectByName('npc-blue-polo').getWorldPosition(new THREE.Vector3()).project(camera),clientX=r.left+(v.x+1)*r.width/2,clientY=r.top+(1-v.y)*r.height/2;for(const type of ['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(type,{pointerId:5,pointerType:'touch',clientX,clientY,bubbles:true}));const d=document.getElementById('srGuideDialog'),ok=d.open&&document.getElementById('srGuideTopic').value==='studio';if(d.open)document.getElementById('srGuideClose').click();return ok;})()");
      if(!"true".equals(npcGuide))throw new AssertionError("Tap on full body NPC did not open ROOF GUIDE");

      Bundle npcResult=new Bundle();npcResult.putString("stream","\nPASS ANDROID_FULL_BODY_NPC all 15 models, independent scale reference, toggle and interactive guide\n");sendStatus(0,npcResult);

      for(String shape:new String[]{"gable","l_hip_porch","photo_nordic_gable"}){
        String shera=eval(web,"(()=>{const k="+JSONObject.quote(shape)+";document.querySelector('[data-qshape=\"'+k+'\"]').click();const select=document.getElementById('roofCladdingSelect');const snap=()=>JSON.stringify([calculateRoofMetrics().slopedArea,getBOQItems(calculateRoofMetrics())]);const before=snap();const set=v=>{select.value=v;select.dispatchEvent(new Event('change',{bubbles:true}));};set('teak');renderer.render(scene,camera);let wall=0,trim=0;houseGroup.traverse(o=>{if(o.userData.roofCladding==='teak'&&o.material?.map&&o.material?.bumpMap)wall++;if(o.userData.roofCladdingTrim&&o.material?.map)trim++;});const same=before===snap();set('matched');renderer.render(scene,camera);let matched=0;houseGroup.traverse(o=>{if(o.material?.userData?.sheraMatch===roofSheraMatched[k].name)matched++;});const sameMatched=before===snap();set('original');return wall>0&&trim>0&&matched>0&&same&&sameMatched&&before===snap()&&window.roofNativeErrors.length===0;})()");
        if(!"true".equals(shera))throw new AssertionError("SHERA exterior cladding/trim or BOQ mismatch "+shape);
      }
      Bundle sheraResult=new Bundle();
      sheraResult.putString("stream","\nPASS ANDROID_SHERA_CLADDING offline wood grain, house-specific accents and trim; unchanged BOQ for legacy and photo models\n");sendStatus(0,sheraResult);

      Bundle partsResult=new Bundle();
      partsResult.putString("stream","\nPASS ANDROID_ROOF_PARTS separated areas for all 15 actual model geometries\n");sendStatus(0,partsResult);
      String markedEdges=eval(web,"(()=>{document.querySelector('[data-qshape=photo_shed_canopy]').click();Object.assign(state,{width:8.5,length:11,pitch:12,eave:.7});updateAllUI();const m=calculateRoofMetrics(),before=JSON.stringify(getBOQItems(m)),box=document.getElementById('roofParts');box.open=true;renderRoofParts(m);const shown=id=>parseFloat(box.querySelector('[data-edge-result='+id+']')?.textContent);const ok=box.querySelectorAll('[data-marked-edge]').length===8&&shown('A')===8.69&&shown('B')===11&&shown('C')===2.01&&shown('D')===11&&before===JSON.stringify(getBOQItems(m));const input=document.getElementById('inputWidth');input.value='9';input.dispatchEvent(new Event('input'));const updates=shown('A')===9.20&&shown('C')===2.01;document.getElementById('roofEdgeToggle').click();drawRoofEdgeOverlay();const draws=document.querySelectorAll('[data-3d-edge]').length>0;pickRoofEdge('D');drawRoofEdgeOverlay();const picked=document.querySelectorAll('[data-3d-edge]').length===1;document.querySelector('[data-qshape=gable]').click();const valid=box.querySelectorAll('[data-marked-edge]').length>=3&&roofEdgeSelected==='';setRoofEdgeMode(false);box.open=false;return ok&&updates&&draws&&picked&&valid;})()");
      if(!"true".equals(markedEdges))throw new AssertionError("Native model 14 red edge dimensions, refresh or isolation mismatch");
      Bundle markedResult=new Bundle();markedResult.putString("stream","\nPASS ANDROID_ALL_ROOF_EDGES all 15 models, model-14 A-D, red overlay selection, live update and unchanged BOQ\n");sendStatus(0,markedResult);
      String toolLayout=eval(web,"(()=>{document.querySelector('[data-qshape=photo_shed_canopy]').click();document.getElementById('roofStyleTools').open=true;const stage=document.getElementById('roofCanvasStage').getBoundingClientRect(),bar=document.getElementById('roofToolsToggles').getBoundingClientRect(),dock=document.getElementById('roofToolDock').getBoundingClientRect(),buttons=[...document.querySelectorAll('#roofToolsToggles button,#roofToolDock .rt-row button,#roofToolDock .rt-scroll')].filter(b=>!b.hidden);const fit=buttons.every(b=>{const r=b.getBoundingClientRect();return r.width>=40&&r.height>=44&&parseFloat(getComputedStyle(b).paddingTop)>=7&&getComputedStyle(b).backgroundClip==='content-box'&&r.left>=stage.left-1&&r.right<=stage.right+1&&r.bottom<=stage.top+1;});const before=JSON.stringify(getBOQItems(calculateRoofMetrics()));const el=renderer.domElement,send=(type,touches)=>{const ev=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(ev,'touches',{value:touches});el.dispatchEvent(ev);};const theta=camOrbit.theta,radius=camOrbit.radius;send('touchstart',[{clientX:100,clientY:100}]);send('touchmove',[{clientX:135,clientY:110}]);send('touchend',[]);const orbit=camOrbit.theta!==theta&&camOrbit.preset==='custom';send('touchstart',[{clientX:80,clientY:100},{clientX:120,clientY:100}]);send('touchmove',[{clientX:65,clientY:100},{clientX:135,clientY:100}]);send('touchend',[]);const cam=orbit&&camOrbit.radius<radius&&!document.querySelector('[data-cam]');applyCameraPreset('hero');const light=state.lightingMode;document.getElementById('btnQuickLightingToggle').click();const changes=state.lightingMode!==light;document.getElementById('btnQuickLightingToggle').click();document.getElementById('roofStyleTools').open=false;const collapsed=document.getElementById('roofToolDock').getBoundingClientRect().height<dock.height&&state.lightingMode===light;const selector=document.getElementById('roofViewSelect'),choose=v=>{selector.value=v;selector.dispatchEvent(new Event('change',{bubbles:true}));};const single=selector.options.length===4&&!document.querySelector('[data-viewmode]');choose('wireframe');const wire=state.viewMode==='wireframe';choose('plan2d');const plan=state.viewMode==='plan2d'&&!document.getElementById('viewport2DWrapper').classList.contains('hidden')&&selector.getBoundingClientRect().height>=44;choose('realistic');const returned=state.viewMode==='realistic'&&selector.value==='realistic';return fit&&bar.bottom<=dock.bottom+1&&dock.bottom<=stage.top+1&&document.getElementById('roofToolDock').contains(document.getElementById('roofCladdingControls'))&&cam&&single&&wire&&plan&&returned&&collapsed&&changes&&before===JSON.stringify(getBOQItems(calculateRoofMetrics()));})()");
      if(!"true".equals(toolLayout))throw new AssertionError("Native toolbar sizing, camera, 2D access or BOQ regression");
      Bundle toolResult=new Bundle();toolResult.putString("stream","\nPASS ANDROID_ONE_VIEW_SELECTOR single persistent four-mode selector, no preset buttons, touch orbit and pinch, expandable styles and 2D return\n");sendStatus(0,toolResult);
      String dimensions=eval(web,"(()=>{document.querySelector('[data-qshape=gable]').click();Object.assign(state,{width:7,length:10,eave:.7});updateAllUI();const m=calculateRoofMetrics(),btn=document.getElementById('roofDimToggle');btn.click();const shown=btn.getAttribute('aria-pressed')==='true'&&!document.getElementById('roofDimPanel').hidden;const house=document.getElementById('roofDimHouse').textContent;const roof=document.getElementById('roofDimRoof').textContent;btn.click();return shown&&house.startsWith('5.60 × 8.60')&&roof.startsWith('7.00 × 10.00')&&document.getElementById('roofDimPanel').hidden&&m.slopedArea===calculateRoofMetrics().slopedArea;})()");
      if(!"true".equals(dimensions))throw new AssertionError("Native dimension toggle or inclusive sizing mismatch");
      Bundle dimResult=new Bundle();dimResult.putString("stream","\nPASS ANDROID_DIMENSIONS inclusive spans, toggle and unchanged roof area\n");sendStatus(0,dimResult);

      Bundle roofResult=new Bundle();roofResult.putString("stream","\nPASS ANDROID_3D_ALL_15 (Android API 35 emulator WebView geometry and actual draw calls; not physical-device visual certification)\n");sendStatus(0,roofResult);
      String result=eval(web,"(()=>{for(const [k,v] of Object.entries({slopedArea:100,ridgeLength:10,hipLength:8,valleyLength:4,vergeLength:12,eaveLength:24,flashingLength:2}))document.getElementById('ab-'+k).value=v;document.getElementById('ab-calc').click();document.getElementById('ab-apply').click();document.getElementById('salesKind').value='boq';document.getElementById('salesMake').click();if(document.getElementById('salesPreview').hidden)document.getElementById('salesMake').click();return window.salesDocumentHtml.includes('Measured geometry')&&window.salesDocumentHtml.includes('PRELIMINARY');})()");
      if(!"true".equals(result))throw new AssertionError("Native WebView BOQ preview missing");
      String quote=eval(web,"(()=>{localStorage.setItem('smartroof.sales.profile.v1',JSON.stringify({company:'QA Company'}));document.getElementById('proCustomer').value='QA Customer';document.getElementById('salesKind').value='quote';document.getElementById('salesRef').value='QA-A4-001';document.getElementById('salesMake').click();if(document.getElementById('salesPreview').hidden)document.getElementById('salesMake').click();const h=window.salesDocumentHtml;return h.includes('smartroofQuotation2027')&&h.includes('data:font/ttf;base64,')&&h.includes('QA-A4-001')&&h.includes('DRAFT')&&document.getElementById('salesPrint').getAttribute('href').endsWith('kind=quote&wide=0');})()");
      if(!"true".equals(quote))throw new AssertionError("Native WebView A4 quote preview or embedded font missing");
      Method m=a.getClass().getDeclaredMethod("salesPrint",Uri.class);m.setAccessible(true);
      AtomicReference<Throwable> error=new AtomicReference<>();
      runOnMainSync(()->{try{m.invoke(a,Uri.parse("https://smartroof.local/sales-print?kind=quote&wide=0"));}catch(Throwable e){error.set(e);}});
      if(error.get()!=null)throw new AssertionError(error.get());
      PrintJob job=null;
      for(int n=0;n<30;n++){
        job=(PrintJob)field(a,"salesJob");if(job!=null)break;SystemClock.sleep(1000);
      }
      if(job==null)throw new AssertionError("Android PrintManager did not create a print job");
      if(!"SMART ROOF quote".equals(job.getInfo().getLabel())||job.isFailed()||job.isCancelled())throw new AssertionError("Unexpected print-job state");
      report.putString("stream","\nPASS NATIVE_PRINT_JOB_CREATED: Android emulator A4 quotation WebView to PrintManager; physical Android PDF save not verified.\n");
      finish(Activity.RESULT_OK,report);
    }catch(Throwable e){
      report.putString("stream","\nFAIL ANDROID_3D_OR_NATIVE_PRINT: "+e+"\n");
      finish(Activity.RESULT_CANCELED,report);
    }
  }
}
