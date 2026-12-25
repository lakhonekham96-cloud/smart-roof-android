/* Geometric line takeoff, never load-bearing design or fabrication schedule. */
const catalogSources={SHS:'https://www.pacificpipe.co.th/files/download/catalog_pap_%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1%E0%B9%80%E0%B8%A5%E0%B9%87%E0%B8%81_2025_final%20%28resize%29_2.pdf#page=15',
RHS:'https://www.pacificpipe.co.th/files/download/catalog_pap_%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1%E0%B9%80%E0%B8%A5%E0%B9%87%E0%B8%81_2025_final%20%28resize%29_2.pdf#page=18',
C:'https://www.pacificpipe.co.th/files/download/pap%20catalog%20for%20structural%20steel%202026_3.pdf#page=27'};
const cat=[];
function profile(f,shape,rows,grade){for(const [t,kg] of rows)cat.push({key:f+'-'+shape+'-'+t,kind:f,size:shape,t,kg,grade,source:catalogSources[f]});}
for(const [w,r] of [[25,[[2,1.36],[2.5,1.64],[3,1.89]]],[30,[[2,1.68],[2.5,2.03],[3,2.36]]],[40,[[2,2.31],[2.5,2.82],[3,3.30],[4,4.20]]],[50,[[2,2.93],[2.5,3.60],[3,4.25],[4,5.45]]],[60,[[2,3.56],[2.5,4.39],[3,5.19],[4,6.71]]],[80,[[3,7.07],[4,9.22],[5,11.30]]],[100,[[3,8.96],[4,11.70],[5,14.40]]]])profile('SHS',w+'×'+w,r,'TIS107-2566 / EN10219 · STKR400');
for(const [w,r] of [['40×20',[[2,1.68],[2.5,2.03],[3,2.36]]],['50×30',[[2,2.31],[2.5,2.82],[3,3.30],[4,4.20]]],['60×40',[[2,2.93],[2.5,3.60],[3,4.25],[4,5.45],[5,6.56]]]])profile('RHS',w,r,'TIS107-2566 / EN10219 · STKR400');
// Manufacturer catalog P27, lip-channel nominal rows; coating/grade must be verified on actual label.
profile('C','100×50×20',[[1.6,2.88],[2.3,4.06],[3.2,5.50],[4,6.71],[4.5,7.43]],'PAP 2026 lip channel · verify grade');
profile('C','120×60×20',[[2.3,4.78],[3.2,6.51]],'PAP 2026 lip channel · verify grade');
const LEN=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
function planeGradient(f){for(let i=1;i<f.length-1;i++){let a=f[0],b=f[i],c=f[i+1],dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;if(Math.abs(det)>1e-9)return [( (b[1]-a[1])*ez-(c[1]-a[1])*dz)/det,(dx*(c[1]-a[1])-ex*(b[1]-a[1]))/det]}throw Error('degenerate plane');}
function section(f,axis,level){
 const vals=f.map(p=>p.reduce((n,x,i)=>n+x*axis[i],0)),lo=Math.min(...vals),hi=Math.max(...vals);
 if(level<lo-1e-8||level>hi+1e-8)return null;
 const pts=[];for(let i=0;i<f.length;i++){let j=(i+1)%f.length,a=vals[i],b=vals[j];if((a-level)*(b-level)<0){let t=(level-a)/(b-a);pts.push(f[i].map((x,k)=>x+(f[j][k]-x)*t));}else if(Math.abs(a-level)<1e-8)pts.push(f[i]);}
 const uniq=pts.filter((p,i)=>pts.findIndex(q=>LEN(p,q)<1e-7)===i);
 if(uniq.length<2)return null;let best=[uniq[0],uniq[1]],d=LEN(...best);
 for(const a of uniq)for(const b of uniq)if(LEN(a,b)>d){best=[a,b];d=LEN(a,b);}
 return d>1e-6?{a:best[0],b:best[1]}:null;
}
function mergeRuns(lines){const groups=[];for(let {a,b} of lines){let v=b.map((x,i)=>x-a[i]),l=LEN(a,b);if(l<1e-6)continue;let u=v.map(x=>x/l);if(u.find(x=>Math.abs(x)>1e-7)<0)u=u.map(x=>-x);const dot=(p,q)=>p.reduce((n,x,i)=>n+x*q[i],0),ta=dot(a,u),tb=dot(b,u),origin=a.map((x,i)=>x-ta*u[i]);let g=groups.find(g=>LEN(g.u,u)<1e-6&&LEN(g.origin,origin)<1e-6);if(!g){g={u,origin,s:[]};groups.push(g)}g.s.push([Math.min(ta,tb),Math.max(ta,tb)])}
 return groups.flatMap(g=>{let ranges=[];for(const s of g.s.sort((a,b)=>a[0]-b[0])){let last=ranges.at(-1);if(last&&s[0]<=last[1]+1e-6)last[1]=Math.max(last[1],s[1]);else ranges.push(s.slice())}return ranges.map(([a,b])=>({a:g.origin.map((x,i)=>x+a*g.u[i]),b:g.origin.map((x,i)=>x+b*g.u[i]),length:b-a}));});
}
function excludeEdges(runs,edges){
 const out=[];for(const r of runs){const len=r.length,u=r.b.map((x,i)=>(x-r.a[i])/len),coord=p=>p.reduce((n,x,i)=>n+(x-r.a[i])*u[i],0);let intervals=[[0,len]];
 for(const e of edges){const t=coord(e.a),q=coord(e.b),dist=(p,k)=>LEN(p,r.a.map((v,i)=>v+k*u[i]));if(dist(e.a,t)>1e-6||dist(e.b,q)>1e-6)continue;
 const low=Math.min(t,q),high=Math.max(t,q);intervals=intervals.flatMap(([a,b])=>{const lo=Math.max(a,low),hi=Math.min(b,high);return hi<=lo+1e-7?[[a,b]]:[[a,lo],[hi,b]].filter(([x,y])=>y-x>1e-7)});}
 for(const [lo,hi] of intervals)out.push({a:r.a.map((x,i)=>x+lo*u[i]),b:r.a.map((x,i)=>x+hi*u[i]),length:hi-lo});
 }return out;
}
// Input is the application's current measured visible roof polygons, not a structural model.
const categories=['ridge','hip','valley','eave','verge','flashing','highEdge','boundary','purlin','rafter'];
function validPoint(p){return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)}
function calc(s,ps=0,rs=0){
 if(!s||!s.faces?.length||!s.edges?.length||!s.faces.every(f=>f.length>=3&&f.every(validPoint))||!s.edges.every(e=>validPoint(e.a)&&validPoint(e.b)))throw Error('Roof geometry unavailable');
 if(![ps,rs].every(n=>Number.isFinite(n)&&n>=0&&n<=5&&(n===0||n>=.15)))throw Error('Spacing 0.15–5 m, or blank');
 const groups=[],P=[],R=[];
 // Each coplanar group has a shared grid origin and its own actual slope.
 // Horizontal planes have no inherent slope: use a deterministic x/z illustrative grid.
 for(const f of s.faces){const [gx,gz]=planeGradient(f),bias=f[0][1]-gx*f[0][0]-gz*f[0][2];
  let g=groups.find(o=>Math.abs(o.gx-gx)<1e-6&&Math.abs(o.gz-gz)<1e-6&&Math.abs(o.bias-bias)<1e-6);
  if(!g){g={gx,gz,bias,faces:[]};groups.push(g)}g.faces.push(f);
 }
 const dot=(p,u)=>p.reduce((n,x,i)=>n+x*u[i],0);
 function emit(group,axis,spacing,output){if(!spacing)return;const vals=group.faces.flatMap(f=>f.map(p=>dot(p,axis))),lo=Math.min(...vals),hi=Math.max(...vals);
  if((hi-lo)/spacing>1000)throw Error('Roof too large for guides');
  for(let n=1;lo+n*spacing<hi-1e-7;n++)for(const f of group.faces){const line=section(f,axis,lo+n*spacing);if(line)output.push(line)}
 }
 for(const g of groups){const slope=Math.hypot(g.gx,g.gz);let along,across;
  if(slope<1e-9){along=[1,0,0];across=[0,0,1]}else{const r=Math.hypot(1,slope);along=[g.gx/slope/r,slope/r,g.gz/slope/r];across=[-g.gz/slope,0,g.gx/slope]}
  emit(g,along,ps,P);emit(g,across,rs,R);
 }
 const lines=Object.fromEntries(categories.map(k=>[k,[]])),seen=[];
 for(const e of s.edges){const length=LEN(e.a,e.b);if(length<1e-7)continue;
  const k=e.labels?.length===1&&categories.includes(e.labels[0].replace(/Edge$/,''))?e.labels[0].replace(/Edge$/,''):'boundary';
  // Labels of older geometry are surface names, not structural categories.
  const line={...e,k,length,plan:Math.hypot(e.b[0]-e.a[0],e.b[2]-e.a[2])};
  // Deduplicate exact coincident edges, leaving ambiguous classification as boundary.
  const old=seen.find(x=>(LEN(x.a,e.a)<1e-6&&LEN(x.b,e.b)<1e-6)||(LEN(x.a,e.b)<1e-6&&LEN(x.b,e.a)<1e-6));
  if(old){if(old.k!==line.k)old.k='boundary';continue;}seen.push(line);
 }
 for(const k of categories){if(k==='purlin'||k==='rafter')continue;lines[k]=mergeRuns(seen.filter(e=>e.k===k));}
 lines.purlin=excludeEdges(mergeRuns(P),seen);lines.rafter=excludeEdges(mergeRuns(R),seen);
 const quantities=Object.fromEntries(categories.map(k=>[k,lines[k].reduce((n,e)=>n+e.length,0)]));
 const edges=seen.map((e,i)=>({...e,id:e.id||String(i+1)}));
 return {faces:s.faces,edges,lines,quantities,area:s.area,plan:s.plan,gross:s.gross,model:s.model,dimensions:s.dimensions,groups:groups.length};
}
globalThis.SmartRoofFrame=Object.freeze({calc,cat,categories,catalogSources});
if(typeof module!=='undefined')module.exports=globalThis.SmartRoofFrame;
