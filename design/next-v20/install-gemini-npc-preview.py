"""Private preview only: selected NPC appearance and the user's generated 2D reference.
The walking 3D model is procedural, not reconstructed from the photograph."""
from pathlib import Path
import sys,base64
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a));s=s.replace(a,b,1)
once("const blue=mat(0x1456c7),blueShade=mat(0x103b95),gold=mat(0xf4cc45),skin=mat(0xda9d76),skinLight=mat(0xe4ae88),hair=mat(0x132235),trouser=mat(0x263348),shoe=mat(0x142239)","const blue=mat(0x24579b,.82),blueShade=mat(0x183b6a),gold=mat(0xd9bd64),skin=mat(0xd7a17e),skinLight=mat(0xe4b08d),hair=mat(0x171b20),trouser=mat(0x202023,.87),shoe=mat(0xece9e3,.76)")
once("box('npc-sole-'+side,x+dx,.023,.075,.143,.035,.235,ink);","box('npc-sole-'+side,x+dx,.023,.075,.143,.035,.235,white);")
once("egg('npc-hips',0,.86,0,.205,.124,.134,trouser);box('npc-belt',0,.927,.012,.326,.045,.24,shoe);","egg('npc-hips',0,.86,0,.205,.124,.134,trouser);box('npc-belt',0,.927,.012,.326,.045,.24,ink);")
once("wrist:[.149,1.10,.232]","wrist:[.285,.983,.071]")
a=s.index(" box('npc-tape',-.284,.945,.08")
b=s.index(" // Head geometry",a)
s=s[:a]+""" // Neutral natural arms, watch detail matching generated character reference.
 const watch=box('npc-watch-band',.285,1.006,.071,.086,.027,.078,ink);
 const watchFace=egg('npc-watch-face',.32,1.006,.099,.024,.022,.008,clip);
"""+s[b:]
asset=base64.b64encode((d/'private-npc'/'SMART-ROOF-NPC-GEMINI.webp').read_bytes()).decode()
once('<div class="sg-content"><label for="srGuideTopic"', '<div class="sg-content"><div id="srGeminiNpcCard" style="display:flex;align-items:center;gap:10px;background:#edf7f9;border:1px solid #c6dce3;border-radius:12px;margin-bottom:10px;padding:8px"><img id="srGeminiNpcReference" alt="ຮູບ NPC ເຕັມໂຕ" style="height:108px;width:81px;object-fit:contain;border-radius:8px;background:#e8e5dc" src="data:image/webp;base64,'+asset+'"><div style="font-size:12px"><b>SMART ROOF NPC</b><p style="margin:4px 0">ຜູ້ຊ່ວຍວຽກໂຄງຫຼັງຄາ</p><small>ແບບອ້າງອີງ Gemini · ໃຊ້ໄດ້ອັອຟລາຍ</small></div></div><label for="srGuideTopic"')
p.write_text(s)
