/* Offline, user-masked LaMa inpainting; invented hidden pixels are a preview. */
(function(root){
'use strict';
const base=()=>new URL('/paint-model/',location.href).href;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let active=false;
async function erase(src,w,h,points){
 if(active||!root.SMART_ROOF_LOCAL_MODEL_AVAILABLE)throw Error('Local inpainting unavailable/busy');
 if(src.length!==4*w*h||!Array.isArray(points)||points.length<3)throw Error('Select obstruction bounds');
 const minX=clamp(Math.floor(Math.min(...points.map(p=>p[0]))),0,w-1),maxX=clamp(Math.ceil(Math.max(...points.map(p=>p[0]))),1,w),minY=clamp(Math.floor(Math.min(...points.map(p=>p[1]))),0,h-1),maxY=clamp(Math.ceil(Math.max(...points.map(p=>p[1]))),1,h);
 const rw=maxX-minX,rh=maxY-minY,span=Math.max(rw,rh);
 if(rw<5||rh<5||rw*rh>w*h*.18||span>Math.min(w,h)*.90)throw Error('Select a smaller obstruction');
 const size=Math.min(Math.min(w,h),Math.max(128,Math.ceil(span*2.15))),x0=clamp(Math.round((minX+maxX-size)/2),0,w-size),y0=clamp(Math.round((minY+maxY-size)/2),0,h-size);
 const mask=document.createElement('canvas');mask.width=w;mask.height=h;const mg=mask.getContext('2d',{willReadFrequently:true});mg.beginPath();mg.moveTo(...points[0]);for(const p of points.slice(1))mg.lineTo(...p);mg.closePath();mg.fill();const maskPx=mg.getImageData(0,0,w,h).data;
 const source=document.createElement('canvas');source.width=w;source.height=h;source.getContext('2d').putImageData(new ImageData(src,w,h),0,0);
 const small=document.createElement('canvas');small.width=small.height=512;const sg=small.getContext('2d',{willReadFrequently:true});sg.drawImage(source,x0,y0,size,size,0,0,512,512);const pixels=sg.getImageData(0,0,512,512).data,n=512*512;
 sg.clearRect(0,0,512,512);sg.drawImage(mask,x0,y0,size,size,0,0,512,512);const m=sg.getImageData(0,0,512,512).data,values=new Float32Array(n*3),binary=new Float32Array(n);let count=0;
 for(let i=0;i<n;i++){values[i]=pixels[4*i+2]/255;values[n+i]=pixels[4*i+1]/255;values[2*n+i]=pixels[4*i]/255;binary[i]=m[4*i+3]>0?1:0;count+=binary[i];}if(count<10||count>n*.65)throw Error('Mask too large/small');
 active=true;let session=null;
 try{await root.SmartRoofPaintPrecision?.unload?.();if(!root.ort)await new Promise((resolve,reject)=>{const tag=document.createElement('script');tag.src=base()+'ort.min.js';tag.onload=resolve;tag.onerror=reject;document.head.append(tag);});const ort=root.ort;ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=base();
 session=await ort.InferenceSession.create(base()+'lama.onnx',{executionProviders:['wasm'],graphOptimizationLevel:'all',logSeverityLevel:3});const results=await session.run({image:new ort.Tensor('float32',values,[1,3,512,512]),mask:new ort.Tensor('float32',binary,[1,1,512,512])});const v=results.output.data;if(v.length!==3*n)throw Error('Invalid inpaint output');
 const px=new Uint8ClampedArray(n*4);for(let i=0;i<n;i++){px[4*i]=v[2*n+i];px[4*i+1]=v[n+i];px[4*i+2]=v[i];px[4*i+3]=255;}for(const z of Object.values(results))z.dispose?.();
 sg.putImageData(new ImageData(px,512,512),0,0);const patch=document.createElement('canvas');patch.width=patch.height=size;const pg=patch.getContext('2d',{willReadFrequently:true});pg.drawImage(small,0,0,size,size);const reconstructed=pg.getImageData(0,0,size,size).data,out=new Uint8ClampedArray(src),changedMask=new Uint8Array(w*h);let changed=0;
 // Blend only the explicitly selected mask. No unselected source pixel is touched.
 for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++){const i=y*w+x,j=i*4,a=maskPx[j+3]/255;if(!a)continue;const k=((y-y0)*size+x-x0)*4;for(let c=0;c<3;c++)out[j+c]=Math.round(src[j+c]*(1-a)+reconstructed[k+c]*a);changedMask[i]=1;changed++;}
 return {data:out,mask:changedMask,changed,rect:[minX,minY,maxX,maxY]};
 }finally{try{await session?.release();}finally{active=false;}}
}
root.SmartRoofPhotoInpaint={erase};
})(typeof globalThis!=='undefined'?globalThis:this);
