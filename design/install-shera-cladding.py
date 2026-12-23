"""Install a visual SHERA-inspired cladding option without altering quantities or roof geometry."""
import sys
from pathlib import Path
p = Path(sys.argv[1]); s = p.read_text()
def patch(before, after):
    global s
    assert s.count(before)==1, (before,s.count(before))
    s=s.replace(before,after,1)

code=(Path(__file__).parent/'shera-cladding.js').read_text()
assert '</script' not in code.lower()
patch('    function rebuild3DScene(m) {',code+'\n    function rebuild3DScene(m) {')
patch('        const clapboardTex = createClapboardWallTexture(wallObj.hex);','''        const shera = !isWire && roofCladdingChoice!=='original';
        const clapboardTex = shera||isWire ? null : createClapboardWallTexture(wallObj.hex);''')
patch('          roughness: 0.72,\n          wireframe: isWire\n        });','''          roughness: 0.72,
          wireframe: isWire,
          ...(shera ? roofCladdingMaps() : {})
        });''')
patch(" const wall=mat(wallObj.hex),wood=", " const shera=!wire&&roofCladdingChoice!=='original';\n const wall=mat(wallObj.hex,shera?roofCladdingMaps():{}),wood=")
patch("g.walls.forEach((w,i)=>poly(w.points,w.color==='#a67c57'?wood:wall,'photo-wall-'+i));", """g.walls.forEach((w,i)=>poly(w.points,!shera&&w.color==='#a67c57'?wood:wall,'photo-wall-'+i));
 if(shera)applyRoofCladdingUV(houseGroup,wall);""")
patch("buildRainSystem(isWire);\n      } catch (err)", "if(shera)applyRoofCladdingUV(houseGroup,wallMat);\nbuildRainSystem(isWire);\n      } catch (err)")
patch("            <!-- 2D Technical Top-Down Plan Canvas -->",'''            <div id="roofCladdingControls" class="bg-slate-50 border-y border-slate-200 px-3 py-2 space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label for="roofCladdingSelect" class="text-sm font-extrabold text-slate-800">ຜິວຝາ ແລະໄມ້ບົວ 3D · SHERA</label>
                <select id="roofCladdingSelect" aria-describedby="roofCladdingNote" class="rounded-lg border border-slate-400 bg-white text-sm text-slate-800 px-2 min-h-[44px] max-w-full"
                  oninput="event.stopPropagation()" onchange="event.stopPropagation();setRoofCladding(this.value)">
                  <option value="original">ຜິວຝາເດີມ</option>
                  <option value="teak">SHERA · ໂທນໄມ້ສັກ</option>
                  <option value="walnut">SHERA · ນ້ຳຕານເຂັ້ມ</option>
                  <option value="grey">SHERA · ເທົາທຳມະຊາດ</option>
                </select>
              </div>
              <p id="roofCladdingNote" class="text-xs text-slate-600">ສີຈຳລອງສຳລັບ 3D ສົມຈິງ; ບໍ່ປ່ຽນຈຳນວນ ຫຼື ລາຄາໃນ BOQ.</p>
            </div>
            <!-- 2D Technical Top-Down Plan Canvas -->''')
patch("        state.viewMode = mode;","        state.viewMode = mode;\n        document.getElementById('roofCladdingControls').hidden=mode!=='realistic';")
patch("      if(document.getElementById(\"ppList\")) renderPaintLines();", """      document.getElementById('roofCladdingSelect').value=roofCladdingChoice;
      if(document.getElementById("ppList")) renderPaintLines();""")
# Add real profile pieces without changing the underlying window, wall or roof geometry.
patch("        const solidWoodTrimMat = new THREE.MeshStandardMaterial({", "        const solidWoodTrimMat = shera?roofCladdingTrim():new THREE.MeshStandardMaterial({")
patch("        const fasciaMat = trimMode === 'gold'", "        const fasciaMat = shera&&trimMode!=='gold'?solidWoodTrimMat:trimMode === 'gold'")
patch("          houseGroup.add(group);\n        }\n\n        function addShrubCluster", """          if(shera){
            for(const sign of [-1,1])facadePart(group,'shera-opening-casing',solidWoodTrimMat,sign*(widthW/2+.046),0,.050,.088,heightH+.17,.069);
            facadePart(group,'shera-opening-head',solidWoodTrimMat,0,heightH/2+.067,.063,widthW+.215,.095,.086);
          }
          houseGroup.add(group);
        }

        function addShrubCluster""")
patch("if(shera)applyRoofCladdingUV(houseGroup,wallMat);","if(shera){applyRoofCladdingUV(houseGroup,wallMat);applyRoofTrimUV(houseGroup,solidWoodTrimMat);}")
patch("          applySharedCottageDetails();\n          buildRainSystem(isWire);\n          return;","          applySharedCottageDetails();\n          if(shera){applyRoofCladdingUV(houseGroup,wallMat);applyRoofTrimUV(houseGroup,solidWoodTrimMat);}\n          buildRainSystem(isWire);\n          return;")
patch(" const frameMat=isShed?white:frames;", " const frameMat=isShed?white:frames, sheraTrim=shera?roofCladdingTrim():null;")
patch("w/count*.36,h,.022,contrastWood,name","w/count*.36,h,.022,sheraTrim||contrastWood,name")
patch("  box(x,y-h/2-.055,z+.077,w+.20,.055,.14,concrete,name+'-sill');","""  box(x,y-h/2-.055,z+.077,w+.20,.055,.14,concrete,name+'-sill');
  if(sheraTrim){
   for(const sign of [-1,1])box(x+sign*(w/2+.069),y,z+.059,.071,h+.17,.050,sheraTrim,'shera-opening-casing');
   box(x,y+h/2+.070,z+.061,w+.218,.069,.068,sheraTrim,'shera-opening-head');
  }""")
patch("g.lines.forEach(e=>beam(e.a,e.b,trim,'photo-'+e.type));","g.lines.forEach(e=>beam(e.a,e.b,sheraTrim&&state.trimStyle!=='gold'&&['eave','verge','highEdge'].includes(e.type)?sheraTrim:trim,'photo-'+e.type));")
patch("w*.025),h,.036,wood,'facade-nordic-gable-batten'","w*.025),h,.036,sheraTrim||wood,'facade-nordic-gable-batten'")
patch("trim,'photo-fascia-corner'","(state.trimStyle!=='gold'&&sheraTrim)||trim,'photo-fascia-corner'")
patch(" box(porchCenter,.23,m.totalZ/2+1.55,Math.min(.84,porchW*.48),.022,.38,shade,'photo-porch-mat');",""" box(porchCenter,.23,m.totalZ/2+1.55,Math.min(.84,porchW*.48),.022,.38,shade,'photo-porch-mat');
 if(sheraTrim)applyRoofTrimUV(houseGroup,sheraTrim);""")
p.write_text(s)
