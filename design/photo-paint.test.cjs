const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('./photo-paint-core');
const old=JSON.parse(fs.readFileSync(path.join(__dirname,'toa-smart-paint-snapshot.json')));
const data=old.map(r=>({brand:'TOA',colorCode:r.code,model:r.code+' — '+r.name,hex:r.hex}));
const colors=C.collectToa(data);assert.equal(colors.length,3627);
const q=C.parsePrompt('ສີຫຼັກ 60%: Lagoon Glaze N6412\nສີຮອງ 30%: Whale Grey N6410\nສີເສີມ 10%: Pure White AG1000',colors);
assert.deepEqual(q.palette.map(x=>[x.code,x.hex]),[['N6413','#E0E2E1'],['N6410','#686E6D'],['CUSTOM','#FFFFFF']]);assert.equal(q.warnings.length,2);
assert.throws(()=>C.parsePrompt('60% ABC999\n30% N6410\n10% #FFFFFF',colors));
const w=60,h=40,orig=new Uint8ClampedArray(w*h*4),labels=new Uint8Array(w*h);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;if(y<8){orig.set([86,151,226,255],j);}else if(y>30){orig.set([180,105,60,255],j);}else if(x<9||x>50){orig.set([38,119,52,255],j);}else if(x>=27&&x<=33){orig.set([20,24,28,255],j);}else{const s=110+Math.floor(y*3);orig.set([s,s,s,255],j);if(x<27)labels[y*w+x]=1;else labels[y*w+x]=2;}}
const before=orig.slice();const p=C.paintPixels(orig,labels,q.palette.map(x=>x.hex));let changed=0;
for(let i=0;i<labels.length;i++){const j=i*4;if(!labels[i])assert.deepEqual(p.data.slice(j,j+4),orig.slice(j,j+4));else if(p.data[j]!==orig[j])changed++;}
assert(changed>300);assert.deepEqual(orig,before);assert.equal(p.counts[2],0);
const auto=C.autoLabels(orig,w,h);for(let y=0;y<8;y++)for(let x=0;x<w;x++)assert.equal(auto[y*w+x],0);assert(auto.some(v=>v>0));const tap=C.fillConnected(orig,w,h,15,18,20);assert(tap&&tap[18*w+15]&&!tap[18*w+30]);
const blank=new Uint8Array(w*h);C.brush(blank,w,h,12,15,12,15,3,3);assert(blank[15*w+12]===3);C.brush(blank,w,h,12,15,12,15,3,0);assert(!blank[15*w+12]);
const clean=C.cleanRect(orig,w,h,14,16,21,22);assert(clean);const [x0,y0,x1,y1]=clean.rect;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=(y*w+x)*4;if(x<x0||x>=x1||y<y0||y>=y1)assert.deepEqual(clean.data.slice(j,j+4),orig.slice(j,j+4));}assert.deepEqual(orig,before);
assert.equal(C.cleanRect(orig,w,h,1,1,58,38),null);
if(process.argv[2]){const app=fs.readFileSync(process.argv[2],'utf8');for(const token of ['id="ppStudio"','id="ppAuto"','id="ppClean"','id="ppSaveBoard"','smartRoofPaintPngChunk','SmartRoofPhotoPaintCore','smartRoofPaintNativePhotoChunk'])assert(app.includes(token));}
console.log('PASS PHOTO_PAINT offline prompt code correction, zone masks, unselected pixels exact, shading, bounded obstacle removal and board hooks');
const edgeLabels=new Uint8Array(w*h);for(let yy=13;yy<22;yy++)for(let xx=13;xx<19;xx++)edgeLabels[yy*w+xx]=1;
const refined=C.refineEdges(orig,edgeLabels,w,h,3);assert(refined.added>0);assert.equal(refined.labels[18*w+30],0);const refinedPaint=C.paintPixels(orig,refined.labels,q.palette.map(x=>x.hex),w,h);for(let p=0;p<refined.labels.length;p++)if(!refined.labels[p])assert.deepEqual(refinedPaint.data.slice(p*4,p*4+4),orig.slice(p*4,p*4+4));
console.log('PASS PRECISION_EDGE_REFINE guided fringe recovery and exact unselected pixels');

const whiteSrc=new Uint8ClampedArray([100,100,100,255,100,100,100,255,100,100,100,255,100,100,100,255]);const whiteMask=new Uint8Array([0,3,3,3]);const white=C.paintPixels(whiteSrc,whiteMask,['#E0E2E1','#686E6D','#FFFFFF']);assert.equal(white.data[0],100);assert(white.data[4]>220,'neutral gray selected for white must be painted');
console.log('PASS WHITE_ACCENT neutral old paint recolored, outside untouched');

const estimate=C.measuredPaint([54,27,9],10,2,10,5,10,1,5);
assert.equal(estimate.totalArea,90);assert.deepEqual(estimate.rows.map(x=>x.packs),[3,2,1]);assert.equal(estimate.primer.packs,2);assert.throws(()=>C.measuredPaint([NaN,27,9],10,2,10,5,10,1,5));
console.log('PASS MEASURED_PAINT 3 independent areas, quantity, waste, pack roundup and primer');

const op=C.onlinePrompt(q.palette,true);assert(op.includes('N6413')&&op.includes('#E0E2E1')&&op.includes('roof sheets')&&op.includes('Remove only temporary objects'));assert(C.onlinePrompt(q.palette,false).includes('Keep all objects'));assert(C.onlineAspectOK(1440,709,1430,704));assert(!C.onlineAspectOK(1440,709,1024,1024));assert.throws(()=>C.onlinePrompt([],true));
console.log('PASS ONLINE_PAINT_HANDOFF verified palette prompt and aspect-ratio guard; no automatic upload');
const defaultCodePalette=C.resolvePaintCodes(['N6412','N6410','AG1000'],colors);
assert.deepEqual(defaultCodePalette.map(C.userPaintCode),['N6412','N6410','AG1000']);
assert.equal(defaultCodePalette[0].hex,'#B5BBB7');assert.equal(defaultCodePalette[2].hex,'#FFFFFF');assert.equal(defaultCodePalette[2].code,'CUSTOM');
assert.throws(()=>C.resolvePaintCodes(['N6412','fake','AG1000'],colors));assert.equal(C.resolvePaintCodes(['N6412','N6410','#123456'],colors)[2].hex,'#123456');
const generated=C.onlineEditPrompt(defaultCodePalette,'paint',false,'',1440,709);assert(generated.includes('ສີຫຼັກ (60%)')&&generated.includes('ລະຫັດ N6412')&&generated.includes('AG1000')&&generated.includes('#B5BBB7')&&generated.includes('1440:709')&&generated.includes('manufacturer HEX not verified'));
const cleanPrompt=C.onlineEditPrompt(defaultCodePalette,'clean',false,'remove only the car',1440,709);assert(cleanPrompt.includes('Do not paint')&&cleanPrompt.includes('remove only the car')&&!cleanPrompt.includes('Main paint:'));
assert.equal(C.chooseOnlineProvider('auto',null),'gemini');assert.equal(C.chooseOnlineProvider('auto','gemini'),'chatgpt');assert.equal(C.chooseOnlineProvider('auto','chatgpt'),'gemini');assert.equal(C.chooseOnlineProvider('gemini','gemini'),'gemini');assert.equal(C.chooseOnlineProvider('chatgpt','chatgpt'),'chatgpt');assert.throws(()=>C.chooseOnlineProvider('evil','gemini'));
assert.equal(C.onlineProviders.chatgpt.url,'https://chatgpt.com/');assert.equal(C.onlineProviders.gemini.path,'/paint-online-gemini');
console.log('PASS DUAL_AI_PROMPT_TEMPLATE exact three codes, user template, clean separate, fixed providers, auto alternation');
const allowed=new Uint8Array(w*h),lock=new Uint8Array(w*h),ap=new Uint8Array(w*h),trim=new Uint8Array(w*h),overpaint=new Uint8Array(w*h);
for(let y=10;y<30;y++)for(let x=10;x<50;x++)allowed[y*w+x]=1;
for(let y=13;y<25;y++)for(let x=27;x<=33;x++)lock[y*w+x]=1;
for(let y=10;y<13;y++)for(let x=15;x<25;x++)ap[y*w+x]=1;
for(let x=12;x<40;x++)trim[9*w+x]=1;
C.brush(overpaint,w,h,30,15,30,0,8,1);overpaint.set(labels);C.brush(overpaint,w,h,30,18,30,0,9,1);overpaint[9*w+12]=3;overpaint[9*w+13]=2;overpaint[14*w+29]=3;trim[14*w+29]=1;
const safe=C.constrainLabels(overpaint,allowed,ap,lock,trim),safePaint=C.paintPixels(orig,safe,q.palette.map(x=>x.hex),w,h);
let safeChanged=0;
for(let i=0;i<safe.length;i++){const permit=(allowed[i]||trim[i]&&overpaint[i]===3)&&!ap[i]&&!lock[i];if(!permit){assert.equal(safe[i],0);assert.deepEqual(safePaint.data.slice(i*4,i*4+4),orig.slice(i*4,i*4+4));}else if(safePaint.data.slice(i*4,i*4+3).some((v,k)=>v!==orig[i*4+k]))safeChanged++;}
assert(safeChanged>200);assert.equal(safe[9*w+12],3);assert.equal(safe[9*w+13],0);assert.equal(safe[14*w+29],0);
assert.equal(C.constrainLabels(overpaint,null,null,null,null).some(Boolean),false);
assert.throws(()=>C.constrainLabels(overpaint,new Uint8Array(3)));
assert(C.maskIntersects(overpaint,lock,ap));assert(!C.maskIntersects(trim,null,null));
console.log('PASS PROTECTED_PAINT_FINAL_LOCK all unapproved, aperture and locked RGBA pixels exact; role-3 trim only, no unbounded paint');
