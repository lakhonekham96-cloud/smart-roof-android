/* Measured linear trim stock. Separate material inventory from cladding. */
const RoofSheraTrim = (() => {
function calc(runs,opt){
 const {length,kerf,waste,reuse}=opt;
 if(!Number.isInteger(length)||length<100||length>10000||
 !Number.isInteger(kerf)||kerf<0||kerf>=length||
 !Number.isFinite(waste)||waste<0||waste>100)throw Error('ກວດຂະໜາດໄມ້ບົວ / ຮອຍຕັດ');
 if(!Array.isArray(runs)||runs.length>30)throw Error('ໄມ້ບົວບໍ່ເກີນ 30 ລາຍການ');
 const pieces=[];
 for(let i=0;i<runs.length;i++){
  const r=runs[i],len=Math.round(r.m*1000);
  if(!Number.isFinite(r.m)||len<1||len>length||!Number.isInteger(r.qty)||r.qty<1||r.qty>500||pieces.length+r.qty>5000)throw Error('ກວດໄມ້ບົວລາຍການ '+(i+1)+' (ຫ້າມຍາວກວ່າແຜ່ນ)');
  for(let j=0;j<r.qty;j++)pieces.push({id:pieces.length+1,run:i+1,len});
 }
 const bins=[];
 for(const p of [...pieces].sort((a,b)=>b.len-a.len||a.id-b.id)){
  let best=-1,space=Infinity;
  if(reuse)for(let i=0;i<bins.length;i++){
   const rem=bins[i].remaining,need=p.len+(rem===p.len?0:kerf);
   if(rem>=need&&rem-need<space){best=i;space=rem-need;if(space===0)break}
  }
  if(best<0){best=bins.length;bins.push({id:best+1,remaining:length,cuts:[],loss:0})}
  const b=bins[best],loss=b.remaining===p.len?0:Math.min(kerf,b.remaining-p.len);
  b.remaining-=p.len+loss;b.loss+=loss;b.cuts.push(p);
 }
 const total=SHERA.qtyWithReserve(bins.length,waste);
 return {total,reserve:total-bins.length,bins,pieces,length:pieces.reduce((a,p)=>a+p.len,0),left:bins.reduce((a,b)=>a+b.remaining,0),loss:bins.reduce((a,b)=>a+b.loss,0)};
}
function priceMinor(raw,currency){
 const s=String(raw).trim(),factor=currency==='THB'?100:1;
 if(!s)return null;
 if(!(currency==='THB'?/^\d+(?:\.\d{1,2})?$/:/^\d+$/).test(s))throw Error('ລາຄາບໍ່ຖືກຕ້ອງ '+currency);
 const parts=s.split('.'),n=BigInt(parts[0])*BigInt(factor)+(factor===100?BigInt((parts[1]||'').padEnd(2,'0')):0n);
 if(n>BigInt(Number.MAX_SAFE_INTEGER))throw Error('ລາຄາໃຫຍ່ເກີນໄປ');
 // 0 remains missing, never silently treats unpriced items as free.
 return n===0n?null:Number(n);
}
function priceRows(rows,currency){
 if(!['LAK','THB'].includes(currency))throw Error('Unknown currency');
 let total=0n,missing=0;
 const out=rows.filter(r=>r.qty>0).map(r=>{
  if(!Number.isSafeInteger(r.qty)||r.qty<1)throw Error('Invalid quantity');
  const unit=priceMinor(r.price,currency);
  if(unit===null)missing++;
  const line=unit===null?null:BigInt(unit)*BigInt(r.qty);
  if(line!==null)total+=line;
  if(total>BigInt(Number.MAX_SAFE_INTEGER))throw Error('ຍອດລວມໃຫຍ່ເກີນໄປ');
  return {...r,unit,line:line===null?null:Number(line)};
 });
 return {rows:out,subtotal:Number(total),missing,total:missing?null:Number(total)};
}
return {calc,priceRows};
})();
