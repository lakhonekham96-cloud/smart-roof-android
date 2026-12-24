// Original procedural approximation of reference 19: one broad hipped roof,
// deep front veranda, four cream-banded piers, dark ironwork and stone.
function roofRef19(w,d,pitch,eave,K){
 const Y=3.55,ox=Math.min(eave,w*.12),oz=Math.min(eave,d*.12);
 const L=-w/2+ox,R=w/2-ox,B=-d/2+oz,F=d/2-oz;
 // Single measured tile envelope, including the covered veranda.
 const deckDepth=F-B,veranda=Math.min(2.05,deckDepth*.30);
 const frontWall=F-veranda,bodyRight=R-(R-L)*.14;
 const g=K.hipUnion([[-w/2,w/2,-d/2,d/2,'main']],pitch,Y);
 g.roofEave=Y;
 g.blocks=[{x0:L,x1:bodyRight,z0:B,z1:frontWall,y:0,h:Y-.075}];
 g.walls=[];
 g.meta={left:L,right:R,back:B,front:F,frontWall,bodyRight,baseH:.46};
 return g;
}

function roofRef19Facade(m,k){
 const g=m.photoGeometry,q=g.meta,Y=g.roofEave;
 const {left:L,right:R,back:B,front:F,frontWall:Z,bodyRight:BR,baseH:P}=q;
 const W=R-L,D=F-B,V=F-Z,C=BR-L,H=Y-P-.10;
 const taupe=k.mat('#8b7973'),sand=k.mat('#d9b58d'),seam=k.mat('#9a8171'),
  iron=k.mat('#181719'),white=k.white,board=k.wood,plaster=k.wall,stone=k.stone,
  glass=k.mat('#626b70',{roughness:.2,metalness:.2}),warm=k.mat('#f2dcb7');
 const box=k.box;
 const slab=(a,b,c,d,y,h,mat,name)=>box((a+b)/2,y,(c+d)/2,b-a,h,d-c,mat,name);
 const pier=Math.min(.38,W*.062,V*.24),rail=Math.min(.035,W*.014,V*.027);
 const edge=Math.min(.045,W*.012,V*.02),columnZ=F-pier*.75;
 const detail=Math.min(.08,W*.025,V*.055);
 // The rightmost veranda bay stays open, and the enclosed white volume
 // remains recessed behind the full-width roof and front veranda.
 slab(L,R,B,F,P/2,P,taupe,'ref19-raised-taupe-foundation');
 slab(L,R,B,F,P+.025,.05,white,'ref19-white-plinth-coping');
 slab(L,BR,B,Z,P+H/2,H,plaster,'ref19-enclosed-white-volume');
 slab(L,R,Z,F,Y-.105,.11,white,'ref19-veranda-soffit');
 slab(BR,R,B,Z,Y-.105,.11,white,'ref19-right-open-soffit');
 box((L+R)/2,Y-.18,columnZ,W,.16,pier*1.1,white,'ref19-veranda-white-fascia');
 box(R-pier*.55,Y-.18,(B+F)/2,pier*1.25,.16,D,white,'ref19-right-fascia');
 // The picture has four cream-banded front piers and a plain taupe right
 // corner. Proportions are based on the visible elevation, not measurements.
 const xs=[.023,.315,.60,.84,.977].map(a=>L+W*a);
 function pillar(x,z,banded,name){
  const p=pier,top=Y-.22,body=top-(P+.60),lower=.60,cap=.35;
  box(x,P+lower/2,z,p,lower,p,taupe,name+'-taupe-base');
  box(x,P+lower+.035,z,p*1.13,.07,p*1.13,white,name+'-base-trim');
  box(x,P+lower+.07+(body-.07-cap)/2,z,p,body-.07-cap,p,banded?sand:taupe,name+'-shaft');
  box(x,top-cap/2,z,p,cap,p,banded?white:taupe,name+'-upper-cap');
  box(x,top-.02,z,p*1.08,.08,p*1.08,white,name+'-cap-trim');
  if(banded){
   const n=8;for(let i=1;i<n;i++){let y=P+lower+.07+(body-.07-cap)*i/n;
    box(x,y,z,p*1.014,.013,p*1.014,seam,name+'-horizontal-join');
   }
   box(x,P+lower+body*.48,z+p/2+.015,p*.27,.21,.034,iron,name+'-sconce');
   box(x,P+lower+body*.48,z+p/2+.038,p*.19,.13,.024,warm,name+'-sconce-light');
  }
 }
 xs.forEach((x,i)=>pillar(x,columnZ,i<4,'ref19-front-column-'+i));
 for(const [i,z] of [B+pier*.65,B+(F-B)*.48].entries())pillar(R-pier*.65,z,false,'ref19-right-return-column-'+i);
 // Black rectangular frieze grille beneath the porch fascia.
 const gy=Y-.48,gh=.37;
 function grid(a,b,z,name){
  const span=b-a;if(span<=rail*3)return;
  for(const dy of [-gh/2,0,gh/2])box((a+b)/2,gy+dy,z,span,rail*1.3,rail,iron,name+'-horizontal');
  for(const f of [0,.34,.68,1]){
   box(a+span*f,gy,z,rail*1.4,gh,rail,iron,name+'-vertical');
   if(f<1)box(a+span*f+rail*2.7,gy,z,rail*.75,gh,rail,iron,name+'-double');
  }
 }
 for(let i=0;i<xs.length-1;i++)grid(xs[i]+pier*.54,xs[i+1]-pier*.54,columnZ,'ref19-black-frieze-'+i);
 const sideX=R-pier*.66;
 for(const [a,b] of [[B+pier,Z],[Z,columnZ-pier*.54]]){
  if(b<=a)continue;
  for(const dy of [-gh/2,0,gh/2])box(sideX,gy+dy,(a+b)/2,rail*1.3,rail*1.2,b-a,iron,'ref19-right-frieze');
  for(const f of [0,.33,.67,1])box(sideX,gy,a+(b-a)*f,rail,gh,rail*1.5,iron,'ref19-right-frieze-post');
 }
 // Rear wall of veranda with two charcoal textured stone feature panels,
 // tall narrow windows, and a paired honey-timber main door.
 const fx=f=>L+C*f, facadeZ=Z+.01,winH=Math.min(1.93,H*.76),winY=P+1.32,winW=Math.min(C*.11,.82);
 const panelH=H*.90;
 for(const [f,s] of [[.245,.16],[.755,.105],[.93,.068]]){
  box(fx(f),P+panelH/2,facadeZ+.018,C*s,panelH,detail,stone,'ref19-charcoal-stone-panel');
  box(fx(f),P+panelH*.67,facadeZ+detail*.55,.065,.15,.025,warm,'ref19-wall-lamp');
 }
 function framedWin(x,z,y,w,h,div=2){
  const frame=Math.min(.042,w*.12),dp=Math.min(.05,detail);
  box(x,y,z+dp/2,w+frame*2,h+frame*2,dp,iron,'ref19-black-window-frame');
  box(x,y,z+dp+.012,w,h,.024,glass,'ref19-window-glass');
  for(let i=1;i<div;i++)box(x-w/2+i*w/div,y,z+dp+.031,frame*.65,h,.025,iron,'ref19-window-mullion');
  box(x,y,z+dp+.031,w,frame*.7,.025,iron,'ref19-window-crossbar');
 }
 for(const f of [.10,.36,.84])framedWin(fx(f),facadeZ+detail,winY,winW,winH,2);
 // Slim dark decorative screen, independent of the glazed opening.
 for(let i=0;i<7;i++)box(fx(.164+i*.010),P+H*.48,facadeZ+detail*1.1,Math.min(.033,C*.008),H*.92,.05,iron,'ref19-entry-vertical-screen');
 const doorX=fx(.58),doorW=C*.225,doorH=Math.min(2.08,H*.79),doorY=P+doorH/2;
 const leafW=doorW/2-.015,dFrame=Math.min(.10,doorW*.12);
 box(doorX,doorY,facadeZ+.04,doorW+dFrame*2,doorH+dFrame,.07,board,'ref19-wood-entry-surround');
 for(const side of [-1,1]){
  const x=doorX+side*doorW*.25;
  box(x,doorY,facadeZ+.085,leafW,doorH,.055,board,'ref19-paired-wood-door');
  box(x,doorY+.06,facadeZ+.12,leafW*.46,doorH*.65,.03,glass,'ref19-door-tall-inset-glass');
  for(const f of [-.38,.38])box(x+leafW*f,doorY,facadeZ+.14,Math.min(.025,leafW*.06),doorH*.87,.022,seam,'ref19-door-vertical-groove');
  box(x-side*leafW*.39,doorY+.02,facadeZ+.152,.022,.30,.04,warm,'ref19-door-handle');
 }
 const transY=P+doorH+.16;
 box(doorX,transY,facadeZ+.045,doorW+dFrame*2,.22,.06,board,'ref19-wood-lintel');
 if(C>2.5){
  k.sidePane(L,(B+Z)/2,P+1.4,Math.min(.95,(Z-B)*.28),1.1,-1,2);
  k.sidePane(BR,(B+Z)/2,P+1.4,Math.min(.90,(Z-B)*.28),1.1,1,2);
 }
 // Terrace railing: horizontal bars and repeating narrow rectangular
 // infill. Centre section reads as a gate aligned with the paired door.
 function railing(a,b,z){
  const span=b-a;if(span<rail*2)return;
  for(const y of [P+.12,P+.34,P+.55,P+.76,P+.87])box((a+b)/2,y,z,span,rail*1.18,rail*1.2,iron,'ref19-front-rail-horizontal');
  const n=Math.min(7,Math.max(1,Math.ceil(span/.54)));
  for(let i=0;i<=n;i++)box(a+span*i/n,P+.47,z,rail,.80,rail,iron,'ref19-front-rail-post');
 }
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i]+pier*.56,b=xs[i+1]-pier*.56;
  railing(a,b,columnZ+.01);
 }
 const rz0=B+pier,rz1=columnZ-pier*.55;
 if(rz1>rz0){
  for(const y of [P+.15,P+.36,P+.57,P+.78,P+.89])box(sideX,y,(rz0+rz1)/2,rail*1.2,rail*1.2,rz1-rz0,iron,'ref19-right-rail-horizontal');
  const n=Math.min(12,Math.max(2,Math.ceil((rz1-rz0)/.45)));
  for(let i=0;i<=n;i++)box(sideX,P+.49,rz0+(rz1-rz0)*i/n,rail,.82,rail,iron,'ref19-right-rail-post');
 }
 // Low step below the timber doorway; no separate roof or tile counting.
 const stepW=Math.min(C*.23,1.75),stepD=Math.min(V*.20,.27);
 box(doorX,P*.22,F+stepD*.46,stepW,P*.44,stepD,k.concrete,'ref19-low-entry-step');
 // A simple seat in the right porch bay, kept within the slab.
 if(W>=4 && V>=.9){
  const sw=Math.min(.90,(R-BR)*.68),sd=Math.min(.35,V*.25),sx=BR+(R-BR)/2,sz=Z+V*.45;
  box(sx,P+.42,sz,sw,.055,sd,board,'ref19-porch-seat');
  for(const s of [-1,1])box(sx+s*sw*.37,P+.21,sz,.055,.42,sd*.68,iron,'ref19-porch-seat-leg');
 }
}
