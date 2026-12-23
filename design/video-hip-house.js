// Reference-video exterior only. Lower plan image intentionally excluded.
// All surfaces are original procedural geometry, with no video pixels shipped.
let videoHipReference=true;
// Reference slate: staggered flat courses with visible horizontal laps.
function videoHipSlateTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#41434b';x.fillRect(0,0,256,256);
 for(let row=0;row<4;row++){
  const y=row*64,offset=(row%2)*32;
  for(let j=-1;j<5;j++){const left=j*64+offset,grad=x.createLinearGradient(left,y,left,y+64);grad.addColorStop(0,'#575a65');grad.addColorStop(.12,'#494b56');grad.addColorStop(.84,'#43454f');grad.addColorStop(.96,'#363842');grad.addColorStop(1,'#252832');x.fillStyle=grad;x.fillRect(left,y,64,64);x.fillStyle='#30323c';x.fillRect(left,y,1,61);}
  x.fillStyle='#252733';x.fillRect(0,y+61,256,3);x.fillStyle='#626570';x.fillRect(0,y,256,1);
 }
 const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
 return {map,bumpMap:null};
}
// Procedural glazing and stacked-stone patterns, not source video pixels.
function videoHipFacadeTexture(kind){
 const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');
 if(kind==='glass'){
  const grad=x.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#74848a');grad.addColorStop(.28,'#bab5a1');grad.addColorStop(.55,'#947953');grad.addColorStop(1,'#51463b');x.fillStyle=grad;x.fillRect(0,0,256,512);
  for(let j=0;j<13;j++){const xx=j*22;x.fillStyle=j%2?'#c8af83aa':'#81765e55';x.fillRect(xx,70,12,442);}
  x.fillStyle='#dce7ec44';x.beginPath();x.moveTo(0,24);x.lineTo(256,0);x.lineTo(256,86);x.lineTo(0,154);x.fill();
  x.fillStyle='#ffffff22';x.fillRect(35,0,7,512);
 }else{
  x.fillStyle='#3c3e41';x.fillRect(0,0,256,512);
  let seed=41;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let r=0;r<32;r++){const dy=r*16;let i=r%2?-36:0;while(i<256){const w=25+Math.floor(rand()*46),k=50+Math.floor(rand()*43);x.fillStyle='rgb('+k+','+(k+1)+','+(k+3)+')';x.fillRect(i+1,dy+1,w-2,14);x.fillStyle='#a8a8a422';x.fillRect(i+2,dy+1,w-4,1);x.fillStyle='#13141755';x.fillRect(i+2,dy+13,w-4,2);i+=w;}}
 }
 const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;map.anisotropy=4;return map;
}
function videoHipHouseThree(m,wire,colorObj,wallObj,woodObj){
 const g=m.photoGeometry,T=THREE,reference=videoHipReference;
 const mat=(c,extra={})=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.78,side:T.DoubleSide,wireframe:wire,fog:false,...extra});
 const white=mat(reference?'#eeebe4':wallObj.hex),gray=mat('#55575a'),fascia=mat('#36383c'),dark=mat('#303237'),black=mat('#191b1e'),concrete=mat('#9c9fa2'),light=mat('#e6e3dc'),stone=mat('#555557'),lamp=mat('#e6b268',{emissive:new T.Color('#f2b65b').convertSRGBToLinear(),emissiveIntensity:.55}),glass=mat(wire?'#524b39':'#d4d2cb',{map:wire?null:videoHipFacadeTexture('glass'),metalness:.18,roughness:.19,emissive:new T.Color('#c4aa75').convertSRGBToLinear(),emissiveIntensity:.09});
 const shera=!wire&&roofCladdingChoice!=='original';
 const stoneSurface=shera?mat('#66676b',roofCladdingMaps(roofCladdingChoice==='matched'?[78,79,83]:null)):wire?stone:mat('#d8d8db',{map:videoHipFacadeTexture('stone'),roughness:.92});
 const trim=shera?roofCladdingTrim(roofCladdingChoice==='matched'?[231,228,222]:null):light;
 const color=reference?{...colorObj,hex:'#414450',dark:'#242631',light:'#6b6c78'}:colorObj,tex=wire?{}:reference?videoHipSlateTexture():createRoofTileTextures(color);
 const roof=mat(wire?color.hex:reference?'#d0d0d4':'#fff',{map:tex.map||null,bumpMap:tex.bumpMap||null,bumpScale:.027,roughness:.74});
 function mesh(geometry,material,name){const o=new T.Mesh(geometry,material);o.name=name;o.castShadow=o.receiveShadow=true;houseGroup.add(o);return o}
 function box(x,y,z,w,h,d,material,name){if(Math.min(w,h,d)<=.0001)return;const o=mesh(new T.BoxGeometry(w,h,d),material,name);o.position.set(x,y,z);return o;}
 function beam(a,b,material,name,width=.11){const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u);if(delta.length()<1e-6)return;const o=mesh(new T.BoxGeometry(width,delta.length(),width),material,name);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())}
 function poly(points,material,name,uv=false){const order=[];for(let i=1;i+1<points.length;i++)order.push(0,i,i+1);const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(order.flatMap(i=>points[i]),3));
  if(uv){const a=new T.Vector3(...points[0]),N=new T.Vector3();for(let k=1;k+1<points.length;k++){const b=new T.Vector3(...points[k]).sub(a),c=new T.Vector3(...points[k+1]).sub(a);N.add(b.cross(c));}N.normalize();if(N.y<0)N.negate();const u=new T.Vector3(N.z,0,-N.x).normalize(),v=N.clone().cross(u).normalize();if(v.y<0)v.negate();const cw=state.tileSystem==='cpac'?1.2:.9,cl=state.tileSystem==='cpac'?4*state.cpacSpacing/100:state.twinSize/100-.2;geo.setAttribute('uv',new T.Float32BufferAttribute(order.flatMap(i=>{const D=new T.Vector3(...points[i]);return [D.dot(u)/cw,D.dot(v)/cl]}),2));}
  geo.computeVertexNormals();return mesh(geo,material,name);
 }
 g.faces.forEach((f,i)=>poly(f,roof,'photo-roof-face-'+i,true));
 for(const e of g.lines)beam(e.a,e.b,e.type==='valley'?dark:e.type==='eave'?fascia:gray,'video-hip-'+e.type,e.type==='eave'?.13:.11);
 const A=g.blocks[0],B=g.blocks[1],W=A.x1-A.x0,D=A.z1-A.z0,split=B.x0,front=A.z1,end=B.z1,pl=.44,top=g.roofEave-.11,height=top-pl,min=Math.min;
 const slab=(a,b,c,d,y,h,mat,name)=>box((a+b)/2,y,(c+d)/2,b-a,h,d-c,mat,name);
 // Raised foundation and white lower walls; right bedroom projection and
 // stepped front terrace follow the observed exterior.
 slab(A.x0,A.x1,A.z0,A.z1,pl/2,pl,dark,'video-hip-foundation');
 slab(B.x0,B.x1,B.z0,B.z1,pl/2,pl,dark,'video-hip-foundation');
 slab(A.x0,A.x1,A.z0,A.z1,pl+height/2,height,white,'video-hip-main-wall');
 slab(B.x0,B.x1,B.z0,B.z1,pl+height/2,height,white,'video-hip-wing-wall');
 const leftSpan=split-A.x0,rightSpan=B.x1-B.x0,porchEnd=g.projection.end-Math.min(m.E*.45,.20),leftDeckEnd=m.totalZ/2+.10,porchPort=Math.max(A.x0,g.projection.port+.06);
 slab(A.x0,split,front,leftDeckEnd,pl/2,pl,dark,'video-hip-left-veranda');
 slab(porchPort,split,leftDeckEnd,porchEnd,pl/2,pl,dark,'video-hip-center-veranda');
 slab(A.x0,split,front,leftDeckEnd,pl+.018,.036,concrete,'video-hip-left-deck');
 slab(porchPort,split,leftDeckEnd,porchEnd,pl+.018,.036,concrete,'video-hip-center-deck');
 // Continuous white soffit closes the previously open space above porch
 // columns. Stay inside the modeled roof footprint and below its eave.
 const ceilingTop=g.roofEave-.028,ceilingBottom=ceilingTop-.105,ceilY=(ceilingTop+ceilingBottom)/2;
 const leftCeilingEnd=Math.min(leftDeckEnd,m.totalZ/2-.035),centerCeilingEnd=Math.min(porchEnd,g.projection.end-.025),centerCeilingStart=leftCeilingEnd;
 slab(A.x0,split,front,leftCeilingEnd,ceilY,.105,light,'video-hip-veranda-soffit');
 slab(porchPort,split,centerCeilingStart,centerCeilingEnd,ceilY,.105,light,'video-hip-porch-soffit');
 // Dark fascia below the roof lip, white continuous front beam below soffit.
 for(const [a,b,z] of [[A.x0,porchPort,leftCeilingEnd],[porchPort,split,centerCeilingEnd]]){
  box((a+b)/2,ceilingBottom-.045,z-.08,b-a,.105,.15,white,'video-hip-continuous-beam');
  box((a+b)/2,ceilingTop-.03,z,b-a,.07,.07,fascia,'video-hip-fascia-band');
 }
 for(const x of [porchPort+(split-porchPort)*.22,porchPort+(split-porchPort)*.76])box(x,ceilingBottom-.012,(front+centerCeilingEnd)/2,.12,.025,.12,lamp,'video-hip-recessed-light');

 for(const [a,b,c,d] of [[A.x0,A.x1,A.z0,A.z1],[B.x0,B.x1,B.z0,B.z1]]){
  box((a+b)/2,pl+.02,c-.018,b-a,.065,.065,trim,'video-hip-skirt');box((a+b)/2,pl+.02,d+.018,b-a,.065,.065,trim,'video-hip-skirt');
  for(const q of [a,b])box(q,pl+.02,(c+d)/2,.065,.065,d-c,trim,'video-hip-skirt');
  box((a+b)/2,top-.045,d+.013,b-a,.08,.065,light,'video-hip-white-soffit');
 }
 function pane(x,z,y,w,h,n=1){
  box(x,y,z+.023,w+.12,h+.12,.065,trim,'video-hip-window-casing');box(x,y,z+.063,w,h,.058,black,'video-hip-window-frame');
  for(let k=0;k<n;k++)box(x+w*((k+.5)/n-.5),y,z+.105,Math.max(.02,w/n-.07),h-.07,.026,glass,'video-hip-window-glass');
  box(x,y-h/2-.06,z+.063,w+.14,.054,.14,light,h>1.85?'video-hip-door-threshold':'video-hip-sill');
  if(h>1.85&&w>.40){for(const side of [-1,1])box(x+side*Math.min(w*.12,.12),y-.10,z+.145,.031,.22,.035,black,'video-hip-door-handle');}
 }
 function sidePane(x,z,y,w,h,sgn,n=1){box(x+sgn*.025,y,z,.066,h+.10,w+.10,trim,'video-hip-side-casing');box(x+sgn*.066,y,z,.057,h,w,black,'video-hip-side-frame');for(let k=0;k<n;k++)box(x+sgn*.106,y,z+w*((k+.5)/n-.5),.027,h-.08,Math.max(.02,w/n-.055),glass,'video-hip-side-glass');}
 function sconce(x,z,y){box(x,y,z,.105,.22,.065,black,'video-hip-sconce');for(const q of [-1,1])box(x,y+q*.065,z+.042,.092,.035,.025,lamp,'video-hip-warm-light');}
 function frontStone(x,z,w,h,base=pl){box(x,base+h/2,z,w,h,.07,stoneSurface,'video-hip-stone-panel');for(const s of [-1,1])box(x+s*(w/2+.02),base+h/2,z+.035,.055,h+.015,.065,trim,'video-hip-white-batten');sconce(x,z+.096,base+h*.61);}
 // Glass room on left, main sliding door in center, adjacent facade window.
 const leftX=A.x0+leftSpan*.22,entryX=A.x0+leftSpan*.53,rightX=A.x0+leftSpan*.84,doorH=min(2.12,height-.25);
 pane(leftX,front,pl+doorH/2,leftSpan*.25,doorH,3);
 pane(entryX,front,pl+doorH/2,leftSpan*.27,doorH,2);
 pane(rightX,front,pl+1.38,leftSpan*.17,min(1.42,height-.45),2);
 const wingX=(B.x0+B.x1)/2;
 frontStone(wingX,end+.019,rightSpan*.26,height-.02);
 for(const x of [B.x0+rightSpan*.18,B.x0+rightSpan*.82])pane(x,end,pl+1.37,rightSpan*.14,min(1.60,height-.46),1);
 for(const [sx,sgn,c,d,n] of [[A.x0,-1,A.z0,front,2],[B.x1,1,A.z0,end,4]])for(let i=0;i<n;i++){const zz=c+(d-c)*(i+1)/(n+1);sidePane(sx,zz,pl+1.42,min(.86,(d-c)/(n+1)*.53),min(1.30,height-.46),sgn,sgn===-1?2:1);}
 for(const x of [A.x0+W*.20,A.x0+W*.43,A.x0+W*.70,A.x0+W*.88]){
  const w=min(.9,W*.12);box(x,pl+1.4,A.z0-.024,w+.1,1.25,.07,trim,'video-hip-rear-casing');box(x,pl+1.4,A.z0-.075,w,1.15,.06,black,'video-hip-rear-frame');box(x,pl+1.4,A.z0-.113,w-.06,1.07,.025,glass,'video-hip-rear-window');
 }
 // White-capped square columns with gray inserts and warm wall lamps.
 function column(x,z){const q=min(.34,leftSpan*.095),base=pl+.036,finish=ceilingBottom+.012,h=finish-base;const shaft=box(x,base+h/2,z,q,h,q,gray,'video-hip-column');shaft.userData.porchCeilingBottom=ceilingBottom;for(const yy of [base+.105,finish-.095])box(x,yy,z,q+.075,.19,q+.075,light,'video-hip-column-cap');for(let i=1;i<5;i++)box(x,base+h*i/5,z,q+.012,.022,q+.012,trim,'video-hip-column-band');sconce(x,z+q/2+.055,base+h*.60);}
 const entryW=leftSpan*.29,rail0=entryX-entryW/2,rail1=entryX+entryW/2,cZ=porchEnd-.22;
 column(Math.min(porchPort-.035,Math.max(A.x0+.16,-m.totalX/2+.23)),leftCeilingEnd-.20);
 for(const x of [Math.max(porchPort+.13,rail0),Math.min(split-.13,rail1)])column(x,cZ);
 const rail=(a,b,z)=>{const width=b-a;if(width<.13)return;for(const h of [.17,.69,.84])box((a+b)/2,pl+h,z,width,.044,.045,black,'video-hip-railing');const n=Math.min(15,Math.max(2,Math.ceil(width/.20)));for(let i=0;i<=n;i++)box(a+width*i/n,pl+.49,z,.035,.71,.035,black,'video-hip-baluster');};
 rail(A.x0+.2,Math.min(porchPort+.04,rail0-.11),leftDeckEnd-.10);rail(porchPort+.1,rail0-.13,cZ);rail(Math.max(porchPort+.1,rail1+.13),split-.09,cZ);
 if(cZ>leftDeckEnd+.18){const z=(cZ+leftDeckEnd)/2,dist=cZ-leftDeckEnd;for(const h of [.17,.69,.84])box(porchPort+.05,pl+h,z,.045,.044,dist,black,'video-hip-side-rail');for(let j=0;j<=4;j++)box(porchPort+.05,pl+.49,leftDeckEnd+dist*j/4,.035,.71,.035,black,'video-hip-side-baluster');}
 for(const z of [leftDeckEnd,porchEnd])box(split-.04,pl+.05,z,.07,.07,.07,trim,'video-hip-terrace-edge');
 // Central gray stairs and white side cheeks, with actual modeled rise.
 for(let i=0;i<4;i++){const h=pl*(4-i)/4;box(entryX,h/2,porchEnd+.13+i*.25,entryW+.06*i,h,.32,concrete,'video-hip-stair');box(entryX,h+.009,porchEnd+.28+i*.25,entryW+.06*i,.018,.038,light,'video-hip-step-nosing');for(const sign of [-1,1])box(entryX+sign*(entryW/2+.095),h/2,porchEnd+.13+i*.25,.10,h+.025,.32,light,'video-hip-stair-cheek');}
 if(shera)applyRoofTrimUV(houseGroup,trim);
 for(const id of ['rainG','rainP','rainF']){const el=document.getElementById(id);if(el)el.textContent='—'}rain.q=null;
}
