const C=require('./photo-paint-core.js'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const w=400,h=200;
const make=(fn)=>{const d=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let rgb=fn(x,y),i=(y*w+x)*4;d.set([...rgb,255],i);}return d};
const pattern=(x,y)=>{let g=(x>=20&&x<380&&y>=40&&y<180)?185:75;if(y<40+x/9&&y>20+x/9)g=35;if(x>=90&&x<145&&y>=77&&y<145)g=30;if(x>=240&&x<300&&y>=77&&y<145)g=30;if(x>=173&&x<223&&y>=88&&y<180)g=45;return [g,g,g];};
const source=make(pattern),tone=make((x,y)=>pattern(x,y).map(v=>v*.7+35)),wrong=make((x,y)=>{const g=(Math.floor(x/30)+Math.floor(y/30))%2?235:20;return [g,g,g]}),flat=make(()=>[127,127,127]);
for(const [name,x,expected,action] of [['unchanged',source,'unchanged','paint'],['tone',tone,'review','paint'],['incorrect',wrong,'mismatch','paint'],['flat',flat,'review','paint'],['cleanup with edge removal',wrong,'review','clean']]){const r=C.screenImportedGeometry(source,x,w,h,{action});assert.equal(r.state,expected,name);console.log(name,r);}
assert.throws(()=>C.screenImportedGeometry(source,source,1,1));
