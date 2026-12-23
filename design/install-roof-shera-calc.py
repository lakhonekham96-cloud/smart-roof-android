"""Install the isolated SMART SHERA calculator in the packaged SMART ROOF HTML."""
from pathlib import Path
import re
import sys

design = Path(__file__).resolve().parent
path = Path(sys.argv[1])
html = path.read_text(encoding="utf-8")
if 'id="roofSheraCalc"' in html:
    raise SystemExit("SHERA calculator already installed")
anchor = '<section id="roofDimPanel"'
assert html.count(anchor) == 1, "unique roof dimension panel anchor missing"
html = html.replace(anchor, (design / "roof-shera-calc.html").read_text(encoding="utf-8") + "\n" + anchor, 1)
launcher = '<button type="button" id="roofSheraCalcLaunch" aria-controls="roofSheraCalc">SHERA · ຄຳນວນ &amp; BOQ ແຍກ</button>'
# The calculator itself remains available directly below the studio in all modes.
# Link it from the SHERA styling panel only if its independent marker exists.
style_anchor = re.compile(r'(<p\s+id="roofCladdingNote"[^>]*>.*?</p>)', re.S)
html, _ = style_anchor.subn(lambda m: m.group(0) + "\n" + launcher, html, count=1)
boq_anchor = re.compile(r'(<section\s+id="paneBOQ"[^>]*>)')
boq_card = """<article id="roofSheraBoqCard" class="no-print" style="background:#fff;border:1px solid #cbe4de;color:#18383c;padding:12px;border-radius:12px;min-width:0;overflow-wrap:anywhere">
<h3 style="font-size:14px;font-weight:800;color:#07665c">BOQ SHERA · ໄມ້ຝາ / ໄມ້ບົວ</h3>
<p style="font-size:11px;margin:5px 0">ບໍ່ລວມກັບຫຼັງຄາ / ສີ / PDF ຫຼັງຄາ.</p><div id="rscBoqSummary" style="font-size:12px" aria-live="polite"></div>
<button type="button" id="rscBoqOpen" style="min-height:44px;width:100%;background:#08776c;color:white;border-radius:8px;font-weight:800;margin-top:8px">ເປີດຄຳນວນ SHERA</button></article>"""
html, count = boq_anchor.subn(lambda m: m.group(0)+"\n"+boq_card, html, count=1)
assert count == 1, "BOQ section not found"
js = "\n".join((design / name).read_text(encoding="utf-8") for name in [
    "roof-shera-core.js", "roof-shera-trim.js", "roof-shera-project.js", "roof-shera-ui.js"])
assert not re.search(r"</script", js, re.I)
body_end = html.rfind("</body>")
assert body_end >= 0
html = html[:body_end] + "<script>\n(() => {\n" + js + "\n})();\n</script>\n" + html[body_end:]
path.write_text(html, encoding="utf-8")
