from pathlib import Path
import re,sys
p=Path(sys.argv[1]);s=p.read_text()
assert 'id="srLeftDrawer"' not in s
assert s.count('<details id="srLiveSize" class="no-print">')==1
grid_end='<p class="sr-size-note">'
i=s.index(grid_end); close=s.rfind('</div>',0,i)
assert close>=s.index('id="srLiveSize"')
card='<div class="sr-size-cell sr-live-qty" aria-live="polite"><span id="srLiveQtyLabel">ກະເບື້ອງລວມ</span><strong><output id="srLiveTileCount">–</output> <small>ແຜ່ນ</small></strong><small>ລວມເຜື່ອເສດ</small></div>'
s=s[:close]+card+s[close:]

s=s.replace('<details id="srLiveSize" class="no-print">','<details id="srLiveSize" open class="no-print">',1)
s=s.replace('</head>','<style id="srSizeBottomPreview">\n#srSizeStage{display:flex;flex-direction:column;gap:0}\n#srSizeCanvas{order:0;flex:none;width:100%;min-width:0;display:block}\n#srLiveSize,#srLiveSize[open],#srLiveSize:not([open]){position:static;order:1;flex:none;width:100%;max-height:none;padding:7px 9px;border:1px solid #c9e0df;border-radius:0 0 11px 11px;background:#fff;box-shadow:none;overflow:visible}\n#srLiveSize>summary,#srLiveSize[open]>summary,#srLiveSize:not([open])>summary{flex-direction:row;align-items:center;justify-content:flex-start;gap:7px;min-height:38px}\n#srLiveSize>summary strong,#srLiveSize[open]>summary strong,#srLiveSize:not([open])>summary strong{font-size:14px}\n#srLiveSize>summary .sr-size-badge,#srLiveSize[open]>summary .sr-size-badge,#srLiveSize:not([open])>summary .sr-size-badge{display:block}\n#srLiveSize .sr-size-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}\n#srLiveSize .sr-size-cell{padding:5px 8px}\n#srLiveSize .sr-size-controls{grid-template-columns:36px minmax(0,1fr) 36px}\n@media(min-width:650px){#srLiveSize .sr-size-grid{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}}\n</style>'+'</head>',1)
start=s.index('  <nav class="md:hidden fixed bottom-0 left-0 right-0 z-40')
end=s.index('</nav>',start)+len('</nav>')
nav=s[start:end].strip()
nav=nav.replace('class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/98 backdrop-blur-md border-t border-slate-800 bottom-nav-bar no-print"','id="srDrawerNav" class="bottom-nav-bar no-print"',1)
menu='''<button type="button" id="srLeftMenu" aria-label="ເປີດເມນູຂ້າງຊ້າຍ" aria-haspopup="dialog" aria-controls="srLeftDrawer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>ເມນູ</span></button>
<dialog id="srLeftDrawer" aria-labelledby="srLeftDrawerTitle"><div class="sr-left-head"><strong id="srLeftDrawerTitle">SMART ROOF · ເຄື່ອງມື</strong><button type="button" id="srLeftClose" aria-label="ປິດ">×</button></div><div class="sr-left-caption">ໜ້າຫຼັກ</div>'''+nav+'''<div class="sr-left-caption">ຄຳນວນແຍກໝວດ</div><div class="sr-left-modules">
<button type="button" data-srpanel="roofSheraCalc"><span aria-hidden="true">▤</span><span>SHERA<br><small>ໄມ້ຝາ &amp; ໄມ້ບົວ</small></span></button>
<button type="button" data-srpanel="roofParts"><span aria-hidden="true">◇</span><span>ຄຳນວນແຍກສ່ວນ<br><small>ພື້ນທີ່ຫຼັງຄາ</small></span></button>
<button type="button" data-srpanel="rf-panel"><span aria-hidden="true">△</span><span>FRAME LIVE<br><small>ໂຄງເຫຼັກ 3D</small></span></button>
</div></dialog>'''
s=s[:start]+menu+s[end:]
css='''<style id="srDrawerStyle">
#srLiveSize .sr-live-qty{background:#e8f8f3;border-color:#a8dace;color:#075b52;display:flex;flex-direction:column;justify-content:center;gap:2px}
#srLiveSize .sr-live-qty span{font-size:11px;font-weight:800}
#srLiveSize .sr-live-qty strong{font-size:20px;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums}
#srLiveSize .sr-live-qty small{font-size:10px;font-weight:600}
#srLeftMenu{position:fixed;left:0;top:41%;z-index:39;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:37px;padding:7px 5px;background:#143947;color:#d9fff6;border:1px solid #397577;border-radius:0 11px 11px 0;box-shadow:1px 3px 12px #183c4938;font-size:10px;font-weight:800}
#srLeftMenu svg{width:19px;height:19px}
#srLeftDrawer{position:fixed;inset:0 auto 0 0;margin:0;width:min(83vw,310px);height:100dvh;max-width:100vw;max-height:100dvh;padding:14px 12px 24px;color:#f0f9fd;background:#162d40;border:0;overflow-y:auto;box-sizing:border-box}
#srLeftDrawer::backdrop{background:#07182788}
.sr-left-head{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:4px 2px 14px;border-bottom:1px solid #ffffff24;font-size:14px}
#srLeftClose{height:38px;width:38px;border-radius:9px;background:#ffffff18;color:#fff;font-size:23px}
.sr-left-caption{font-size:11px;color:#a9d6db;font-weight:800;letter-spacing:.03em;margin:18px 5px 7px}
#srDrawerNav{background:none!important;border:0!important;padding:0}
#srDrawerNav>div{display:flex!important;flex-direction:column;gap:4px}
#srDrawerNav button,.sr-left-modules button{display:flex!important;flex-direction:row!important;justify-content:flex-start!important;align-items:center;gap:12px;text-align:left;width:100%;min-height:46px!important;padding:8px 10px;border-radius:10px;background:#ffffff08;font-size:14px;color:#f0f9fd}
#srDrawerNav button span{font-size:13px;text-align:left}
#srDrawerNav button[aria-current=page]::after{display:none}
#srDrawerNav button[aria-current=page]{background:#12867b!important;border-radius:10px}
.sr-left-modules{display:grid;gap:5px}
.sr-left-modules button>span:first-child{font-size:21px;color:#72ded0;width:25px;text-align:center}
.sr-left-modules small{font-size:11px;color:#acd6da}
#roofSheraCalc:not([open]),#roofParts:not([open]),#rf-panel:not([open]){display:none!important}
@media(max-width:767px){body{padding-bottom:calc(12px + var(--safe-bottom,0px))!important}}
@media(print){#srLeftMenu,#srLeftDrawer{display:none!important}}
</style>'''
s=s.replace('</head>',css+'</head>',1)
js='''<script id="srDrawerRoute">
(()=>{const $=id=>document.getElementById(id),drawer=$('srLeftDrawer'),trigger=$('srLeftMenu'),close=$('srLeftClose'),modules=['roofSheraCalc','roofParts','rf-panel'];
 const hideModules=()=>modules.forEach(id=>$(id).open=false);
 const syncTiles=()=>{$('srLiveTileCount').textContent=$('pillTiles').textContent.trim();$('srLiveQtyLabel').textContent=state.shape==='photo_ref24'?'ກະເບື້ອງຈຳລອງ':'ກະເບື້ອງລວມ'};
 new MutationObserver(syncTiles).observe($('pillTiles'),{subtree:true,childList:true,characterData:true});syncTiles();

 trigger.addEventListener('click',()=>drawer.showModal());close.addEventListener('click',()=>drawer.close());
 drawer.addEventListener('click',e=>{if(e.target===drawer){const b=drawer.getBoundingClientRect();if(e.clientX>b.right)drawer.close()}});
 drawer.addEventListener('click',e=>{
   const nav=e.target.closest('[data-mobtab]'),find=e.target.closest('#srToolFinderNav'),mod=e.target.closest('[data-srpanel]');
   if(nav){if(nav.dataset.mobtab==='studio')hideModules();drawer.close();}else if(find){drawer.close()}else if(mod){
    const target=$(mod.dataset.srpanel);hideModules();drawer.close();switchMobileTab('studio');target.open=true;
    if(target.id==='rf-panel')SmartRoofFrameUI.sync(calculateRoofMetrics());
    if(target.id==='roofParts')renderRoofParts(calculateRoofMetrics());
    setTimeout(()=>target.scrollIntoView({block:'start',behavior:'smooth'}),360);
   }
 },true);
})();
</script>'''
i=s.rindex('</body>');s=s[:i]+js+s[i:]
assert s.count('id="srToolFinderNav"')==1
assert s.count('data-mobtab="studio"')==1
p.write_text(s)
