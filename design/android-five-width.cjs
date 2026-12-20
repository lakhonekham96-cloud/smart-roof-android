'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const pkg='la.smartroof.app', widths=[320,360,390,412,700],out='qa-evidence';
fs.mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const adb=(...a)=>cp.execFileSync('adb',a,{encoding:'utf8',timeout:30000}).trim();
class CDP {
  constructor(ws){this.ws=ws;this.n=0;this.pending=new Map();ws.addEventListener('message',e=>{const x=JSON.parse(e.data);const p=this.pending.get(x.id);if(p){clearTimeout(p.t);this.pending.delete(x.id);x.error?p.reject(Error(JSON.stringify(x.error))):p.resolve(x.result);}});}
  call(method,params={}){return new Promise((resolve,reject)=>{const id=++this.n;const t=setTimeout(()=>{this.pending.delete(id);reject(Error('CDP timeout '+method))},15000);this.pending.set(id,{resolve,reject,t});this.ws.send(JSON.stringify({id,method,params}));});}
  async eval(expression){const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
  close(){this.ws.close();}
}
async function connect(){
 for(let i=0;i<45;i++){
  try{
   const pid=adb('shell','pidof',pkg).split(' ')[0];if(!pid)throw Error('no PID');
   adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
   const targets=await (await fetch('http://127.0.0.1:9222/json/list',{signal:AbortSignal.timeout(1500)})).json();
   const page=targets.find(x=>x.url.includes('smartroof.local')&&x.type==='page');
   if(!page)throw Error('no local WebView target');
   const url=new URL(page.webSocketDebuggerUrl);url.host='127.0.0.1:9222';
   const ws=new WebSocket(url);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true});});
   return new CDP(ws);
  }catch(e){if(i===44)throw Error('WebView CDP unavailable: '+e);await sleep(1000);}
 }
}
const js=(fn,...args)=>'('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')';
async function wait(c,expr){for(let i=0;i<30;i++){if(await c.eval(expr))return;await sleep(400);}throw Error('state timeout '+expr);}
async function touch(c,x,y){await c.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await c.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
async function screenshot(name){fs.writeFileSync(out+'/'+name+'.png',cp.execFileSync('adb',['exec-out','screencap','-p'],{timeout:20000,maxBuffer:10000000}));}
function layout(){
 const pane=document.querySelector('#paneBOQ'),body=document.querySelector('#boqTableBody'),table=body.closest('table'),wrap=table.parentElement;
 const vw=document.documentElement.clientWidth, rect=e=>e.getBoundingClientRect();
 const bad=[];const rows=[...body.rows];let longest='';
 for(const [i,r] of rows.entries()){
  const rr=rect(r),n=r.querySelector('.boq-product'),p=r.querySelector('input[data-price-key]'),q=r.cells[2];if(n.textContent.length>longest.length)longest=n.textContent.trim();
  for(const [label,e] of [['row',r],['name',n],['price',p],['qty',q],['lineTotal',r.cells[5]]]){
   if(!e){bad.push(i+': missing '+label);continue;}
   const b=rect(e);if(b.width<=0||b.left<Math.max(0,rect(wrap).left)-2||b.right>Math.min(vw,rect(wrap).right)+2||b.left<rr.left-2||b.right>rr.right+2)bad.push(i+': '+label+' outside row/wrap');
   if(label!=='price'&&e.scrollWidth>e.clientWidth+2)bad.push(i+': '+label+' internal overflow '+(e.scrollWidth-e.clientWidth));
  }
  if(q.querySelector('input:not([readonly]),[contenteditable=true]'))bad.push(i+': quantity editable');
  if(p&&(p.disabled||p.readOnly)&&!p.dataset.priceKey.startsWith('paint_'))bad.push(i+': price locked');
 }
 const total=document.getElementById('boqGrandTotal'),tr=rect(total);
 if(tr.left<rect(wrap).left-2||tr.right>Math.min(vw,rect(wrap).right)+2||total.scrollWidth>total.clientWidth+2)bad.push('grand total outside container');
 return {innerWidth,viewport:vw,dpr:devicePixelRatio,rows:rows.length,longest,rootOverflow:document.documentElement.scrollWidth-vw,tableOverflow:wrap.scrollWidth-wrap.clientWidth,paneWidth:rect(pane).width,bad};
}
function prepare(mode,currency){
 document.querySelector('[data-currency="'+currency+'"]').click();
 if(mode==='legacy'){document.getElementById('ab-reset').click();}
 else{
  const model=document.querySelector('#referencePreview select');model.value='16';model.dispatchEvent(new Event('change'));
  const tile=document.getElementById('ab-tile');tile.value=mode;tile.dispatchEvent(new Event('change'));
  document.getElementById('ab-calc').click();
  if(document.getElementById('ab-apply').disabled)throw Error('reference estimate unavailable: '+document.getElementById('ab-status').textContent);
  document.getElementById('ab-apply').click();
 }
 document.querySelector('[data-mobtab=boq]').click();
 const s=proSnapshot(); const target=s.items.find(i=>i.qty>0&&!i.key.startsWith('paint_')&&!i.key.startsWith('rain_'));
 if(!target)throw Error('no priced BOQ item');
 const e=document.querySelector('[data-price-key="'+target.key+'"]');e.scrollIntoView({block:'center',behavior:'instant'});
 return {key:target.key,qty:target.qty,price:target.unitPrice,total:s.total,rows:s.items.length,currency:s.currency};
}
function targetRect(key){const e=document.querySelector('[data-price-key="'+key+'"]');e.scrollIntoView({block:'center',behavior:'instant'});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,enabled:!e.disabled&&!e.readOnly};}
function afterEdit(key,currency,price,before){
 const snap=proSnapshot(),i=snap.items.find(x=>x.key===key),e=document.querySelector('[data-price-key="'+key+'"]'),row=e.closest('tr');
 const expected=before.total+before.qty*(price-before.price);
 const precision=currency==='LAK'?0:2;
 return {price:i.unitPrice,qty:i.qty,total:snap.total,expected,currency:snap.currency,field:Number(e.value),lineText:row.cells[5].textContent.trim(),expectedLine:fmtNum(price*i.qty,precision),grandText:document.getElementById('boqGrandTotal').textContent.trim(),expectedGrand:fmtNum(expected,precision),rows:snap.items.length};
}
(async()=>{
 const results=[];let infrastructure=false;
 try{
  adb('shell','wm','density','160');
  adb('shell','settings','put','system','accelerometer_rotation','0');
  adb('shell','settings','put','system','user_rotation','0');
  console.log('WEBVIEW_PROVIDER',adb('shell','dumpsys','webviewupdate').split('\n').filter(l=>l.includes('Current WebView package')).join(' '));
  for(const width of widths){
   let c;
   try{
    adb('shell','am','force-stop',pkg);adb('shell','wm','size',width+'x1000');await sleep(1200);
    adb('shell','am','start','-W','-n',pkg+'/.MainActivity');
    c=await connect();await wait(c,"typeof proSnapshot==='function' && !!document.getElementById('ab-apply') && document.querySelectorAll('#boqTableBody tr').length>0");
    const metrics=await c.eval('({innerWidth,screenWidth:screen.width,dpr:devicePixelRatio})');
    console.log('ANDROID_WIDTH',width,JSON.stringify(metrics));assert.equal(metrics.innerWidth,width,'actual CSS viewport mismatch');assert.equal(metrics.screenWidth,width);
    for(const mode of ['legacy','cpac','twin120']){
     for(const currency of ['LAK','THB']){
      const rec={width,mode,currency,checks:{}};
      try{
       const before=await c.eval(js(prepare,mode,currency));await sleep(500);
       rec.layout=await c.eval(js(layout));rec.checks.layout=rec.layout.rows>0&&rec.layout.bad.length===0&&rec.layout.rootOverflow<=2&&rec.layout.tableOverflow<=2;
       rec.checks.rows=before.currency===currency&&(mode==='legacy'?before.rows>0:before.rows===17);
       const r=await c.eval(js(targetRect,before.key));assert(r.enabled);
       await touch(c,r.x,r.y);await sleep(300);
       const focus=await c.eval(js(key=>document.activeElement===document.querySelector('[data-price-key="'+key+'"]'),before.key));
       rec.checks.focus=focus;assert(focus,'price field did not focus from touch');
       // Clear the field only as test setup; actual replacement is entered via trusted CDP text input.
       await c.eval("document.activeElement.value='';window.qaTrusted=false;document.activeElement.addEventListener('input',e=>{if(e.isTrusted)window.qaTrusted=true;})");
       const price=currency==='LAK'?123456:123.45;
       await c.call('Input.insertText',{text:String(price)});await sleep(250);
       const typed=await c.eval('({value:Number(document.activeElement.value),trusted:window.qaTrusted})');rec.typed=typed;
       rec.checks.input=typed.value===price&&typed.trusted===true;
       await c.eval('document.activeElement.blur()');await sleep(250);
       const a=await c.eval(js(afterEdit,before.key,currency,price,before));rec.after=a;
       rec.checks.totals=a.qty===before.qty&&a.price===price&&a.field===price&&a.currency===currency&&Math.abs(a.total-a.expected)<0.005&&a.lineText===a.expectedLine&&a.grandText.startsWith(a.expectedGrand);
       rec.checks.quantity=rec.layout.bad.every(x=>!x.includes('quantity editable'))&&a.qty===before.qty;
       // Hide IME before the next width/currency; screenshot actual emulator.
       try{adb('shell','input','keyevent','111')}catch{}
       if(mode==='twin120'){await c.eval(js(targetRect,before.key));await sleep(350);await screenshot(width+'-'+currency);}
      }catch(e){rec.error=String(e);try{await screenshot(width+'-'+mode+'-'+currency+'-failure')}catch{}}
      rec.pass=!rec.error&&Object.keys(rec.checks).length===6&&Object.values(rec.checks).every(Boolean);
      results.push(rec);console.log('ANDROID_QA_CASE',JSON.stringify(rec));
     }
    }
   }catch(e){infrastructure=true;results.push({width,infrastructure:String(e),pass:false});console.log('ANDROID_QA_INFRA',width,String(e));try{await screenshot(width+'-infra')}catch{}}
   finally{if(c)c.close();try{adb('forward','--remove','tcp:9222')}catch{}}
  }
 }finally{try{adb('shell','wm','size','reset');adb('shell','wm','density','reset')}catch{}}
 const report={build:65,apkSHA256:'98a4e20773d197739d8a5aebe5128cccb0e5f56450481036680ce7875d1ed858',widths,results,passed:results.filter(r=>r.pass).length,expected:30,infrastructure};
 fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
 console.log('ANDROID_QA_SUMMARY',JSON.stringify({passed:report.passed,expected:30,infrastructure,widths:widths.map(w=>({width:w,passed:results.filter(r=>r.width===w&&r.pass).length}))}));
 if(report.passed!==30)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
