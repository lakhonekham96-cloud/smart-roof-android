const SV=SmartRoofStockVisual;
const stockM=()=>$('stock-m').value.trim()===''?NaN:Number($('stock-m').value);
const stockText=n=>Number.isFinite(n)?Number(n.toFixed(3))+' m':'—';
const spec=p=>p?esc(p.kind+' '+p.size+' × '+p.t+' mm'):'ລໍເລືອກສະເປັກ';
const standard=p=>p?esc(p.standard||p.grade||'PAP 2025/26'):'';
const minimum=(len,m)=>Math.ceil(len/m-1e-9);
function steelIcon(p){
 let markup='';
 if(!p)markup='<rect x="28" y="12" width="42" height="32" rx="4" fill="#e5eef0" stroke="#8aa0a9" stroke-width="2" stroke-dasharray="4 3"/><text x="49" y="34" fill="#526c78" font-size="20" font-weight="bold" text-anchor="middle">?</text>';
 else{
  const dims=p.size.split('×').map(Number), w=p.kind==='SHS'?43:Math.max(19,Math.min(46,43*(dims[1]||dims[0])/dims[0])),h=43;
  const x=47-w/2,y=31-h/2,t=Math.max(3,Math.min(8,h*p.t/(dims[0]||100)));
  if(p.kind==='C'){
   const lip=dims.length>2?Math.max(t,Math.min(h/3,h*dims[2]/dims[0])):t;
   markup='<path d="M'+(x+w)+' '+(y+lip)+' H'+(x+w-t)+' V'+(y+t)+' H'+(x+t)+' V'+(y+h-t)+' H'+(x+w-t)+' V'+(y+h-lip)+' H'+(x+w)+' V'+(y+h)+' H'+x+' V'+y+' H'+(x+w)+' Z" fill="#627b88" stroke="#28465a" stroke-width="1.5"/>';
  }
  else markup='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#627b88" stroke="#28465a" stroke-width="1.5"/><rect x="'+(x+t)+'" y="'+(y+t)+'" width="'+Math.max(2,w-2*t)+'" height="'+(h-2*t)+'" rx="1.5" fill="#f4f8f9" stroke="#314e5f" stroke-width="1"/>';
 }
 return '<svg viewBox="0 0 94 62" role="img" aria-label="'+(p?'Steel section schematic '+esc(p.kind):'Profile not selected')+'" xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>';
}
function locationIcon(keys){
 if(!q)return '';
 const pts=q.edges.flatMap(e=>[e.a,e.b]);if(!pts.length)return '';
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[2]),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs),scale=Math.min(106/(maxX-minX||1),67/(maxZ-minZ||1));
 const xy=p=>[60+(p[0]-(minX+maxX)/2)*scale,42+(p[2]-(minZ+maxZ)/2)*scale];
 const line=(e,stroke,width)=>{const a=xy(e.a),b=xy(e.b);return '<line x1="'+a[0].toFixed(2)+'" y1="'+a[1].toFixed(2)+'" x2="'+b[0].toFixed(2)+'" y2="'+b[1].toFixed(2)+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round"/>'};
 return '<svg viewBox="0 0 120 84" role="img" aria-label="Roof location schematic" xmlns="http://www.w3.org/2000/svg">'+q.edges.map(e=>line(e,'#b5c8d1',1.1)).join('')+keys.flatMap(k=>q.lines[k].map(e=>line(e,colors[k],2.6))).join('')+'</svg>';
}
function roleNumber(r,print=false){
 if(!r.enabled||!(r.len>1e-7))return '—';
 if(!r.profile)return print?'ລໍສະເປັກ':'ລໍເລືອກສະເປັກ';
 const m=stockM();if(!Number.isFinite(m)||m<=0||m>100)return 'ກວດຄວາມຍາວ';
 const plan=SV.cut(r.lineLengths,m,r.len);
 if(plan.count===null)return print?'≥'+minimum(r.len,m)+' · ລໍກວດ':'≥ '+minimum(r.len,m)+' ເສັ້ນຂັ້ນຕ່ຳ · ລໍກວດແນວຕໍ່/ຕັດ';
 return print?String(plan.count):plan.count+' ເສັ້ນ ປະເມີນຕັດແຍກ';
}
function renderRole(r){
 const e=$('visual-'+r.k),cnt=$('count-'+r.k);if(!e||!cnt)return;
 const edges=q.edges.filter(x=>x.k===r.k).map(x=>x.id);
 e.innerHTML='<div>'+locationIcon([r.k])+'<small>'+esc(edges.length?edges.join(' · '):names[r.k])+'</small></div><div>'+steelIcon(r.profile)+'<small>'+spec(r.profile)+'</small></div>';
 cnt.textContent=roleNumber(r);
}
function renderPicked(){
 const e=q?.edges.find(e=>e.id===selected);
 if(!e){$('point-spec').textContent='ແຕະເສັ້ນໃນຮູບ ເພື່ອເບິ່ງເຫຼັກແຕ່ລະຈຸດ';return;}
 const r=record(e.k),m=stockM(),valid=Number.isFinite(m)&&m>0&&m<=100,extra=r.profile&&valid?(e.length>m+1e-7?' · ≥ '+minimum(e.length,m)+' ເສັ້ນທຽບ, ລໍກວດຮອຍຕໍ່':' · 1 ຊິ້ນຕັດ, '+stockText(m)+' / ເສັ້ນ; ເສດໃຊ້ຮ່ວມໄດ້'):'';
 $('point-spec').innerHTML='<b style="color:'+colors[e.k]+'">'+esc(e.id+' · '+names[e.k])+'</b><br>'+spec(r.profile)+' '+standard(r.profile)+'<br>'+fmt(e.length)+' m'+esc(extra)+'<br><small>ລວມຈຸດນີ້ຕາມປະເພດ: '+esc(roleNumber(r))+'</small>';
}
function renderStock(){
 const st=SV.groups(F,F.categories.map(record),stockM());
 $('stock-unit').textContent=stockText(stockM())+' / ເສັ້ນ';
 if(!st.valid){$('stock-result').textContent='ກວດຄວາມຍາວເຫຼັກຄືນ';return;}
 let html=st.groups.map(g=>{
  const count=g.plan.count,known=count!==null,roles=g.roles.map(k=>'<span style="color:'+colors[k]+'">● '+esc(names[k])+'</span>').join(' · ');
  return '<article class="rf-stock-card" data-profile="'+esc(g.profile.key)+'">'+steelIcon(g.profile)+'<div><p class="rf-spec">'+spec(g.profile)+'</p><small>'+standard(g.profile)+'</small><small>'+roles+'</small><small>'+fmt(g.length)+' m · '+g.minimum+' ເສັ້ນຂັ້ນຕ່ຳ'+(g.overlong?' · '+g.overlong+' ແນວຍາວກວ່າ '+stockText(st.stockM):'')+'</small></div><div class="rf-count"><strong class="'+(known?'':'rf-unknown')+'">'+(known?count:'≥'+g.minimum)+'</strong><small>'+(known?'ເສັ້ນປະເມີນ':'ລໍກວດຮອຍຕໍ່')+'</small></div></article>';
 }).join('');
 if(!html)html='ລໍເລືອກສະເປັກ';
 $('stock-result').innerHTML=html+(st.missing?' <p class="rf-caption">ຍັງຂາດສະເປັກ '+st.missing+' ລາຍການ.</p>':'')+'<p class="rf-caption">ປະເມີນຈັດຕັດບໍ່ຕໍ່ເຫຼັກ: ເຜື່ອຮອຍຕັດ 3 mm ລະຫວ່າງຊິ້ນ, ບໍ່ລວມເສດສຳຮອງ/ຕັດປາຍ. ≥ ແມ່ນຂັ້ນຕ່ຳຈາກຄວາມຍາວ, ບໍ່ແມ່ນຍອດສັ່ງຊື້. ກວດຂະໜາດແລະແຜນຕັດຈິງ. ລາຄາ kg ຍັງຄິດຕາມແນວ, ບໍ່ແມ່ນລາຄາເຫຼັກເຕັມເສັ້ນ.</p>';
}
function stockPrint(){
 const st=SV.groups(F,F.categories.map(record),stockM());
 if(!st.valid)return '<p class="warn">ກວດຄວາມຍາວເຫຼັກກ່ອນປະເມີນ.</p>';
 return '<h2>ເຫຼັກຕາມສະເປັກ · '+esc(stockText(st.stockM))+' / ເສັ້ນ</h2><table><thead><tr><th>ເຫຼັກ</th><th>ລວມ m</th><th>ເສັ້ນຂັ້ນຕ່ຳ</th><th>ປະເມີນຕັດ*</th></tr></thead><tbody>'+st.groups.map(g=>'<tr><td>'+spec(g.profile)+' · '+standard(g.profile)+'</td><td>'+fmt(g.length)+'</td><td>'+g.minimum+'</td><td>'+(g.plan.count===null?'ລໍກວດຮອຍຕໍ່/ຕັດ':g.plan.count)+'</td></tr>').join('')+'</tbody></table><small>* ປະເມີນຕັດບໍ່ຕໍ່; 3 mm ລະຫວ່າງຊິ້ນ; ແຍກຕາມສະເປັກ. ບໍ່ລວມເສດສຳຮອງ/ຕັດປາຍ. ຂາດສະເປັກ '+st.missing+' ລາຍການ. ກວດແຜນຈິງ.</small>';
}
