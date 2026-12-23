const assert=require('node:assert/strict'),vm=require('node:vm');
module.exports=function checkQuote(app){
 const start=app.lastIndexOf("  const key='smartroof.sales.profile.v1';",app.indexOf('const quoteCssFont='));
 const end=app.indexOf('  function init(){',start);
 assert(start>=0&&end>start);
 const ctx={module:{exports:{}}};
 vm.runInNewContext('(()=>{'+app.slice(start,end)+'})()',ctx);
 const {quoteTotals,quoteHtml,quoteToday,boqMaterialKind}=ctx.module.exports;
 assert.equal(quoteToday(new Date('2026-12-23T18:00:00Z')),'2026-12-24');
 assert.equal(quoteTotals([{qty:3,unitPrice:20.01},{qty:2,unitPrice:5.12}],10,1.25,'THB').total,64.49);
 assert.equal(quoteTotals([{qty:1,unitPrice:1.005}],0,0,'THB').total,1.01);
 assert.equal(quoteTotals([{qty:2.5,unitPrice:12.35}],0,0,'THB').total,30.88);
 assert.equal(quoteTotals([{qty:2,unitPrice:1000}],5,100,'LAK').total,2000);
 assert.throws(()=>quoteTotals([{qty:1,unitPrice:-1}],0,0,'LAK'));
 assert.throws(()=>quoteTotals([{qty:1,unitPrice:100}],101,0,'LAK'));
 const p={company:'Demo',bank:'PRIVATE BANK',accountNo:'1234'};
 const m={date:'2026-12-23',reference:'Q-001',reviewed:true,customer:'<b>demo</b>'};
 const missing=quoteHtml(p,quoteTotals([{qty:1,unitPrice:0,key:'rain_gutterStock'}],0,0,'LAK'),'LAK',m);
 assert(missing.includes('TOTAL INCOMPLETE')&&missing.includes('DRAFT')&&!missing.includes('PRIVATE BANK'));
 assert(!missing.includes('data-symbol=')&&!missing.includes('<img')&&missing.includes('&lt;b&gt;demo&lt;/b&gt;'));
 const complete=quoteHtml(p,quoteTotals([{qty:2,unitPrice:1000,key:'cpacScrew'}],5,100,'LAK'),'LAK',m);
 assert(!complete.includes('TOTAL INCOMPLETE')&&!complete.includes('DRAFT')&&complete.includes('PRIVATE BANK')&&!complete.includes('data-symbol=')&&!complete.includes('<img'));
 const expired=quoteHtml(p,quoteTotals([{qty:1,unitPrice:100}],0,0,'LAK'),'LAK',{...m,validUntil:'2026-12-22'});
 assert(expired.includes('DRAFT')&&!expired.includes('PRIVATE BANK'));
 assert(complete.includes('data:font/ttf;base64,')&&complete.includes('size:A4 portrait')&&!complete.includes('<img'));
 const keys=['cpacMain','cpacRidge','cpacHip','cpacBarge','cpacApex','twinMain150','refboq_twin120_1_v7','refboq_twin150_2_v7','rain_gutterStock','rain_pipeStock','rain_elbow','rain_outlet','rain_cap','rain_clamp','rain_screw','rain_seal'];
 const kinds=['tile','ridge','hip','verge','junction','twin','ridgePair','hipPair','water','pipe','elbow','outlet','cap','strap','fix','sealant'];
 assert.deepEqual(keys.map(key=>boqMaterialKind({key})),kinds);
 const materials=quoteHtml(p,quoteTotals(keys.map(key=>({key,qty:1,unitPrice:1})),0,0,'LAK'),'LAK',m);
 assert(!materials.includes('<img')&&!materials.includes('data-symbol='));
 assert.equal(boqMaterialKind({key:'toString'}),null);
 assert.equal(boqMaterialKind({key:'refboq_twin120_17'}),null);
 for(const tile of ['cpac','twin120','twin150']) for(let i=0;i<17;i++)
   assert(boqMaterialKind({key:'refboq_'+tile+'_'+i}),tile+' '+i);
 console.log('PASS A4 quotation arithmetic, review guard, draft/zero pricing, inline Lao font and text-only quotation.');
};

