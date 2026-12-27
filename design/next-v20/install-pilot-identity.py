"""Create optional side-by-side *test* package only; original production package and branch untouched."""
from pathlib import Path
import sys
r=Path(sys.argv[1]);gradle=r/'build.gradle';s=gradle.read_text()
assert s.count("applicationId 'la.smartroof.app'")==1
gradle.write_text(s.replace("applicationId 'la.smartroof.app'","applicationId 'la.smartroof.app.painttest'"))
m=r/'src/main/AndroidManifest.xml';s=m.read_text()
assert s.count('android:label="SMART ROOF 3D"')==1
assert s.count('android:authorities="la.smartroof.app.paintshare"')==1
m.write_text(s.replace('android:label="SMART ROOF 3D"','android:label="SMART ROOF PAINT TEST"').replace('android:authorities="la.smartroof.app.paintshare"','android:authorities="la.smartroof.app.painttest.paintshare"'))
count=0
for p in (r/'src/main/java').rglob('*.java'):
 s=p.read_text()
 count+=s.count('"la.smartroof.app.paintshare"')
 if '"la.smartroof.app.paintshare"' in s:p.write_text(s.replace('"la.smartroof.app.paintshare"','"la.smartroof.app.painttest.paintshare"'))
assert count==2,count
h=r/'src/main/assets/index.html';s=h.read_text()
assert s.count('              SMART ROOF 3D\n            </h1>')==1
s=s.replace('              SMART ROOF 3D\n            </h1>','              SMART ROOF PAINT TEST · V2.0\n            </h1>',1)
assert s.count('rounded-md">V7.7</span>')==1
s=s.replace('rounded-md">V7.7</span>','rounded-md">V2.0</span>',1)
# Correct the old printable header, leaving named report DOM IDs and formulas untouched.
s=s.replace('ລະບົບຄຳນວນກະເບື້ອງ 3D ຄົບວົງຈອນ — SMART ROOF 3D PRO V6.6','ລະບົບຄຳນວນກະເບື້ອງ 3D ຄົບວົງຈອນ — SMART ROOF PAINT TEST V2.0')
h.write_text(s)
