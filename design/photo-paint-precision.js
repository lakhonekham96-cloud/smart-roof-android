/* MobileSAM on-device refinement. Model assets are pinned and packaged by CI.
   No network services, no photo uploads, no inference API. */
(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let boot=null,cache=null;
const base=()=>new URL('/paint-model/',location.href).href;
async function runtime(){
 if(!root.SMART_ROOF_LOCAL_MODEL_AVAILABLE)throw Error('No local AI model in this HTML');
 if(!boot)boot=(async()=>{if(!root.ort)await new Promise((res,rej)=>{const s=document.createElement('script');s.src=base()+'ort.min.js';s.onload=res;s.onerror=()=>rej(Error('Local AI runtime unavailable'));document.head.append(s);});
  root.ort.env.wasm.numThreads=1;root.ort.env.wasm.proxy=false;root.ort.env.wasm.wasmPaths=base();
  const opts={executionProviders:['wasm'],graphOptimizationLevel:'all'};
  const encoder=await root.ort.InferenceSession.create(base()+'encoder.onnx',opts);
  const decoder=await root.ort.InferenceSession.create(base()+'decoder.onnx',opts);
  return {encoder,decoder,ort:root.ort};})().catch(e=>{boot=null;throw e});return boot;
}
function sourceCanvas(src,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(src,w,h),0,0);return c;}
async function encodePhoto(src,w,h){
 if(cache&&cache.src===src&&cache.w===w&&cache.h===h)return cache;
 const {encoder,decoder,ort}=await runtime();const scale=1024/Math.max(w,h),rw=Math.round(w*scale),rh=Math.round(h*scale),c=document.createElement('canvas');c.width=rw;c.height=rh;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sourceCanvas(src,w,h),0,0,rw,rh);const red=g.getImageData(0,0,rw,rh).data,arr=new Float32Array(rw*rh*3);for(let i=0;i<rw*rh;i++){arr[i*3]=red[i*4];arr[i*3+1]=red[i*4+1];arr[i*3+2]=red[i*4+2];}
 const tensor=new ort.Tensor('float32',arr,[rh,rw,3]);const output=await encoder.run({input_image:tensor});
 if(cache?.embed?.dispose)cache.embed.dispose();cache={src,w,h,scale,embed:output.image_embeddings,decoder,ort};return cache;
}
async function segment(src,w,h,positive,negative=[],box=null){
 const {scale,embed,decoder,ort}=await encodePhoto(src,w,h);let pts=positive.slice(),labs=positive.map(()=>1);pts=pts.concat(negative);labs=labs.concat(negative.map(()=>0));if(box){pts.push([box[0],box[1]],[box[2],box[3]]);labs.push(2,3);}pts.push([0,0]);labs.push(-1);
 const coords=Float32Array.from(pts.flatMap(x=>[x[0]*scale,x[1]*scale]));
 const values=await decoder.run({image_embeddings:embed,point_coords:new ort.Tensor('float32',coords,[1,pts.length,2]),point_labels:new ort.Tensor('float32',Float32Array.from(labs),[1,labs.length]),mask_input:new ort.Tensor('float32',new Float32Array(65536),[1,1,256,256]),has_mask_input:new ort.Tensor('float32',new Float32Array([0]),[1]),orig_im_size:new ort.Tensor('float32',new Float32Array([h,w]),[2])});
 const v=values.masks.data;if(v.length!==w*h)throw Error('Unexpected local segmentation size');const mask=new Uint8Array(v.length);let count=0;for(let i=0;i<v.length;i++){if(v[i]>0){mask[i]=1;count++;}}const score=values.iou_predictions.data[0];for(const x of Object.values(values))if(x.dispose)x.dispose();return {mask,count,score};
}
// Candidate components from the fast masks, evaluated independently against the
// local model. Limit to 14 meaningful regions; never enlarge wildly or paint
// a different selected role. Small accent edges remain manual or guided.
function candidates(labels,w,h){
 const s=Math.min(1,420/Math.max(w,h)),lw=Math.round(w*s),lh=Math.round(h*s),n=lw*lh,low=new Uint8Array(n);
 for(let y=0;y<lh;y++)for(let x=0;x<lw;x++)low[y*lw+x]=labels[Math.min(h-1,Math.floor(y*h/lh))*w+Math.min(w-1,Math.floor(x*w/lw))];
 const ids=new Int32Array(n),seen=new Uint8Array(n),q=new Int32Array(n),parts=[];let id=0;
 for(let seed=0;seed<n;seed++){const role=low[seed];if(seen[seed]||role<1||role>2)continue;let head=0,tail=1,ax=lw,ay=lh,bx=0,by=0,sx=0,sy=0;seen[seed]=1;q[0]=seed;id++;
  while(head<tail){const p=q[head++],x=p%lw,y=p/lw|0;sx+=x;sy+=y;ids[p]=id;ax=Math.min(ax,x);ay=Math.min(ay,y);bx=Math.max(bx,x);by=Math.max(by,y);
   for(const r of [x>0?p-1:-1,x<lw-1?p+1:-1,y>0?p-lw:-1,y<lh-1?p+lw:-1])if(r>=0&&!seen[r]&&low[r]===role){seen[r]=1;q[tail++]=r;}
  }
  if(tail<Math.max(16,n*.0015)||Math.min(bx-ax,by-ay)<2)continue;
  // Deep interior points are safer than the centroid of a window-punctured wall.
  let best=-1,bestScore=-Infinity;const cx=sx/tail,cy=sy/tail;
  for(let k=0;k<tail;k++){const p=q[k],x=p%lw,y=p/lw|0;if(x<1||x>lw-2||y<1||y>lh-2)continue;let support=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<lw&&yy>=0&&yy<lh&&ids[yy*lw+xx]===id)support++;}
   const score=support*10-Math.hypot(x-cx,y-cy)*.14;if(score>bestScore){best=p;bestScore=score;}}
  if(best<0)continue;
  let second=best;let far=-1;const xx=best%lw,yy=best/lw|0;for(let k=0;k<tail;k+=2){const p=q[k],x=p%lw,y=p/lw|0;if(x<2||x>lw-3||y<2||y>lh-3||ids[p-2]!==id||ids[p+2]!==id||ids[p-lw*2]!==id||ids[p+lw*2]!==id)continue;let d=Math.hypot(x-xx,y-yy);if(d>far){far=d;second=p;}}
  const points=[[((best%lw)+.5)*w/lw,((best/lw|0)+.5)*h/lh]];if(second!==best&&far>=6&&tail>=n*.01)points.push([((second%lw)+.5)*w/lw,((second/lw|0)+.5)*h/lh]);
  const box=[Math.max(0,(ax-3)*w/lw),Math.max(0,(ay-3)*h/lh),Math.min(w-1,(bx+4)*w/lw),Math.min(h-1,(by+4)*h/lh)];
  parts.push({id,role,count:tail,points,box,mean:0});
 }
 return {parts:parts.sort((a,b)=>b.count-a.count).slice(0,16),ids,lw,lh};
}
function compAt(c,x,y,w,h){return c.ids[Math.min(c.lh-1,Math.floor(y*c.lh/h))*c.lw+Math.min(c.lw-1,Math.floor(x*c.lw/w))];}
function pixelInfo(src,p){const j=p*4,r=src[j],g=src[j+1],b=src[j+2],s=Math.max(40,r+g+b);return [(.213*r+.715*g+.072*b),255*(r-g)/s,255*(b-g)/s];}
async function refine(src,labels,w,h,progress=()=>{},boundary=null,protect=null){
 const c=candidates(labels,w,h),out=labels.slice();await encodePhoto(src,w,h);const accepted=[];let done=0;
 for(const part of c.parts){progress(++done,c.parts.length);let compCount=0,refOverlap=0,l=0,u=0,v=0;
   for(let y=Math.floor(part.box[1]);y<=part.box[3];y+=2)for(let x=Math.floor(part.box[0]);x<=part.box[2];x+=2){if(compAt(c,x,y,w,h)!==part.id)continue;const z=pixelInfo(src,y*w+x);compCount++;l+=z[0];u+=z[1];v+=z[2];}
   if(!compCount)continue;l/=compCount;u/=compCount;v/=compCount;
   const result=await segment(src,w,h,part.points,[],part.box);
   for(let y=Math.floor(part.box[1]);y<=part.box[3];y+=2)for(let x=Math.floor(part.box[0]);x<=part.box[2];x+=2)if(compAt(c,x,y,w,h)===part.id&&result.mask[y*w+x])refOverlap++;
   const cov=refOverlap/compCount,ratio=result.count/(compCount*4);
   if(result.score<.62||cov<.54||ratio>2.65||ratio<.36)continue;
   let add=0,remove=0;
   for(let y=Math.floor(part.box[1]);y<=part.box[3];y++)for(let x=Math.floor(part.box[0]);x<=part.box[2];x++){const p=y*w+x;if(boundary&&!boundary[p]||protect&&protect[p])continue;const old=out[p],own=compAt(c,x,y,w,h)===part.id,mask=result.mask[p];if(!mask){if(own&&old===part.role){out[p]=0;remove++;}continue;}
    if(old&&old!==part.role)continue;
    const z=pixelInfo(src,p),white=Math.abs(z[1])+Math.abs(z[2])<10&&((z[0]>200&&l<190)||(Math.abs(u)+Math.abs(v)>15&&z[0]>l+12)),glass=z[0]<Math.max(34,l-75);
    if(white||glass){if(own&&old===part.role)out[p]=0;continue;} // trim and dark openings remain protected
    const d=Math.max(Math.abs(z[1]-u),Math.abs(z[2]-v));
    if(!own&&(d>13||Math.abs(z[0]-l)>68||(z[0]>l+35&&Math.abs(z[1])+Math.abs(z[2])<15)))continue;
    if(!old)add++;out[p]=part.role;
   }
   accepted.push({role:part.role,score:result.score,cov,ratio,add,remove});
 }
 return {labels:out,accepted,total:c.parts.length};
}
async function unload(){if(cache?.embed?.dispose)cache.embed.dispose();cache=null;if(boot){const b=boot;boot=null;try{const v=await b;await v.encoder.release();await v.decoder.release();}catch{}}}
root.SmartRoofPaintPrecision={unload,runtime,encodePhoto,segment,candidates,refine,release:()=>{if(cache?.embed?.dispose)cache.embed.dispose();cache=null;}};
})(typeof globalThis!=='undefined'?globalThis:this);
