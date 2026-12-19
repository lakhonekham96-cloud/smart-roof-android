/* SMART ROOF: material-only exterior preview, Three.js r128 compatible. */
(function(root){
"use strict";
const roles=Object.freeze(["primary60","secondary30","accent10"]);
const source="https://www.toagroup.com/en/color-search";
const downloads="https://www.toagroup.com/en/downloads";
const hex=/^#[0-9a-f]{6}$/i;
const code=/^[A-Z0-9][A-Z0-9 -]{1,30}$/i;
function validate(entry){
 if(!entry||typeof entry.code!=="string"||!code.test(entry.code)||!hex.test(entry.hex)||entry.exterior!==true||entry.source!==source) throw Error("Verified exterior palette record required");
 return {code:entry.code,hex:entry.hex,source,exterior:true,name:String(entry.name||entry.code)};
}
function apply(house,scheme){
 if(!house||typeof house.traverse!=="function")throw Error("House root required");
 const colors=Object.fromEntries(roles.map(r=>[r,validate(scheme[r])]));
 const targets=[];
 house.traverse(mesh=>{
  const role=mesh.userData&&mesh.userData.exteriorPaintRole;
  if(!mesh.isMesh||!roles.includes(role))return;
  if(mesh.userData.protectedSurface===true)throw Error("Protected surface tagged: "+role);
  const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
  if(!materials.length||materials.some(m=>!m||!m.color||typeof m.clone!=="function"))throw Error("Invalid material");
  targets.push({mesh,role,materials});
 });
 const counts=Object.fromEntries(roles.map(r=>[r,targets.filter(t=>t.role===r).length]));
 if(roles.some(r=>!counts[r]))throw Error("Incomplete exterior mesh mapping");
 const changes=[];
 try{
  targets.forEach(t=>{
   const copies=t.materials.map(m=>{
    const c=m.clone();
    c.color.set(colors[t.role].hex);
    if(typeof c.roughness==="number")c.roughness=0.86;
    if(typeof c.metalness==="number")c.metalness=0;
    c.needsUpdate=true;
    return c;
   });
   changes.push({mesh:t.mesh,old:t.mesh.material,copies});
   t.mesh.material=Array.isArray(t.mesh.material)?copies:copies[0];
  });
 }catch(e){changes.forEach(t=>{t.mesh.material=t.old;t.copies.forEach(m=>m.dispose());});throw e;}
 let restored=false;
 return {counts,restore(){if(restored)return;restored=true;changes.forEach(t=>{t.mesh.material=t.old;t.copies.forEach(m=>m.dispose());});}};
}
function parsePalette(records){
 if(!Array.isArray(records)||!records.length)throw Error("Empty palette");
 const map=new Map();
 records.forEach(record=>{const x=validate(record);const k=x.code.toUpperCase();if(map.has(k)&&map.get(k).hex!==x.hex)throw Error("Conflicting code "+k);map.set(k,x);});
 return Array.from(map.values());
}
root.SmartRoofExterior=Object.freeze({roles,source,downloads,validate,apply,parsePalette});
})(typeof globalThis!=="undefined"?globalThis:this);
