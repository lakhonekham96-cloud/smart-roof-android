function roofRef24(w,d,pitch,eave,K){
 const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,y=3.18;
 // Three distinct footprints, separated by two recesses in the front wall.
 // The side projection ridges are lower than the main ridge at ordinary spans.
 const centerW=.32*w,gap=Math.min(.30,w*.025),sideW=(w-centerW-2*gap)/2;
 const centerProjection=Math.min(d*.27,w*.29,2.7),sideProjection=centerProjection*.66;
 const mainEnd=z1-centerProjection,sideEnd=mainEnd+sideProjection;
 const cx0=-centerW/2,cx1=centerW/2,lx1=x0+sideW,rx0=x1-sideW;
 const overlap=Math.min(centerW*1.0,(mainEnd-z0)*.60);
 const centerLift=Math.min(.52,centerW*.18,Math.tan(pitch*Math.PI/180)*overlap*.48);
 const rects=[[x0,x1,z0,mainEnd,'main'],[x0,lx1,z0,sideEnd,'leftWing'],[cx0,cx1,mainEnd-overlap,z1,'porch',centerLift],[rx0,x1,z0,sideEnd,'rightWing']];
 // Visible upper envelope. The same polygon faces power the mesh, calculation,
 // 2D, section areas and edge lengths; buried overlap is clipped out.
 const g=K.hipUnionRaised(rects,pitch,y);
 const ex=Math.min(Math.max(eave,.035),sideW*.15),innerEx=Math.min(ex,gap*.16,.10),ez=Math.min(Math.max(eave,.035),centerProjection*.15,(mainEnd-z0)*.12);
 const F=mainEnd-ez,B=z0+ez,h=y-.14;
 // Wall blocks meet at the main front wall without overlap.
 const main={x0:x0+ex,x1:x1-ex,z0:B,z1:F,y:0,h};
 const left={x0:x0+ex,x1:lx1-innerEx,z0:F,z1:sideEnd-ez,y:0,h};
 const center={x0:cx0+innerEx,x1:cx1-innerEx,z0:F,z1:z1-ez,y:0,h};
 const right={x0:rx0+innerEx,x1:x1-ex,z0:F,z1:sideEnd-ez,y:0,h};
 g.blocks=[main,left,center,right];
 g.roofEave=y;g.meta={visualReferenceOnly:true,provisionalRoofGeometry:true,rects,mainEnd,sideEnd,centerProjection,sideProjection,sideW,centerW,gap,ex,innerEx,ez,z1,centerLift};
 return g;
}
