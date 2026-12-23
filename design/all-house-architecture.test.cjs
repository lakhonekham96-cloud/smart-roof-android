const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync(require.resolve('./all-house-architecture.js'),'utf8');
const sandbox={};vm.createContext(sandbox);vm.runInContext(s+';globalThis.union=houseArchitectureUnion;globalThis.rooms=houseArchitectureRooms;globalThis.profiles=houseDetailProfiles;',sandbox);
const rect=(x0,x1,z0,z1)=>({x0,x1,z0,z1,y0:.34,y1:3.34});
const area=r=>(r.x1-r.x0)*(r.z1-r.z0);
const cases=[[[rect(0,8,0,9)],72],[[rect(0,3,0,9),rect(2,8,0,4)],47],[[rect(0,9,0,5),rect(0,2.7,5,8),rect(6.3,9,5,8)],61.2],[[rect(0,1,0,1)],1],[[rect(0,3,0,3),rect(3,7,0,3)],21]];
for(const [raw,expected] of cases){for(const [shape,profile] of Object.entries(sandbox.profiles)){const p=sandbox.union(raw),r=sandbox.rooms(p,profile);assert(Math.abs(p.area-expected)<1e-6);assert(Math.abs(p.regions.reduce((n,x)=>n+area(x),0)-expected)<1e-6);assert(Math.abs(r.reduce((n,x)=>n+area(x),0)-expected)<1e-6);assert(r.every(x=>area(x)>0));for(const x of r){const px=(x.x0+x.x1)/2,pz=(x.z0+x.z1)/2;assert(raw.some(b=>px>=b.x0&&px<=b.x1&&pz>=b.z0&&pz<=b.z1),shape);}}}
console.log('PASS 75 footprint union and room layout fixtures including L/U, touching, overlapping and small homes.');
