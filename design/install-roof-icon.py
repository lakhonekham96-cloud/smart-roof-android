"""Generate all SMART ROOF 2027 icon variants from one path set, offline."""
from pathlib import Path
import sys
from xml.etree import ElementTree as ET

NS='http://schemas.android.com/apk/res/android'
NAME='smart_roof_launcher_2027'
# The mark stays inside the centered adaptive-icon safe zone (21..87).
BG='#102337'
SHAPES=[
 ('#eef9ff','M25,51 L54,30 L83,51 L78,58 L54,41 L30,58 Z'),
 ('#9cdce1','M54,30 L83,51 L78,58 L54,41 Z'),
 ('#32e3c2','M32,61 L54,45 L74,60 L68,64 L54,54 L37,67 Z'),
 ('#2ab4b7','M54,45 L74,60 L68,64 L54,54 Z'),
 ('#eef9ff','M38,70 L44,66 L44,73 L69,73 L69,65 L75,61 L75,79 L38,79 Z'),
 ('#32e3c2','M52,63 H58 V69 H52 Z'),
]
INK=[
 ('#ffffff','M25,51 L54,30 L83,51 L78,58 L54,41 L30,58 Z'),
 ('#ffffff','M32,61 L54,45 L74,60 L68,64 L54,54 L37,67 Z'),
 ('#ffffff','M38,70 L44,66 L44,73 L69,73 L69,65 L75,61 L75,79 L38,79 Z'),
 ('#ffffff','M52,63 H58 V69 H52 Z'),
]
def svg_paths(shapes):
 return ''.join(f'<path fill="{c}" d="{d}"/>' for c,d in shapes)
def standalone_svg():
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72"><rect x="18" y="18" width="72" height="72" rx="16" fill="'+BG+'"/>'+svg_paths(SHAPES)+'</svg>'
def vector(shapes):
 text=''.join(f'<path android:fillColor="{c}" android:pathData="{d}"/>' for c,d in shapes)
 return f'<vector xmlns:android="{NS}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">{text}</vector>\n'
def write_xml(path,text):
 ET.fromstring(text)
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text)
def install(android_main):
 res=android_main/'res'
 for folder in ('drawable','mipmap-anydpi','mipmap-anydpi-v26','mipmap-anydpi-v33','values'):
  (res/folder).mkdir(exist_ok=True,parents=True)
 write_xml(res/'drawable'/f'{NAME}_foreground.xml',vector(SHAPES))
 write_xml(res/'drawable'/f'{NAME}_monochrome.xml',vector(INK))
 write_xml(res/'values'/f'{NAME}.xml',f'<resources><color name="{NAME}_background">{BG}</color></resources>\n')
 # Crop/center legacy paths using a vector transform; same silhouette on older launchers.
 legacy=vector(SHAPES).replace('>', '><path android:fillColor="'+BG+'" android:pathData="M24,0H84Q108,0 108,24V84Q108,108 84,108H24Q0,108 0,84V24Q0,0 24,0Z"/><group android:pivotX="54" android:pivotY="54" android:scaleX="1.42" android:scaleY="1.42">',1).replace('</vector>','</group></vector>')
 write_xml(res/'mipmap-anydpi'/f'{NAME}.xml',legacy)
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

