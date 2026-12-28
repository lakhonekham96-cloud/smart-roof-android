from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
anchor='  function quoteToday(now='
assert s.count(anchor)==1
s=s.replace(anchor,"  if(typeof window!=='undefined')window.srActualOrderFont=quoteCssFont;\n"+anchor,1)
assert 'id="srActualOrderScript"' not in s
i=s.rfind('</body>');assert i>0
p.write_text(s[:i]+'<script id="srActualOrderScript">\n'+Path(__file__).with_name('actual-order.js').read_text()+'\n</script>\n'+s[i:])
