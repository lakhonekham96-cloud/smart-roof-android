/* SMART ROOF GLB 2.0 offline snapshot. No imports, requests, user-data serialization or scene traversal. */
(function(root){
'use strict';
const MAX_BYTES=48*1024*1024, MESH_LIMIT=3000, VERT_LIMIT=1400000;
function build(group,T,opts={}){
 if(!group?.isObject3D||!T)throw Error('3D model unavailable');
 const roofOnly=!!opts.roofOnly;
 const doc={asset:{version:'2.0',generator:'SMART ROOF • offline model preview'},scene:0,scenes:[{name:'House preview',nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}],images:[],textures:[],samplers:[]};
 const chunks=[];let offset=0;
 function addBytes(bytes,target){const n=(4-offset%4)%4;if(n){chunks.push(new Uint8Array(n));offset+=n}const v={buffer:0,byteOffset:offset,byteLength:bytes.byteLength};if(target)v.target=target;doc.bufferViews.push(v);const id=doc.bufferViews.length-1;chunks.push(bytes);offset+=bytes.byteLength;if(offset>MAX_BYTES)throw Error('Model too large; try roof only or smaller model');return id;}
 function accessor(a,componentType,type,count,target,min,max){const out={bufferView:addBytes(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),target),componentType,count,type};if(min)out.min=min;if(max)out.max=max;doc.accessors.push(out);return doc.accessors.length-1}
 const maps=new Map(),materials=new Map();
 const clamp=(n,d=0)=>Number.isFinite(n)?Math.min(1,Math.max(0,n)):d;
 const rgb=(c,d=1)=>c?[clamp(c.r,d),clamp(c.g,d),clamp(c.b,d)]:[d,d,d];
 const wrapping=w=>w===T.RepeatWrapping?10497:w===T.MirroredRepeatWrapping?33648:33071;
 function mapIndex(map){
  if(!map||!map.srGlbProcedural||!map.isCanvasTexture||!map.image||typeof map.image.toDataURL!=='function')return null;
  if(maps.has(map))return maps.get(map);
  if(map.image.width>2048||map.image.height>2048)return null;
  let png=map.image.toDataURL('image/png');if(!png.startsWith('data:image/png;base64,'))return null;
  const encoded=png.slice(22),binary=atob(encoded),bytes=new Uint8Array(binary.length);for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
  if(bytes.length<8||bytes[0]!==137)return null;
  const img=doc.images.push({bufferView:addBytes(bytes),mimeType:'image/png'})-1;
  const samp=doc.samplers.push({wrapS:wrapping(map.wrapS),wrapT:wrapping(map.wrapT),magFilter:9729,minFilter:9987})-1;
  const id=doc.textures.push({source:img,sampler:samp})-1;maps.set(map,id);return id;
 }
 function materialID(m,hasUV){
  if(!m||m.visible===false)return null;
  let per=materials.get(m);if(!per){per=new Map();materials.set(m,per)}if(per.has(hasUV))return per.get(hasUV);
  const p={baseColorFactor:[...rgb(m.color),clamp(m.opacity,1)],metallicFactor:clamp(m.metalness,0),roughnessFactor:clamp(m.roughness,0.9)};
  const tex=hasUV?mapIndex(m.map):null;if(tex!==null)p.baseColorTexture={index:tex};
  const out={name:'Material '+(doc.materials.length+1),pbrMetallicRoughness:p,doubleSided:m.side===T.DoubleSide};
  if(m.transparent||p.baseColorFactor[3]<.9999)out.alphaMode='BLEND';else if(m.alphaTest>0){out.alphaMode='MASK';out.alphaCutoff=clamp(m.alphaTest)}
  const em=rgb(m.emissive,0).map(x=>clamp(x*(Number.isFinite(m.emissiveIntensity)?m.emissiveIntensity:1)));
  if(em.some(x=>x>0))out.emissiveFactor=em;
  const id=doc.materials.push(out)-1;per.set(hasUV,id);return id;
 }
 const meshRows=[],roofNode={name:'Roof surfaces and trim',children:[]},houseNode={name:'House architecture',children:[]};
 let count=0,verts=0,triangles=0,roofMeshes=0,houseMeshes=0,excluded=0;
 const worldBounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
 // Parent matrices are copied into detached GLB nodes; never rebuild the live model.
 group.updateMatrixWorld(true);
 const roofName=/^(?:photo-roof-face-\d+|ref-soffit-\d+|(?:ref|photo|video-fascia|video-hip)-(?:ridge|hip|valley|eave|verge|highEdge|fascia-band)(?:-|$))/;
 const clutter=/^(?:roof-guide-npc|roof-landscape|landscape-|house-architecture-interior|video-house-interior)/;
 function walk(o,active){
  if(!active||!o.visible||o.userData?.srGlbExclude||clutter.test(o.name||'')){excluded++;return}
  if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.attributes?.position){
   const isRoof=!!o.userData?.srGlbRoof||roofName.test(o.name||'')||!!o.material?.userData?.roofDrain;
   if(!roofOnly||isRoof)meshRows.push({o,isRoof});
  }
  for(const child of o.children||[])walk(child,true);
 }
 walk(group,true);
 for(const {o,isRoof} of meshRows){
  const g=o.geometry,pos=g.attributes.position,norm=g.attributes.normal,uv=g.attributes.uv,mat=Array.isArray(o.material)?o.material:[o.material];
  if(!pos.count||pos.itemSize!==3||!norm||norm.itemSize!==3||norm.count!==pos.count)throw Error('Unsupported model vertex format');
  if(++count>MESH_LIMIT||(verts+=pos.count)>VERT_LIMIT)throw Error('Model exceeds safe size');
  const total=g.index?g.index.count:pos.count,dr=g.drawRange||{start:0,count:Infinity};
  const prims=[],uvCache=new Map(),P=new Float32Array(pos.count*3),N=new Float32Array(pos.count*3),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  let transform=Array.from(o.matrixWorld.elements);if(!transform.every(Number.isFinite))throw Error('Invalid model transform');
  const w=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   const a=[pos.getX(i),pos.getY(i),pos.getZ(i)],b=[norm.getX(i),norm.getY(i),norm.getZ(i)];
   if(!a.every(Number.isFinite)||!b.every(Number.isFinite))throw Error('Invalid vertex data');
   const len=Math.hypot(...b);if(len<1e-12){b[0]=0;b[1]=1;b[2]=0;}else{for(let j=0;j<3;j++)b[j]/=len;}
   for(let j=0;j<3;j++){P[i*3+j]=a[j];N[i*3+j]=b[j];min[j]=Math.min(min[j],P[i*3+j]);max[j]=Math.max(max[j],P[i*3+j]);}
   w.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(o.matrixWorld);const ww=[w.x,w.y,w.z];for(let j=0;j<3;j++){worldBounds.min[j]=Math.min(worldBounds.min[j],ww[j]);worldBounds.max[j]=Math.max(worldBounds.max[j],ww[j]);}
  }
  const p=accessor(P,5126,'VEC3',pos.count,34962,min,max),n=accessor(N,5126,'VEC3',pos.count,34962);
  // glTF image V origin is top; preserve Three.js canvas orientation and map transform.
  function uvAccessor(m){
   if(!uv||uv.count!==pos.count)return null;const map=m.map;if(!map)return null;
   if(uvCache.has(map))return uvCache.get(map);
   const M=new T.Matrix3();if(map.matrixAutoUpdate!==false)M.setUvTransform(map.offset.x,map.offset.y,map.repeat.x,map.repeat.y,map.rotation,map.center.x,map.center.y);else M.copy(map.matrix);
   const v=new T.Vector2(),a=new Float32Array(uv.count*2);
   for(let i=0;i<uv.count;i++){v.set(uv.getX(i),uv.getY(i)).applyMatrix3(M);a[2*i]=v.x;a[2*i+1]=map.flipY?1-v.y:v.y;if(!Number.isFinite(a[2*i])||!Number.isFinite(a[2*i+1]))throw Error('Invalid texture coordinates');}
   const id=accessor(a,5126,'VEC2',uv.count,34962);uvCache.set(map,id);return id;
  }
  const groups=Array.isArray(o.material)?g.groups:[{start:0,count:total,materialIndex:0}];
  for(const gg of groups){
   const start=Math.max(0,gg.start,dr.start),end=Math.min(total,gg.start+gg.count,dr.start+dr.count);
   if(end<=start)continue;if(start%3||(end-start)%3)throw Error('Invalid triangle range');
   const m=mat[gg.materialIndex||0];if(!m||m.visible===false)continue;if(m.wireframe)throw Error('Switch to realistic 3D before export');
   const tex=uvAccessor(m),mi=materialID(m,tex!==null);if(mi===null)continue;
   const attrs={POSITION:p,NORMAL:n};if(tex!==null&&doc.materials[mi].pbrMetallicRoughness.baseColorTexture)attrs.TEXCOORD_0=tex;
   const I=pos.count<=65535?new Uint16Array(end-start):new Uint32Array(end-start);
   for(let i=start;i<end;i++){const v=g.index?g.index.getX(i):i;if(!Number.isInteger(v)||v<0||v>=pos.count)throw Error('Invalid triangle index');I[i-start]=v;}
   const idx=accessor(I,pos.count<=65535?5123:5125,'SCALAR',I.length,34963);triangles+=I.length/3;
   prims.push({attributes:attrs,indices:idx,material:mi,mode:4});
  }
  if(!prims.length)continue;
  const name=(isRoof?'Roof part ':'House part ')+(isRoof?++roofMeshes:++houseMeshes);
  const mesh=doc.meshes.push({name,primitives:prims})-1;
  const idx=doc.nodes.push({name,mesh,matrix:transform})-1;
  (isRoof?roofNode:houseNode).children.push(idx);
 }
 if(!doc.meshes.length||!roofMeshes)throw Error('No visible roof model; switch to exterior 3D');
 if(!roofOnly&&!houseMeshes)throw Error('No visible house geometry');
 if(houseNode.children.length)doc.scenes[0].nodes.push(doc.nodes.push(houseNode)-1);
 doc.scenes[0].nodes.push(doc.nodes.push(roofNode)-1);
 const binPad=(4-offset%4)%4;if(binPad)chunks.push(new Uint8Array(binPad));offset+=binPad;doc.buffers[0].byteLength=offset;
 for(const k of ['images','textures','samplers'])if(!doc[k].length)delete doc[k];
 const json=new TextEncoder().encode(JSON.stringify(doc)),jlen=Math.ceil(json.byteLength/4)*4,size=12+8+jlen+8+offset;if(size>MAX_BYTES)throw Error('Model too large; try roof only or smaller model');
 const result=new Uint8Array(size),d=new DataView(result.buffer);
 d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,size,true);
 d.setUint32(12,jlen,true);d.setUint32(16,0x4e4f534a,true);result.fill(32,20,20+jlen);result.set(json,20);
 d.setUint32(20+jlen,offset,true);d.setUint32(24+jlen,0x004e4942,true);let at=28+jlen;for(const b of chunks){result.set(b,at);at+=b.byteLength}
 return {bytes:result,stats:{vertices:verts,triangles,roofMeshes,houseMeshes,excluded,bytes:size,bounds:worldBounds}};
}
const api=Object.freeze({build,MAX_BYTES});root.SmartRoofGLB=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
