(function(){
'use strict';
const $=id=>document.getElementById(id),G=SmartRoofGuideQuestions;
const picks=$('srQAChoices'),response=$('srQAResponse'),input=$('srQAInput'),topic=$('srGuideTopic');let selected='',timer;
function metrics(){try{return calculateRoofMetrics()}catch{return null}}
function show(result){
 response.replaceChildren();
 const head=document.createElement('b'),body=document.createElement('div');
 if(result.ok){selected=result.id;head.textContent=result.question;body.textContent=result.answer;}
 else{selected='';head.textContent=result.reason==='ambiguous'?'ເລືອກຄຳຖາມທີ່ຕົງກວ່າ':'NPC · Offline';body.textContent=result.reason==='empty'?'ພິມຄຳຖາມກ່ອນ.':'ຍັງບໍ່ມີຄຳຕອບທີ່ຢືນຢັນໃນ Offline. ເລືອກຫົວຂໍ້ອື່ນ ຫຼືໃຊ້ Online ເມື່ອ API ພ້ອມ.';}
 response.append(head,body);
 if(result.choices){for(const v of result.choices){const b=document.createElement('button');b.type='button';b.dataset.srQa=v.id;b.textContent=v.q;b.className='sr-guide-chip';response.append(b)}}
 for(const b of picks.querySelectorAll('[data-sr-qa]'))b.setAttribute('aria-pressed',String(b.dataset.srQa===selected));
}
function update(t){
 clearTimeout(timer);input.value='';
 const suggestions=G.suggest(t);picks.replaceChildren(...suggestions.map(v=>{const b=document.createElement('button');b.type='button';b.dataset.srQa=v.id;b.className='sr-guide-chip';b.setAttribute('aria-pressed','false');b.textContent=v.q;return b}));
 if(suggestions.length)show(G.reply(suggestions[0].id,metrics()));else response.textContent='ເລືອກຫົວຂໍ້';
}
function answer(){clearTimeout(timer);show(G.search(input.value,topic.value,metrics()));}
function pick(e){const b=e.target.closest('[data-sr-qa]');if(!b)return;clearTimeout(timer);input.value='';show(G.reply(b.dataset.srQa,metrics()));}
picks.addEventListener('click',pick);response.addEventListener('click',pick);
input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(input.value.trim())answer()},450)});
input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();answer()}});
$('srQAAsk').onclick=answer;
$('srGuideDialog').addEventListener('close',()=>{clearTimeout(timer);input.value=''});
window.SmartRoofGuideQA={update};
})();
