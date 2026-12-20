/* Preliminary roof geometry and accessory estimates; not a certified takeoff. */
(function roofBoqModule(root){
"use strict";
const E=1e-7, keys=["ridge","hip","valley","verge","eave","flashing"];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2;
function clean(p){const q=[];for(const a of p)if(!q.length||dist(a,q[q.length-1])>E)q.push(a);if(q.length>1&&dist(q[0],q[q.length-1])<E)q.pop();return q.length>=3&&Math.abs(area(q))>E?q:[]}
function clip(p,l,sign){const q=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=sign*(dot(l,a)+l[2]),v=sign*(dot(l,b)+l[2]);if(u>=-E)q.push(a);if((u>E&&v< -E)||(u< -E&&v>E)){const t=u/(u-v);q.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}return clean(q)}
function plane(points){let p=points.map(v=>[v[0],v[2]]);if(area(p)<0)p.reverse();p=clean(p);if(!p.length)throw Error("Degenerate roof face");const [o,b,c]=points;const x=b[0]-o[0],z=b[2]-o[2],u=c[0]-o[0],v=c[2]-o[2],det=x*v-u*z;if(Math.abs(det)<E)throw Error("Vertical or degenerate roof face");const a=((b[1]-o[1])*v-(c[1]-o[1])*z)/det,d=(x*(c[1]-o[1])-u*(b[1]-o[1]))/det,k=o[1]-a*o[0]-d*o[2];if(points.some(q=>Math.abs(a*q[0]+d*q[2]+k-q[1])>1e-5))throw Error("Nonplanar roof face");return {p,a,d,k}}
const height=(f,p)=>f.a*p[0]+f.d*p[1]+f.k;
const inside=(f,p)=>f.p.every((a,i)=>{const b=f.p[(i+1)%f.p.length];return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=-E});
function measure(faces){
 if(!Array.isArray(faces)||!faces.length||faces.length>12)throw Error("Invalid roof faces");
 const fs=faces.map(plane),lines=[],seen=new Set();
 function line(a,b,c){const n=Math.hypot(a,b);if(n<E)return;a/=n;b/=n;c/=n;if(a< -E||(Math.abs(a)<E&&b<0)){a=-a;b=-b;c=-c}const key=[a,b,c].map(x=>Math.round(x*1e7)).join(",");if(!seen.has(key)){seen.add(key);lines.push([a,b,c])}}
 fs.forEach(f=>f.p.forEach((a,i)=>{const b=f.p[(i+1)%f.p.length];line(b[1]-a[1],a[0]-b[0],(b[0]-a[0])*a[1]-(b[1]-a[1])*a[0])}));
 for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++)line(fs[i].a-fs[j].a,fs[i].d-fs[j].d,fs[i].k-fs[j].k);
 function winner(p){let idx=-1,h=-Infinity;fs.forEach((f,i)=>{if(inside(f,p)){const y=height(f,p);if(y>h+E){idx=i;h=y}}});return idx}
 const result={projectedArea:0,slopedArea:0,rawSlopedArea:0,segments:Object.fromEntries(keys.map(k=>[k,[]]))};
 fs.forEach((f,i)=>{
  result.rawSlopedArea+=area(f.p)*Math.hypot(1,f.a,f.d);
  let cells=[f.p];
  for(const l of lines){const next=[];for(const p of cells){const vals=p.map(a=>dot(l,a)+l[2]);if(Math.min(...vals)<-E&&Math.max(...vals)>E){const a=clip(p,l,1),b=clip(p,l,-1);if(a.length)next.push(a);if(b.length)next.push(b)}else next.push(p)}cells=next;if(cells.length>10000)throw Error("Roof geometry too complex")}
  for(const p of cells){const center=p.reduce((s,a)=>[s[0]+a[0]/p.length,s[1]+a[1]/p.length],[0,0]);if(winner(center)!==i)continue;
   const ar=Math.abs(area(p));result.projectedArea+=ar;result.slopedArea+=ar*Math.hypot(1,f.a,f.d);
   for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length],len=dist(a,b);if(len<1e-6)continue;
    const n=[(b[1]-a[1])/len,(a[0]-b[0])/len],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],j=winner([mid[0]+n[0]*1e-5,mid[1]+n[1]*1e-5]);if(j===i||(j>=0&&j<i))continue;
    const slope=f.a*n[0]+f.d*n[1],dy=height(f,b)-height(f,a);let type;
    if(j<0)type=Math.abs(dy)<1e-5?(slope< -E?"eave":"flashing"):"verge";
    else{const g=fs[j],other=g.a*n[0]+g.d*n[1];if(Math.abs(height(f,mid)-height(g,mid))>1e-5)type="flashing";else if(slope>E&&other< -E)type=Math.abs(dy)<1e-5?"ridge":"hip";else if(slope< -E&&other>E)type="valley";else if(Math.abs(slope-other)>E)type="flashing";else continue}
    const h=q=>j>=0&&type==="flashing"?Math.max(height(f,q),height(fs[j],q)):height(f,q);
    result.segments[type].push([[a[0],h(a),a[1]],[b[0],h(b),b[1]]]);
   }
  }
 });
 function runs(segments){const groups=new Map();for(const [a,b] of segments){const l=Math.hypot(...b.map((v,i)=>v-a[i]));if(l<E)continue;let u=b.map((v,i)=>(v-a[i])/l);if(u.find(x=>Math.abs(x)>E)<0)u=u.map(x=>-x);const t=a.reduce((s,v,i)=>s+v*u[i],0),end=b.reduce((s,v,i)=>s+v*u[i],0),origin=a.map((v,i)=>v-t*u[i]);const key=[...u,...origin].map(x=>Math.round(x*1e5)).join(",");if(!groups.has(key))groups.set(key,[]);groups.get(key).push([Math.min(t,end),Math.max(t,end)])}const out=[];for(const list of groups.values()){list.sort((a,b)=>a[0]-b[0]);let [a,b]=list[0];for(const [c,d] of list.slice(1)){if(c<=b+1e-5)b=Math.max(b,d);else{out.push(b-a);a=c;b=d}}out.push(b-a)}return out}
 result.runs={};for(const k of keys){result.runs[k]=runs(result.segments[k]);result[k+"Length"]=result.runs[k].reduce((a,b)=>a+b,0)}delete result.segments;return result;
}
function fromGroup(T,g){g.updateMatrixWorld(true);const faces=[];g.traverse(o=>{if(!o.name.includes("roof-face"))return;const p=o.geometry.attributes.position;faces.push(Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray()))});return measure(faces)}
function calculate(m,p){
 const number=(x,label,min=0)=>{if(x===""||x==null||!Number.isFinite(Number(x))||Number(x)<min)throw Error("Enter valid "+label);return Number(x)};
 const pos=(k)=>number(p[k],k,0.000001),n=(k)=>number(p[k],k);
 const A=number(m.slopedArea,"roof area",0.000001),w=n("waste");if(w>100)throw Error("Waste exceeds 100%");
 const factor=1+w/100,base=Math.ceil(A/(pos("coverWidth")*pos("coverLength"))),tiles=Math.ceil(base*factor);
 const length=k=>number(m[k+"Length"],k+" length"),stock=(k,s)=>{const L=length(k);if(!L)return 0;const size=pos(s);const r=m.runs?.[k];return Math.ceil((r?.length?r.reduce((a,b)=>a+Math.ceil(b/size),0):Math.ceil(L/size))*factor)};
 const outlets=n("outlets"),ends=n("endCaps"),junctions=n("junctions");if([outlets,ends,junctions].some(x=>!Number.isInteger(x)))throw Error("Counts must be whole numbers");
 const rows=[["Main roof tiles",tiles,"pcs"],["Ridge caps",stock("ridge","ridgeCover"),"pcs"],["Hip caps",stock("hip","hipCover"),"pcs"],["Verge caps",stock("verge","vergeCover"),"pcs"],["Valley flashing",stock("valley","valleyCover"),"pcs"],["Wall / step flashing",stock("flashing","flashingCover"),"pcs"],["Tile fasteners",Math.ceil(tiles*n("fasteners")),"pcs"],["Underlay",Math.ceil(A*factor/pos("underlayCover")),"roll"],["Battens (area estimate)",Math.ceil(A*factor/pos("battenSpacing")/pos("battenStock")),"pcs"],["Gutter",stock("eave","gutterStock"),"pcs"],["Downpipe",outlets?outlets*Math.ceil(pos("downpipeRun")/pos("downpipeStock")):0,"pcs"],["Gutter outlets",outlets,"pcs"],["Gutter end caps",ends,"pcs"],["Roof junction / terminal caps",junctions,"pcs"],["Dry ridge / hip system",length("ridge")+length("hip")?Math.ceil((length("ridge")+length("hip"))*factor/pos("dryCover")):0,"pack"],["Eave closure",stock("eave","closureCover"),"pcs"],["Fascia (eave + verge)",Math.ceil((length("eave")+length("verge"))*factor/pos("fasciaStock")),"pcs"]];
 return {baseTiles:base,rows,estimateOnly:true};
}
root.SmartRoofAccessoryBOQ=Object.freeze({measure,fromGroup,calculate});
})(globalThis);
