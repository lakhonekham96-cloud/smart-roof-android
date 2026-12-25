"""Offline native launcher concept selected by Luu. No external photos in launcher."""
from pathlib import Path
import sys,shutil,re,base64
from xml.etree import ElementTree as ET
d=Path(__file__).parent
NS='http://schemas.android.com/apk/res/android'
name='smart_roof_signal'
def write(p,s):
 ET.fromstring(s);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s)
def vector(mono=False):
 colors=['#FFFFFF']*4 if mono else ['#65E5D4','#F5FBFD','#F5FBFD','#A0FFF1']
 roof,wall,node,spark=colors
 return f'''<vector xmlns:android="{NS}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
 <path android:strokeColor="{roof}" android:strokeWidth="5.6" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M28,55 L54,33 L80,55"/>
 <path android:strokeColor="{wall}" android:strokeWidth="4.6" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M35.5,54 L35.5,73 L72.5,73 L72.5,54 M54,73 L54,58 H62"/>
 <path android:fillColor="{roof}" android:pathData="M65,58 A3,3 0,1 1,59,58 A3,3 0,1 1,65,58 Z"/>
 <path android:strokeColor="{spark}" android:strokeWidth="1.8" android:strokeLineCap="round" android:fillColor="#00000000" android:pathData="M70.5,25 V30 M68,27.5 H73"/>
 </vector>'''
def install(main):
 res=main/'res'
 write(res/'drawable'/f'{name}_foreground.xml',vector())
 write(res/'drawable'/f'{name}_monochrome.xml',vector(True))
 write(res/'values'/f'{name}.xml',f'<resources><color name="{name}_background">#102C3B</color></resources>')
 png=res/'drawable-nodpi'/f'{name}_legacy.png';png.parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(d/'icons'/'01-roof-signal.png',png)
 write(res/'mipmap-anydpi'/f'{name}.xml',f'<bitmap xmlns:android="{NS}" android:src="@drawable/{name}_legacy" android:gravity="fill"/>')
 for api in (26,33):
  mono=f'<monochrome android:drawable="@drawable/{name}_monochrome"/>' if api==33 else ''
  write(res/f'mipmap-anydpi-v{api}'/f'{name}.xml',f'<adaptive-icon xmlns:android="{NS}"><background android:drawable="@color/{name}_background"/><foreground android:drawable="@drawable/{name}_foreground"/>{mono}</adaptive-icon>')
 manifest=main/'AndroidManifest.xml';ET.register_namespace('android',NS);t=ET.parse(manifest)
 app=t.getroot().find('application');assert app is not None
 for k in ('icon','roundIcon'):app.set(f'{{{NS}}}{k}',f'@mipmap/{name}')
 t.write(manifest,encoding='utf-8',xml_declaration=True)
def header(p):
 s=p.read_text()
 svg=(d/'icons'/'01-roof-signal.svg').read_text().replace('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"','<svg id="smartRoofBrand2027" aria-hidden="true" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"')
 s,n=re.subn(r'<svg id="smartRoofBrand2027"[^>]*>.*?</svg>',lambda m:svg.strip(),s,count=1,flags=re.S)
 if n!=1:
  mark='data:image/png;base64,'+base64.b64encode((d/'icons'/'01-roof-signal.png').read_bytes()).decode()
  s,n=re.subn(r'(<img class="sr-guide-avatar sr-brand-mark"[^>]*?src=")[^"]+("[^>]*>)',lambda m:m.group(1)+mark+m.group(2),s,count=1,flags=re.S)
  assert n==1,'launcher header marker missing'
 p.write_text(s);return True
if __name__=='__main__':
 p=Path(sys.argv[1]);header(p)
 if len(sys.argv)>2:install(Path(sys.argv[2]))
