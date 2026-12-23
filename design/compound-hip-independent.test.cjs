// Independent line-arrangement oracle: evaluate min-distance hip surfaces
// directly on either side of every candidate equality/domain line; does not
// call or copy the production polygon clipping, face or edge routines.
const assert=require('node:assert/strict');require('./photo-roof-models.js');
function oracle(w,d,pitch,porch){
 const q=Math.tan(pitch*Math.PI/180),e=3.34,a=-w/2,b=w/2,c=-d/2,f=d/2,port=a+w*.16,split=a+w*.66,join=f-Math.min(d*.58,w*.25),end=f+porch;
 const R=[[a,b,c,f],[port,split,join,end],[split,b,join,end]],P=[],L=[];
 for(const [x0,x1,z0,z1] of R){P.push([q,0,e-q*x0],[-q,0,e+q*x1],[0,q,e-q*z0],[0,-q,e+q*z1]);for(const x of [x0,x1])L.push([1,0,-x]);for(const z of [z0,z1])L.push([0,1,-z]);}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const n=P[i].map((v,k)=>v-P[j][k]),D=Math.hypot(n[0],n[1]);if(D<1e-10)continue;let u=n.map(v=>v/D);if(u[0]<-1e-10||(Math.abs(u[0])<1e-10&&u[1]<0))u=u.map(v=>-v);L.push(u);}
 const lines=[];for(const l of L)if(!lines.some(k=>Math.hypot(...l.map((v,i)=>v-k[i]))<1e-8))lines.push(l);
 function active(x,z){let high=-Infinity,grad=null;for(const [x0,x1,z0,z1] of R){if(x<x0-1e-9||x>x1+1e-9||z<z0-1e-9||z>z1+1e-9)continue;const distances=[x-x0,x1-x,z-z0,z1-z],v=Math.min(...distances),y=e+q*v;if(y>high){high=y;grad=[[q,0],[-q,0],[0,q],[0,-q]][distances.indexOf(v)];}}return grad?{y:high,grad}:null;}
 const totals={ridgeLength:0,hipLength:0,valleyLength:0,eaveLength:0};
 for(const [i,l] of lines.entries()){
  const n=[l[0],l[1]],u=[-n[1],n[0]],o=n.map(v=>-l[2]*v),p=t=>[o[0]+u[0]*t,o[1]+u[1]*t],ts=[];
  for(let j=0;j<lines.length;j++){if(i===j)continue;const v=lines[j],den=v[0]*u[0]+v[1]*u[1];if(Math.abs(den)<1e-10)continue;ts.push(-(v[0]*o[0]+v[1]*o[1]+v[2])/den);}
  ts.sort((a,b)=>a-b);const unique=ts.filter((t,i)=>!i||t-ts[i-1]>1e-7);
  for(let k=1;k<unique.length;k++){
   const lo=unique[k-1],hi=unique[k],delta=hi-lo;if(delta<1e-7)continue;
   const mid=p((lo+hi)/2);if(mid[0]<a-1e-7||mid[0]>b+1e-7||mid[1]<c-1e-7||mid[1]>end+1e-7)continue;
   // Choose a sample distance below every other line crossing, so it
   // cannot escape the local cells. Numerical thresholds are meter-scale.
   const sep=Math.min(...lines.filter((_,j)=>j!==i).map(k=>Math.abs(k[0]*mid[0]+k[1]*mid[1]+k[2])).filter(v=>v>1e-8),delta*.25,.01);
   const s=Math.max(1e-7,sep*.1),left=active(mid[0]+n[0]*s,mid[1]+n[1]*s),right=active(mid[0]-n[0]*s,mid[1]-n[1]*s);
   if(!left&&!right)continue;if(!left||!right){totals.eaveLength+=delta;continue;}
   if(Math.hypot(left.grad[0]-right.grad[0],left.grad[1]-right.grad[1])<1e-8)continue;
   const dl=left.grad[0]*n[0]+left.grad[1]*n[1],dr=-(right.grad[0]*n[0]+right.grad[1]*n[1]);
   const tangent=left.grad[0]*u[0]+left.grad[1]*u[1],edge=delta*Math.hypot(1,tangent),type=dl>1e-8&&dr>1e-8?'valleyLength':Math.abs(tangent)<1e-8?'ridgeLength':'hipLength';
   totals[type]+=edge;
  }
 }
 return totals;
}
let cases=0;for(const w of [2,4,7,8,10,11,25,80])for(const d of [2,4,7,10,17,50])for(const pitch of [3,25,45])for(const porch of [.5,2,6]){
 const actual=SmartRoofPhotoModels.model(4,w,d,pitch,porch,5,.4).m,expected=oracle(w,d,pitch,porch);
 for(const k of Object.keys(expected))assert(Math.abs(actual[k]-expected[k])<2e-5,JSON.stringify({w,d,pitch,porch,k,actual:actual[k],expected:expected[k]}));cases++;
}
console.log('PASS '+cases+' independent compound hip fixtures using line-arrangement oracle for ridge, hip, valley and eave lengths');
