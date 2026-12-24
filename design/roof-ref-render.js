/* Procedural original reference houses. The uploaded photographs are not packaged. */
let fiveReferenceLook=true;
const fiveReferenceColors=[
 {roof:'#46526a',wall:'#f0efec',wood:'#69645a',trim:'#f3f2ee'},
 {roof:'#666565',wall:'#f5f1e8',wood:'#94613c',trim:'#faf5ec'},
 {roof:'#505865',wall:'#f3efea',wood:'#b08a67',trim:'#fff7eb'},
 {roof:'#484f5b',wall:'#f4f2ee',wood:'#8d5934',trim:'#f6f5f0'},
 {roof:'#39414b',wall:'#f4f0e6',wood:'#bb7843',trim:'#b87947'}
];
function referenceRoofThree(m,wire,colorObj,wallObj,woodObj){
 const T=THREE,g=m.photoGeometry,look=fiveReferenceLook?fiveReferenceColors[m.photoId-5]:null;
 if(look){colorObj={...colorObj,hex:look.roof,dark:shadeHexColor(look.roof,-22),light:shadeHexColor(look.roof,18)};wallObj={...wallObj,hex:look.wall};woodObj={...woodObj,base:look.wood};}
 const mat=(c,extra={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.78,side:T.DoubleSide,wireframe:wire,fog:false,...extra});
 const shera=!wire&&roofCladdingChoice!=='original',grain=roofCladdingChoice==='matched'?[[112,110,105],[149,99,62],[178,137,99],[138,88,51],[180,118,62]][m.photoId-5]:null;
 const wall=mat(wallObj.hex),wood=mat(shera?'#ffffff':woodObj.base,shera?roofCladdingMaps(grain):{}),white=mat('#f2eee5'),dark=mat('#252a2c'),gray=mat('#83878b'),concrete=mat('#a8a5a1'),stone=mat('#5a5b5c',wire?{}:{map:videoHipFacadeTexture('stone'),roughness:.93}),trim=mat(look?.trim||(state.trimStyle==='dark'?'#374151':state.trimStyle==='gold'?'#bca272':'#f4eee4')),frame=mat(look?'#171d21':state.frameColor),glass=mat(look?'#c2baa3':state.glassColor,{roughness:.2,metalness:.18,map:wire?null:videoHipFacadeTexture('glass'),emissive:new T.Color('#c2a66f').convertSRGBToLinear(),emissiveIntensity:.05});
 const tex=wire?{}:createRoofTileTextures(colorObj),roof=mat(wire?colorObj.hex:look?'#767d86':'#ffffff',{map:tex.map||null,bumpMap:tex.bumpMap||null,bumpScale:.026,roughness:.75});
 function mesh(geo,material,name){const o=new T.Mesh(geo,material);o.name=name;o.castShadow=true;o.receiveShadow=true;houseGroup.add(o);return o;}
 function box(x,y,z,w,h,d,material,name){if(![x,y,z,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=1e-5)return null;const o=mesh(new T.BoxGeometry(w,h,d),material,name);o.position.set(x,y,z);return o;}
 function beam(a,b,material,name,width=.1){const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u);if(delta.length()<1e-6)return null;const o=mesh(new T.BoxGeometry(width,delta.length(),width),material,name);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;}
 function poly(points,material,name,uv=false){if(points.length<3)return null;const order=[];for(let i=1;i+1<points.length;i++)order.push(0,i,i+1);const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(order.flatMap(i=>points[i]),3));
  if(uv){const a=new T.Vector3(...points[0]),N=new T.Vector3();for(let i=1;i+1<points.length;i++)N.add(new T.Vector3(...points[i]).sub(a).cross(new T.Vector3(...points[i+1]).sub(a)));N.normalize();if(N.y<0)N.negate();let u=new T.Vector3(N.z,0,-N.x);if(u.length()<1e-9)u.set(1,0,0);u.normalize();const v=N.clone().cross(u).normalize();if(v.y<0)v.negate();const cw=state.tileSystem==='cpac'?1.2:.9,cl=state.tileSystem==='cpac'?4*state.cpacSpacing/100:Math.max(.1,state.twinSize/100-.2);geo.setAttribute('uv',new T.Float32BufferAttribute(order.flatMap(i=>{const D=new T.Vector3(...points[i]);return [D.dot(u)/cw,D.dot(v)/cl]}),2));}
  geo.computeVertexNormals();return mesh(geo,material,name);
 }
 function pane(x,z,y,w,h,n=1){if(w<=0||h<=0)return;const b=Math.min(.055,w*.08,h*.08);box(x,y,z+.025,w+2*b,h+2*b,.06,trim,'ref-window-case');box(x,y,z+.056,w,h,.044,frame,'ref-window-frame');for(let i=0;i<n;i++)box(x+w*((i+.5)/n-.5),y,z+.087,Math.max(.012,w/n-b),Math.max(.012,h-b),.025,glass,'ref-window-glass');box(x,y-h/2-b,z+.077,w+2*b,.043,.13,trim,'ref-window-sill');}
 function sidePane(x,z,y,w,h,sgn,n=1){if(w<=0||h<=0)return;const b=Math.min(.055,w*.08,h*.08);box(x+sgn*.03,y,z,.06,h+2*b,w+2*b,trim,'ref-side-case');box(x+sgn*.06,y,z,.04,h,w,frame,'ref-side-frame');for(let i=0;i<n;i++)box(x+sgn*.09,y,z+w*((i+.5)/n-.5),.025,Math.max(.012,h-b),Math.max(.012,w/n-b),glass,'ref-side-glass');}
 g.faces.forEach((f,i)=>{poly(f,roof,'photo-roof-face-'+i,true);poly(f.map(([x,y,z])=>[x,y-.065,z]),trim,'ref-soffit-'+i);});
 const cap=mat(look?'#555e69':'#767a7e');
 for(const e of g.lines)beam(e.a,e.b,e.type==='valley'?dark:e.type==='eave'||e.type==='verge'?trim:cap,'ref-'+e.type,e.type==='eave'||e.type==='verge'?.105:.085);
 const k={mat,mesh,box,beam,poly,pane,sidePane,wall,wood,white,dark,stone,gray,concrete,trim,frame,glass};
 [roofRef17Facade,roofRef18Facade,roofRef19Facade,roofRef20Facade,roofRef21Facade][m.photoId-5](m,k);
 for(const id of ['rainG','rainP','rainF']){const el=document.getElementById(id);if(el)el.textContent='—';}rain.q=null;
}
function referenceRoofEdges(m){
 const groups=[],dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
 for(const e of m.photoGeometry.lines){const v=e.b.map((x,i)=>x-e.a[i]),l=Math.hypot(...v);if(l<1e-7)continue;let u=v.map(x=>x/l);if(u.find(x=>Math.abs(x)>1e-7)<0)u=u.map(x=>-x);const ta=dot(e.a,u),tb=dot(e.b,u),origin=e.a.map((x,i)=>x-ta*u[i]);let g=groups.find(g=>g.type===e.type&&Math.hypot(...g.u.map((x,i)=>x-u[i]))<1e-6&&Math.hypot(...g.origin.map((x,i)=>x-origin[i]))<1e-6);if(!g){g={type:e.type,u,origin,spans:[]};groups.push(g)}g.spans.push([Math.min(ta,tb),Math.max(ta,tb)]);}
 const all=[];for(const g of groups){const joined=[];for(const s of g.spans.sort((a,b)=>a[0]-b[0])){const last=joined.at(-1);if(last&&s[0]<=last[1]+1e-6)last[1]=Math.max(last[1],s[1]);else joined.push(s.slice())}const point=t=>g.origin.map((v,i)=>v+t*g.u[i]);for(const [lo,hi] of joined){const a=point(lo),b=point(hi);all.push({a,b,labels:[g.type+'Edge'],length:hi-lo,plan:Math.hypot(b[0]-a[0],b[2]-a[2])});}}
 const key=e=>[e.labels[0],...e.a.map(x=>Math.round(x*1e6)),...e.b.map(x=>Math.round(x*1e6))].join('|');all.sort((a,b)=>key(a).localeCompare(key(b)));
 const id=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};return all.map((e,i)=>({...e,id:id(i)}));
}
