(function(root){
"use strict";
const E=root.SmartRoofExterior;
if(!E)throw Error("Exterior engine required");
const KEY="smartroof.exterior.palette.v1";
function createCache(storage){
 function read(){
  try{
   const raw=storage.getItem(KEY);
   if(!raw)return null;
   const data=JSON.parse(raw);
   if(data.version!==1||!Number.isFinite(Date.parse(data.updatedAt)))return null;
   return {version:1,updatedAt:data.updatedAt,records:E.parsePalette(data.records)};
  }catch(e){return null;}
 }
 function save(records){
  const clean=E.parsePalette(records);
  const data={version:1,updatedAt:new Date().toISOString(),records:clean};
  storage.setItem(KEY,JSON.stringify(data));
  return data;
 }
 function search(query){
  const data=read();if(!data)return [];
  const q=String(query||"").trim().toLowerCase();
  return data.records.filter(x=>[x.code,x.name,x.hex].some(v=>v.toLowerCase().includes(q))).slice(0,100);
 }
 async function refresh(loader){
  try{
   if(typeof loader!=="function")throw Error("Official source adapter unavailable");
   const records=await loader();
   return {status:"refreshed",data:save(records)};
  }catch(e){return {status:"unavailable",data:read(),error:String(e.message||e)};}
 }
 return Object.freeze({read,save,search,refresh});
}
root.SmartRoofPaletteCache=Object.freeze({createCache});
})(globalThis);
