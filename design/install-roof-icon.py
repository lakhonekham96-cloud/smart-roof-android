"""Generate SMART ROOF launcher variants from the approved portrait, offline."""
from pathlib import Path
import sys
import base64
from xml.etree import ElementTree as ET

NS='http://schemas.android.com/apk/res/android'
NAME='smart_roof_launcher_2027'
# The mark stays inside the centered adaptive-icon safe zone (21..87).
BG='#102337'
SHAPES=[
 ('#eef9ff','M25,49 L54,27 L83,49 L78,57 L54,39 L30,57 Z'),
 ('#32e3c2','M32,58 L54,43 L76,58 L70,62 L54,51 L38,62 Z'),
 ('#2864c7','M37,82 Q38,72 47,70 H61 Q70,72 71,82 Z'),
 ('#e8ac83','M50,66 H58 V73 Q54,77 50,73 Z'),
 ('#f1bd98','M46,59 Q46,51 54,51 Q62,51 62,59 V64 Q61,70 54,70 Q47,70 46,64 Z'),
 ('#192534','M45,61 Q43,55 47,50 Q52,46 59,49 Q64,50 64,59 L61,60 L59,54 Q52,57 47,55 Z'),
 ('#f3c94a','M44,73 L48,71 L54,77 L60,71 L64,73 L60,77 L54,80 L48,77 Z')
]
INK=[
 ('#ffffff','M23,48 L53,26 L83,48 L78,55 L53,38 L28,55 Z'),
 ('#ffffff','M31,62 L38,58 V74 H52 V81 H31 Z'),
 ('#ffffff','M23,83 H52 V86 H23 Z'),
 ('#ffffff','M71,54 A16,16 0 1,1 70.999,86 A16,16 0 1,1 71,54 Z')
]
def svg_paths(shapes):
 return ''.join(f'<path fill="{c}" d="{d}"/>' for c,d in shapes)
def standalone_svg():
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 324 324"><image width="324" height="324" href="data:image/png;base64,'+Path(__file__).with_name('roof-guide-portrait').joinpath('legacy.png.b64').read_text().strip()+'"/></svg>'
def vector(shapes):
 text=''.join(f'<path android:fillColor="{c}" android:pathData="{d}"/>' for c,d in shapes)
 return f'<vector xmlns:android="{NS}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">{text}</vector>\n'
def write_xml(path,text):
 ET.fromstring(text)
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text)
def install(android_main):
 res=android_main/'res'
 for folder in ('drawable','drawable-nodpi','mipmap-anydpi','mipmap-anydpi-v26','mipmap-anydpi-v33','values'):
  (res/folder).mkdir(exist_ok=True,parents=True)
 for v in ('foreground','legacy'):
  b=Path(__file__).with_name('roof-guide-portrait').joinpath(v+'.png.b64').read_text().strip()
  data=base64.b64decode(b,validate=True)
  assert data.startswith(b'\x89PNG\r\n\x1a\n')
  (res/'drawable-nodpi'/f'{NAME}_{v}.png').write_bytes(data)
 write_xml(res/'drawable'/f'{NAME}_monochrome.xml',vector(INK))
 write_xml(res/'values'/f'{NAME}.xml',f'<resources><color name="{NAME}_background">{BG}</color></resources>\n')
 # Same cropped portrait icon supplied as a bitmap on pre-adaptive launchers.
 write_xml(res/'mipmap-anydpi'/f'{NAME}.xml',f'<bitmap xmlns:android="{NS}" android:src="@drawable/{NAME}_legacy" android:gravity="fill"/>')
 for api in [26,33]:
  mono=f'<monochrome android:drawable="@drawable/{NAME}_monochrome"/>' if api>=33 else ''
  write_xml(res/f'mipmap-anydpi-v{api}'/f'{NAME}.xml',f'<adaptive-icon xmlns:android="{NS}"><background android:drawable="@color/{NAME}_background"/><foreground android:drawable="@drawable/{NAME}_foreground"/>{mono}</adaptive-icon>\n')
 manifest=android_main/'AndroidManifest.xml'
 ET.register_namespace('android',NS)
 tree=ET.parse(manifest)
 app=tree.getroot().find('application')
 assert app is not None
 for attr in ('icon','roundIcon'):
  app.set(f'{{{NS}}}{attr}',f'@mipmap/{NAME}')
 tree.write(manifest,encoding='utf-8',xml_declaration=True)
def update_header(html):
 s=html.read_text()
 old='''<svg class="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l9-8 9 8M5 10v10a1 1 0 001 1h12a1 1 0 001-1V10" />
          </svg>'''
 assert s.count(old)==1
 fresh=f'<svg id="smartRoofBrand2027" aria-hidden="true" style="width:100%;height:100%;display:block" viewBox="18 18 72 72">{svg_paths(SHAPES)}</svg>'
 s=s.replace(old,fresh)
 bg='rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow shrink-0'
 assert s.count(bg)==1
 s=s.replace(bg,'rounded-xl bg-slate-900 ring-1 ring-teal-400/50 flex items-center justify-center shadow shrink-0')
 html.write_text(s)
if __name__=='__main__':
 if sys.argv[1]=='--preview':
  Path(sys.argv[2]).write_text(standalone_svg())
 else:
  html=Path(sys.argv[1])
  # Local HTML QA can pass a scratch HTML file without an adjacent Android manifest.
  android_main=html.parent.parent
  if (android_main/'AndroidManifest.xml').is_file():
   install(android_main)
  update_header(html)

