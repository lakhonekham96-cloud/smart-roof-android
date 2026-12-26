from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b,1)
once("let trFace=false,trSelected='',trOwner=null;","""let trFace=false,trSelected='',trOwner=null;
let trLastAuto=true,trManual={},trBlocked=false;
const trCleanFields=fields=>Object.fromEntries(trFields.map(k=>[k,typeof fields?.[k]==='string'?fields[k].slice(0,24):'']));
function trWriteFields(fields){for(const k of trFields)$('tr-'+k).value=fields[k]||'';}""")
once(" const auto=$('tr-auto').checked, model=auto&&SmartRoofTrussAuto.derive(state.shape,calculateRoofMetrics());", """ const blocked=trOwner!==null&&trOwner!==trIdentity();
 for(const k of [...trFields,'auto',...tr.roles.flatMap(k=>['profile-'+k,'rate-'+k])])$('tr-'+k).disabled=blocked;
 if(blocked){trBlocked=true;$('tr-auto-info').textContent='ຂໍ້ມູນໂຄງຖັກຂອງວຽກອື່ນ · ກັບໄປວຽກເດີມ ຫຼື ລ້າງຄ່າເພື່ອເລີ່ມໃໝ່';return false;}
 if(trBlocked){$('tr-auto').checked=trLastAuto;if(!trLastAuto)trWriteFields(trCleanFields(trManual));trBlocked=false;}
 const auto=$('tr-auto').checked, model=auto&&SmartRoofTrussAuto.derive(state.shape,calculateRoofMetrics());
 // A checkbox fires input before change. Capture the previous manual fields before any auto fill.
 if(auto!==trLastAuto){
  if(auto)trManual=trCleanFields(trGet());
  else trWriteFields(trCleanFields(trManual));
  trLastAuto=auto;
 }
 if(!auto)trManual=trCleanFields(trGet());""")
once("$('tr-auto').addEventListener('change',()=>{if(!$('tr-auto').checked){for(const k of ['frames','panels','pattern'])$('tr-'+k).value='';}trAutoFill();trUpdate(false);});","// The existing truss input/change handlers both call the idempotent trAutoFill above.")
once("return {auto:$('tr-auto').checked,fields:trGet(),profile:", "return {auto:$('tr-auto').checked,fields:trGet(),manualFields:trCleanFields($('tr-auto').checked?trManual:trGet()),profile:")
once("function trReset(){$('tr-auto').checked=true;for(const k of trFields)", "function trReset(){$('tr-auto').checked=true;trLastAuto=true;trManual={};trBlocked=false;for(const k of trFields)")
once("function trRestore(d){if(!d||d.owner!==trIdentity())return;$('tr-auto').checked=d.auto===true;for(const k of trFields)if(typeof d.fields?.[k]==='string')$('tr-'+k).value=d.fields[k].slice(0,24);for", """function trRestore(d){if(!d||d.owner!==trIdentity())return;
 $('tr-auto').checked=d.auto===true;trLastAuto=$('tr-auto').checked;trBlocked=false;
 // Old Auto snapshots have only model-derived fields, never treat them as site measurements.
 trManual=trCleanFields(d.manualFields??(trLastAuto?{}:d.fields));
 trWriteFields(trManual);
 for""")
once("const x=trGet(),has=Object.values(x).some(Boolean)||tr.roles.some", "const x=trGet(),has=Object.values(trManual).some(Boolean)||tr.roles.some")
once("if(edit&&has&&trOwner===null)trOwner=trIdentity();", "if(edit&&has&&trOwner===null)trOwner=trIdentity();") if False else None
once("ໂໝດໃສ່ແບບຈິງ: ກວດຂະໜາດ, ແນວຄ້ຳ ແລະສະເປັກກ່ອນຊື້","ໂໝດໃສ່ແບບຈິງ: ຄ່າທີ່ປ້ອນແຍກຈາກ Auto · ກວດຂະໜາດ, ແນວຄ້ຳ ແລະສະເປັກກ່ອນຊື້")
p.write_text(s)
