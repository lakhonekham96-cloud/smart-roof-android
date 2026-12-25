from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:160],s.count(a));s=s.replace(a,b,1)
once("        salesDraft: window.SmartRoofSalesDraft?.snapshot()??null,","        salesDraft: window.SmartRoofSalesDraft?.snapshot()??null,\n        frameDraft: window.SmartRoofFrameUI?.snapshot()??null,")
once("      window.SmartRoofSalesDraft?.restore(p.salesDraft);","      window.SmartRoofSalesDraft?.restore(p.salesDraft);\n      window.SmartRoofFrameUI?.restoreDraft(p.frameDraft);")
once("window.SmartRoofSalesDraft?.snapshot()??null, ...['proName'","window.SmartRoofSalesDraft?.snapshot()??null,window.SmartRoofFrameUI?.snapshot()??null, ...['proName'")
once("window.SmartRoofFrameUI={sync,documentHtml,get:()=>q,reset:()=>{reset();clearPrint()}};",
"""function snapshotDraft(){
 if(priorShape!==state.shape)return null;
 return {schema:'sr.frame.draft.v1',shape:state.shape,stockM:$('stock-m').value,ps:$('ps').value,rs:$('rs').value,examples:[...exampleFields],customer:$('customer').value,rows:Object.fromEntries(F.categories.map(k=>[k,{key:$('profile-'+k).value,price:$('price-'+k).value}]))};
}
function restoreDraft(d){
 reset();clearPrint();priorShape=state.shape;
 if(!d||d.schema!=='sr.frame.draft.v1'||d.shape!==state.shape)return;
 const spacingValue=v=>typeof v==='string'&&v.trim()&&Number.isFinite(Number(v))&&Number(v)>=.15&&Number(v)<=5?v:'';
 $('ps').value=spacingValue(d.ps);$('rs').value=spacingValue(d.rs);
 const ex=Array.isArray(d.examples)?d.examples:[];
 if(ex.includes('ps')&&Number($('ps').value)===.33)exampleFields.add('ps');
 if(ex.includes('rs')&&Number($('rs').value)===.60)exampleFields.add('rs');
 demo=exampleFields.size>0;
 if(typeof d.stockM==='string'&&Number.isFinite(Number(d.stockM))&&Number(d.stockM)>=.1&&Number(d.stockM)<=100)$('stock-m').value=d.stockM;
 $('customer').value=typeof d.customer==='string'?d.customer.slice(0,120):'';
 for(const k of F.categories){
  const row=d.rows?.[k],profile=F.cat.find(p=>p.key===row?.key);if(!profile)continue;
  const select=$('profile-'+k);if(![...select.options].some(o=>o.value===profile.key))select.insertAdjacentHTML('beforeend',option(profile));
  select.value=profile.key;
  if(typeof row.price==='string'&&row.price.trim()&&Number.isFinite(Number(row.price))&&Number(row.price)>=0&&Number(row.price)<=1e14)$('price-'+k).value=row.price;
 }
 refreshCatalog();clearPrint();
}
window.SmartRoofFrameUI={sync,documentHtml,snapshot:snapshotDraft,restoreDraft,get:()=>q,reset:()=>{reset();clearPrint()}};""")
p.write_text(s)
