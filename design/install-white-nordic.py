from pathlib import Path
import sys
p=Path(sys.argv[1]); root=Path(__file__).parent; s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(root/'roof-ref23.js').read_text()
assert '</script' not in code.lower()
s=s.replace('</head>','<script>\n'+code+'\n</script>\n</head>',1)
patch("'photo_ref21','photo_ref22'];","'photo_ref21','photo_ref22','photo_ref23'];")
patch('roofRef21,roofRef22][id-5]','roofRef21,roofRef22,roofRef23][id-5]')
patch('roofRef21Facade,roofRef22Facade][m.photoId-5]','roofRef21Facade,roofRef22Facade,roofRef23Facade][m.photoId-5]')
patch("{roof:'#70747d',wall:'#f3f3f0',wood:'#4c4138',trim:'#ffffff'}","{roof:'#70747d',wall:'#f3f3f0',wood:'#4c4138',trim:'#ffffff'},\n {roof:'#e5e5df',wall:'#f0eee7',wood:'#d6b48a',trim:'#f9f8f4'}")
patch('[79,67,56]][m.photoId-5]','[79,67,56],[209,178,136]][m.photoId-5]')
patch("glass=mat(m.photoId===10?'#8eacaa':look?'#c2baa3':state.glassColor","glass=mat(m.photoId===10&&look?'#8eacaa':m.photoId===11&&look?'#697174':look?'#c2baa3':state.glassColor")
patch("map:wire||m.photoId===10?null:videoHipFacadeTexture('glass')","map:wire||m.photoId===10||m.photoId===11?null:videoHipFacadeTexture('glass')")
patch("roof=mat(wire?colorObj.hex:look?'#767d86':'#ffffff'","roof=mat(wire?colorObj.hex:look&&m.photoId!==11?'#767d86':'#ffffff'")
patch("const cap=mat(look?'#555e69':'#767a7e');","const cap=mat(look&&m.photoId===11?'#f5f3ed':look?'#555e69':'#767a7e');")
patch("e.type==='valley'?dark:e.type==='eave'||e.type==='verge'?(m.photoId===10?cap:trim):cap","e.type==='valley'?(m.photoId===11?cap:dark):e.type==='eave'||e.type==='verge'?(m.photoId===10?cap:trim):cap")
patch("m.photoId===10?(e.type==='ridge'||e.type==='hip'?.17:.085):e.type==='eave'||e.type==='verge'?.105:.085","m.photoId===11?(e.type==='ridge'?.145:e.type==='valley'?.065:.125):m.photoId===10?(e.type==='ridge'||e.type==='hip'?.17:.085):e.type==='eave'||e.type==='verge'?.105:.085")
patch('"gable": "photo_ref21"}','"gable": "photo_ref21", "photo_nordic_gable": "photo_ref23"}')
patch('const shapeNamesLao = {','const shapeNamesLao = {\nphoto_ref23: "13. Nordic ຈົ່ວຂາວ · ມຸກຕ່ຳ + ຈົ່ວຕັດ",')
patch('[25,8,25,25,30,25][photoShapeId','[25,8,25,25,30,25,30][photoShapeId')
patch('[-.58,.52,.06,-.52,-.58,-.48][metrics.photoId-5]','[-.58,.52,.06,-.52,-.58,-.48,.20][metrics.photoId-5]')
patch('[1.12,1.30,1.39,1.08,1.27,1.04][metrics.photoId-5]','[1.12,1.30,1.39,1.08,1.27,1.04,1.32][metrics.photoId-5]')
# The existing family button for Nordic must route to its grouped default.
# Generic buttons use selectRoofFamily; ensure direct special handlers route too.
p.write_text(s)
