from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text();d=Path(__file__).parent
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b,1)
once('<label for="srTeachMode" style="font-size:12px;font-weight:700">ໂໝດຜູ້ຊ່ວຍ</label>', '''<section id="srNpcQA" style="padding:9px;border:1px solid #acd2d0;border-radius:12px;background:#fff;margin:8px 0"><b style="font-size:13px;color:#155e63">💬 ຖາມ NPC · Offline</b><p style="font-size:11px;margin:4px 0">ແນະນຳຄຳຖາມຕາມຫົວຂໍ້ · ຄຳຕອບຈາກຂໍ້ມູນໃນແອັບ</p><div id="srQAChoices" style="display:flex;flex-direction:column;gap:5px;margin:5px 0"></div><div id="srQAResponse" role="status" aria-live="polite" style="font-size:12px;line-height:1.5;background:#edf8f4;border-radius:8px;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere"></div><label for="srQAInput" style="font-size:11px;font-weight:700;display:block;margin-top:7px">ຫຼືພິມຄຳຖາມເອງ</label><div style="display:flex;gap:6px;margin-top:4px"><input id="srQAInput" type="text" maxlength="400" autocomplete="off" placeholder="ເຊັ່ນ ໃຊ້ຈັກແຜ່ນ?" style="min-width:0;width:0;flex:1 1 0;border:1px solid #bfd3da;border-radius:8px;padding:8px"><button id="srQAAsk" class="sr-guide-chip" type="button">ຖາມ</button></div></section><label for="srTeachMode" style="font-size:12px;font-weight:700">ໂໝດຜູ້ຊ່ວຍ</label>''')
once("el.textContent=v;return el}));}","el.textContent=v;return el}));window.SmartRoofGuideQA?.update(pick.value);}")
i=s.rindex('</body>');s=s[:i]+'<style>#srQAChoices button[aria-pressed="true"]{background:#d8f1ed;border-color:#168778}#srQAChoices button{white-space:normal;text-align:left;line-height:1.35}#srQAAsk{width:auto!important;min-width:64px;flex:0 0 auto;justify-content:center}</style><script>'+(d/'npc-guide-qa.js').read_text()+'</script><script>'+(d/'npc-guide-qa-ui.js').read_text()+'</script>'+s[i:]
p.write_text(s)
