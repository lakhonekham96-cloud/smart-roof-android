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
vm.runInContext(fs.readFileSync(__dirname+'/photo-roof-models.js','utf8'),c);
const {markedShedEdges}=c.SmartRoofParts;
const cos=d=>Math.cos(d*Math.PI/180);
for(const [w,d,p,ext,q] of [[11,8.5,12,2,5],[7,13,32,3,17]]){
 const g=c.SmartRoofPhotoModels.model(2,w,d,p,ext,q,.7);
 const es=markedShedEdges('photo_shed_canopy',g);
 assert.equal(Array.from(es,e=>e.id).join(''),'ABC');
 close(es[0].length,d/cos(p));close(es[0].plan,d);
 close(es[1].length,w);close(es[1].plan,w);
 close(es[2].length,ext/cos(q));close(es[2].plan,ext);
 assert(es[0].a===g.faces[0][0]&&es[0].b===g.faces[0][3]);
 assert(es[1].a===g.faces[0][0]&&es[1].b===g.faces[0][1]);
 assert(es[2].a===g.faces[1][1]&&es[2].b===g.faces[1][2]);
 assert.equal(markedShedEdges('gable',g).length,0);
}
assert.equal(markedShedEdges('photo_shed_canopy',null).length,0);
console.log('PASS marked model-14 3D edge lengths and horizontal runs');
