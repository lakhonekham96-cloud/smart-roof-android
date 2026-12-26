from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
# Add linked callouts to existing rotating frame, not manufactured connector data.
once('<canvas id="rf-canvas" aria-label="ແບບຈຳລອງໂຄງຫຼັງຄາ 3D"></canvas>','''<canvas id="rf-canvas" aria-label="ແບບຈຳລອງໂຄງຫຼັງຄາ 3D"></canvas>
<div id="rf-callout-legend" aria-live="polite" style="display:grid;gap:4px;margin:7px 0"></div><small style="color:#815215">≥ ຂັ້ນຕ່ຳຕາມຄວາມຍາວ · ບໍ່ແມ່ນຍອດສັ່ງຊື້</small>''')
once('function draw(){\n if(!q||!c.clientWidth)return;', '''function frameCallouts(project,w,h){
 const groups=F.categories.map(k=>({k,lines:q.lines[k]||[]})).filter(v=>v.lines.length>0);
 const drawList=groups.map((v,i)=>{const line=v.lines[Math.floor(v.lines.length/2)],p=project(line.a.map((x,j)=>(x+line.b[j])/2));return {...v,i:i+1,p};});
 const live=drawList.map(v=>{const r=record(v.k),key=v.k==='purlin'?'ps':v.k==='rafter'?'rs':null;
 const gap=key&&spacing(key)>0?' · '+fmt(spacing(key),3)+' m'+(exampleFields.has(key)?' DEMO':''):'';
 return '<div data-callout-role="'+v.k+'" style="display:flex;gap:7px;align-items:flex-start;font-size:11px;color:#274859;background:#f6fafb;border-radius:7px;padding:4px 6px"><b style="border-radius:50%;background:#a42832;color:white;min-width:19px;text-align:center">'+v.i+'</b><span><b>'+esc(names[v.k])+'</b><br>'+spec(r.profile)+esc(gap)+'</span><b style="margin-left:auto;white-space:nowrap;color:#a42832">'+(Number.isFinite(stockM())&&stockM()>0&&stockM()<=100?'≥'+minimum(r.len,stockM())+' ເສັ້ນ':'—')+'</b></div>';
 });
 const html=live.join(''),legend=$('callout-legend');if(legend.dataset.rendered!==html){legend.innerHTML=html;legend.dataset.rendered=html;}
 // Slots are fixed to the left/right of the model; leaders stay attached while rotating.
 const left=drawList.filter((v,i)=>i%2===0).sort((a,b)=>a.p.y-b.p.y),right=drawList.filter((v,i)=>i%2===1).sort((a,b)=>a.p.y-b.p.y);
 for(const [arr,x] of [[left,16],[right,w-16]])arr.forEach((v,i)=>{
   const avail=h-(selected?58:20),y=27+(avail-45)*(i+1)/(arr.length+1);
   ctx.save();ctx.setLineDash([]);ctx.strokeStyle='#ad3038';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(v.p.x,v.p.y);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(v.p.x,v.p.y,3.5,0,2*Math.PI);ctx.fill();ctx.stroke();
   ctx.fillStyle='#a42832';ctx.beginPath();ctx.arc(x,y,10,0,2*Math.PI);ctx.fill();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';ctx.font='bold 10px system-ui';ctx.fillText(String(v.i),x,y);ctx.restore();
 });
}
function draw(){
 if(!q||!c.clientWidth)return;''')
once(" const chosen=q.edges.find(e=>e.id===selected);\n if(chosen)", " frameCallouts(project,w,h);\n const chosen=q.edges.find(e=>e.id===selected);\n if(chosen)")
once(" renderStock();renderPicked();renderSummaryBoard();"," renderStock();renderPicked();renderSummaryBoard();draw();")
# Remove stale callouts on geometry failure.
once("$('board-rows').textContent='—';renderTrussBoard(null,null);", "$('board-rows').textContent='—';$('callout-legend').replaceChildren();delete $('callout-legend').dataset.rendered;renderTrussBoard(null,null);")
# Read-only truss illustration near the compact summary: geometry and dimension marks
once('<div id="rf-board-truss-spacing" class="rf-caption"></div><div id="rf-board-truss"></div>', '''<div id="rf-board-truss-spacing" class="rf-caption"></div>
<div id="rf-truss-callout" style="background:#fff;border-radius:10px;margin:8px 0;padding:6px;color:#243c4e"></div>
<div id="rf-board-truss"></div>''')
once('function renderTrussBoard(g,e){','''function trussCallout(g,e){
 const panel=$('truss-callout');
 if(!g||!e){panel.hidden=true;panel.replaceChildren();return;}
 panel.hidden=false;
 const all=[...g.guides,...g.members],raw=p=>[p[0]*.9-p[2]*.48,-p[1]+p[2]*.29+p[0]*.12],
 pts=all.flatMap(m=>[raw(m.a),raw(m.b)]),lo=[0,1].map(i=>Math.min(...pts.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...pts.map(p=>p[i]))),s=Math.min(252/Math.max(.01,hi[0]-lo[0]),112/Math.max(.01,hi[1]-lo[1])),
 pr=p=>raw(p).map((v,i)=>Number((v*s+(i?105:160)-(lo[i]+hi[i])*s/2).toFixed(2)));
 const line=(a,b,col='#aebac3',th=1.5,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+col+'" stroke-width="'+th+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round"/>';
 const txt=(p,v,sz=10,col='#334c5d')=>'<text x="'+p[0]+'" y="'+p[1]+'" text-anchor="middle" font-size="'+sz+'" font-weight="700" fill="'+col+'">'+esc(v)+'</text>';
 const num=(p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="10" fill="#a42832"/>'+txt([p[0],p[1]+3.5],i,10,'white');
 const tracks=all.map(m=>line(pr(m.a),pr(m.b),trColors[m.role],m.role==='top'?1.2:1.8,m.role==='top'?'4 3':'')).join('');
 const roles=tr.roles.map((k,i)=>{const member=g.members.find(m=>m.role===k&&m.frame===0);if(!member)return '';const p=pr(member.a.map((x,j)=>(x+member.b[j])/2)),slot=[[30,175],[155,17],[290,175]][i];return line(p,slot,'#ac3038',1.1)+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="white" stroke="#ac3038"/>'+num(slot,i+1)}).join('');
 // Dimensions are measured along actual modeled axes, not an inferred engineering spacing.
 function dim(a,b,offset,label){const x=pr(a),y=pr(b);const u=x.map((v,i)=>v+offset[i]),v=y.map((v,i)=>v+offset[i]),m=u.map((n,i)=>(n+v[i])/2);return line(x,u,'#667d89',.7,'3 2')+line(y,v,'#667d89',.7,'3 2')+line(u,v,'#b02e36',1.15)+'<circle cx="'+u[0]+'" cy="'+u[1]+'" r="2.2" fill="#b02e36"/><circle cx="'+v[0]+'" cy="'+v[1]+'" r="2.2" fill="#b02e36"/><rect x="'+(m[0]-35)+'" y="'+(m[1]-10)+'" width="70" height="13" rx="4" fill="white"/>'+txt([m[0],m[1]],label,9,'#a42832');}
 const z=g.frames===1?0:-g.depth/2,step=g.span/(2*g.panels),gap=g.frames>1?g.depth/(g.frames-1):null;
 const spanDim=dim([-g.span/2,0,z],[g.span/2,0,z],[0,18],fmt(g.span,2)+' m');
 const gapDim=gap===null?'':dim([-g.span/2,0,z],[-g.span/2,0,z+gap],[-11,-12],fmt(gap,3)+' m');
 const cards=e.rows.map((r,i)=>'<div data-truss-callout-role="'+r.role+'" style="font-size:11px;display:flex;align-items:center;gap:6px;border-bottom:1px solid #e1e9ed;padding:4px 2px"><b style="background:#a42832;color:white;border-radius:50%;min-width:19px;text-align:center">'+(i+1)+'</b><span style="flex:1"><b>'+trNames[r.role]+'</b><br>'+spec(r.profile)+'</span><b>'+r.count+' ຊິ້ນ<br>≥'+minimum(r.total,stockM())+' ເສັ້ນ</b></div>').join('');
 panel.innerHTML='<div style="font-size:12px;font-weight:800">ໂຄງຖັກ · '+g.frames+' ຊຸດ</div><svg viewBox="0 0 320 190" style="width:100%;display:block" role="img" aria-label="ໂຄງຖັກພ້ອມໄລຍະ">'+tracks+spanDim+gapDim+roles+'</svg><div style="font-size:12px;display:grid;gap:2px;padding:5px;background:#edf6f5;border-radius:6px"><b data-truss-gap="'+(gap??'')+'">ໄລຍະໂຄງຖັກ: '+(gap===null?'1 ຊຸດ':fmt(gap,3)+' m')+'</b><span>ຊ່ອງແນວນອນ: '+fmt(step,3)+' m · ສູງ '+fmt(g.rise,2)+' m</span><small>'+($('tr-auto').checked?'ຮູບຈຳລອງ · ບໍ່ແມ່ນແບບກໍ່ສ້າງ':'ຕາມຄ່າປ້ອນ · ກວດແບບຈິງ')+'</small></div>'+cards+'<small style="color:#815215">≥ ຂັ້ນຕ່ຳ · ບໍ່ບວກ BOQ ໂຄງຫຼັກ</small>';
}
function renderTrussBoard(g,e){
 trussCallout(g,e);''')
p.write_text(s)
