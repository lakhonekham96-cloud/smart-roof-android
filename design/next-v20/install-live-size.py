"""Relocate canonical dimension controls next to studio; no calculator/state duplication."""
from pathlib import Path
import re,sys
p=Path(sys.argv[1])
s=p.read_text()
assert 'id="srLiveSize"' not in s
a=s.index('          <div class="space-y-2">\n            <!-- Width -->',s.index('<!-- Card 3: Dimensions, Pitch & Accessories -->'))
b=s.index('          <!-- Optional Accessories Toggles -->',a)
old=s[a:b]
ids=('inputWidth','inputLength','inputEave','inputPitchNum','inputWastageNum')
labels=('ກວ້າງ W (ມ.)','ຍາວ L (ມ.)','ຊາຍຄາ E (ມ.)','ຄວາມຊັນ (°)','ເຜື່ອເສດ (%)')
def single(pattern):
    m=re.findall(pattern,old,flags=re.S)
    assert len(m)==1,pattern
    return m[0]
def cell(id_,label):
    field=single(r'<input id="'+id_+r'"[^>]*>')
    actions=re.findall(r'<button[^>]*data-step-target="'+id_+r'"[^>]*>.*?</button>',old,re.S)
    assert len(actions)==2
    actions=[v.replace('type="button"',f'type="button" aria-label="{direction} {label}"',1) for v,direction in zip(actions,['ຫຼຸດ','ເພີ່ມ'])]
    return f'<div class="sr-size-cell"><label for="{id_}">{label}</label><div class="sr-size-controls">{actions[0]}{field}{actions[1]}</div></div>'
cells=''.join(cell(i,l) for i,l in zip(ids,labels))
pitch=single(r'<input id="inputPitchRange"[^>]*>')
waste=single(r'<input id="inputWastageRange"[^>]*>')
warning=single(r'<div id="pitchWarning"[^>]*>.*?</div>')
panel=f'''<details id="srLiveSize" class="no-print">
<summary><span class="sr-size-icon" aria-hidden="true">↔</span><strong>ຂະໜາດ</strong><span class="sr-size-badge">LIVE</span><span class="sr-size-chevron" aria-hidden="true">⌄</span></summary>
<div class="sr-size-grid">{cells}</div>
<p class="sr-size-note">W / L = ຂະໜາດລວມຊາຍຄາສອງດ້ານ · E = ຍື່ນຈາກຝາແຕ່ລະດ້ານ</p>
<details class="sr-size-sliders"><summary>ປັບຄວາມຊັນ / ເຜື່ອເສດ ດ້ວຍແຖບເລື່ອນ</summary><label for="inputPitchRange">ອົງສາຄວາມຊັນ</label>{pitch}<label for="inputWastageRange">ເຜື່ອເສດ (%)</label>{waste}</details>
{warning}
</details>'''
link='''<button type="button" id="srOpenLiveSize" class="sr-live-link">↔ ປັບຂະໜາດໃນໜ້າ 3D</button>
          '''
s=s[:a]+link+s[b:]
s=s.replace('ຂະໜາດຕົວເຮືອນ, ອົງສາ ແລະ ອຸປະກອນເສີມ','ອຸປະກອນເສີມຫຼັງຄາ',1)
anchor='<div id="roofCanvasStage">'
assert s.count(anchor)==1
s=s.replace(anchor,'<div id="srSizeStage">'+panel+'<div id="srSizeCanvas">'+anchor,1)
end='</div>\n\n</div>\n\n            <style>\n#roofSheraCalc'
assert s.count(end)==1
s=s.replace(end,'</div>\n</div></div>\n\n</div>\n\n            <style>\n#roofSheraCalc',1)
route="'config','inputWidth'"
assert s.count(route)==1
s=s.replace(route,"'studio','srLiveSize'",1)
css='''<style id="srLiveSizeStyle">
#srSizeStage{display:flex;align-items:stretch;min-width:0;width:100%;position:relative}
#srSizeCanvas{flex:1 1 0;min-width:0;overflow:hidden;display:flex;flex-direction:column}
#srLiveSize[open]+#srSizeCanvas #roofCanvasStage,#srLiveSize[open]+#srSizeCanvas #viewport2DWrapper{flex:1 0 auto}
#srSizeCanvas #roofCanvasStage,#srSizeCanvas #viewport2DWrapper{width:100%;min-width:0}
#srLiveSize {flex:0 0 45px;min-width:0;box-sizing:border-box;background:#eaf6f3;border-right:1px solid #c9e0df;padding:5px;color:#183743;scroll-margin-top:140px;align-self:stretch;max-height:640px;overflow:auto}
#srLiveSize[open]{flex-basis:clamp(130px,45%,180px);background:#fff;padding:6px}
#srLiveSize:not([open]){position:absolute;z-index:12;left:6px;top:8px;width:45px;max-height:88px;border:1px solid #a7cfc9;border-radius:11px;background:#f8fffd;box-shadow:0 2px 8px #153c3433;overflow:hidden}
#srLiveSize:not([open])>summary{flex-direction:column;justify-content:flex-start;gap:3px;min-height:0}
#srLiveSize:not([open])>summary strong{font-size:9px;text-align:center;overflow-wrap:anywhere}
#srLiveSize:not([open]) .sr-size-badge{display:none}
#srLiveSize[open]>summary{flex-wrap:wrap}
#srLiveSize[open]>summary strong{font-size:12px}
#srLiveSize[open] .sr-size-badge{display:none}
#srLiveSize>summary {display:flex;align-items:center;gap:7px;cursor:pointer;min-height:38px;list-style:none;color:#0d5e5d;font-size:14px}
#srLiveSize>summary::-webkit-details-marker{display:none}
#srLiveSize .sr-size-icon{background:#dcf5ef;padding:5px 8px;border-radius:9px;font-weight:800}
#srLiveSize .sr-size-badge{font-size:10px;background:#e0f4ec;color:#087d6f;padding:3px 7px;border-radius:999px;font-weight:800;letter-spacing:.05em;margin-left:auto}
#srLiveSize .sr-size-chevron{font-size:20px;transition:transform .15s}
#srLiveSize[open] .sr-size-chevron{transform:rotate(180deg)}
#srLiveSize .sr-size-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}
#srLiveSize .sr-size-cell{background:#f3f8f8;border:1px solid #dce8e8;border-radius:10px;padding:5px;min-width:0}
#srLiveSize .sr-size-cell label{display:block;font-weight:750;font-size:11px;line-height:1.4;margin-bottom:4px;color:#245255;white-space:normal}
#srLiveSize .sr-size-controls{display:grid;grid-template-columns:32px minmax(0,1fr) 32px;gap:3px;align-items:center}
#srLiveSize .sr-size-controls button,#srLiveSize .sr-size-controls input{height:36px!important;width:100%!important;min-width:0;font-size:16px;border-radius:8px!important;box-sizing:border-box}
#srLiveSize .sr-size-controls input{padding:0 1px;-moz-appearance:textfield;appearance:textfield;color:#133f41;font-variant-numeric:tabular-nums}
#srLiveSize input::-webkit-inner-spin-button,#srLiveSize input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
#srLiveSize .sr-size-note{font-size:10px;color:#537077;line-height:1.4;margin:5px 0 1px}
#srLiveSize .sr-size-sliders{font-size:11px;color:#375c64}
#srLiveSize .sr-size-sliders>summary{cursor:pointer;padding:5px 0}
#srLiveSize .sr-size-sliders label{display:block;margin:6px 0 2px}
#srLiveSize .sr-size-sliders input{width:100%;accent-color:#0d9488}
#srOpenLiveSize{width:100%;border:1px solid #9bceca;background:#e5f7f3;color:#085e5e;font-weight:750;border-radius:10px;padding:10px;font-size:13px;text-align:center}
@media(min-width:900px){#srLiveSize[open]{flex-basis:180px}}
</style>'''
s=s.replace('</head>',css+'</head>',1)
script='''<script id="srLiveSizeRoute">
document.getElementById('srOpenLiveSize').addEventListener('click',()=>{
 const panel=document.getElementById('srLiveSize');panel.open=true;
 switchMobileTab('studio');
 setTimeout(()=>panel.scrollIntoView({block:'start',behavior:'smooth'}),360);
});
const sizePanel=document.getElementById('srLiveSize');
sizePanel.addEventListener('toggle',()=>requestAnimationFrame(()=>{
 onWindowResize();
 if(state.viewMode==='plan2d')render2DPlanCanvas(calculateRoofMetrics());
}));
</script>'''
assert s.rstrip().endswith('</html>')
a=s.rindex('</body>')
s=s[:a]+script+s[a:]
for id_ in (*ids,'inputPitchRange','inputWastageRange','pitchWarning','pitchWarningText'):
 assert s.count('id="'+id_+'"')==1,id_
assert s.index('id="paneStudio"')<s.index('id="viewport3DWrapper"')<s.index('id="srLiveSize"')<s.index('id="roofCanvasStage"')
p.write_text(s)
print('PASS LIVE_SIZE single canonical controls moved to studio; existing calculation handlers unchanged')
