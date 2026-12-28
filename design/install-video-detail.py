"""Binary-free #24 facade-only replacement. Existing geometry exactly untouched."""
import sys,re
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text();code=Path(__file__).with_name('video-facade.js').read_text()
pattern=r'function roofRef24Facade\(m,k\)\{[\s\S]*?\n\}(?=\s*</script>)'
assert len(re.findall(pattern,s))==1, 'Expected prior #24 facade in embedded model script'
s=re.sub(pattern,lambda _:code.rstrip(),s,count=1)
# User-requested 12×14 reference preset is explicit, never applied on model selection.
before='<div id="srProvisionalThreeFront"'
assert s.count(before)==1
a=s.index(before);b=s.index('</div>',a)
button='<button type="button" id="srThreeFrontPreset1214" style="display:block;margin-top:7px;padding:8px 10px;border-radius:8px;background:#0f766e;color:white;font-weight:800">ໃຊ້ຂະໜາດ 12 × 14 ມ. (ລວມຊາຍຄາ)</button>'
s=s[:b]+button+s[b:]
script="""<script id="srThreeFrontPresetRoute">
document.getElementById('srThreeFrontPreset1214').addEventListener('click',()=>{
 if(state.shape!=='photo_ref24')return;
 for(const [id,value] of [['inputWidth',12],['inputLength',14]]){
  const input=document.getElementById(id);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
 }
});
</script>"""
a=s.rindex('</body>');s=s[:a]+script+s[a:]

p.write_text(s)
print('PASS #24 facade replacement only')
