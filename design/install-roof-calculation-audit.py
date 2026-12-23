"""Reconcile complex legacy model estimates with their displayed geometry."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
code=(Path(__file__).parent/'legacy-roof-takeoff.js').read_text()
patch('function calculateRoofMetrics() {',code+'\nfunction calculateRoofMetrics() {')
patch('      const slopedArea = effectivePlanArea * slopeFactor;', '''      // The five legacy forms used simplified formula estimates; replace the
      // primary area with the exact visible surfaces of their own 3D templates.
      const legacyAreaBefore=effectivePlanArea*slopeFactor;
      const legacy=legacyRoofTakeoff(state.shape,totalX,totalZ,effEave,tanT,roofHeight);
      if(legacy){effectivePlanArea=legacy.plan;slopeFactor=legacy.slope/legacy.plan;
        const sum=a=>a.reduce((n,v)=>n+v,0);
        ridgeLength=sum(legacy.runs.ridge);hipLength=sum(legacy.runs.hip);valleyLength=sum(legacy.runs.valley);vergeLength=sum(legacy.runs.verge);
      }
      const slopedArea = effectivePlanArea * slopeFactor;''')
# Apply per-run rounding for the five reconciled models before screw calculation.
patch('        totalScrews = Math.ceil(totalMainTiles * 1.1 + (ridgeTiles + hipTiles + vergeTiles) * 2);','''        if(legacy){const count=(a,k)=>a.reduce((n,v)=>n+Math.ceil(v*k-1e-9),0);ridgeTiles=count(legacy.runs.ridge,3.3);hipTiles=count(legacy.runs.hip,3.3);vergeTiles=count(legacy.runs.verge,3.3);}
        totalScrews = Math.ceil(totalMainTiles * 1.1 + (ridgeTiles + hipTiles + vergeTiles) * 2);''')
patch('        totalScrews = Math.ceil(totalMainTiles * 4 + (ridgeTiles + hipTiles + vergeTiles) * 2);','''        if(legacy){const count=(a,k)=>a.reduce((n,v)=>n+Math.ceil(v*k-1e-9),0);ridgeTiles=count(legacy.runs.ridge,2.25);hipTiles=count(legacy.runs.hip,2.25);vergeTiles=count(legacy.runs.verge,1.05);}
        totalScrews = Math.ceil(totalMainTiles * 4 + (ridgeTiles + hipTiles + vergeTiles) * 2);''')
patch('        W, L, E: effEave, thetaDeg, tanT, photoId, photoGeometry,','''        W, L, E: effEave, thetaDeg, tanT, photoId, photoGeometry,
        geometryAreaVerified:!!legacy||!!photoGeometry,legacyAreaBefore,
        legacyGross:legacy?.gross??null,legacyPitchMin:legacy?Math.min(...legacy.rows.map(r=>r.pitchMin)):null,legacyPitchMax:legacy?Math.max(...legacy.rows.map(r=>r.pitchMax)):null,
        legacyTakeoffUnavailable:legacyTakeoffShapes.has(state.shape)&&!legacy,''')
a="if(m.photoId===4)document.getElementById('estimateNotice').textContent+="
patch(a,"if(m.legacyGross!==null){document.getElementById('estimateNotice').textContent+=' ປັບ BOQ ຕາມຜິວ 3D ທີ່ເຫັນ ('+m.slopedArea.toFixed(2)+' ມ²), ບໍ່ນັບບ່ອນຊ້ອນກັນຊ້ຳ. ມຸມລາດຂອງແບບ '+m.legacyPitchMin.toFixed(1)+'–'+m.legacyPitchMax.toFixed(1)+'°. ສັນ/ຕະເຂ້/ຂອບແມ່ນຄ່າປະເມີນຈາກແບບ; ກວດລາຍລະອຽດຮອຍຕໍ່ແລະວັດຂະໜາດຈິງ. ';}\n      if(m.legacyTakeoffUnavailable)document.getElementById('estimateNotice').textContent+=' ແຈ້ງເຕືອນ: ຂະໜາດນີ້ບໍ່ສາມາດກວດແບບ 3D ໄດ້; ຢ່ານຳຄ່ານີ້ໄປສັ່ງຊື້. ';\n      "+a)
patch("const reviewed=isQuote()&&$('quoteReviewed').checked&&reviewToken===quoteToken(p,snap,t,opts);","const reviewed=isQuote()&&$('quoteReviewed').checked&&reviewToken===quoteToken(p,snap,t,opts)&&(!calculateRoofMetrics().legacyTakeoffUnavailable||!!state.accessoryTakeoff);")
patch("if(t.lines.some(x=>!x.unitPrice)||!opts.reference||(opts.validUntil&&opts.validUntil<opts.date))$('quoteReviewed').checked=false;", "if(t.lines.some(x=>!x.unitPrice)||!opts.reference||(opts.validUntil&&opts.validUntil<opts.date)||(calculateRoofMetrics().legacyTakeoffUnavailable&&!state.accessoryTakeoff))$('quoteReviewed').checked=false;")
# Explicit alternative for manufacturer-specific SCG Hybrid curved caps.
# Existing saved generic profiles remain unchanged; selecting the real product
# uses the published rates and keeps quantities/notes/quote persistence aligned.
patch("      twinSize: 120,", "      twinSize: 120,\n      twinAccessoryProfile: 'generic',")
patch("      const coverW = isCpac ? 0.30 : 0.45;", "      const twinCapRates=state.twinAccessoryProfile==='scgHybrid'?{ridge:2.2,hip:3.15,verge:2}:{ridge:2.25,hip:2.25,verge:1.05};\n      const coverW = isCpac ? 0.30 : 0.45;")
patch("Math.ceil(ridgeLength * 2.25);","Math.ceil(ridgeLength * twinCapRates.ridge);")
patch("4*Math.ceil(hipLength/4*2.25) : Math.ceil(hipLength * 2.25);","4*Math.ceil(hipLength/4*twinCapRates.hip) : Math.ceil(hipLength * twinCapRates.hip);")
patch("Math.ceil(slopeRunLen*1.05) : Math.ceil(vergeLength * 1.05);","Math.ceil(slopeRunLen*twinCapRates.verge) : Math.ceil(vergeLength * twinCapRates.verge);")
patch("ridgeTiles=count(legacy.runs.ridge,2.25);hipTiles=count(legacy.runs.hip,2.25);vergeTiles=count(legacy.runs.verge,1.05);","ridgeTiles=count(legacy.runs.ridge,twinCapRates.ridge);hipTiles=count(legacy.runs.hip,twinCapRates.hip);vergeTiles=count(legacy.runs.verge,twinCapRates.verge);")
patch("        density,\n        baseMainTiles,","        density, twinCapRates,\n        baseMainTiles,")
patch("              <option value=\"150\" data-density=\"1.709\">ຂະໜາດ 50 × 150 ຊມ. — 1.71 ແຜ່ນ/ມ²</option>\n            </select>","              <option value=\"150\" data-density=\"1.709\">ຂະໜາດ 50 × 150 ຊມ. — 1.71 ແຜ່ນ/ມ²</option>\n            </select>\n            <label for=\"twinAccessoryProfile\" class=\"block text-[11px] font-bold text-slate-700\">ຊຸດຄອບລອນຄູ່ (ກວດຕາມຮຸ່ນສິນຄ້າ)</label>\n            <select id=\"twinAccessoryProfile\" class=\"w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white\"><option value=\"generic\">ທົ່ວໄປ: ສັນ 2.25 / ຕະເຂ້ 2.25 / ປັ້ນລົມ 1.05</option><option value=\"scgHybrid\">SCG ລອນຄູ່ Hybrid ຄອບໂຄ້ງ: 2.2 / 3.15 / 2</option></select>")
patch("      document.getElementById('selectTwinSize').addEventListener('change', (e) => {","      document.getElementById('twinAccessoryProfile').addEventListener('change',e=>{state.twinAccessoryProfile=e.target.value==='scgHybrid'?'scgHybrid':'generic';updateAllUI();});\n      document.getElementById('selectTwinSize').addEventListener('change', (e) => {")
patch("      document.getElementById('selectedShapeBadge').textContent = shapeNamesLao[state.shape];","      document.getElementById('twinAccessoryProfile').value=state.twinAccessoryProfile==='scgHybrid'?'scgHybrid':'generic';\n      document.getElementById('selectedShapeBadge').textContent = shapeNamesLao[state.shape];")
patch("'trimStyle', 'tileFinish', 'lightingMode'].includes(k)","'trimStyle', 'tileFinish', 'lightingMode', 'twinAccessoryProfile'].includes(k)")
patch("        twinSize: [120, 150],","        twinSize: [120, 150],\n        twinAccessoryProfile:['generic','scgHybrid'],")
patch("      pro('selectTwinSize').value = state.twinSize;","      pro('selectTwinSize').value = state.twinSize;\n      pro('twinAccessoryProfile').value=state.twinAccessoryProfile;")
patch("state.twinSize,state.wastagePct,state.accessoryTakeoff","state.twinSize,state.twinAccessoryProfile,state.wastagePct,state.accessoryTakeoff")
patch("name: 'ຄອບສັນຫຼັງຄາລອນຄູ່ (ໜ້າກວ້າງໃຊ້ງານ 45 ຊມ.)',","name: state.twinAccessoryProfile==='scgHybrid'?'ຄອບສັນໂຄ້ງ SCG Hybrid':'ຄອບສັນຫຼັງຄາລອນຄູ່ (ທົ່ວໄປ)',")
patch("name: 'ຄອບສັນຕະເຂ້ລອນຄູ່ (Double-Wave Hip Cap)',","name: state.twinAccessoryProfile==='scgHybrid'?'ຄອບໂຄ້ງຕະເຂ້ SCG Hybrid':'ຄອບສັນຕະເຂ້ລອນຄູ່ (Double-Wave Hip Cap)',")
patch("name: 'ຄອບປິດຂ້າງ / ປັ້ນລົມລອນຄູ່ (ຍາວໃຊ້ງານ 100 ຊມ.)',","name: state.twinAccessoryProfile==='scgHybrid'?'ຄອບຂ້າງ SCG Hybrid':'ຄອບປິດຂ້າງ / ປັ້ນລົມລອນຄູ່ (ທົ່ວໄປ)',")
patch("ຄວາມຍາວສັນ ${m.ridgeLength.toFixed(2)} ມ. × 2.25 ກ້ອນ/ມ.","ຄວາມຍາວສັນ ${m.ridgeLength.toFixed(2)} ມ. × ${m.twinCapRates.ridge} ກ້ອນ/ມ.")
patch("ຄວາມຍາວຕະເຂ້ ${m.hipLength.toFixed(2)} ມ. × 2.25 ກ້ອນ/ມ.","ຄວາມຍາວຕະເຂ້ ${m.hipLength.toFixed(2)} ມ. × ${m.twinCapRates.hip} ກ້ອນ/ມ.")
patch("ຄວາມຍາວປັ້ນລົມ ${m.vergeLength.toFixed(2)} ມ. × 1.05 ແຜ່ນ/ມ.","ຄວາມຍາວປັ້ນລົມ ${m.vergeLength.toFixed(2)} ມ. × ${m.twinCapRates.verge} ແຜ່ນ/ມ.")
patch("ຄອບສັນລອນຄູ່ (2.25 ກ້ອນ/ມ.): ${m.ridgeLength.toFixed(2)} ມ. × 2.25","ຄອບສັນລອນຄູ່ (${m.twinCapRates.ridge} ກ້ອນ/ມ.): ${m.ridgeLength.toFixed(2)} ມ. × ${m.twinCapRates.ridge}")
patch("ຄອບຕະເຂ້ລອນຄູ່ (2.25 ກ້ອນ/ມ.): ${m.hipLength.toFixed(2)} ມ. × 2.25","ຄອບຕະເຂ້ລອນຄູ່ (${m.twinCapRates.hip} ກ້ອນ/ມ.): ${m.hipLength.toFixed(2)} ມ. × ${m.twinCapRates.hip}")
patch("ຄອບປິດຂ້າງ/ປັ້ນລົມ (1.05 ແຜ່ນ/ມ.): ${m.vergeLength.toFixed(2)} ມ. × 1.05","ຄອບປິດຂ້າງ/ປັ້ນລົມ (${m.twinCapRates.verge} ແຜ່ນ/ມ.): ${m.vergeLength.toFixed(2)} ມ. × ${m.twinCapRates.verge}")
patch("if (Math.min(m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg) < minPitch) {","if (Math.min(m.legacyPitchMin??m.thetaDeg,m.photoGeometry?.porchPitch??m.thetaDeg) < minPitch) {")
p.write_text(s)
