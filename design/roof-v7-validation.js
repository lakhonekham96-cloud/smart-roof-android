/* Reference takeoff data, evidence and independent numerical checks. 2026-12-20.
 * Published manufacturer dimensions do not certify a building, install plan or supplier price.
 */
(function(root){
"use strict";
const sources=Object.freeze({
 scg:"https://storage.googleapis.com/scgsmartliving/download/catalogue_SCG_Roofing2025%281%29.pdf",
 manual:"https://www.zmartbuild.com/wp-content/uploads/2018/11/SCG-Concrete-Roof-Installation-Manual.pdf",
 diamondManual:"https://api.dbp.co.th/uploads/product_category/1654608152274-595826831.pdf",
 diamondCaps:"https://www.dbp.co.th/th/product/lonkhu-ridge-cap-upper-lower",
 scgCurrent:"https://storage.googleapis.com/scgsmartliving/product_file/cpac-installation-dec2024.pdf",
 diamond:"https://www.dbp.co.th/en/product/double-corrugated-tiles-natural",
 gutter:"https://vg-cnp.com/wp-content/uploads/2023/07/2023-M06-VG-Gutter-Leaflet-DL-First-R2-ENG.pdf",
 eave:"https://www.scgsmartliving.com/products/8852422113293"
});
const cpac={coverWidth:.30,coverLength:.33,ridgeCover:1/3.3,hipCover:1/3.3,vergeCover:1/3,valleyCover:1.8,battenSpacing:.33,battenStock:4,dryCover:3,closureCover:.60,gutterStock:4,downpipeStock:3,underlayCover:22};
const twin={coverWidth:.45,ridgeCover:1/2.22,hipCover:1/2.8,vergeCover:.5,valleyCover:2,battenStock:4,dryCover:5,closureCover:1,gutterStock:4,downpipeStock:3,underlayCover:20};
const profiles=Object.freeze({cpac:Object.freeze(cpac),twin120:Object.freeze({...twin,coverLength:1,battenSpacing:1}),twin150:Object.freeze({...twin,coverLength:1.3,battenSpacing:1.3})});
const match=(a,b)=>Number.isFinite(Number(a))&&Math.abs(Number(a)-b)<1e-6;
const rows=[
 "Main roofing","Ridge","Hip","Verge","Valley","Wall flashing","Fasteners","Underlay","Battens",
 "Gutter","Downpipe","Outlets","End caps","Junctions","Dry ridge/hip","Eave closure","Fascia"
];
function evidence(tile,p,revision){
 const base=profiles[tile];if(!base)throw Error("Unknown profile");
 const cp=tile==="cpac", has=(k)=>match(p[k],base[k]);
 const doc=(i,ok,ref,note)=>({row:rows[i],status:ok?"REFERENCE":"CHECK",ref:ok?ref:"",note});
 return [
 doc(0,has("coverWidth")&&(cp?Number(p.coverLength)>=.32&&Number(p.coverLength)<=.34:has("coverLength")),cp?"SCG MANUAL":"DIAMOND",cp?"32–34 cm batten; effective width estimated from published usage":"50x120/150, batten 100/130 cm; published usage 2.22/1.71 pcs/m²"),
 doc(1,(cp||revision==="pitch-v1")&&has("ridgeCover"),cp?"SCG 2025":"DIAMOND CAPS",cp?"Round ridge 3.3 pcs/m; confirm compatible model":revision==="pitch-v1"?"Adjustable upper/lower ridge 2.22 pairs/m; confirm angle":"Legacy unit estimate; recalculate for pair pricing"),
 doc(2,(cp||revision==="pitch-v1")&&has("hipCover"),cp?"SCG 2025":"DIAMOND CAPS",cp?"Round ridge on hip 3.3 pcs/m; different hip ridge may use 3 pcs/m":revision==="pitch-v1"?"Hip upper/lower 2.8 pairs/m; confirm compatible model":"Legacy unit estimate; recalculate for pair pricing"),
 doc(3,(cp||revision==="pitch-v1")&&has("vergeCover"),cp?"SCG 2025":"DIAMOND CAPS",cp?"Barge 3 pcs/m; confirm handed pieces":"Standard verge 2 pcs/m; confirm handed pieces"),
 doc(4,cp&&has("valleyCover"),"SCG 2025","2 m stock, 20 cm lap; conservative 1.8 m effective; verify drainage / max 6 m"),
 doc(5,false,"","Wall/step flashing differs by abutment type; confirm stock and effective lap"),
 doc(6,false,"","Fixings depend on wind, zones, batten and fastener type; not a fastening schedule"),
 doc(7,false,"","SCG reflective sheet 25/75 m² gross; 22 m² indicative after side lap; verify cuts and membrane type"),
 doc(8,cp&&has("battenStock")&&Number(p.battenSpacing)>=.32&&Number(p.battenSpacing)<=.34,"SCG MANUAL","4 m stock; installed length still requires set-out and joint allowance"),
 doc(9,has("gutterStock"),"VG FIRST R2","4 m stock example; gutter size, joins and capacity not verified"),
 doc(10,has("downpipeStock"),"VG FIRST R2","3 m stock example; pipe height and diameter require site measurement"),
 doc(11,false,"","Count outlets and verify drainage capacity"),
 doc(12,false,"","Count left/right ends; verify matching gutter system"),
 doc(13,false,"","Count end/junction fittings and compatible types"),
 doc(14,cp&&has("dryCover"),"SCG 2025","3 m per kit; order ridge and hip types separately"),
 doc(15,cp&&has("closureCover"),"SCG ELABANA/CENTURION","60 cm piece; confirm tile profile"),
 doc(16,false,"","Finish, material, length and supporting structure require supplier/site confirmation")
 ];
}
function calculateFor(api,tile,m,p,revision){const q=api.calculate(m,p);if(tile!=="cpac"&&revision==="pitch-v1"){for(const i of [1,2]){q.rows[i][0]+=" (upper/lower pair)";q.rows[i][2]="pair";}}return q;}
function priceKey(tile,i,revision){return "refboq_"+tile+"_"+i+(tile!=="cpac"&&revision==="pitch-v1"&&[1,2,3].includes(i)?"_v7":"");}
function priceStatus(qty,price){return qty===0?"NOT REQUIRED":Number.isFinite(Number(price))&&Number(price)>0?"USER ENTERED — NOT SUPPLIER VERIFIED":"PRICE MISSING — TOTAL INCOMPLETE";}
function facesOf(T,g){g.updateMatrixWorld(true);const faces=[];g.traverse(o=>{if(!o.name.includes("roof-face"))return;const p=o.geometry.attributes.position;faces.push(Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray()));});return faces;}
// Independent grid integration: projected topmost face and its surface Jacobian, not the production polygon clipper.
function planes(faces){return faces.map(points=>{
 const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 if(Math.abs(n[1])<1e-9)throw Error("Vertical face");
 const factor=Math.hypot(...n)/Math.abs(n[1]);
 return {points,factor,pitch:Math.acos(Math.min(1,1/factor))*180/Math.PI,height:(x,z)=>a[1]-(n[0]*(x-a[0])+n[2]*(z-a[2]))/n[1]};
});}
function contains(points,x,z){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){
 const a=points[i],b=points[j];if((a[2]>z)!==(b[2]>z)&&x<(b[0]-a[0])*(z-a[2])/(b[2]-a[2])+a[0])hit=!hit;
}return hit;}
function sampledArea(faces,n=240){
 const ps=planes(faces),xs=faces.flat().map(v=>v[0]),zs=faces.flat().map(v=>v[2]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
 const dx=(xmax-xmin)/n,dz=(zmax-zmin)/n;
 let projected=0,sloped=0;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 const x=xmin+(i+.5)*dx,z=zmin+(j+.5)*dz;let h=-Infinity,winner=null;
 for(const f of ps)if(contains(f.points,x,z)&&f.height(x,z)>h){h=f.height(x,z);winner=f;}
 if(winner){projected+=dx*dz;sloped+=dx*dz*winner.factor;}
 }
 return {projectedArea:projected,slopedArea:sloped};
}
function pitchRange(faces){const p=planes(faces).map(f=>f.pitch);return {min:Math.min(...p),max:Math.max(...p)};}
root.SmartRoofV7Validation=Object.freeze({profiles,sources,evidence,calculateFor,priceKey,priceStatus,facesOf,sampledArea,pitchRange});
})(globalThis);
