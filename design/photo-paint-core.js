/* Offline photo paint: local pixels, constrained masks, luminance preservation.
   Heuristic proposals are NOT semantic AI and must be reviewed. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lin=Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const encode=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
const rgb=h=>{if(!/^#[a-f0-9]{6}$/i.test(h))throw Error('Invalid HEX');return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const lumin=(d,i)=>.2126*lin[d[i]]+.7152*lin[d[i+1]]+.0722*lin[d[i+2]];
// Manufacturer cautions already recorded in the pinned TOA catalog; do not infer approval from an absent warning.
const exteriorRestrictedCodes=new Set(["7157","7279","7297","7317","7325","7338","7356","7571","7574","7592","7605","7618","7635","7642","7655","7774","7777","7831","7859","7861","7904","7914","7923","7930","7958","8005","8008","8021","8037","8047","8077","8261","8424","8487","8545","8598","8751","8757","B4005","B4039","B4075","B4094","G5106","G5109","G5113","G5140","G5169","G5182","G5265","G5271","G5294","N6206","N6223","N6268","O1029","O1038","O1086","R2067","R2097","R2145","R2157","Y0001"]);
function exteriorStatus(p){const code=String(p?.requestedCode||p?.code||'').toUpperCase();return exteriorRestrictedCodes.has(code)||p?.exteriorStatus==='manufacturer-restricted'?'manufacturer-restricted':code==='CUSTOM'||!code?'digital-only':'product-base-unverified';}
function withExteriorStatus(p){return {...p,exteriorStatus:exteriorStatus(p)};}
function exteriorCautions(palette){return palette.filter(p=>exteriorStatus(p)==='manufacturer-restricted').map(userPaintCode);}
const defaultPalette=[{code:'N6412',name:'Mindful Greige',hex:'#B5BBB7',note:'TOA published digital swatch; exterior product/base not confirmed.'},{code:'N6410',name:'Whale Grey',hex:'#686E6D',note:'TOA published digital swatch; exterior product/base not confirmed.'},{code:'CUSTOM',requestedCode:'AG1000',name:'White · AG1000 reference',hex:'#FFFFFF',note:'AG1000 listed as white product code; no manufacturer-verified digital HEX. #FFFFFF is an approximation.'}].map(withExteriorStatus);
function paintPixels(src,labels,colors,w=0,h=0){
 if(src.length!==labels.length*4||colors.length!==3)throw Error('Invalid mask');
 const out=new Uint8ClampedArray(src),target=colors.map(h=>rgb(h).map(v=>lin[v])),hist=target.map(()=>new Uint32Array(1024)),counts=[0,0,0],refs=[.4,.4,.4],caps=target.map(c=>Math.min(1.45,1/Math.max(.0001,...c)));
 for(let p=0;p<labels.length;p++){let k=labels[p]-1;if(k>=0&&k<3){hist[k][Math.min(1023,Math.round(lumin(src,p*4)*1023))]++;counts[k]++;}}
 for(let k=0;k<3;k++){let n=0;for(let i=0;i<1024;i++){n+=hist[k][i];if(counts[k]&&n>=counts[k]*.82){refs[k]=Math.max(.012,i/1023);break;}}}
 for(let p=0;p<labels.length;p++){const k=labels[p]-1;if(k<0||k>2)continue;const j=p*4,y=lumin(src,j),rawShade=(Math.max(.001,y)/refs[k])**.56,room=Math.max(0,caps[k]-1),shade=rawShade<=1?clamp(rawShade,.12,1):1+room*(1-Math.exp(-(rawShade-1)/Math.max(.001,room)));let alpha=1;
   // Color-guided subpixel matting on selected boundary pixels. Pixels outside
   // every mask remain byte-identical to the loaded photograph.
   if(w*h===labels.length){const ns=neighbors(p,w,h);if(ns.some(q=>q>=0&&labels[q]!==labels[p])){let ni=0,no=0,inside=[0,0,0],outside=[0,0,0];for(const q of ns){if(q<0)continue;const group=labels[q]===labels[p]?inside:outside;if(group===inside)ni++;else no++;for(let z=0;z<3;z++)group[z]+=src[q*4+z];}if(ni&&no){let numerator=0,denom=0;for(let z=0;z<3;z++){inside[z]/=ni;outside[z]/=no;const v=inside[z]-outside[z];numerator+=(src[j+z]-outside[z])*v;denom+=v*v;}if(denom>400)alpha=clamp(numerator/denom,.15,1);}}}
   for(let z=0;z<3;z++)out[j+z]=encode(clamp(lin[src[j+z]]*(1-alpha)+target[k][z]*shade*alpha,0,1));}
 return {data:out,counts};
}
// Final paint permission guard. The renderer never trusts raw brush/AI labels.
function constrainLabels(labels,allowed,openings,locked,trim){
 const n=labels.length;
 for(const m of [allowed,openings,locked,trim])if(m&&m.length!==n)throw Error('Invalid protection mask');
 const out=new Uint8Array(n);
 for(let i=0;i<n;i++){const v=labels[i];if(v<1||v>3||locked?.[i]||openings?.[i])continue;if(allowed?.[i]||(v===3&&trim?.[i]))out[i]=v;}
 return out;
}
function maskIntersects(a,b,c){if(!a)return false;for(const m of [b,c])if(m&&m.length!==a.length)throw Error('Invalid protection mask');for(let i=0;i<a.length;i++)if(a[i]&&(b?.[i]||c?.[i]))return true;return false;}
function analysis(d,w,h){
 const n=w*h,L=new Float32Array(n),U=new Float32Array(n),V=new Float32Array(n),edge=new Uint8Array(n);
 for(let p=0;p<n;p++){const j=p*4,r=d[j],g=d[j+1],b=d[j+2],sum=Math.max(40,r+g+b);L[p]=.213*r+.715*g+.072*b;U[p]=255*(r-g)/sum;V[p]=255*(b-g)/sum;}
 const dist=(a,b)=>Math.max(Math.abs(d[a*4]-d[b*4]),Math.abs(d[a*4+1]-d[b*4+1]),Math.abs(d[a*4+2]-d[b*4+2]));
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;edge[p]=Math.max(dist(p,p-1),dist(p,p+1),dist(p,p-w),dist(p,p+w));}
 return {L,U,V,edge,chroma:(a,b)=>Math.max(Math.abs(U[a]-U[b]),Math.abs(V[a]-V[b]))};
}
function neighbors(p,w,h){const x=p%w,y=(p/w)|0;return [x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1];}
// Candidate only, based on likely wall-colored connected components.
function autoLabels(d,w,h){
 const n=w*h,{L,U,V,edge,chroma}=analysis(d,w,h),eligible=new Uint8Array(n),seen=new Uint8Array(n),labels=new Uint8Array(n),queue=new Int32Array(n),parts=[];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x,j=p*4,r=d[j],g=d[j+1],b=d[j+2],fx=x/w,fy=y/h;if(fx<.035||fx>.965||fy<.09||fy>.90||L[p]<37||L[p]>251||Math.max(r,g,b)-Math.min(r,g,b)>115||g>r*1.06&&g>b*1.07&&g-r>8||fy<.30&&r>g*1.20&&r>b*1.18||fy>.69&&r>g+13&&g>b+12)continue;eligible[p]=1;}
 for(let seed=0;seed<n;seed++){
   if(!eligible[seed]||seen[seed]||edge[seed]>26)continue;
   let head=0,tail=1,sx=0,sy=0,su=0,sv=0,sl=0,minx=w,miny=h,maxx=0,maxy=0;queue[0]=seed;seen[seed]=1;
   while(head<tail){const p=queue[head++],x=p%w,y=p/w|0;sx+=x;sy+=y;su+=U[p];sv+=V[p];sl+=L[p];minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);
     for(const q of neighbors(p,w,h))if(q>=0&&eligible[q]&&!seen[q]&&edge[q]<=31&&chroma(p,q)<=10&&chroma(seed,q)<=16&&Math.abs(L[p]-L[q])<=28&&Math.abs(L[seed]-L[q])<=96){seen[q]=1;queue[tail++]=q;}
   }
   const span=Math.min(maxx-minx+1,maxy-miny+1),box=(maxx-minx+1)*(maxy-miny+1),cx=sx/tail/w,cy=sy/tail/h;
   if(tail>=Math.max(16,n*.002)&&span>=3&&tail/box>=.18){const score=tail*(1-.7*Math.abs(cx-.5))*(cy>.72?.18:1);parts.push({points:queue.slice(0,tail),u:su/tail,v:sv/tail,l:sl/tail,cx,cy,span,score,minx,maxx,miny,maxy});}
 }
 parts.sort((a,b)=>b.score-a.score);if(!parts.length)return labels;const anchor=parts.find(x=>x.cy>=.29&&x.cy<=.77&&x.l<215&&x.l>55&&x.points.length>=n*.008);if(!anchor)return labels;
 for(const c of parts.slice(0,42)){const area=c.points.length/n,dc=Math.max(Math.abs(c.u-anchor.u),Math.abs(c.v-anchor.v));const diff=c.l-anchor.l,neutral=Math.abs(c.u)+Math.abs(c.v)<9,accentCandidate=neutral&&area<.024&&c.span<Math.min(w,h)*.11&&c.cy>.30&&c.cy<.84&&diff>14;
 if(c!==anchor&&(dc>48||c.cy>.89||Math.abs(c.cx-.5)>.48||c.l<43||c.l>245||(!accentCandidate&&diff>32)||c.cy<.26&&diff>-22||c.cy>.77&&(diff>-22||Math.abs(c.u)+Math.abs(c.v)<12)||(!accentCandidate&&c.l>210)||c.cy<.35&&diff>-12&&c.cy<anchor.cy-.20))continue;
  // Smaller distinct surfaces are suggestions, not forced area quotas; never infer roles purely from illumination.
  const role=c===anchor?1:accentCandidate?3:(dc>10||Math.abs(diff)>34?2:1);
  for(const p of c.points)labels[p]=role;
 }
 for(let pass=0;pass<4;pass++){const old=labels.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;if(old[p]||!eligible[p]||L[p]>anchor.l+40&&Math.abs(U[p])+Math.abs(V[p])>11)continue;const counts=[0,0,0,0];for(const q of neighbors(p,w,h))if(q>=0&&old[q]&&chroma(p,q)<=10&&Math.abs(L[p]-L[q])<=30)counts[old[q]]++;let k=counts.indexOf(Math.max(...counts));if(k&&counts[k]>=(edge[p]>48?3:2))labels[p]=k;}}
 // White narrow trim adjoining a selected wall/column; do not repaint bright
 // detached sky regions. A small local ring recovers slender window/door trim.
 const painted=labels.slice();
 for(let y=Math.max(2,Math.floor(h*.29));y<Math.min(h-2,Math.floor(h*.88));y++)for(let x=2;x<w-2;x++){const p=y*w+x;if(labels[p]||L[p]<Math.max(204,anchor.l+24)||Math.abs(U[p])+Math.abs(V[p])>9)continue;let adjacent=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(painted[p+dy*w+dx]===1||painted[p+dy*w+dx]===2)adjacent++;if(adjacent>=8)labels[p]=3;}
 return labels;
}
function protectedApertures(d,w,h){
 const n=w*h,{L}=analysis(d,w,h),seen=new Uint8Array(n),queue=new Int32Array(n),protectedMask=new Uint8Array(n);
 for(let seed=0;seed<n;seed++){
  if(seen[seed]||L[seed]>68)continue;let hq=0,t=1,ax=w,ay=h,bx=0,by=0;queue[0]=seed;seen[seed]=1;
  while(hq<t){const p=queue[hq++],x=p%w,y=p/w|0;ax=Math.min(ax,x);ay=Math.min(ay,y);bx=Math.max(bx,x);by=Math.max(by,y);for(const v of neighbors(p,w,h))if(v>=0&&!seen[v]&&L[v]<=68){seen[v]=1;queue[t++]=v;}}
  const ww=bx-ax+1,hh=by-ay+1,cx=(ax+bx)/2/w,cy=(ay+by)/2/h,area=ww*hh/n;
  if(ww<4||hh<7||cy<.32||cy>.82||cx<.06||cx>.95||ww/hh>.95||ww/hh<.16||area<.0013||area>.09||t/(ww*hh)<.18)continue;
  // Protect the bounded opening, including specular reflections missed by dark pixels.
  for(let y=Math.max(0,ay-2);y<=Math.min(h-1,by+2);y++)for(let x=Math.max(0,ax-2);x<=Math.min(w-1,bx+2);x++)protectedMask[y*w+x]=1;
 }
 // Border-connected sky (including pale clouds and gaps under eaves), plus
 // strongly green vegetation and warm ground. The user may override a proposal.
 const skySeen=new Uint8Array(n),skyQ=new Int32Array(n);let head=0,tail=0;
 function skyCandidate(p){const j=p*4,r=d[j],g=d[j+1],b=d[j+2],yy=p/w|0,xx=p%w;return (yy<h*.33||xx<w*.035||xx>w*.965)&&yy<h*.74&&L[p]>110&&((b>=r*1.20&&b>=g*1.05)||(L[p]>194&&Math.max(r,g,b)-Math.min(r,g,b)<30));}
 function enqueue(p){if(!skySeen[p]&&skyCandidate(p)){skySeen[p]=1;skyQ[tail++]=p;}}
 for(let xx=0;xx<w;xx++)enqueue(xx);for(let yy=0;yy<h*.74;yy++){enqueue(yy*w);enqueue(yy*w+w-1);}
 while(head<tail){const p=skyQ[head++];protectedMask[p]=1;const j=p*4;for(const q of neighbors(p,w,h))if(q>=0&&!skySeen[q]&&skyCandidate(q)){const k=q*4,dist=Math.max(Math.abs(d[j]-d[k]),Math.abs(d[j+1]-d[k+1]),Math.abs(d[j+2]-d[k+2]));if(dist<=25)enqueue(q);}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,j=p*4,r=d[j],g=d[j+1],b=d[j+2],neutral=Math.max(r,g,b)-Math.min(r,g,b);
  if(g>r*1.08&&g>b*1.08&&g-r>10||y>h*.70&&r>g+16&&g>b+10||y<h*.43&&L[p]>145&&neutral<=15)protectedMask[p]=1;}
 return protectedMask;
}
function fillConnected(d,w,h,x,y,tolerance=22){const n=w*h,{L,chroma,edge}=analysis(d,w,h),seed=clamp(y|0,0,h-1)*w+clamp(x|0,0,w-1),seen=new Uint8Array(n),q=new Int32Array(n);let head=0,tail=1;q[0]=seed;seen[seed]=1;
 while(head<tail){const p=q[head++];for(const v of neighbors(p,w,h))if(v>=0&&!seen[v]&&chroma(seed,v)<tolerance&&chroma(p,v)<tolerance*.75&&Math.abs(L[p]-L[v])<Math.max(24,tolerance+6)&&Math.abs(L[seed]-L[v])<92&&edge[v]<Math.max(36,tolerance+18)){seen[v]=1;q[tail++]=v;}}
 if(tail<4||tail/n>.72)return null;return seen;
}
// At a low-resolution mask boundary classify the full pixel by nearby source color;
// this reduces steps while preserving pixels confidently outside the proposal.
function refineLabels(low,lw,lh,w,h,full,lowPixels){
 const out=scaleLabels(low,lw,lh,w,h),boundary=new Uint8Array(lw*lh);
 for(let y=1;y<lh-1;y++)for(let x=1;x<lw-1;x++){const p=y*lw+x;for(const q of [p-1,p+1,p-lw,p+lw])if(low[p]!==low[q])boundary[p]=1;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const fx=(x+.5)*lw/w-.5,fy=(y+.5)*lh/h-.5,cx=clamp(Math.round(fx),0,lw-1),cy=clamp(Math.round(fy),0,lh-1),p=cy*lw+cx,j=(y*w+x)*4;
  if(!boundary[p])continue;let total=0;const weight=[0,0,0,0];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=clamp(cx+dx,0,lw-1),yy=clamp(cy+dy,0,lh-1),q=yy*lw+xx,k=q*4,diff=(Math.abs(full[j]-lowPixels[k])+Math.abs(full[j+1]-lowPixels[k+1])+Math.abs(full[j+2]-lowPixels[k+2]))/3;const v=Math.exp(-((fx-xx)**2+(fy-yy)**2)/1.35-diff*diff/280);weight[low[q]]+=v;total+=v;}
  const win=weight.indexOf(Math.max(...weight));if(total>1e-8&&weight[win]/total>.55)out[y*w+x]=win;
 }
 return out;
}
function scaleLabels(low,lw,lh,w,h){const out=new Uint8Array(w*h);for(let y=0;y<h;y++){const yy=Math.min(lh-1,Math.floor(y*lh/h))*lw;for(let x=0;x<w;x++)out[y*w+x]=low[yy+Math.min(lw-1,Math.floor(x*lw/w))];}return out;}
// Extend only narrow, color-compatible remnants along existing masks.
function refineEdges(src,labels,w,h,passes=4,boundary=null,protect=null){
 let out=labels.slice(),added=0;
 const distance=(a,b)=>Math.max(Math.abs(src[4*a]-src[4*b]),Math.abs(src[4*a+1]-src[4*b+1]),Math.abs(src[4*a+2]-src[4*b+2]));
 for(let pass=0;pass<Math.min(6,Math.max(0,passes|0));pass++){const old=out.slice();let changed=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x;if(old[p]||boundary&&!boundary[p]||protect&&protect[p])continue;
   const votes=[0,0,0,0],closest=[999,999,999,999];const ids=[p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1];
   for(const q of ids){const k=old[q];if(!k)continue;const d=distance(p,q);if(d<=23){votes[k]++;closest[k]=Math.min(closest[k],d);}}
   const best=votes.indexOf(Math.max(...votes));if(!best||votes[best]<2||votes.some((v,i)=>i!==best&&v>=votes[best]))continue;
   // Strong blue/glass/red/white color changes cannot bleed through the boundary.
   if(closest[best]>16&&votes[best]<4)continue;out[p]=best;changed++;
  }
  added+=changed;if(!changed)break;
 }
 const n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n),maxArea=Math.max(20,Math.floor(n*.0022));
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const seed=y*w+x;if(out[seed]||seen[seed]||protect&&protect[seed]||boundary&&!boundary[seed])continue;
   const nbs=[seed-1,seed+1,seed-w,seed+w],near=nbs.find(q=>out[q]&&distance(seed,q)<=16);if(near===undefined)continue;
   const role=out[near];let head=0,tail=1,contacts=0,other=0;seen[seed]=1;queue[0]=seed;
   while(head<tail&&tail<=maxArea){const p=queue[head++];for(const q of neighbors(p,w,h)){if(q<0)continue;if(out[q]){if(out[q]===role&&distance(p,q)<=17)contacts++;else if(out[q]!==role)other++;continue;}if(seen[q]||protect&&protect[q]||boundary&&!boundary[q]||distance(p,q)>14||distance(seed,q)>26)continue;seen[q]=1;queue[tail++]=q;}}
   if(tail<=maxArea&&contacts>=Math.max(8,Math.sqrt(tail)*.7)&&other<contacts*.6){for(let k=0;k<tail;k++)out[queue[k]]=role;added+=tail;}
 }
 return {labels:out,added};
}
function brush(labels,w,h,x,y,px,py,r,role){const n=Math.max(1,Math.ceil(Math.hypot(x-px,y-py)/Math.max(1,r/2)));for(let i=0;i<=n;i++){let a=px+(x-px)*i/n,b=py+(y-py)*i/n;for(let yy=Math.max(0,Math.floor(b-r));yy<=Math.min(h-1,Math.ceil(b+r));yy++)for(let xx=Math.max(0,Math.floor(a-r));xx<=Math.min(w-1,Math.ceil(a+r));xx++)if((xx-a)**2+(yy-b)**2<=r*r)labels[yy*w+xx]=role;}}
// Local patch / border interpolation, never touches outside rectangle. Hidden scene not reconstructed.
function cleanRect(src,w,h,ax,ay,bx,by){
 const x0=clamp(Math.floor(Math.min(ax,bx)),1,w-2),y0=clamp(Math.floor(Math.min(ay,by)),1,h-2),x1=clamp(Math.ceil(Math.max(ax,bx)),2,w-1),y1=clamp(Math.ceil(Math.max(ay,by)),2,h-1),rw=x1-x0,rh=y1-y0;
 if(rw<5||rh<5||rw*rh>w*h*.18)return null;
 const p=(x,y)=>(clamp(y,0,h-1)*w+clamp(x,0,w-1))*4,out=new Uint8ClampedArray(src),stride=Math.max(2,Math.round(Math.min(rw,rh)/15)),step=Math.max(6,Math.floor(Math.min(rw,rh)/4));let best=null;
 const dist=(a,b)=>(Math.abs(src[a]-src[b])+Math.abs(src[a+1]-src[b+1])+Math.abs(src[a+2]-src[b+2]))/3;
 for(let y=Math.max(0,y0-rh*2);y<=Math.min(h-rh,y1+rh*2);y+=step)for(let x=Math.max(0,x0-rw*2);x<=Math.min(w-rw,x1+rw*2);x+=step){
  if(x<x1+2&&x+rw>x0-2&&y<y1+2&&y+rh>y0-2)continue;let e=0,n=0;
  for(let xx=0;xx<rw;xx+=stride){e+=dist(p(x+xx,y),p(x0+xx,y0-1))+dist(p(x+xx,y+rh-1),p(x0+xx,y1));n+=2;}
  for(let yy=0;yy<rh;yy+=stride){e+=dist(p(x,y+yy),p(x0-1,y0+yy))+dist(p(x+rw-1,y+yy),p(x1,y0+yy));n+=2;}
  const score=e/Math.max(n,1)+.02*Math.hypot(x-x0,y-y0);if(!best||score<best.score)best={x,y,score};
 }
 const use=!!best&&best.score<18;if(!use&&rw*rh>Math.max(1000,w*h*.004))return null;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=p(x,y),fx=(x-x0+1)/(rw+1),fy=(y-y0+1)/(rh+1),ds=Math.min(x-x0+1,x1-x,y-y0+1,y1-y),blend=use?Math.min(1,ds/Math.max(3,Math.min(rw,rh)*.10)):0,verticalWeight=rw/(rw+rh),patch=use?p(best.x+x-x0,best.y+y-y0):0;for(let c=0;c<3;c++){const vertical=src[p(x,y0-1)+c]*(1-fy)+src[p(x,y1)+c]*fy,horizontal=src[p(x0-1,y)+c]*(1-fx)+src[p(x1,y)+c]*fx;out[k+c]=Math.round((vertical*verticalWeight+horizontal*(1-verticalWeight))*(1-blend)+src[patch+c]*blend);}}
 return {data:out,rect:[x0,y0,x1,y1],method:use?'patch':'interpolate'};
}
const onlineProviders=Object.freeze({gemini:Object.freeze({name:'Gemini',url:'https://gemini.google.com/app',path:'/paint-online-gemini'}),chatgpt:Object.freeze({name:'ChatGPT',url:'https://chatgpt.com/',path:'/paint-online-chatgpt'})});
function chooseOnlineProvider(choice,last){
 if(choice==='gemini'||choice==='chatgpt')return choice;
 if(choice!=='auto')throw Error('Invalid AI provider');
 return last==='gemini'?'chatgpt':'gemini';
}
function onlineEditPrompt(palette,action,remove=false,direction='',w=0,h=0){
 if(action!=='paint'&&action!=='clean')throw Error('Invalid AI action');
 const extra=String(direction||'').trim();
 if(extra.length>2000)throw Error('Prompt exceeds 2000 characters');
 let prompt=action==='clean'?'Edit this exact uploaded house photo. Remove only temporary foreground obstructions such as vehicles, buckets, and tables. Do not paint or change existing colors. Preserve the exact house, roof, fascia, windows, doors, camera angle, landscaping, lighting and aspect ratio. Reconstruct hidden pixels conservatively. No added objects, text, or collage. Return one realistic image.':onlinePrompt(palette,remove);
 if(extra)prompt+='\nUser directions for this action: '+extra+'\nFor a paint request, explicit user color-zone instructions override preset colors; for cleanup, never repaint. Follow directions only for the selected action; preserve the exact original house structure, camera angle, roof sheets and all other unchanged areas. Return only one image.';
 if(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0)prompt+='\nKeep the exact source aspect ratio '+w+':'+h+' ('+(w/h).toFixed(4)+':1). Do not crop, stretch, rotate, add a border, or change perspective.';
 return prompt;
}
function resolvePaintCodes(inputs,colors){
 if(!Array.isArray(inputs)||inputs.length!==3)throw Error('Enter three paint codes');
 return inputs.map((input,i)=>{const code=String(input||'').trim().toUpperCase();const match=colors.find(x=>x.code.toUpperCase()===code);if(match)return withExteriorStatus(match);if(code==='AG1000')return withExteriorStatus(defaultPalette[2]);if(/^#[0-9A-F]{6}$/.test(code))return withExteriorStatus({code:'CUSTOM',name:'Custom digital',hex:code,note:'Not a manufacturer code'});throw Error('ລະຫັດ '+code+' ('+[60,30,10][i]+'%) ບໍ່ພົບໃນ Catalog; ກວດຄືນກ່ອນປ່ຽນສີ');});
}
function userPaintCode(x){return x.requestedCode|| (x.code==='CUSTOM'?x.hex:x.code);}
function laoPaintTemplate(palette){
 const [a,b,c]=palette.map(userPaintCode);
 return 'ກະລຸນາທາສີພາຍນອກຂອງເຮືອນຄືນໃໝ່ໃນຮູບນີ້ໃຫ້ຄືກັບຮູບຈິງ ໃນຂະນະທີ່ຮັກສາສະຖາປັດຕະຍະກຳເຮືອນເດີມ, ຫຼັງຄາ, ປ່ອງຢ້ຽມ, ປະຕູ, ມຸມກ້ອງຖ່າຍຮູບ, ແລະ ສະພາບແວດລ້ອມອ້ອມຂ້າງໃຫ້ຄົງທີ່. ໃຊ້ສີທາຕາມກົດລະບຽບການອອກແບບ 60-30-10 ໂດຍໃຊ້ເອກະສານອ້າງອີງ TOA Color World:\n- ສີຫຼັກ (60%): ທາສີຝາຜະໜັງພາຍນອກຫຼັກດ້ວຍ TOA (ລະຫັດ '+a+').\n- ສີຮອງ (30%): ທາສີຝາຜະໜັງຕົກແຕ່ງ, ເສົາ, ແລະ ພື້ນຖານ/ສ່ວນລຸ່ມດ້ວຍ TOA (ລະຫັດ '+b+').\n- ສີເສີມ (10%): ທາສີກອບປ່ອງຢ້ຽມ, ຂອບປະຕູ, ແລະ ຝາ/ຂອບດ້ວຍ TOA (ລະຫັດ '+c+').\nຮັບປະກັນແສງສະຫວ່າງທຳມະຊາດຈາກແສງແດດ, ເງົາທີ່ສົມຈິງ, ແລະ ໂຄງສ້າງປູນຊີມັງທີ່ທາສີລຽບນຽນ ເພື່ອໃຫ້ມັນເບິ່ງຄືກັບເຮືອນທີ່ສຳເລັດຮູບແທ້ໆ.';
}
function onlinePrompt(palette,remove=false){if(!Array.isArray(palette)||palette.length!==3||palette.some(x=>!x||!/^#[0-9a-f]{6}$/i.test(x.hex)))throw Error('Select three valid colors');const sw=x=>x.requestedCode?'TOA product white reference '+x.requestedCode+' (digital approximation '+x.hex+', manufacturer HEX not verified)':(x.code==='CUSTOM'?'Custom digital color':('TOA '+String(x.code).slice(0,30)+' '+String(x.name||'').slice(0,80)))+' '+x.hex;return laoPaintTemplate(palette)+'\n\nCreate an edited photorealistic image of this exact house from the uploaded photograph. Preserve camera angle, roof geometry and sheets, original architecture, window and door count/positions/shapes, glass, patterned stone, surroundings, natural daylight and shadows. Main paint: '+sw(palette[0])+' on main plaster walls (60% design role). Secondary: '+sw(palette[1])+' on decorative cladding, plain column sections and base (30% design role). Accent: '+sw(palette[2])+' on window and door trim and wooden fascia/bargeboard (10% design role); paint fascia but do not alter roof sheets. No overspill, halos, old-color patches or architectural changes. '+(remove?'Remove only temporary objects blocking the house, approximating hidden scenery without changing the house. ':'Keep all objects as originally photographed. ')+'Output one edited photo only, no text, border, labels, or invented measurements. Digital swatches are references, not exact physical matches. Exterior product, finish, substrate, tint base and local stock are not verified.'+(exteriorCautions(palette).length?' Manufacturer TOA marks '+exteriorCautions(palette).join(', ')+' as avoid exterior use. VISUAL SIMULATION ONLY; do not recommend exterior purchase, application or substitute any color.':'');}
// Screening only: edge agreement detects clearly mismatched imported photos.
// It cannot prove architecture, segmentation accuracy, paint codes, or safety.
// Keep it bounded for phone use, and keep manual comparison for every import.
function screenImportedGeometry(original,result,w,h,{action='paint'}={}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||original?.length!==w*h*4||result?.length!==w*h*4)
  throw Error('Invalid image dimensions for comparison');
 let difference=0;
 for(let i=0;i<original.length;i++)difference+=original[i]!==result[i];
 if(!difference)return {state:'unchanged',edgeAgreement:null};
 const scale=Math.min(1,400/Math.max(w,h)),sw=Math.max(1,Math.round(w*scale)),sh=Math.max(1,Math.round(h*scale));
 if(Math.min(sw,sh)<48)return {state:'review',edgeAgreement:null};
 const toEdges=data=>{
  const raw=new Float32Array(sw*sh),smooth=new Float32Array(raw.length);
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
   const x0=Math.floor(x*w/sw),x1=Math.max(x0+1,Math.floor((x+1)*w/sw)),y0=Math.floor(y*h/sh),y1=Math.max(y0+1,Math.floor((y+1)*h/sh));
   let sum=0;
   for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){let i=(yy*w+xx)*4;sum+=.299*data[i]+.587*data[i+1]+.114*data[i+2];}
   raw[y*sw+x]=sum/((x1-x0)*(y1-y0));
  }
  for(let y=1;y<sh-1;y++)for(let x=1;x<sw-1;x++){const i=y*sw+x;smooth[i]=(4*raw[i]+raw[i-sw]+raw[i+sw]+raw[i-1]+raw[i+1])/8;}
  const strengths=new Float32Array(sw*sh),all=[];
  for(let y=2;y<sh-2;y++)for(let x=2;x<sw-2;x++){const i=y*sw+x,v=Math.hypot((smooth[i+1]-smooth[i-1])/2,(smooth[i+sw]-smooth[i-sw])/2);strengths[i]=v;all.push(v);}
  all.sort((a,b)=>a-b);const threshold=Math.max(4,all[Math.floor(all.length*.86)]||0);
  const mask=new Uint8Array(raw.length);let count=0;
  for(let y=2;y<sh-2;y++)for(let x=2;x<sw-2;x++){let i=y*sw+x;if(strengths[i]>=threshold){mask[i]=1;count++;}}
  return {mask,count};
 };
 const a=toEdges(original),b=toEdges(result);
 if(Math.min(a.count,b.count)<Math.max(40,sw*sh*.003))return {state:'review',edgeAgreement:null};
 const match=(from,to)=>{let n=0;for(let y=2;y<sh-2;y++)for(let x=2;x<sw-2;x++){
  if(!from.mask[y*sw+x])continue;
  let found=false;
  for(let dy=-2;dy<=2&&!found;dy++)for(let dx=-2;dx<=2;dx++){
   if(dx*dx+dy*dy>4)continue;const xx=x+dx,yy=y+dy;
   if(xx>=0&&xx<sw&&yy>=0&&yy<sh&&to.mask[yy*sw+xx]){found=true;break;}
  }
  if(found)n++;
 }return n/from.count;};
 const recall=match(a,b),precision=match(b,a),edgeAgreement=2*recall*precision/(recall+precision||1);
 // A large amount of edge change may be legitimate for cleanup; don't use
 // the paint mismatch threshold for removal. An accepted import is a concept
 // requiring human review, never a verified 90% automatic output.
 const state=action==='paint'&&edgeAgreement<.55?'mismatch':'review';
 return {state,edgeAgreement,recall,precision};
}
function onlineAspectOK(w,h,iw,ih){return [w,h,iw,ih].every(x=>Number.isFinite(x)&&x>0)&&Math.abs((iw/ih)/(w/h)-1)<=.035;}
function measuredPaint(areas,coverage,coats,waste,pack,primerCoverage,primerCoats,primerPack){
 if(!Array.isArray(areas)||areas.length!==3||areas.some(x=>!Number.isFinite(x)||x<0)||areas.every(x=>!x)||![coverage,coats,waste,pack,primerCoverage,primerCoats,primerPack].every(Number.isFinite)||coverage<=0||coats<1||coats>5||!Number.isInteger(coats)||waste<0||waste>50||pack<=0||primerCoverage<=0||primerCoats<0||primerCoats>5||!Number.isInteger(primerCoats)||primerPack<=0)throw Error('Enter measured areas, valid coverage and pack sizes');
 const totalArea=areas.reduce((a,b)=>a+b,0),rows=areas.map(area=>{const liters=area*coats/coverage*(1+waste/100);return {area,liters,packs:Math.ceil(liters/pack-1e-10),pack};});const liters=totalArea*primerCoats/primerCoverage*(1+waste/100),primer={area:totalArea,liters,packs:Math.ceil(liters/primerPack-1e-10),pack:primerPack};
 return {totalArea,rows,primer,coverage,coats,waste,primerCoverage,primerCoats};
}
const styleExamples=Object.freeze([
 {id:'modern',label:'ເທົາ Modern',codes:['N6412','N6410','8794']},
 {id:'warm',label:'ຄຣີມ / ເອີດໂທນ',codes:['8789','8455','8794']},
 {id:'blue',label:'ຟ້າເທົາ Modern',codes:['8272','B4223','8794']}
]);
function getStyleExamples(colors){return styleExamples.flatMap(x=>{try{const palette=resolvePaintCodes(x.codes,colors);return exteriorCautions(palette).length?[]:[{id:x.id,label:x.label,palette}];}catch(e){return [];}});}
// All product references remain separate from tint selection and never fill litres automatically.
function localProductRefs(data){return data.filter(x=>x.brand==='TOA'&&!x.colorCode&&(String(x.sourceUrl||'').startsWith('https://laos.toagroup.com/product/')||String(x.note||'').includes('Listed Laos packs:'))).map(x=>({family:x.family,model:x.model,pack:x.dimensions||null,coverage:x.coverage||null,note:x.note||'',url:x.sourceUrl}));}
function collectToa(data){return data.filter(x=>x.brand==='TOA'&&x.colorCode&&/^#[0-9A-F]{6}$/i.test(x.hex)).map(x=>withExteriorStatus({code:x.colorCode,name:x.model.replace(/^.*? — /,''),hex:x.hex.toUpperCase(),note:x.note||'',exteriorStatus:x.exteriorStatus}));}
function parsePrompt(text,colors){
 const lines=String(text).split(/\n|[;；]/),segments=[null,null,null],warnings=[];
 for(let line of lines){const t=line.trim();let k=/60\s*%|ສີຫຼັກ|\bmain\b/i.test(t)?0:/30\s*%|ສີຮອງ|\bsecondary\b/i.test(t)?1:/10\s*%|ສີເສີມ|\baccent\b/i.test(t)?2:-1;if(k>=0&&t.length<1200)segments[k]=t;}
 if(segments.some(x=>!x))throw Error('ລະບຸສີ 60%, 30%, 10% ແຍກບັນທັດ');
 const palette=segments.map((line,i)=>{const upper=line.toUpperCase(),byCode=colors.find(x=>new RegExp('(?:^|[^A-Z0-9])'+x.code.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'(?:$|[^A-Z0-9])','i').test(upper)),byName=colors.filter(x=>x.name.length>=4&&upper.includes(x.name.toUpperCase())).sort((a,b)=>b.name.length-a.name.length)[0];if(byCode&&byName&&byCode.code!==byName.code){if(exteriorCautions([byCode,byName]).length)throw Error('ລະຫັດ ແລະ ຊື່ສີບໍ່ກົງກັນ; ກວດຄືນສີທີ່ TOA ເຕືອນບໍ່ໃຫ້ທາພາຍນອກ');warnings.push(byCode.code+' ≠ '+byName.name+'; ໃຊ້ '+byName.code+' ຕາມຊື່');return byName;}if(byCode||byName)return byCode||byName;const h=line.match(/#[0-9a-f]{6}\b/i);if(h)return {code:'CUSTOM',name:'Custom digital',hex:h[0].toUpperCase(),note:'Not manufacturer-verified'};if(/pure white|AG1000|ສີຂາວ/i.test(line)){warnings.push('AG1000 ຍັງບໍ່ຢືນຢັນ; ໃຊ້ສີຂາວດິຈິຕອນຕົວຢ່າງ');return defaultPalette[2];}throw Error('ບໍ່ພົບສີ '+(i===0?'60%':i===1?'30%':'10%'));});
 const tagged=palette.map(withExteriorStatus),restricted=exteriorCautions(tagged);if(restricted.length)warnings.push(restricted.join(", ")+" · TOA ເຕືອນຫຼີກລ່ຽງພາຍນອກ; ຈຳລອງເທົ່ານັ້ນ");return {palette:tagged,warnings};
}
// Release QA uses positive and negative reviewer-labelled probes, never model confidence.
function qualityGate(report) {
 const issues=[], validated=Array.isArray(report?.cases)?report.cases:[];
 const rows=[];
 for(const r of validated){
   const counts=[r.hits,r.total,r.false,r.negative];
   const valid=counts.every(Number.isInteger)&&r.total>0&&r.hits>=0&&r.hits<=r.total&&r.negative>0&&r.false>=0&&r.false<=r.negative;
   if(!valid){issues.push(r.photo+' / '+r.role+': missing independent probe evidence');continue;}
   const recall=r.hits/r.total, specificity=1-r.false/r.negative;
   const pass=recall>=.9&&specificity>=.9&&(!(r.protected||['glass','roof','stone'].includes(r.role))||r.false===0);
   rows.push({photo:r.photo,role:r.role,recall,specificity,pass});
   if(!pass)issues.push(r.photo+' / '+r.role+': below gate');
 }
 // A score on a few point samples does not establish pixel-level or held-out quality.
 const photos=new Set(validated.map(r=>r.photo));
 if(photos.size<5||report?.heldOut!==true)issues.push('Independent held-out photos required');
 for(const role of ['wall','accent','trim','glass','roof','stone','obstacle']){
   for(const photo of photos)if(!validated.some(r=>r.photo===photo&&r.role===role))issues.push(photo+' / '+role+': missing');
 }
 if(report?.pixelMasksVerified!==true)issues.push('Pixel-area masks not verified');
 if(report?.architectureUnchanged!==true)issues.push('Architecture preservation not verified');
 if(report?.deviceVerified!==true)issues.push('Physical Android test pending');
 return {passed:rows.length>0&&issues.length===0,rows,issues};
}
function autoModeRoute({verifiedOffline=false,connected=false,manual=false}={}){
 if(manual||verifiedOffline)return 'offline';
 return connected?'online-review':'offline-review';
}
const api={getStyleExamples,localProductRefs,exteriorStatus,withExteriorStatus,exteriorCautions,screenImportedGeometry,qualityGate,autoModeRoute,defaultPalette,paintPixels,constrainLabels,maskIntersects,autoLabels,protectedApertures,fillConnected,scaleLabels,refineLabels,refineEdges,brush,cleanRect,onlinePrompt,onlineEditPrompt,onlineProviders,chooseOnlineProvider,resolvePaintCodes,userPaintCode,laoPaintTemplate,onlineAspectOK,measuredPaint,collectToa,parsePrompt};root.SmartRoofPhotoPaintCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);

