/* Presentation only: original procedural fiber-cement woodgrain; not a supplier swatch or takeoff. */
const roofCladdingV1={
  teak:{base:[168,115,72], label:'teak'},
  walnut:{base:[108,77,59], label:'walnut'},
  grey:{base:[130,131,124], label:'grey'}
};
const roofCladdingKey='smartroof.view.cladding.v1';
const validRoofCladding=v=>Object.prototype.hasOwnProperty.call(roofCladdingV1,v)?v:'original';
let roofCladdingChoice='original';
try{roofCladdingChoice=validRoofCladding(localStorage.getItem(roofCladdingKey));}catch{}
function setRoofCladding(value){
  roofCladdingChoice=validRoofCladding(value);
  document.getElementById('roofCladdingSelect').value=roofCladdingChoice;
  try{localStorage.setItem(roofCladdingKey,roofCladdingChoice);}catch{}
  updateAllUI();
}
function roofCladdingMaps(){
  const style=roofCladdingV1[roofCladdingChoice],w=512,h=256,board=32;
  const canvases=Array.from({length:2},()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;});
  const contexts=canvases.map(c=>c.getContext('2d'));
  const [albedo,relief]=contexts.map(ctx=>ctx.createImageData(w,h));
  const tones=[1.02,.95,1.075,.99,.93,1.034,.973,1.054];
  const offsets=[128,374,218,451,69,310,490,163],tau=2*Math.PI;
  const phase=Array.from({length:w},(_,x)=>tau*x/w);
  const clamp=v=>Math.min(255,Math.max(0,v));
  for(let y=0;y<h;y++){
    const course=y>>5,within=y&(board-1),dy=within/board,shade=tones[course];
    for(let x=0;x<w;x++){
      const a=phase[x],grainY=y+1.28*Math.sin(a*2+y*.081)+.64*Math.sin(a*5-y*.34);
      const strand=Math.sin(grainY*1.83+.38*Math.sin(a*7))+.47*Math.sin(grainY*3.54-a*2+.31*Math.sin(a*17));
      const flow=Math.sin(dy*tau*3-.42*Math.sin(a*2+course))*.54+.46*Math.sin(a+course*1.63);
      const grain=strand*4.8+flow*5.2+(((x*179+y*89+x*y*11)^(x<<3))&7)-3.5;
      const endDistance=Math.abs(((x-offsets[course]+w+w/2)%w)-w/2);
      const joint=within===0?.61:within===1?.78:within===2?1.12:within===3?1.055:within===31?.86:endDistance<1?.72:endDistance<3?.92:1;
      const i=(y*w+x)*4;
      for(let c=0;c<3;c++){
        albedo.data[i+c]=clamp((style.base[c]*shade+grain)*joint);
        relief.data[i+c]=clamp(150+grain*2-((within===0||endDistance<1)?72:within===1?40:0));
      }
      albedo.data[i+3]=relief.data[i+3]=255;
    }
  }
  contexts[0].putImageData(albedo,0,0);contexts[1].putImageData(relief,0,0);
  const [map,bumpMap]=canvases.map(c=>{
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
  });
  map.encoding=THREE.sRGBEncoding;
  return {map,bumpMap,bumpScale:.010,roughness:.76,color:0xffffff};
}
function applyRoofCladdingUV(root,material){
  root.updateMatrixWorld(true);
  const p=new THREE.Vector3(),n=new THREE.Vector3(),matrix=new THREE.Matrix3();
  root.traverse(o=>{
    if(!o.isMesh||o.material!==material)return;
    const pos=o.geometry.attributes.position,normal=o.geometry.attributes.normal;
    if(!pos||!normal)return;
    matrix.getNormalMatrix(o.matrixWorld);
    const data=new Float32Array(pos.count*2);
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
      n.fromBufferAttribute(normal,i).applyMatrix3(matrix);
      data[2*i]=(Math.abs(n.z)>=Math.abs(n.x)?p.x:-p.z)/2.4;
      data[2*i+1]=p.y/1.2;
    }
    o.geometry.setAttribute('uv',new THREE.BufferAttribute(data,2));
    o.userData.roofCladding=roofCladdingChoice;
  });
}
function roofCladdingTrim(){
  const palettes={teak:[104,63,34],walnut:[76,49,37],grey:[79,83,82]};
  const rgb=palettes[roofCladdingChoice],w=256,h=64;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(w,h),a=pixels.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const edge=Math.min(y,h-1-y),p=2*Math.PI*x/w;
    const bevel=edge<2?-16:edge<5?14:edge<8?5:0;
    const grain=4*Math.sin(y*1.39+.72*Math.sin(p*2+y*.11))+2*Math.sin(y*2.57+Math.sin(p*5));
    for(let k=0;k<3;k++)a[(y*w+x)*4+k]=rgb[k]+bevel+grain;
    a[(y*w+x)*4+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const map=new THREE.CanvasTexture(c);map.wrapS=THREE.RepeatWrapping;map.encoding=THREE.sRGBEncoding;
  return new THREE.MeshStandardMaterial({map,roughness:.72,color:0xffffff});
}
function applyRoofTrimUV(root,material){
  root.traverse(o=>{
    if(!o.isMesh||o.material!==material||o.geometry.type!=='BoxGeometry')return;
    const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,m=g.parameters;
    const sizes=[m.width,m.height,m.depth],axes=['getX','getY','getZ'];
    const data=new Float32Array(p.count*2);
    for(let i=0;i<p.count;i++){
      const plane=[0,1,2].filter(k=>Math.abs(n[axes[k]](i))<.5).sort((a,b)=>sizes[b]-sizes[a]);
      const [u,v]=plane;
      data[i*2]=p[axes[u]](i)/1.2;
      data[i*2+1]=.5+p[axes[v]](i)/sizes[v];
    }
    g.setAttribute('uv',new THREE.BufferAttribute(data,2));
    o.userData.roofCladdingTrim=true;
  });
}
