from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a));s=s.replace(a,b,1)
once('<summary>ໂຄງຖັກຈົ່ວດ້ານລຸ່ມ · ຄິດໄລ່ແຍກ</summary>','''<summary>ໂຄງຖັກຈົ່ວດ້ານລຸ່ມ · ຄິດໄລ່ແຍກ</summary>
<label style="display:flex!important;flex-direction:row!important;gap:10px;align-items:center;padding:9px;background:#e0f2ee;border-radius:8px;margin:7px 0"><input type="checkbox" id="rf-tr-auto" checked style="width:20px!important;height:20px!important;min-height:20px!important;margin:0!important;flex:none">ດຶງຂະໜາດຈາກແບບ 3D ອັດຕະໂນມັດ</label><div id="rf-tr-auto-info" role="status" style="font-size:12px;color:#815215;margin:5px 0"></div>''')
once('const tr=SmartRoofMeasuredTruss, trFields=', (d/'truss-auto.js').read_text()+'\nconst tr=SmartRoofMeasuredTruss, trFields=')
once("let trFace=false,trSelected='',trOwner=null;", """let trFace=false,trSelected='',trOwner=null;
function trAutoFill(){
 const auto=$('tr-auto').checked, model=auto&&SmartRoofTrussAuto.derive(state.shape,calculateRoofMetrics());
 for(const k of trFields){const box=$('tr-'+k);if(k==='pattern')box.disabled=auto;else box.readOnly=auto;if(auto)box.value=model?String(typeof model[k]==='number'?Number(model[k].toFixed(4)):model[k]):'';}
 $('tr-auto-info').textContent=!auto?'ໂໝດໃສ່ແບບຈິງ: ກວດຂະໜາດ, ແນວຄ້ຳ ແລະສະເປັກກ່ອນຊື້':model?'ດຶງຈາກແບບຈົ່ວ · ຫັກຊາຍຄາອອກ; ໄລຍະ 3 m, 2 ຊ່ອງ/ຂ້າງ ແລະແນວຄ້ຳແມ່ນພຽງຕົວຢ່າງຮູບຈຳລອງ. ບໍ່ແມ່ນແບບໂຄງສ້າງຈິງ.':'ແບບນີ້ບໍ່ແມ່ນຈົ່ວສອງຂ້າງເທົ່າກັນ. ປິດ Auto ເພື່ອໃສ່ໂຄງຖັກຍ່ອຍຈາກແບບຈິງ.';
 return !!model;
}
$('tr-auto').addEventListener('change',()=>{if(!$('tr-auto').checked){for(const k of ['frames','panels','pattern'])$('tr-'+k).value='';}trAutoFill();trUpdate(false);});""")
once("return {fields:trGet(),profile:", "return {auto:$('tr-auto').checked,fields:trGet(),profile:")
once("function trReset(){for(const k of trFields)", "function trReset(){$('tr-auto').checked=true;for(const k of trFields)")
once("function trRestore(d){if(!d||d.owner!==trIdentity())return;for", "function trRestore(d){if(!d||d.owner!==trIdentity())return;$('tr-auto').checked=d.auto===true;for")
once("function trUpdate(edit=true){\n const x=", "function trUpdate(edit=true){\n trAutoFill();\n const x=")
once("const g=tr.build({...Object.fromEntries", "const g=tr.build({...Object.fromEntries")
once(" $('tr-stock').innerHTML='<b>ນ້ຳໜັກຕາມແບບ: '", " $('tr-stock').innerHTML=($('tr-auto').checked?'<p style=\"font-weight:bold;color:#815215\">ຕົວຢ່າງເທົ່ານັ້ນ · ບໍ່ແມ່ນຍອດສັ່ງຊື້</p>':'')+'<b>ນ້ຳໜັກຕາມແບບ: '")
# The main frame sync is the exact entry point for changing roof dimensions.
once(" $('make').disabled=false;reprice();draw();renderEdges();", " $('make').disabled=false;reprice();draw();renderEdges();trUpdate(false);")
# Missing prices must not appear as zero total.
once("fmt(Math.round(cost),0)+' LAK · ຂາດສະເປັກ '+missing+' · ຂາດລາຄາ '+noPrice", "(noPrice||missing?'ລໍລາຄາ/ສະເປັກ':fmt(Math.round(cost),0)+' LAK')+' · ຂາດສະເປັກ '+missing+' · ຂາດລາຄາ '+noPrice")
# Always show 6m equivalent count for supplemental roles, even without a profile.
once("+' ຊິ້ນ · '+fmt(r.total)+' m · '+(r.kg===null?", "+' ຊິ້ນ · '+fmt(r.total)+' m · ≥ '+Math.ceil(r.total/stockM()-1e-9)+' ເສັ້ນຂັ້ນຕ່ຳ · '+(r.kg===null?")
once(" :p.plan.count", " :p.plan.count") if False else None
once("+'<b>ນ້ຳໜັກຕາມແບບ: '", "+'<div style=\"background:#fff4d6;padding:8px;border-radius:8px;margin-bottom:8px\"><b>ຈຳນວນຂັ້ນຕ່ຳ ≥ '+(e.missing?Math.ceil(e.rows.reduce((a,r)=>a+r.total,0)/stockM()-1e-9):e.purchase.reduce((a,g)=>a+Math.ceil(g.total/stockM()-1e-9),0))+' ເສັ້ນ · '+stockText(stockM())+'/ເສັ້ນ</b><br><small>ຄິດຈາກຄວາມຍາວລວມ'+(e.missing?' ຍັງບໍ່ແຍກສະເປັກ':' ແຍກຕາມສະເປັກ')+' · ບໍ່ລວມເສດຕັດ/ຮອຍຕໍ່; ບໍ່ແມ່ນຍອດສັ່ງຊື້.</small></div><b>ນ້ຳໜັກຕາມແບບ: '")
once("fmt(p.total)+' m · '+(p.plan.count===null?", "fmt(p.total)+' m · ≥ '+Math.ceil(p.total/stockM()-1e-9)+' ເສັ້ນຂັ້ນຕ່ຳ · '+(p.plan.count===null?")
once('<canvas id="rf-tr-canvas"', '<div id="rf-tr-spacing" role="status" style="font-size:13px;font-weight:700;margin:8px 0;padding:8px;background:#e6f5f2;border-radius:8px"></div><canvas id="rf-tr-canvas"')
once(" trAutoFill();\n const x=", " trAutoFill();$('tr-spacing').textContent='ລໍຂະໜາດ';\n const x=")
once(" const profiles=Object.fromEntries(tr.roles.map", " $('tr-spacing').textContent='ໄລຍະຫ່າງຊຸດໂຄງຖັກ: '+(g.frames>1?fmt(g.depth/(g.frames-1),3)+' m':'1 ຊຸດ')+' · ຊ່ອງແນວນອນ: '+fmt(g.span/(2*g.panels),3)+' m / ຊ່ອງ · '+($('tr-auto').checked?'ຕົວຢ່າງ':'ຕາມຄ່າທີ່ປ້ອນ');\n const profiles=Object.fromEntries(tr.roles.map")
once("r.kg===null?'ລໍສະເປັກ':fmt(r.kg)+' kg'", "r.kg===null?'ລໍສະເປັກ':((r.profile?spec(r.profile)+' · ':'')+fmt(r.kg)+' kg')")
p.write_text(s)
