(() => {
 let pending=null,busy=false;
 const $=s=>document.getElementById(s);
 const native=()=>location.hostname==='smartroof.local';
 function say(t){$('srGlbStatus').textContent=t;}
 function prepare(){
  if(busy)return;
  pending=null;$('srGlbSave').hidden=true;
  if(state.viewMode!=='realistic'||videoHouseInterior){say('ເລືອກ 3D ສົມຈິງພາຍນອກ ກ່ອນສ້າງໄຟລ໌');return;}
  try{
   const part=$('srGlbPart').value==='roof';
   const res=SmartRoofGLB.build(houseGroup,THREE,{roofOnly:part});
   pending=res.bytes;
   const s=res.stats;say('ພ້ອມບັນທຶກ · '+(s.bytes/1048576).toFixed(1)+' MB · '+(s.roofMeshes+s.houseMeshes)+' ສ່ວນ 3D');
   $('srGlbSave').hidden=false;
  }catch(e){say('ບໍ່ສາມາດສ້າງ GLB: '+e.message);}
 }
 $('srGlbMake').addEventListener('click',prepare);
 $('srGlbSave').addEventListener('click',()=>{if(!pending)return;
  if(native()){if(busy)return;busy=true;$('srGlbPart').disabled=$('srGlbMake').disabled=$('srGlbSave').disabled=true;location.href='/glb-export';return;}
  const href=URL.createObjectURL(new Blob([pending],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=href;a.download='SMART-ROOF-3D.glb';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60000);say('GLB ສົ່ງໄປບັນທຶກແລ້ວ');
 });
 // Only the app's trusted local document supplies a bounded binary snapshot to the file picker.
 window.smartRoofGlbSize=()=>pending?.byteLength||0;
 window.smartRoofGlbChunk=(start,end)=>{if(!Number.isInteger(start)||!Number.isInteger(end)||!pending||start<0||end>pending.length||end<start||end-start>24576)throw Error('Invalid GLB segment');let s='';for(let i=start;i<end;i++)s+=String.fromCharCode(pending[i]);return btoa(s);};
 window.SmartRoofGlbInvalidate=()=>{if(busy||!pending)return;pending=null;$('srGlbSave').hidden=true;say('ແບບມີການປ່ຽນແປງ · ກຽມ GLB ໃໝ່');};
 window.smartRoofGlbDone=(msg)=>{busy=false;$('srGlbPart').disabled=$('srGlbMake').disabled=$('srGlbSave').disabled=false;say(msg==='saved'?'ບັນທຶກ GLB ສຳເລັດ':msg==='cancelled'?'ຍົກເລີກການບັນທຶກ':'ບັນທຶກ GLB ບໍ່ສຳເລັດ');if(msg==='saved'){pending=null;$('srGlbSave').hidden=true;}};
 // Changing the export selection invalidates the prepared snapshot (intentional, no automatic writes).
 $('srGlbPart').addEventListener('change',()=>{if(busy)return;pending=null;$('srGlbSave').hidden=true;say('');});
})();
