"""Install built-in Blender-rendered reference images (not live render). Run AFTER Studio installer."""
from pathlib import Path
import hashlib
import base64, json, sys
d=Path(__file__).resolve().parent
p=Path(sys.argv[1]);s=p.read_text()
shapes=['gable','hip','manila','lean','modern_gable','gold_manila','split_shed','u_hip','l_hip_porch','thai_porch_hip','modern_2shed','photo_double_gable','photo_nordic_gable','photo_shed_canopy','photo_video_modern','photo_video_hip','photo_ref17','photo_ref18','photo_ref19','photo_ref20','photo_ref21','photo_ref22','photo_ref23']
assets={}
manifest=json.loads((d/'studio-image-manifest.json').read_text())
assert set(manifest)==set(shapes)
for k in shapes:
 encoded=(d/f'studio-image-{k}.b64').read_text().strip()
 data=base64.b64decode(encoded,validate=True)
 assert 5000<len(data)<250000 and data[:4]==b'RIFF' and data[8:12]==b'WEBP'
 assert hashlib.sha256(data).hexdigest()==manifest[k]
 assets[k]='data:image/webp;base64,'+encoded
def once(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
once('<details id="roofStyleTools" class="rt-style">', '''<details id="srBlenderGallery" class="rt-style" style="grid-column:1/-1" ontoggle="srBlenderPhotoSync()">
 <summary><span class="rt-cat-label">Blender</span> ຮູບຕົວຢ່າງ Studio</summary>
 <div class="rt-style-body" style="display:grid;gap:6px">
 <img id="srBlenderReference" alt="ຮູບຈຳລອງ 3D ຈາກ Blender" style="display:block;width:100%;max-height:360px;object-fit:contain;border-radius:10px;background:#c9d1d5" decoding="async" hidden>
 <small style="font-size:11px;color:#d4edef;white-space:normal">ຮູບຕົວຢ່າງສ້າງຈາກ Blender · Offline · ຂະໜາດຕົວຢ່າງ 8.5 × 11 ມ, ຊາຍຄາ 0.7 ມ, 30°. ບໍ່ແມ່ນຮູບ Real-time ຕາມຂະໜາດ/ສີທີ່ປ້ອນ ແລະ ບໍ່ແມ່ນແບບກໍ່ສ້າງ. ໃຊ້ Studio 3D ເພື່ອໝູນແບບຈິງ.</small>
 </div>
 </details><details id="roofStyleTools" class="rt-style">''')
# Define data and sync beside Studio code, avoiding duplicate output and DOM changes when closed.
once('let srStudioEnabled=false, srStudioSaved=null;', 'let srStudioEnabled=false, srStudioSaved=null;\nconst srBlenderGalleryAssets='+json.dumps(assets,separators=(',',':'))+''';
function srBlenderPhotoSync(){
 const d=document.getElementById('srBlenderGallery'),img=document.getElementById('srBlenderReference');
 if(!d||!img)return;
 const asset=d.open?srBlenderGalleryAssets[state.shape]:null;
 if(!asset){img.hidden=true;img.removeAttribute('src');return}
 if(img.getAttribute('src')!==asset)img.src=asset;img.hidden=false;
}
''')
once('function refreshRoofLandscape(m){\n srStudioRestore();','function refreshRoofLandscape(m){\n srBlenderPhotoSync();srStudioRestore();')
# In closed state use hidden CSS so mobile browser does not render it despite inline display.
once('<details id="srBlenderGallery"','<style>#srBlenderReference[hidden]{display:none!important}</style><details id="srBlenderGallery"')
p.write_text(s)
print('PASS CATALOG ASSETS',len(assets),sum(len(v) for v in assets.values()))
