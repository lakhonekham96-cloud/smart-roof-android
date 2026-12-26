/* A lightweight offline product-photography presentation, separate from house geometry.
   Existing model and material textures stay intact. No measured values, project state, or BOQ are modified. */
let srStudioEnabled=false, srStudioSaved=null;
const srStudioActive=()=>srStudioEnabled&&state.viewMode==='realistic'&&!videoHouseInterior&&!roofEdgeProbe;
function srStudioRestore(){
 const b=srStudioSaved;if(!b)return;srStudioSaved=null;
 // Restore only presentation attributes changed by the studio mode.
 b.scene.background=b.background;b.scene.fog=b.fog;
 b.floor.material.color.copy(b.floorColor);b.floor.visible=b.floorVisible;
 if(b.landscape)b.landscape.visible=b.landVisible;
 if(b.npc)b.npc.visible=b.npcVisible;
 for(const x of b.yard)x.o.visible=x.visible;
 b.hemi.color.copy(b.hColor);b.hemi.groundColor.copy(b.hGround);b.hemi.intensity=b.hIntensity;
 b.sun.color.copy(b.sColor);b.sun.position.copy(b.sPosition);b.sun.intensity=b.sIntensity;
 b.rim.color.copy(b.rColor);b.rim.position.copy(b.rPosition);b.rim.intensity=b.rIntensity;
 if(b.renderer)b.renderer.toneMappingExposure=b.exposure;
 if(b.viewport)b.viewport.style.backgroundImage=b.bgImage;
}
function srStudioApply(){
 if(!srStudioActive()||!scene||!studioFloor||!houseGroup||!hemiLight||!sunLight||!rimLight||!renderer)return false;
 srStudioRestore();window.SmartRoofNpcLife?.sync();
 const viewport=document.getElementById('roofCanvasStage'),yard=houseGroup.children.filter(o=>o.userData?.srGlbExclude).map(o=>({o,visible:o.visible}));
 srStudioSaved={scene,background:scene.background,fog:scene.fog,floor:studioFloor,floorColor:studioFloor.material.color.clone(),floorVisible:studioFloor.visible,landscape:roofLandscape,landVisible:roofLandscape?.visible,npc:roofGuideNpc,npcVisible:roofGuideNpc?.visible,yard,hemi:hemiLight,hColor:hemiLight.color.clone(),hGround:hemiLight.groundColor.clone(),hIntensity:hemiLight.intensity,sun:sunLight,sColor:sunLight.color.clone(),sPosition:sunLight.position.clone(),sIntensity:sunLight.intensity,rim:rimLight,rColor:rimLight.color.clone(),rPosition:rimLight.position.clone(),rIntensity:rimLight.intensity,renderer,exposure:renderer.toneMappingExposure,viewport,bgImage:viewport?.style.backgroundImage};
 scene.background=new THREE.Color(0xaeb8bf);scene.fog=null;
 studioFloor.visible=true;studioFloor.material.color.setHex(0xbfc7cc);
 if(roofLandscape)roofLandscape.visible=false;if(roofGuideNpc)roofGuideNpc.visible=false;
 for(const x of yard)x.o.visible=false;
 // Neutral soft fill, slightly warm key and cool rim: lightweight approximations, no Cycles on Android.
 hemiLight.color.setHex(0xf4f7fa);hemiLight.groundColor.setHex(0xbfc8ce);hemiLight.intensity=.82;
 sunLight.color.setHex(0xfff0dc);sunLight.position.set(8,22,12);sunLight.intensity=1.22;
 rimLight.color.setHex(0xe5efff);rimLight.position.set(-10,15,-8);rimLight.intensity=.52;
 renderer.toneMappingExposure=1.05;
 if(viewport)viewport.style.backgroundImage='linear-gradient(#aeb8bf,#dce3e7)';
 return true;
}
function srStudioToggle(){
 if(state.viewMode!=='realistic'||videoHouseInterior)return;
 srStudioEnabled=!srStudioEnabled;
 srStudioRestore();window.SmartRoofNpcLife?.sync();
 applySceneLighting();refreshRoofLandscape(calculateRoofMetrics());
 if(renderer&&scene&&camera)renderer.render(scene,camera);
}
