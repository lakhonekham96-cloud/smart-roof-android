const SHERA = (() => {
const eps=1e-7, ceil=x=>Math.ceil(x-eps), mm=x=>Math.round(Number(x)*1000);
const presets=[{w:150,l:3000,t:8},{w:200,l:3000,t:8},{w:150,l:4000,t:8},{w:200,l:4000,t:8}];
function profile(w){
 const W=mm(w.width), a=mm(w.a), b=mm(w.b), c=mm(w.c);
 if(!Number.isFinite(W)||W<1||W>100000)throw Error('ຄວາມຍາວຝາ 0.001–100 m');
 let p;
 if(w.type==='rect')p=[[0,W,a,a]];
 else if(w.type==='trap')p=[[0,W,a,b]];
 else if(w.type==='tri') {const peak=Math.round(W*Number(w.peak)/100); if(peak<=0||peak>=W)throw Error('ຕຳແໜ່ງຈອມ 1–99%');p=[[0,peak,0,a],[peak,W,a,0]]}
 else if(w.type==='step'){const u=Math.round(W*Number(w.s1)/100),v=Math.round(W*Number(w.s2)/100);if(!(u>0&&v>u&&v<W))throw Error('ຈຸດປ່ຽນລະດັບຕ້ອງ 0 < 1 < 2 < 100%');p=[[0,u,a,a],[u,v,b,b],[v,W,c,c]]}
 else throw Error('Unknown profile');
 if(p.some(s=>s.some(x=>!Number.isFinite(x))||s[2]<0||s[3]<0||s[2]>30000||s[3]>30000)||!p.some(s=>s[2]>0||s[3]>0))throw Error('ຄວາມສູງ 0–30 m (ຢ່າງໜ້ອຍຈຸດໜຶ່ງ > 0)');
 return p;
}
const height=(s,x)=>s[2]+(s[3]-s[2])*(x-s[0])/(s[1]-s[0]);
function intervals(p,y){
 let out=[];
 for(const s of p){const [x1,x2,h1,h2]=s; if(Math.max(h1,h2)<=y+eps)continue;
 let a=x1,b=x2;
 if(h1<y)a=x1+(x2-x1)*(y-h1)/(h2-h1);
 if(h2<y)b=x1+(x2-x1)*(y-h1)/(h2-h1);
 a=Math.floor(a+eps);b=ceil(b);
 if(b<=a)continue;
 if(out.length&&a<=out[out.length-1][1])out[out.length-1][1]=Math.max(b,out[out.length-1][1]);else out.push([a,b]);
 }return out;
}
function trace(p,x1,x2,y,width){
 let out=[];
 for(const s of p){const a=Math.max(x1,s[0]),b=Math.min(x2,s[1]);if(b<=a)continue;
 const pts=[a,b];if(s[2]!==s[3])for(const level of [y,y+width]){let x=s[0]+(s[1]-s[0])*(level-s[2])/(s[3]-s[2]);if(x>a&&x<b)pts.push(x)}
 pts.sort((a,b)=>a-b);
 for(const x of pts){const z=Math.max(0,Math.min(width,height(s,x)-y));out.push([Math.round((x-x1)*10)/10,Math.round(z*10)/10]);}
 }return out;
}
// Exact integral of clipped wall height over a stock piece (mm²).
function clippedArea(p,x1,x2,y,width){
 let area=0;
 for(const s of p){
  const a=Math.max(x1,s[0]),b=Math.min(x2,s[1]);if(b<=a)continue;
  let xs=[a,b];
  if(s[2]!==s[3])for(const v of [y,y+width]){
   const x=s[0]+(s[1]-s[0])*(v-s[2])/(s[3]-s[2]);if(x>a&&x<b)xs.push(x);
  }
  xs.sort((a,b)=>a-b);
  const h=x=>Math.max(0,Math.min(width,height(s,x)-y));
  for(let i=1;i<xs.length;i++)area+=(xs[i]-xs[i-1])*(h(xs[i])+h(xs[i-1]))/2;
 }
 return area;
}
// Exact decimal percentage reserve: quantity and UI quantities are integers.
// Parse the Number's canonical decimal (including exponent) to avoid e.g. 50*1.1 = 55.00000000000001.
function qtyWithReserve(q,percent){
 if(!Number.isSafeInteger(q)||q<0||!Number.isFinite(percent)||percent<0||percent>100)throw Error('Invalid reserve');
 const [coefficient,exponent='0']=String(percent).toLowerCase().split('e');
 const [whole,fraction='']=coefficient.split('.');
 const scale=fraction.length-Number(exponent);
 let numerator=BigInt(whole+fraction),denominator=100n;
 if(scale>=0)denominator*=10n**BigInt(scale);else numerator*=10n**BigInt(-scale);
 return q+Number((BigInt(q)*numerator+denominator-1n)/denominator);
}
// Preserve the previous layout when it has no aligned joints. When it conflicts,
// search all attainable stud-centre splits of this interval. Prefer avoiding
// ultra-short pieces, then aligned joints, then excess cuts. Geometry only;
// even a staggered on-grid joint still needs verified physical backing.
function planEnds(a,b,grid,l,stud,r,stagger,previous){
 const ends=[];let x=a,first=true;
 while(x<b){
  let end=b;
  if(b-x>l){
   let limit=x+l;if(first&&stagger&&r%2===1&&l>stud*2)limit=x+l-stud;
   const candidates=grid.filter(g=>g>x&&g<=limit);
   if(!candidates.length)throw Error('ບໍ່ພົບໂຄງຮັບຈຸດຕໍ່');
   end=candidates.at(-1);
  }
  ends.push(end);x=end;first=false;
 }
 if(!stagger||r<=0||!ends.slice(0,-1).some(g=>previous.has(g)))return ends;
 const nodes=[a,...grid.filter(g=>g>a&&g<b),b],last=nodes.length-1;
 const cost=Array(nodes.length).fill(null),next=Array(nodes.length).fill(-1);cost[last]=[0,0,0];
 const better=(p,q)=>!q||p[0]<q[0]||p[0]===q[0]&&(p[1]<q[1]||p[1]===q[1]&&p[2]<q[2]);
 for(let i=last-1;i>=0;i--){
  for(let j=i+1;j<=last&&nodes[j]-nodes[i]<=l;j++){
   if(!cost[j])continue;
   const v=[cost[j][0]+Number(nodes[j]-nodes[i]<=40),cost[j][1]+Number(j!==last&&previous.has(nodes[j])),cost[j][2]+1];
   if(better(v,cost[i])||cost[i]&&v.every((n,k)=>n===cost[i][k])&&j>next[i]){cost[i]=v;next[i]=j;}
  }
 }
 if(next[0]<0)return ends;
 const planned=[];for(let i=0;i<last;){i=next[i];planned.push(nodes[i]);}
 return planned;
}
// Measured rectangular door/window voids, in metres from the clad lower-left.
// Convert once to millimetres; require non-overlap and containment in wall profile.
// Boards intersecting an opening only partly retain a full stock blank (manual
// notch review). Only portions entirely contained in the opening's full board
// height are removed from the stock length plan. No structural approval.
function wallOpenings(wall,p,W){
 const fail=()=>{throw Error('ກວດຊ່ອງເປີດ: ຕ້ອງຢູ່ໃນຝາ ແລະບໍ່ຊ້ອນກັນ')};
 const arr=wall.openings??[];if(!Array.isArray(arr)||arr.length>8)fail();
 const out=[];
 for(const raw of arr){if(!raw||![raw.x,raw.y,raw.width,raw.height].every(v=>typeof v==='number'&&Number.isFinite(v)))fail();
  const x=mm(raw.x),y=mm(raw.y),w=mm(raw.width),h=mm(raw.height),x2=x+w,y2=y+h;
  if(x<0||y<0||w<1||h<1||x2>W)fail();
  for(const s of p){const a=Math.max(x,s[0]),b=Math.min(x2,s[1]);if(b>a&&Math.min(height(s,a),height(s,b))+eps<y2)fail();}
  if(out.some(q=>x<q.x2&&x2>q.x&&y<q.y2&&y2>q.y))fail();
  out.push({id:out.length+1,x,y,w,h,x2,y2,area:w*h/1e6});
 }return out;
}
function subtractWholeOpenings(ranges,openings,y,width){
 let out=ranges;
 for(const q of openings){if(q.y>y||q.y2<y+width)continue;
  out=out.flatMap(([a,b])=>q.x2<=a||q.x>=b?[[a,b]]:[...(q.x>a?[[a,Math.min(b,q.x)]]:[]),...(q.x2<b?[[Math.max(a,q.x2),b]]:[])]);
 }return out;
}
function openingCuts(openings,x,end,y,width){
 return openings.map(q=>({id:q.id,a:Math.max(q.x,x),b:Math.min(q.x2,end),lo:Math.max(q.y,y),hi:Math.min(q.y2,y+width),q})).filter(q=>q.a<q.b&&q.lo<q.hi).map(q=>({id:q.id,x:q.a-x,y:q.lo-y,w:q.b-q.a,h:q.hi-q.lo}));
}

function calc(walls,o){
 const {w,l,t,lap,kerf,stud,waste}=o;
 const starter=o.starter??25;
 if(![w,l,t,lap,kerf,stud,waste].every(Number.isFinite)||![w,l,t,lap,kerf,stud].every(Number.isInteger)||w<1||w>500||t<1||t>50||l<100||l>10000||lap<0||lap>=w||kerf<0||kerf>=l||stud<100||stud>600||stud>l||waste<0||waste>100)throw Error('ກວດຂະໜາດໄມ້ / ຊ້ອນທັບ / ສະກູ / ໂຄງ (100–600 mm)');
 if(!Number.isInteger(starter)||starter<0||starter>w||starter!==0&&(starter<20||starter>50))throw Error('ໄມ້ຮອງລຸ່ມ 20–50 mm ຫຼື 0');
 if(!walls.length||walls.length>30)throw Error('1–30 ຝາ');
 const pitch=w-lap, pieces=[], models=[];
 let area=0,grossArea=0,openArea=0,openingReview=0,frame=0,fix=0,edge=0,rows=0,starterPieces=0,starterLength=0,installedArea=0,starterArea=0,extraEnds=0,narrow=0,reviewedPieces=0;
 const jointAlerts=[];
 for(let wi=0;wi<walls.length;wi++){
 const wall=walls[wi],p=profile(wall),W=p.at(-1)[1],H=Math.max(...p.flatMap(s=>s.slice(2))),N=Math.max(1,1+ceil((H-w)/pitch));
 if(N>600)throw Error('ຈຳນວນແຖວເກີນ 600 ຕໍ່ຝາ');
 const gross=p.reduce((z,s)=>z+(s[1]-s[0])*(s[2]+s[3])/2,0)/1e6;
 const openings=wallOpenings(wall,p,W),deduction=openings.reduce((z,q)=>z+q.area,0),ar=gross-deduction;
 if(ar<=eps)throw Error('ຊ່ອງເປີດເຕັມຝາ; ກວດຂະໜາດ');
 grossArea+=gross;openArea+=deduction;area+=ar;rows+=N;
 // Stud grid plus boundary and profile breakpoints. Additional trim/support is site-designed.
 let grid=[0,W,...p.flatMap(s=>s.slice(0,2))];for(let x=stud;x<W;x+=stud)grid.push(x);
 grid=[...new Set(grid)].sort((a,b)=>a-b);
 for(const x of grid)frame+=Math.max(...p.filter(s=>x>=s[0]&&x<=s[1]).map(s=>height(s,x)))/1000;
 edge+=(W+p[0][2]+p.at(-1)[3]+p.reduce((z,s,i)=>z+Math.hypot(s[1]-s[0],s[3]-s[2])+(i?Math.abs(s[2]-p[i-1][3]):0),0))/1000;
 const model={wi,p,W,H,N,area:ar,grossArea:gross,openArea:deduction,openings,pieces:[],extraEnds:0,narrow:0,jointReview:0,openingReview:0,reviewedPieces:0}; models.push(model);
 let previousJoints=new Set();
 for(let r=starter>0?-1:0;r<N;r++){
 const isStarter=r===-1, y=isStarter?0:r*pitch, width=isStarter?starter:w;
 // Higher courses only exist where the preceding full plank no longer covers the wall.
 const threshold=r>0?y+lap:y;
 const rowJoints=new Set();
 for(const [a,b] of subtractWholeOpenings(intervals(p,threshold),openings,y,width)){
 let x=a;
 const ends=planEnds(a,b,grid,l,stud,r,o.stagger,previousJoints);
 for(const end of ends){
 if(pieces.length>=5000)throw Error('ແຜນຕັດໃຫຍ່ເກີນ 5,000 ຊິ້ນ');
 if(end!==b)rowJoints.add(end);
 const len=end-x,pts=trace(p,x,end,y,width),notches=openingCuts(openings,x,end,y,width);
 const actual=Math.max(0,clippedArea(p,x,end,y,width)-notches.reduce((z,q)=>z+q.w*q.h,0));
 const inner=grid.filter(g=>g>x&&g<end);
 // Count nominal fixing points for BOQ, not certified fastener locations.
 // Strict review thresholds from the audit: >20mm from ends, >12mm from edges.
 const reasons=[],missingEnds=[x,end].filter(g=>!grid.includes(g));
 const minHeightAt=xx=>Math.max(0,Math.min(width,...p.filter(s=>xx>=s[0]&&xx<=s[1]).map(s=>height(s,xx)-y)));
 if(len<=40)reasons.push('END_CLEARANCE_LE_40');
 // At estimated end positions inspect available cross-section; starter is a
 // separately detailed backing strip, not a full-width facing plank.
 if(!isStarter){
  const stations=[Math.min(end,x+20.5),...inner,Math.max(x,end-20.5)];
  for(const g of new Set(stations))if(minHeightAt(g)<=24+eps)reasons.push('EDGE_HEIGHT_LE_24@'+g);
 }
 for(const g of inner)if(Math.min(g-x,end-g)<=20)reasons.push('GRID_NEAR_END@'+g);
 const edgeOpening=openings.some(q=>(x===q.x2||end===q.x)&&y<q.y2&&y+width>q.y);
 if(notches.length||edgeOpening){reasons.push('OPENING_SUPPORT');openingReview++;model.openingReview++;}
 const suspect=reasons.length>0;
 for(const g of missingEnds)reasons.push('OFF_GRID_END@'+g);
 // Aligned-joint review is reported on both current-course pieces touching it,
 // even with stagger disabled. Count unique joints once per course.
 if(r>0){
  if(x!==a&&previousJoints.has(x))reasons.push('ALIGNED_JOINT@'+x);
  if(end!==b&&previousJoints.has(end))reasons.push('ALIGNED_JOINT@'+end);
 }
 const missing=missingEnds.length;
 extraEnds+=missing;model.extraEnds+=missing;if(suspect){narrow++;model.narrow++;}
 if(reasons.length){reviewedPieces++;model.reviewedPieces++;}
 const piece={id:pieces.length+1,wi,row:r+1,x,end,y,len,trace:pts,bin:0,starter:isStarter,width,actual,notches,fix:2+inner.length,extraEnds:missing,review:reasons.length>0,reviewReasons:reasons};
 if(isStarter){starterPieces++;starterLength+=len;starterArea+=actual;}else installedArea+=actual;
 pieces.push(piece);model.pieces.push(piece);
 fix+=piece.fix;
 x=end;
 }
 }
 if(!isStarter){
  if(r>0)for(const g of rowJoints)if(previousJoints.has(g)){jointAlerts.push({wi,row:r+1,x:g});model.jointReview++;}
  previousJoints=rowJoints;
 }
 }
 }
 // Best-fit decreasing on rectangular full-width stock. Every shortened cut loses kerf.
 // Angled/width scrap is deliberately not reused.
 const bins=[];
 for(const p of [...pieces].sort((a,b)=>b.len-a.len||a.id-b.id)){
 let best=-1,rest=Infinity;
 if(o.reuse!==false)for(let i=0;i<bins.length;i++){
 const rem=bins[i].remaining,need=p.len+(rem===p.len?0:kerf);
 if(rem>=need&&rem-need<rest){best=i;rest=rem-need;if(rest===0)break}
 }
 if(best<0){best=bins.length;bins.push({id:best+1,remaining:l,cuts:[],loss:0})}
 const bin=bins[best],loss=bin.remaining===p.len?0:Math.min(kerf,bin.remaining-p.len);
 // If rem < len+kerf but fresh stock, the small end becomes kerf/scrap.
 bin.remaining-=p.len+loss;bin.loss+=loss;bin.cuts.push(p);p.bin=bin.id;
 }
 const reserve=qtyWithReserve(bins.length,waste)-bins.length;
 const length=pieces.reduce((z,p)=>z+p.len,0),left=bins.reduce((z,b)=>z+b.remaining,0),loss=bins.reduce((z,b)=>z+b.loss,0);
 const blankArea=length*w,stockArea=bins.length*l*w;
 if(installedArea/1e6<area-1e-6)throw Error('Internal coverage error');
 return {area,grossArea,openArea,openingReview,models,pieces,bins,reserve,total:bins.length+reserve,length,left,loss,frame,fix,edge,rows,starterPieces,starterLength,starterArea:starterArea/1e6,installedArea:installedArea/1e6,overlapArea:Math.max(0,installedArea/1e6-area),trimArea:(blankArea-installedArea-starterArea)/1e6,stockArea:stockArea/1e6,extraEnds,narrow,reviewedPieces,jointReview:jointAlerts.length,jointAlerts,util:bins.length?length/(bins.length*l)*100:0};
}
return {presets,profile,calc,height,qtyWithReserve,wallOpenings};
})();
if(typeof module!=='undefined')module.exports=SHERA;
