from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();base=Path(__file__).parent
assert 'id="srToolFinder"' not in s
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
search='<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>'
once(' <div id="roofToolsToggles"',' <div class="rt-finder"><div><strong>SMART STUDIO</strong><small>3D · Offline</small></div><button type="button" class="sr-find-trigger" id="srToolFinderDock" aria-haspopup="dialog" aria-controls="srToolFinder">'+search+'ຊອກຫາເຄື່ອງມື</button></div>\n <div id="roofToolsToggles"')
once('    </div>\n  </nav>\n\n  <!-- Toast Banner -->','      <button type="button" id="srToolFinderNav" class="sr-find-trigger min-h-[60px] flex flex-col items-center justify-center gap-1 text-slate-300 font-semibold" aria-haspopup="dialog" aria-controls="srToolFinder">'+search+'<span>ເຄື່ອງມື</span></button>\n    </div>\n  </nav>\n\n  <!-- Toast Banner -->')
once('        btn.classList.toggle(\'font-semibold\', !active);','        btn.classList.toggle(\'font-semibold\', !active);\n        if(active)btn.setAttribute("aria-current","page");else btn.removeAttribute("aria-current");')
# Update visible current version in old header and project labels, not formulas or stored schema.
s=s.replace('>V6.6</span>','>V7.4</span>').replace('Smart Roof V6.6)','Smart Roof V7.4)')
html='''<dialog id="srToolFinder" aria-labelledby="srToolTitle"><header><div><h2 id="srToolTitle">ຊອກຫາເຄື່ອງມື</h2><p>SMART ROOF studio · Offline</p></div><button type="button" id="srToolClose" aria-label="ປິດ">×</button></header><div class="sr-finder-body"><input id="srToolQuery" type="search" autocomplete="off" aria-label="ຊອກຫາເຄື່ອງມື" placeholder="ຄົ້ນຫາ 3D, BOQ, ສີ…"><p id="srToolCount" aria-live="polite" style="font-size:11px;color:#426475;margin-top:7px"></p><div id="srToolResults"></div></div></dialog>'''
once('\n</body>','\n<style>'+ (base/'roof-tool-refresh.css').read_text()+'</style>\n'+html+'\n<script>'+ (base/'roof-tool-refresh.js').read_text()+'</script>\n</body>')
p.write_text(s)
