from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:160],s.count(a))
 s=s.replace(a,b,1)
# Distinct layer tabs preserve readable labels without changing any measured lines.
once("function renderRoofParts(m){", """let roofPartsDiagramMode='edges';
function chooseRoofPartsDiagram(mode){
 if(!['edges','faces'].includes(mode))return;roofPartsDiagramMode=mode;
 const svg=document.querySelector('#roofParts .rp-diagram');if(svg)svg.dataset.layer=mode;
 document.querySelectorAll('[data-rp-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rpLayer===mode)));
}
function placeRoofDiagramBadges(items){
 const placed=[],grid=[];
 for(let y=13;y<=187;y+=20)for(let x=13;x<=287;x+=20)grid.push([x,y]);
 return items.map(({anchor,dir=[1,0],normal=[0,1]})=>{
  const candidates=[];
  for(const d of [0,12,-12,24,-24,36,-36])for(const n of [12,-12,24,-24,36,-36,0])candidates.push([anchor[0]+d*dir[0]+n*normal[0],anchor[1]+d*dir[1]+n*normal[1]]);
  candidates.sort((a,b)=>Math.hypot(a[0]-anchor[0],a[1]-anchor[1])-Math.hypot(b[0]-anchor[0],b[1]-anchor[1]));
  const valid=p=>p[0]>=11&&p[0]<=289&&p[1]>=11&&p[1]<=189&&!placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<19);
  const nearest=grid.slice().sort((a,b)=>Math.hypot(a[0]-anchor[0],a[1]-anchor[1])-Math.hypot(b[0]-anchor[0],b[1]-anchor[1]));
  const pos=candidates.find(valid)||nearest.find(valid);
  if(!pos)return null;placed.push(pos);return pos;
 });
}
function renderRoofParts(m){""")
once("const scale=Math.min(260/(maxX-minX),108/(maxZ-minZ));\n const project=([x,z])=>[(150+(x-(minX+maxX)/2)*scale).toFixed(2),(74+(z-(minZ+maxZ)/2)*scale).toFixed(2)];","const scale=Math.min(244/(maxX-minX),142/(maxZ-minZ));\n const project=([x,z])=>[(150+(x-(minX+maxX)/2)*scale).toFixed(2),(100+(z-(minZ+maxZ)/2)*scale).toFixed(2)];")
a=s.index(' const placed=[];\n const redLines=marked.map(e=>{')
b=s.index(' const redTable=marked.length?',a)
s=s[:a]+""" const projectedEdges=marked.map(e=>{
  const a=project([e.a[0],e.a[2]]).map(Number),b=project([e.b[0],e.b[2]]).map(Number),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
  return {...e,a2:a,b2:b,anchor:[(a[0]+b[0])/2,(a[1]+b[1])/2],dir:[dx/l,dy/l],normal:[-dy/l,dx/l]};
 });
 const edgeBadges=placeRoofDiagramBadges(projectedEdges);
 const leaders=[],badges=[];
 const redLines=projectedEdges.map((e,i)=>{
  const {id,a2,b2,anchor}=e,pos=edgeBadges[i];
  const leader=pos&&Math.hypot(pos[0]-anchor[0],pos[1]-anchor[1])>9?'<line x1="'+anchor[0]+'" y1="'+anchor[1]+'" x2="'+pos[0]+'" y2="'+pos[1]+'" stroke="#b91c1c" stroke-opacity=".72" stroke-width=".6"/>':'';
  const badge=pos?'<g role="button" tabindex="0" data-rp-edge-badge="'+id+'" aria-label="ແກ້ '+id+' '+f(e.length)+' ມ." onclick="openRoofEdgeEdit(\\''+id+'\\')" onkeydown="if(event.key===\\'Enter\\'||event.key===\\' \\'){event.preventDefault();openRoofEdgeEdit(\\''+id+'\\')}"><circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="8" fill="#b91c1c" stroke="#fff" stroke-width=".8"/><text x="'+pos[0]+'" y="'+pos[1]+'" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="9" font-family="sans-serif" font-weight="bold">'+id+'</text></g>':'';
  leaders.push('<g data-edge-group="'+id+'">'+leader+'</g>');badges.push('<g data-edge-group="'+id+'">'+badge+'</g>');
  return '<g data-edge-group="'+id+'"><line data-marked-edge="'+id+'" x1="'+a2[0]+'" x2="'+b2[0]+'" y1="'+a2[1]+'" y2="'+b2[1]+'" stroke="#b91c1c" stroke-width="1.8" stroke-linecap="round"><title>'+id+' '+f(e.length)+' ມ.</title></line></g>';
 }).join('')+leaders.join('')+badges.join('');
"""+s[b:]
a=s.index(' const svg=\'<svg viewBox="0 0 300 148" aria-hidden="true" class="rp-diagram"')
b=s.index(' const waste=',a)
s=s[:a]+""" const polygons=rows.map((r,i)=>r.polys.map(p=>'<polygon fill="'+colors[i%colors.length]+'" stroke="'+colors[i%colors.length]+'" stroke-width=".35" stroke-linejoin="round" points="'+p.map(p=>project(p).join(',')).join(' ')+'"/>').join('')).join('');
 const faceAnchors=rows.map(r=>{
  const biggest=r.polys.reduce((big,p)=>{const a=polygonWeight(p);return a>big.a?{p,a}:big},{p:r.polys[0],a:0}).p;
  return {anchor:project(biggest.reduce((a,b)=>[a[0]+b[0]/biggest.length,a[1]+b[1]/biggest.length],[0,0])).map(Number)};
 });
 const facePositions=placeRoofDiagramBadges(faceAnchors);
 const faceLeaders=[];
 const faceBadges=facePositions.map((pos,i)=>{if(!pos)return '';const a=faceAnchors[i].anchor;
   if(Math.hypot(pos[0]-a[0],pos[1]-a[1])>9)faceLeaders.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+pos[0]+'" y2="'+pos[1]+'" stroke="#173649" stroke-width=".7"/>');
   return '<g data-rp-face-badge="'+(i+1)+'"><circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="8" fill="#fff" stroke="#173649" stroke-width=".6"/><text x="'+pos[0]+'" y="'+pos[1]+'" text-anchor="middle" dominant-baseline="central" fill="#153248" font-size="10" font-family="sans-serif" font-weight="bold">'+(i+1)+'</text></g>';
 }).join('');
 const svg='<div class="rp-diagram-tabs" role="group" aria-label="ແປນຫຼັງຄາ"><button type="button" data-rp-layer="edges" aria-pressed="'+(roofPartsDiagramMode==='edges')+'" onclick="chooseRoofPartsDiagram(\\'edges\\')">ເສັ້ນແດງ · A–Z</button><button type="button" data-rp-layer="faces" aria-pressed="'+(roofPartsDiagramMode==='faces')+'" onclick="chooseRoofPartsDiagram(\\'faces\\')">ຜືນຫຼັງຄາ · 1, 2…</button></div><svg viewBox="0 0 300 200" role="group" aria-label="ແຜນຫຼັງຄາ" data-layer="'+roofPartsDiagramMode+'" class="rp-diagram"><rect width="300" height="200" rx="12" fill="#eef5fa"/>'+polygons+'<g class="rp-edge-layer">'+redLines+'</g><g class="rp-face-layer">'+faceLeaders.join('')+faceBadges+'</g></svg>';
"""+s[b:]
once(' #roofParts .rp-diagram{display:block;width:min(100%,400px);height:auto;margin:8px auto}', ''' #roofParts .rp-diagram{display:block;width:min(100%,400px);height:auto;margin:8px auto}
 #roofParts .rp-diagram[data-layer="edges"] .rp-face-layer,#roofParts .rp-diagram[data-layer="faces"] .rp-edge-layer{display:none}
 #roofParts .rp-diagram-tabs{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0}
 #roofParts .rp-diagram-tabs button{padding:6px 10px;border:1px solid #b5cbd5;border-radius:9px;font-size:12px;min-height:44px;color:#254b5d;background:#fff}
 #roofParts .rp-diagram-tabs button[aria-pressed="true"]{color:#fff;background:#0f766e;border-color:#0f766e}
 #roofParts [data-rp-edge-badge]{cursor:pointer}
 #roofParts [data-rp-edge-badge]:focus circle{stroke:#182d44;stroke-width:2}''')
# Visual joint hardware only: cover exact shared non-collinear hip/ridge ends.
# Do not fill valleys, change counted lengths or modify roof faces.
once("function videoHipHouseThree(m,wire,colorObj,wallObj,woodObj){", '''function addVisualRoofCapJunctions(lines,mesh,material,width){
 const nodes=[];
 for(const e of lines){if(!['ridge','hip'].includes(e.type))continue;
  const v=e.b.map((x,i)=>x-e.a[i]),l=Math.hypot(...v);if(l<1e-6)continue;
  const u=v.map(x=>x/l);
  for(const [p,d] of [[e.a,u],[e.b,u.map(x=>-x)]]){let node=nodes.find(n=>Math.hypot(...n.p.map((x,i)=>x-p[i]))<1e-6);if(!node){node={p,directions:[]};nodes.push(node)}node.directions.push(d)}
 }
 for(const n of nodes){if(!n.directions.some((d,i)=>n.directions.slice(i+1).some(q=>Math.abs(d.reduce((v,x,j)=>v+x*q[j],0))<.998)))continue;
  const o=mesh(new THREE.SphereGeometry(width*.66,16,10),material,'roof-visual-cap-junction');o.position.set(...n.p);o.scale.y=.70;
 }
}
function videoHipHouseThree(m,wire,colorObj,wallObj,woodObj){''')
once(" for(const e of g.lines)beam(e.a,e.b,e.type==='valley'?dark:e.type==='eave'?fascia:gray,'video-hip-'+e.type,e.type==='eave'?.13:.11);"," for(const e of g.lines)beam(e.a,e.b,e.type==='valley'?dark:e.type==='eave'?fascia:gray,'video-hip-'+e.type,e.type==='eave'?.13:.11);\n if(!wire)addVisualRoofCapJunctions(g.lines,mesh,gray,.11);")
line=next(x for x in s.splitlines() if "for(const e of g.lines)beam(e.a,e.b,e.type==='valley'?(m.photoId===11?cap:dark)" in x)
once(line,line+"\n if(!wire)addVisualRoofCapJunctions(g.lines,mesh,cap,m.photoId===11?.145:m.photoId===10?.17:.085);")
p.write_text(s)
