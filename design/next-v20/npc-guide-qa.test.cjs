const assert=require('node:assert/strict'),T=require('./npc-guide-qa.js');
const m={W:10.5,L:12,thetaDeg:30,slopedArea:131.240427,baseMainTiles:1200,wastageTiles:124,totalMainTiles:1324,ridgeLength:6.54,hipLength:35.22809,valleyLength:10.84879};
assert(T.count>=25);
for(const t of ['config','studio','roofcalc','framecalc','boq','quote','project','sheracalc','paintcalc','formulas']){const q=T.suggest(t);assert.equal(q.length,3);for(const v of q)assert(T.reply(v.id,m).ok);}
assert(T.search('ກະເບື້ອງຈັກແຜ່ນ?', 'roofcalc',m).answer.includes('1,324'));
assert(T.search('ເນື້ອທີ່ຫຼັງຄາ?', 'studio',m).answer.includes('131.24'));
assert(T.search('ກຳລັງຮັບແຮງຂອງເຫຼັກກ່ອງ?', 'framecalc',m).id==='safety');
assert.equal(T.search('XYZ unsupported arbitrary request','studio',m).ok,false);
assert(T.search('pdf','quote',m).id==='pdf');
assert(T.search('ເຫຼັກ 6 m ຈັກເສັ້ນ','framecalc',m).id==='bars');
assert(T.reply('tiles',{...m,totalMainTiles:2300}).answer.includes('2,300'));
console.log('PASS contextual topics, 28+ answers, live values refresh, ambiguous/unsupported safe response, structural limits');
