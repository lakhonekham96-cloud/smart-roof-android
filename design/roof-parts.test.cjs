const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const c=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/roof-parts.js','utf8'),c);
const {measure}=c.SmartRoofParts, close=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' != '+y);
const slab=(label,x0,x1,z0,z1,height)=>{
 const a=[x0,height(x0),z0],b=[x1,height(x1),z0],c=[x1,height(x1),z1],d=[x0,height(x0),z1];
 return [{label,points:[a,b,c]},{label,points:[a,c,d]}];
};
{
 const r=measure([...slab('main',0,11,0,8.5,x=>x*Math.tan(12*Math.PI/180)),...slab('porch',0,11,8.5,10.5,x=>x*Math.tan(5*Math.PI/180))]);
 close(r.rows[0].plan,93.5);close(r.rows[1].plan,22);
 close(r.slope,93.5/Math.cos(12*Math.PI/180)+22/Math.cos(5*Math.PI/180));
}
{
 const r=measure([...slab('low',0,10,0,10,()=>0),...slab('high',1,6,1,6,()=>2)]);
 close(r.rows[0].slope,75);close(r.rows[1].slope,25);close(r.slope,100);close(r.gross,125);
}
{
 const r=measure([...slab('a',0,10,0,10,x=>x),...slab('b',0,10,0,10,x=>10-x)]);
 close(r.rows[0].plan,50);close(r.rows[1].plan,50);close(r.slope,100*Math.SQRT2);
 const same=measure([...slab('a',0,10,0,10,x=>x),...slab('b',0,10,0,10,x=>x)]);
 close(same.rows[0].plan,100);close(same.rows[1].plan,0);
}
{
 const r=measure([...slab('a',0,8,0,5,()=>0),...slab('b',4,10,2,8,()=>2)]);
 close(r.rows[0].plan,28);close(r.rows[1].plan,36);close(r.slope,64);
}
assert.throws(()=>measure([{label:'bad',points:[[0,0,0],[1,3,1],[2,4,2]]}]));
console.log('PASS roof section geometry: adjoining, stepped, crossed, duplicate planes and hidden overlap');
