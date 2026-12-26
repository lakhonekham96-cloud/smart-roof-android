const assert=require('node:assert/strict');
module.exports=function validate(bytes){
 const b=Buffer.from(bytes),jlen=b.readUInt32LE(12);
 assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);assert.equal(b.readUInt32LE(16),0x4e4f534a);assert.equal(jlen%4,0);
 const j=JSON.parse(b.subarray(20,20+jlen)),len=b.readUInt32LE(20+jlen),bin=b.subarray(28+jlen);
 assert.equal(b.readUInt32LE(24+jlen),0x004e4942);assert.equal(bin.length,len);assert.equal(j.buffers[0].byteLength,len);
 assert(!j.buffers.some(k=>'uri'in k));assert(!(j.images||[]).some(k=>'uri'in k));assert(!j.nodes.some(n=>'extras'in n));
 const rows={SCALAR:1,VEC2:2,VEC3:3},sz={5123:2,5125:4,5126:4};
 for(const v of j.bufferViews)assert(v.byteOffset%4===0&&v.byteOffset+v.byteLength<=bin.length);
 const array=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n=a.count*rows[a.type],stride=sz[a.componentType];assert(n*stride<=v.byteLength);const out=[];for(let q=0;q<n;q++){let x=v.byteOffset+q*stride;out.push(a.componentType===5126?bin.readFloatLE(x):a.componentType===5123?bin.readUInt16LE(x):bin.readUInt32LE(x))}return out};
 for(const n of j.nodes)if(n.matrix){assert.equal(n.matrix.length,16);assert(n.matrix.every(Number.isFinite))}
 for(const m of j.materials){assert(m.pbrMetallicRoughness.baseColorFactor.every(x=>Number.isFinite(x)&&x>=0&&x<=1));}
 for(const m of j.meshes)for(const p of m.primitives){const v=array(p.attributes.POSITION),n=array(p.attributes.NORMAL),idx=array(p.indices);assert(v.every(Number.isFinite)&&n.every(Number.isFinite)&&v.length===n.length&&idx.length%3===0);for(let i=0;i<n.length;i+=3)assert(Math.abs(Math.hypot(...n.slice(i,i+3))-1)<1e-4);assert(idx.every(x=>x>=0&&x<v.length/3));if(p.attributes.TEXCOORD_0!==undefined)assert(array(p.attributes.TEXCOORD_0).every(Number.isFinite))}
 for(const img of j.images||[]){const p=j.bufferViews[img.bufferView].byteOffset;assert(bin.subarray(p,p+8).equals(Buffer.from([137,80,78,71,13,10,26,10])))}
 const groups=j.scenes[0].nodes.map(i=>j.nodes[i].name);assert(groups.includes('Roof surfaces and trim'));return {meshCount:j.meshes.length,groups,bytes:b.length};
}
