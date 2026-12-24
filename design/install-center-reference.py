"""Add one centered hip porch variation, keeping the existing roof families/keys."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);root=Path(__file__).parent;s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(root/'roof-ref22.js').read_text()
assert '</script' not in code.lower()
s=s.replace('</head>','<script>\n'+code+'\n</script>\n</head>',1)
patch("'photo_ref20','photo_ref21'];","'photo_ref20','photo_ref21','photo_ref22'];")
patch('roofRef20,roofRef21][id-5]','roofRef20,roofRef21,roofRef22][id-5]')
patch('roofRef20Facade,roofRef21Facade][m.photoId-5]','roofRef20Facade,roofRef21Facade,roofRef22Facade][m.photoId-5]')
patch("{roof:'#39414b',wall:'#f4f0e6',wood:'#bb7843',trim:'#b87947'}","{roof:'#39414b',wall:'#f4f0e6',wood:'#bb7843',trim:'#b87947'},\n {roof:'#70747d',wall:'#f3f3f0',wood:'#4c4138',trim:'#ffffff'}")
patch('[180,118,62]][m.photoId-5]','[180,118,62],[79,67,56]][m.photoId-5]')
# The customer reference has cool grey tile cap/edge and green-grey glazing.
patch("glass=mat(look?'#c2baa3':state.glassColor", "glass=mat(m.photoId===10?'#8eacaa':look?'#c2baa3':state.glassColor")
patch("roughness:.2,metalness:.18,map:wire?null:videoHipFacadeTexture('glass')", "roughness:.2,metalness:.18,map:wire||m.photoId===10?null:videoHipFacadeTexture('glass')")
patch("e.type==='eave'||e.type==='verge'?trim:cap,'ref-'+e.type,e.type==='eave'||e.type==='verge'?.105:.085", "e.type==='eave'||e.type==='verge'?(m.photoId===10?cap:trim):cap,'ref-'+e.type,m.photoId===10?(e.type==='ridge'||e.type==='hip'?.17:.085):e.type==='eave'||e.type==='verge'?.105:.085")

patch("const roofReferenceFamilies=Object.freeze(", "const roofReferenceFamilies=Object.freeze(") # anchor
patch('"thai_porch_hip": "photo_ref17"','"thai_porch_hip": "photo_ref22"')
patch('function roofShapeFamily(shape){return Object.keys(roofReferenceFamilies).find(k=>roofReferenceFamilies[k]===shape)||shape}',"function roofShapeFamily(shape){return shape==='photo_ref17'?'thai_porch_hip':Object.keys(roofReferenceFamilies).find(k=>roofReferenceFamilies[k]===shape)||shape}")
patch('if(shape!==family&&shape!==roofReferenceFamilies[family])return;', "if(shape!==family&&shape!==roofReferenceFamilies[family]&&!(family==='thai_porch_hip'&&shape==='photo_ref17'))return;")
patch("[[variant,'ແບບໃໝ່ຕາມຮູບ'],[family,'ແບບເກົ່າ']]", "(family==='thai_porch_hip'?[[variant,'ມຸກກາງ · ແບບລູກຄ້າ'],['photo_ref17','ມຸກຂ້າງ · ແບບກ່ອນ'],[family,'ແບບເກົ່າ']]:[[variant,'ແບບໃໝ່ຕາມຮູບ'],[family,'ແບບເກົ່າ']])")
patch('const shapeNamesLao = {','const shapeNamesLao = {\nphoto_ref22: "10. ປັ້ນຫຍາມຸກກາງ · ແບບລູກຄ້າ",')
patch('[25,8,25,25,30][photoShapeId','[25,8,25,25,30,25][photoShapeId')
patch('[-.58,.52,.06,-.52,-.58][metrics.photoId-5]','[-.58,.52,.06,-.52,-.58,-.48][metrics.photoId-5]')
patch('[1.12,1.30,1.39,1.08,1.27][metrics.photoId-5]','[1.12,1.30,1.39,1.08,1.27,1.04][metrics.photoId-5]')
p.write_text(s)
