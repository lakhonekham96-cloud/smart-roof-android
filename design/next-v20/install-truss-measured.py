from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a));s=s.replace(a,b,1)
once('<p id="rf-caution"></p>',(d/'roof-truss-measured.html').read_text()+'<p id="rf-caution"></p>')
# Insert after existing main frame initialization; helpers hoisted, events only after initialization.
once("window.SmartRoofFrameUI={sync,documentHtml,snapshot:snapshotDraft,restoreDraft,get:()=>q,reset:()=>{reset();clearPrint()}};",(d/'roof-truss-measured.js').read_text()+'\n'+(d/'roof-truss-measured-ui.js').read_text()+'\n'+"window.SmartRoofFrameUI={sync,documentHtml,snapshot:snapshotDraft,restoreDraft,get:()=>q,reset:()=>{reset();clearPrint()}};")
once("function reset(){listAll=false;", "function reset(){trReset();listAll=false;")
once("customer:$('customer').value,rows:", "customer:$('customer').value,trussMeasured:trSnapshot(),rows:")
once("refreshCatalog();clearPrint();\n}", "refreshCatalog();clearPrint();trRestore(d.trussMeasured);\n}")
p.write_text(s)
