"""Render model 16 from upper exterior video views only."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(Path(__file__).parent/'video-hip-house.js').read_text()
assert '</script' not in code.lower()
patch('function photoRoofThree(m,wire,colorObj,wallObj,woodObj){',code+'\nfunction photoRoofThree(m,wire,colorObj,wallObj,woodObj){\n if(m.photoId===4){videoHipHouseThree(m,wire,colorObj,wallObj,woodObj);return;}')
patch(" {roof:'#484a4f',wall:'#e5e3e1',wood:'#e9701c',frame:'#212327',glass:'#525655'}"," {roof:'#484a4f',wall:'#e5e3e1',wood:'#e9701c',frame:'#212327',glass:'#525655'},\n {roof:'#414450',wall:'#eeebe4',wood:'#777776',frame:'#191b1e',glass:'#524b39'}")
patch("const enabled=state.shape==='photo_video_modern'?videoHouseReference:photoLookEnabled;","const enabled=state.shape==='photo_video_hip'?videoHipReference:state.shape==='photo_video_modern'?videoHouseReference:photoLookEnabled;")
patch("if(state.shape==='photo_video_modern')videoHouseReference=!videoHouseReference;else photoLookEnabled=!photoLookEnabled;","if(state.shape==='photo_video_hip')videoHipReference=!videoHipReference;else if(state.shape==='photo_video_modern')videoHouseReference=!videoHouseReference;else photoLookEnabled=!photoLookEnabled;")
patch("        } else if (state.shape === 'photo_video_modern') {","        } else if (state.shape === 'photo_video_hip') {\n          camOrbit.theta=.40;camOrbit.phi=1.30;camOrbit.radius=fullFitDist*.91;camOrbit.target.z=.6;\n        } else if (state.shape === 'photo_video_modern') {")
patch("if(m.photoId===3)document.getElementById('estimateNotice').textContent+=","if(m.photoId===4)document.getElementById('estimateNotice').textContent+=' ແບບ 16: ສັນມຸກໜ້າ 2 ອັນເຊື່ອມເຂົ້າຫາຫຼັງຄາຫຼັກ; ແຍກຄຳນວນ 3 ສ່ວນ, ບໍ່ນັບພື້ນທີ່ຊ້ຳ. ຄວາມຍາວສັນ ແລະ ຮ່ອງຕະເຂ້ອາດປ່ຽນຈາກແບບເກົ່າ. ສັດສ່ວນຈຳລອງຈາກພາບພາຍນອກ. ';\n      if(m.photoId===3)document.getElementById('estimateNotice').textContent+=")
p.write_text(s)
