const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'preview/index.html'),'utf8');
const i=html.indexOf('id="quotePricesConfirmed"'),start=html.lastIndexOf('<script>',i)+8,end=html.indexOf('</script>',i);
const ids=new Map(),docEvents={},panelIDs=new Set();
function make(id){return {id,value:'',checked:false,style:{},events:{},addEventListener(n,f){(this.events[n]??=[]).push(f)},querySelectorAll(){return []},contains(t){return panelIDs.has(t.id)},closest(s){return s.includes('#btnResetPrices')&&id==='btnResetPrices'||s.includes('.curr-btn')&&id==='curr-btn'?this:null}}}
function get(id){if(id==='salesDocuments'&&!ids.has(id))return null;if(!ids.has(id))ids.set(id,make(id));return ids.get(id)}
const pane=get('paneBOQ');
pane.prepend=p=>{ids.set(p.id,p);for(const m of p.innerHTML.matchAll(/id="([^"]+)"/g)){panelIDs.add(m[1]);get(m[1])}};
const document={readyState:'complete',getElementById:get,createElement:()=>make(''),addEventListener(n,f){(docEvents[n]??=[]).push(f)}};
let items=[{key:'cpacMain',name:'CPAC',qty:100,unit:'sheet',unitPrice:13500}],state={currency:'LAK',shape:'gable'};
for(const [id,v] of [['salesKind','quote'],['salesDiscount','0'],['salesDelivery','0'],['salesRef','Q-FICTION'],['proName','Job A'],['proCustomer','Fake customer'],['proPhone','']])get(id).value=v;
const context={document,window:{},state,localStorage:{getItem:()=>JSON.stringify({company:'Demo',bank:'PRIVATE BANK',accountNo:'1234'})},proSnapshot:()=>({name:get('proName').value,customer:get('proCustomer').value,phone:get('proPhone').value,currency:state.currency,items,metrics:{W:10,L:10,slopedArea:110}}),calculateRoofMetrics:()=>({}),shapeNamesLao:{gable:'gable'},confirm:()=>true,console};
vm.runInNewContext(html.slice(start,end),context);
function event(id,n){const target=get(id),e={target};for(const cb of target.events[n]??[])cb(e);for(const cb of docEvents[n]??[])cb(e);}
function check(id,b=true){get(id).checked=b;event(id,'input');event(id,'change')}
function preview(){get('salesMake').onclick();return context.window.salesDocumentHtml;}
function draft(){let h=preview();assert(h.includes('DRAFT')&&!h.includes('PRIVATE BANK')&&!h.includes('<img'));return h}
function final(){let h=preview();assert(!h.includes('DRAFT')&&h.includes('PRIVATE BANK')&&!h.includes('<img'));return h}
const checkBoth=()=>{check('quotePricesConfirmed');check('quoteReviewed')};
assert(draft().includes('1,350,000'));check('quoteReviewed');draft();assert.equal(get('quoteReviewed').checked,false);
checkBoth();assert(final().includes('1,350,000'));
event('btnResetPrices','click');draft();assert.equal(get('quotePricesConfirmed').checked,false);
checkBoth();final();items[0].unitPrice=14000;event('price-edit','change');draft();items[0].unitPrice=13500;draft();
checkBoth();final();state.currency='THB';event('curr-btn','click');preview();get('salesDelivery').value='0';preview();draft();
state.currency='LAK';event('curr-btn','click');preview();preview();checkBoth();final();
get('proName').value='Job B';event('proName','input');get('salesSameJob').onclick();draft();
items[0].unitPrice=0;checkBoth();assert(draft().includes('TOTAL INCOMPLETE'));assert.equal(get('quotePricesConfirmed').checked,false);
items[0].unitPrice=13500;checkBoth();final();context.window.SmartRoofSalesDraft.restore(context.window.SmartRoofSalesDraft.snapshot());draft();
console.log('PASS exact integrated sales preview: starter 1,350,000 remains draft with general review; explicit same price confirmation enables quote; resets, currency changes, edited amount, job change and restore require recheck; zero missing; payment hidden on drafts, no material photos.');
