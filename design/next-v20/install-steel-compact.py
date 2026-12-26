from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a));s=s.replace(a,b,1)
once('<section class="rf-board-table"><h4 class="rf-board-subhead">ຈຳນວນເຫຼັກຕາມສ່ວນ</h4>', '<section class="rf-board-table rf-compact-table"><h4 class="rf-board-subhead">ສະຫຼຸບຈຳນວນເຫຼັກ <small style="float:right" id="rf-board-stock-unit"></small></h4>')
once(" const breakdown=gableBoundaryReadout(),unknownBoundary=q.quantities.boundary>1e-7&&!breakdown;", " const breakdown=gableBoundaryReadout(),unknownBoundary=q.quantities.boundary>1e-7&&!breakdown;$('board-stock-unit').textContent=stockText(stockM())+'/ເສັ້ນ';")
# Mark rows explicitly instead of CSS text heuristics.
once("return '<div class=\"rf-board-row\" data-role=\"'+r.k+'\"><div class=\"rf-board-role\" style=\"color:'+colors[r.k]+'\">'+locationIcon(['boundary'])", "return '<div class=\"rf-board-row rf-compact-active rf-compact-subgroup\" data-role=\"'+r.k+'\"><div class=\"rf-board-role\" style=\"color:'+colors[r.k]+'\">'+locationIcon(['boundary'])")
once("return '<div class=\"rf-board-row\" data-role=\"'+r.k+'\"><div class=\"rf-board-role\" style=\"color:'+colors[r.k]+'\">'+locationIcon([r.k])", "return '<div class=\"rf-board-row '+(present?'rf-compact-active':guide&&!r.enabled||unknownBoundary&&!guide&&r.k!=='boundary'?'rf-compact-pending':'rf-compact-absent')+'\" data-role=\"'+r.k+'\"><div class=\"rf-board-role\" style=\"color:'+colors[r.k]+'\">'+locationIcon([r.k])")
once("return '<div class=\"rf-board-row\" data-truss-role=\"'+k+'\"><div class=\"rf-board-role\"", "return '<div class=\"rf-board-row '+(present?'rf-compact-active':r?'rf-compact-absent':'rf-compact-pending')+'\" data-truss-role=\"'+k+'\"><div class=\"rf-board-role\"")
# Keep all names and counts, hide redundant metadata only on the compact board. All detailed controls remain.
style='''<style>
.rf-compact-table .rf-board-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto auto!important;column-gap:8px!important;row-gap:1px!important;padding:6px 9px!important;align-items:center!important}
.rf-compact-table .rf-board-role{grid-column:1!important;grid-row:1!important;font-size:13px!important;gap:4px!important;min-width:0!important;line-height:1.5}
.rf-compact-table .rf-board-role svg{width:21px!important;height:19px!important;flex:0 0 21px!important}
.rf-compact-table .rf-board-spec{grid-column:1!important;grid-row:2!important;padding-left:25px;font-size:12px!important;line-height:1.45;overflow-wrap:anywhere!important}
.rf-compact-table .rf-board-spec small{font-size:11px!important;line-height:1.3}
.rf-compact-table .rf-board-num{grid-column:2!important;grid-row:1/3!important;font-size:14px!important;white-space:normal!important;text-align:right;max-width:94px;line-height:1.4}
.rf-compact-table .rf-board-num small{font-size:10px!important;line-height:1.25}
.rf-compact-table .rf-compact-absent,.rf-compact-table .rf-compact-pending{grid-template-rows:auto!important;padding:5px 9px!important;background:#f6f9fa}
.rf-compact-table .rf-compact-absent .rf-board-spec,.rf-compact-table .rf-compact-pending .rf-board-spec,.rf-compact-table .rf-compact-absent .rf-board-num small,.rf-compact-table .rf-compact-pending .rf-board-num small{display:none!important}
.rf-compact-table .rf-compact-absent .rf-board-num,.rf-compact-table .rf-compact-pending .rf-board-num{grid-row:1!important;font-size:11px!important;color:#627482!important}
.rf-compact-table .rf-compact-absent .rf-board-role svg,.rf-compact-table .rf-compact-pending .rf-board-role svg{opacity:.35}
.rf-compact-table .rf-compact-active:not(.rf-compact-subgroup)[data-role] .rf-board-spec small:first-of-type{display:none!important}
.rf-compact-table .rf-compact-active:not(.rf-compact-subgroup)[data-role] .rf-board-spec small:nth-of-type(3){display:none!important}
.rf-compact-table .rf-compact-subgroup .rf-board-spec small:first-of-type{color:#99712c!important}
.rf-compact-table .rf-board-subhead{padding:7px 9px!important}
.rf-compact-table .rf-caption{margin:5px 8px!important;line-height:1.4}
</style>'''
s=s.replace('</head>',style+'</head>',1)
p.write_text(s)
