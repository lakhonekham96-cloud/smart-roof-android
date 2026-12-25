function boardMeta(print=false){
 if(!q)return '—';
 const vals=[['ແບບ',esc(q.model.replace(/ · (?:photo_)?[a-z0-9_]+$/,''))],['ຂະໜາດລວມ',esc(q.dimensions.slice(0,2).join(' × '))+' m'],['ເນື້ອທີ່ຫຼັງຄາ',fmt(q.area)+' m²'],['ຄວາມຊັນ',fmt(q.dimensions[2],1)+'°'],['ແປ',spacing('ps')?fmt(spacing('ps'))+' m'+(exampleFields.has('ps')?' · DEMO':''):'ຍັງບໍ່ກຳນົດ'],['ຈັນທັນ',spacing('rs')?fmt(spacing('rs'))+' m'+(exampleFields.has('rs')?' · DEMO':''):'ຍັງບໍ່ກຳນົດ'],['ເຫຼັກ/ເສັ້ນ',esc(stockText(stockM()))],['ສະຖານະ',demo?'SCHEMATIC DEMO':'DRAFT']];
 if(print)vals.splice(1,0,['ລູກຄ້າ',esc($('customer').value||'—')]);
 return vals.map(([k,v])=>'<div class="rf-board-meta-row"><span>'+k+'</span><b>'+v+'</b></div>').join('');
}
function renderSummaryBoard(){
 if(!q)return;
 $('board-rows').innerHTML=F.categories.map(record).filter(r=>r.enabled||['purlin','rafter'].includes(r.k)).map(r=>{
  const chosen=r.profile,valid=Number.isFinite(stockM())&&stockM()>0&&stockM()<=100,plan=r.enabled&&chosen&&valid?SV.cut(r.lineLengths,stockM(),r.len):null,main=plan?(plan.count!==null?plan.count+' ເສັ້ນ':'≥'+minimum(r.len,stockM())+' ເສັ້ນ'):'—',sub=plan?(plan.count!==null?'ປະເມີນ':'ລໍກວດຕໍ່'):'ລໍຂໍ້ມູນ';
  return '<div class="rf-board-row" data-role="'+r.k+'"><div class="rf-board-role" style="color:'+colors[r.k]+'">'+locationIcon([r.k])+'<span>'+esc(names[r.k])+'</span></div><div class="rf-board-spec">'+spec(chosen)+'<small>'+standard(chosen)+'</small><small>'+(r.enabled?fmt(r.len)+' m':'ບໍ່ໄດ້ຄິດໄລ່')+'</small></div><div class="rf-board-num">'+esc(main)+'<small>'+sub+'</small></div></div>';
 }).join('');
 $('board-meta').innerHTML=boardMeta();
}
function boardStockNote(){return '<p class="rp-stock-note">* ຈຳນວນແຍກໝວດບໍ່ໃຫ້ນຳມາບວກຊ້ຳ. ປະເມີນຕັດບໍ່ຕໍ່ · 3 mm ລະຫວ່າງຊິ້ນ · ບໍ່ລວມເສດສຳຮອງ/ຕັດປາຍ. ≥ ແມ່ນຂັ້ນຕ່ຳຄວາມຍາວ; ລໍກວດຮອຍຕໍ່ ຫຼືແຜນຕັດ.</p>';}
function reportLegend(){
 const st=SV.groups(F,F.categories.map(record),stockM());
 if(!st.valid)return '<p>ກວດຄວາມຍາວເຫຼັກ</p>';
 return (st.groups.length?st.groups.map(g=>'<div class="rp-legend-item">'+steelIcon(g.profile)+'<div><b>'+spec(g.profile)+' · '+(g.plan.count===null?'≥'+g.minimum+' ເສັ້ນຂັ້ນຕ່ຳ':g.plan.count+' ເສັ້ນປະເມີນ')+'</b><small>'+standard(g.profile)+' · '+fmt(g.length)+' m · '+g.minimum+' ເສັ້ນຂັ້ນຕ່ຳ'+(g.overlong?' · ລໍກວດຮອຍຕໍ່ '+g.overlong+' ແນວ':'')+'</small><small>'+g.roles.map(k=>'<span style="color:'+colors[k]+'">● '+esc(names[k])+'</span>').join(' · ')+'</small></div></div>').join(''):'<p>ລໍເລືອກສະເປັກ</p>')+(st.missing?'<small>ຂາດສະເປັກ '+st.missing+' ລາຍການ</small>':'');
}
/* Report image derives from the very same roof-frame runs; no generic house picture.
   Independently fit the technical isometric projection and keep edge badge labels apart. */
function reportFrame(){
 if(!q||!q.edges.length)return '';
 const W=640,H=325,ct=Math.cos(.58),st=Math.sin(.58),cp=Math.cos(.8),sp=Math.sin(.8);
 const raw=p=>[p[0]*ct-p[2]*st,(p[0]*st+p[2]*ct)*sp-p[1]*cp];
 const points=q.faces.flat().concat(q.edges.flatMap(e=>[e.a,e.b])),a=points.map(raw),xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),sc=Math.min((W-55)/(hiX-loX||1),(H-48)/(hiY-loY||1));
 const xy=p=>{const r=raw(p);return [W/2+(r[0]-(loX+hiX)/2)*sc,(H-15)/2+(r[1]-(loY+hiY)/2)*sc]};
 const num=v=>Number(v.toFixed(2));
 const line=(l,col,w)=>{const [a,b]=[xy(l.a),xy(l.b)];return '<line x1="'+num(a[0])+'" y1="'+num(a[1])+'" x2="'+num(b[0])+'" y2="'+num(b[1])+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>'};
 const skin=q.faces.map(f=>'<polygon points="'+f.map(p=>xy(p).map(num).join(',')).join(' ')+'" fill="#dce8ed" fill-opacity=".50"/>').join('');
 const guides=['rafter','purlin'].flatMap(k=>q.lines[k].map(l=>line(l,colors[k],1.15))).join('');
 const edges=q.edges.map(e=>line(e,colors[e.k],2.8)).join('');
 const used=[],labels=[];
 for(const e of q.edges){
  const [a,b]=[xy(e.a),xy(e.b)],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let pos;
  for(let ring=0;ring<=6&&!pos;ring++)for(let k=0;k<(ring===0?1:8)&&!pos;k++){const x=Math.max(12,Math.min(W-12,m[0]+ring*17*Math.cos(k*Math.PI/4))),y=Math.max(12,Math.min(H-25,m[1]+ring*17*Math.sin(k*Math.PI/4)));if(used.every(v=>Math.abs(x-v[0])>=24||Math.abs(y-v[1])>=18))pos=[x,y];}
  if(!pos)continue;used.push(pos);
  if(Math.hypot(pos[0]-m[0],pos[1]-m[1])>3)labels.push('<line x1="'+num(m[0])+'" y1="'+num(m[1])+'" x2="'+num(pos[0])+'" y2="'+num(pos[1])+'" stroke="'+colors[e.k]+'" stroke-width="1"/>');
  labels.push('<rect x="'+num(pos[0]-10)+'" y="'+num(pos[1]-8)+'" width="20" height="16" rx="3" fill="white" stroke="'+colors[e.k]+'" stroke-width=".8"/><text x="'+num(pos[0])+'" y="'+num(pos[1]+4)+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="'+colors[e.k]+'">'+esc(e.id)+'</text>');
 }
 return '<svg class="rp-frame-svg" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Model-derived steel geometry"><rect width="'+W+'" height="'+H+'" rx="10" fill="#edf5f6"/>'+skin+guides+edges+labels.join('')+'<text x="'+W/2+'" y="'+(H-6)+'" text-anchor="middle" font-size="10" font-weight="bold" fill="#8b3d32" font-family="Arial,sans-serif">DRAFT · MODEL GEOMETRY ONLY</text></svg>';
}
