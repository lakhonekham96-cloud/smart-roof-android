/* Presentation only: original procedural fiber-cement woodgrain; not a supplier swatch or takeoff. */
const roofCladdingV1={
  teak:{base:[168,115,72], label:'teak'},
  walnut:{base:[108,77,59], label:'walnut'},
  grey:{base:[130,131,124], label:'grey'}
};
const roofCladdingKey='smartroof.view.cladding.v1';
const validRoofCladding=v=>v==='matched'?'matched':Object.prototype.hasOwnProperty.call(roofCladdingV1,v)?v:'original';
let roofCladdingChoice='original';
try{roofCladdingChoice=validRoofCladding(localStorage.getItem(roofCladdingKey));}catch{}
function setRoofCladding(value){
  roofCladdingChoice=validRoofCladding(value);
  document.getElementById('roofCladdingSelect').value=roofCladdingChoice;
  try{localStorage.setItem(roofCladdingKey,roofCladdingChoice);}catch{}
  updateAllUI();
}
function roofCladdingMaps(override=null){
  const style=override?{base:override}:roofCladdingV1[roofCladdingChoice],w=512,h=256,board=32;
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
function applyRoofCladdingUV(root,material,vertical=false){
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
      const u=Math.abs(n.z)>=Math.abs(n.x)?p.x:-p.z;
      data[2*i]=vertical?p.y/2.4:u/2.4;
      data[2*i+1]=vertical?u/.96:p.y/1.2;
    }
    o.geometry.setAttribute('uv',new THREE.BufferAttribute(data,2));
    o.userData.roofCladding=roofCladdingChoice;
  });
}
function roofCladdingTrim(override=null){
  const palettes={teak:[104,63,34],walnut:[76,49,37],grey:[79,83,82]};
  const rgb=override||palettes[roofCladdingChoice],w=256,h=64;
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

/* House-specific visual accents on the existing wall surfaces, never changes to takeoff geometry. */
const roofSheraMatched=Object.freeze({
  gable:              {name:'ຈົ່ວ · ໄມ້ຊ່ວງເທິງ',       wall:'#eae3d8',grain:[148,106,71],trim:[103,73,52],zones:[.39,.05,.47,.36,1]},
  hip:                {name:'ປັ້ນຫຍາ · ໄມ້ຂອບຂ້າງ',       wall:'#e7e0d4',grain:[131,91,63], trim:[88,65,48], zones:[.45,.38,.50,.45,0]},
  manila:             {name:'ມະນິລາ · ໄມ້ບໍລິເວນຈົ່ວ',     wall:'#eddfcf',grain:[151,102,63],trim:[106,75,50],zones:[.39,.10,.42,.43,1]},
  lean:               {name:'ເພີງໝາແຫງນ · ໄມ້ເທົາອົມຟ້າ', wall:'#8ca1af',grain:[53,83,99],  trim:[204,208,209],zones:[.37,.28,.50,.37,0]},
  modern_gable:       {name:'ໂມເດີນ · ໄມ້ຕັ້ງເນັ້ນໜ້າບ້ານ',wall:'#eae8e1',grain:[162,115,75],trim:[112,80,50],zones:[.48,-.40,-.15,.36,0],vertical:true},
  gold_manila:        {name:'ມະນິລາຂອບທອງ · ໄມ້ນ້ຳຕານ',   wall:'#e9dac3',grain:[106,70,48], trim:[95,62,43], zones:[.45,.18,.43,.34,1]},
  split_shed:         {name:'ເພີງຕ່າງລະດັບ · ໄມ້ເທົາເຂັ້ມ',  wall:'#c7d1d5',grain:[65,87,96],  trim:[210,215,213],zones:[.39,-.50,-.23,.43,0]},
  u_hip:              {name:'ແບບຕົວ U · ໄມ້ເນັ້ນສອງປີກ',   wall:'#eee5db',grain:[136,97,67], trim:[93,65,48], zones:[.51,.26,.48,.45,2],vertical:true},
  l_hip_porch:        {name:'ແບບຕົວ L · ໄມ້ເນັ້ນປີກໜ້າ',    wall:'#e9dfce',grain:[153,108,71],trim:[97,66,48], zones:[-.12,-.47,-.30,.40,2],vertical:true},
  thai_porch_hip:      {name:'ປັ້ນຫຍາມີມຸກ · ໄມ້ກັບສີຄຣີມ', wall:'#ece4d7',grain:[140,89,53], trim:[101,67,47],zones:[.51,-.47,-.21,.41,0]},
  modern_2shed:       {name:'ສອງເພີງໂມເດີນ · ຟ້າເທົາ–ຂາວ',   wall:'#9aadb7',grain:[46,78,90],  trim:[204,213,217],zones:[.35,.25,.48,.48,0]},
  photo_double_gable: {name:'ຈົ່ວຄູ່ · ຄຣີມ–ໄມ້ອົບອຸ່ນ',      wall:'#e5d4ca',grain:[151,94,65], trim:[113,66,43],zones:[.42,.20,.41,.40,1],photo:0},
  photo_nordic_gable: {name:'Nordic · ຝາຂາວ ແລະລະແນງໄມ້ຕັ້ງ',wall:'#f1eee7',grain:[161,116,78],trim:[123,88,53],zones:[.60,-.33,-.22,.41,2],vertical:true,photo:1},
  photo_shed_canopy:  {name:'ເພີງໂມເດີນ · ຟ້າເທົາ–ຟ້າເຂັ້ມ–ຂາວ',wall:'#8ca1af',grain:[45,86,103],trim:[228,228,221],zones:[.46,.49,.49,.45,0],photo:2},
  photo_video_modern:{name:"ໂມເດີນ · ເທົາ–ສົ້ມ–ຫີນ",wall:"#e5e3e1",grain:[77,76,78],trim:[226,111,36],zones:[.46,.49,.49,.45,0],photo:3},
  photo_video_hip:{name:"ປັ້ນຫຍາໂມເດີນ · ຂາວ–ເທົາເຂັ້ມ",wall:"#eeebe4",grain:[79,81,83],trim:[230,227,218],zones:[.46,.49,.49,.45,0],photo:4}
});
function setMatchedRoofWall(material,profile,m){
  const box=m.photoGeometry?.blocks?.[0];
  const span=Math.max(.5,m.houseX||m.totalX),minZ=-m.totalZ*.5,maxZ=m.totalZ*.5, f=profile.zones;
  const base=new THREE.Color(profile.wall).convertSRGBToLinear();
  const mode=profile.photo===2?3:profile.photo===1?4:f[4];
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      sheraWallPaint:{value:base},
      sheraWallLimits:{value:new THREE.Vector4(span*f[0],span*f[1],span*f[2],minZ+(maxZ-minZ)*f[3])},
      sheraWallY:{value:new THREE.Vector4(profile.photo===2?box.h-.016:2.80,2.62,.40,maxZ-.075)},
      sheraWallMode:{value:mode}
    });
    shader.vertexShader='varying vec3 sheraSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsheraSurface=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader='varying vec3 sheraSurface; uniform vec3 sheraWallPaint; uniform vec4 sheraWallLimits; uniform vec4 sheraWallY; uniform int sheraWallMode;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float highZone=step(sheraWallY.x,sheraSurface.y);
      float frontZone=step(sheraWallLimits.w,sheraSurface.z);
      float strip=step(sheraWallLimits.y,sheraSurface.x)*(1.0-step(sheraWallLimits.z,sheraSurface.x));
      float wallClad= max(highZone*step(sheraWallLimits.x,sheraSurface.x),frontZone*strip*step(sheraWallY.z,sheraSurface.y)*(1.0-step(sheraWallY.y,sheraSurface.y)));
      if(sheraWallMode==1) wallClad=highZone;
      if(sheraWallMode==2) wallClad=frontZone*strip*step(sheraWallY.z,sheraSurface.y)*(1.0-step(sheraWallY.y,sheraSurface.y));
      if(sheraWallMode==3) wallClad=highZone;
      if(sheraWallMode==4) wallClad=strip*step(sheraWallY.w,sheraSurface.z)*step(0.36,sheraSurface.y)*(1.0-step(2.55,sheraSurface.y));
      diffuseColor.rgb=mix(sheraWallPaint,diffuseColor.rgb,wallClad);
    `)
    .replace('#include <normal_fragment_maps>','vec3 sheraUnbumped=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(sheraUnbumped,normal,wallClad));');
  };
  material.customProgramCacheKey=()=>'smartroof-shera-matched-v1';
  material.userData.sheraMatch=profile.name;
}
