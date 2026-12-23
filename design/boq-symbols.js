/* Original offline material illustrations. The catalog references informed shapes, not image pixels or product specifications. */
function boqItemNameHtml(value){return String(value??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
function boqMaterialKind(item){
 const key=String(item?.key||'');
 const rows=['tile','ridge','hip','verge','valley','flashing','fix','roll','batten','water','pipe','outlet','cap','junction','dry','closure','fascia'];
 const ref=/^refboq_(cpac|twin120|twin150)_(\d+)(_v7)?$/.exec(key);
 if(ref&&Number(ref[2])<rows.length){
   const n=Number(ref[2]);
   if(ref[1]!=='cpac'&&n===0)return 'twin';
   if(ref[1]!=='cpac'&&ref[3]&&(n===1||n===2))return n===1?'ridgePair':'hipPair';
   return rows[n];
 }
 const exact={cpacMain:'tile',twinMain120:'twin',twinMain150:'twin',cpacRidge:'ridge',twinRidge:'ridge',cpacHip:'hip',twinHip:'hip',cpacBarge:'verge',twinBarge:'verge',cpacApex:'junction',twinApex:'junction',cpacScrew:'fix',twinScrew:'fix',valleyMeter:'valley',dryTechMeter:'dry',foilRoll:'roll',rain_gutterStock:'water',rain_pipeStock:'pipe',rain_gjoin:'water',rain_pjoin:'pipe',rain_elbow:'elbow',rain_shoe:'elbow',rain_outlet:'outlet',rain_cap:'cap',rain_hanger:'strap',rain_clamp:'strap',rain_screw:'fix',rain_seal:'sealant'};
 if(Object.prototype.hasOwnProperty.call(exact,key))return exact[key];
 return /^paint_\d+$/.test(key)?'paint':null;
}
function boqCategoryIcon(item){
 const type=boqMaterialKind(item);
 if(!type)return '';
 const blue=['#202f55','#384f79','#557ba6','#82a9cb'],green=['#1b4038','#2d5a4a','#487864','#8ab19b'],metal=['#455b6a','#6c8797','#9eb8c3','#d9e8ec'];
 const [a,b,c,d]=/twin|Pair/.test(type)?green:/^(tile|ridge|hip|verge|junction|closure)$/.test(type)?blue:metal;
 const p=(shape,fill)=>'<path fill="'+fill+'" d="'+shape+'"/>';
 const tile=(twin)=>{
   const edge=twin?'M9 27q3-2 5-5t5-2q3 3 5 0t5-4q3 0 5 2l13 12q-4-2-7 2-3 5-6 2-4-3-8 3-3 4-6 1z':'M7 25 27 11l20 16-19 15z';
   return p(edge,c)+p(twin?'M9 27q3-2 5-5t5-2l13 12q-3 1-6 5-3 4-6 1z M24 20q3-6 6-4l14 13q-2 0-4 3l-4 3z':'M7 25l6-4 21 16-6 5z M19 17l5-4 20 16-5 4z',b)+p(twin?'M16 20q2-1 3 1l12 11-2 1z M28 16l3 1 12 11-2 1z':'M12 23l2-2 20 16-2 1z M24 14l3-2 20 15-2 1z',d)+p(twin?'M9 27l11 11q4 4 7-2 4-4 7-2t6-2q4-5 7-2v2q-3-1-6 2-3 5-7 3-3-2-6 2-4 5-8 1z':'M7 25l21 17 19-15v3L28 45 7 28z',a);
 };
 const ridge=(hip=false)=>p(hip?'M7 30q4-10 10-13l14-7q8-3 14 8l5 9-14 11-11 3-7-2z':'M6 30q5-11 13-15l13-7q8-3 15 9l4 9-19 14z',b)+p(hip?'M7 30q5-12 12-12 8-2 17 10l5 9-16 4-7-2z':'M6 30q5-12 13-15 9-1 16 12l4 8-7 5z',c)+p('M15 23q9-7 17-11 6-1 10 5-5-3-9-2l-15 9z',d)+p(hip?'M7 30q7-5 14 2l8 8-4 1-7-2z':'M6 30q8-5 17 1l9 9-5-1z',a);
 const angle=()=>p('M6 18 16 11l34 16-8 7z',c)+p('M6 18l36 16v9L7 26z',b)+p('M42 34l8-7v8l-8 8z',a)+p('M8 19l34 15 8-7-8 5L8 17z',d);
 const tube=()=>p('M10 16 43 29l5 10-10 3L7 27z',c)+p('M9 24l31 13 4 5-6 1L8 29z',b)+p('M10 17l31 13 2 2-34-13z',d)+'<ellipse cx="43" cy="36" rx="6" ry="7" transform="rotate(29 43 36)" fill="'+a+'" stroke="'+d+'" stroke-width="2"/>';
 const art={
  tile:()=>tile(false),twin:()=>tile(true),ridge:()=>ridge(),hip:()=>ridge(true),verge:angle,flashing:angle,
  ridgePair:()=>'<g transform="translate(0 9) scale(.89)">'+ridge()+'</g><g transform="translate(13 -1) scale(.83)">'+ridge()+'</g>',
  hipPair:()=>'<g transform="translate(0 9) scale(.89)">'+ridge(true)+'</g><g transform="translate(13 -1) scale(.83)">'+ridge(true)+'</g>',
  junction:()=>p('M7 19q4-8 11-5l8 5 7-9q6-4 13 2 3 4 1 9l-4 6 6 5q3 5-5 8-6 4-11 0l-9-8-9 6-9-6 7-8z',a)+p('M7 18q4-7 11-5l8 5 7-9q6-4 13 2 3 4 1 8l-7 8 9 5q1 4-5 6-5 2-9-1l-10-9-10 7-9-6 8-7z',b)+p('M11 18q4-2 8 0l8 5 8-10q4-3 8 0l2 3q-6-2-8 1l-7 9q-4 4-8 0z',c)+p('M16 17q6 0 10 5l8-9 2 1-9 11z',d),
  valley:()=>p('M4 21l9-9 15 9 10-7 14 9-15 18z',b)+p('M13 12l24 19 15-8-15 16L4 21z',c)+p('M13 12l24 19 15-8-15 11z',d),
  fix:()=>p('M8 18l7-8 10 3-2 9-6 4-9-3z',a)+p('M8 18l7-8 10 3-7 7z',d)+p('M17 22l4-5 24 18 3 7-8-2z',b)+p('M22 21l2 2-3 5-2-2z M28 25l2 2-3 5-2-2z M34 30l2 2-3 4-2-1z M40 35l2 1-3 5-2-2z',d),
  roll:()=>p('M9 18l24-8q7-2 8 8l8 13-21 12L6 33z',b)+p('M9 21l26-10q5-1 6 6l8 14-21 10L6 33z',c)+p('M29 13l5-2 9 14-4 2z M9 29l20 8 17-8-15 10z',d)+'<ellipse cx="12" cy="26" rx="7" ry="8" fill="'+a+'" stroke="'+d+'" stroke-width="2"/>',
  batten:()=>p('M6 19l10-7 33 18-9 7z',c)+p('M6 19l34 18v6L6 25z',b)+p('M40 37l9-7v6l-9 7z',a),fascia:()=>p('M6 13l8-3 37 16-9 4z',d)+p('M6 13l36 17v14L6 26z',c)+p('M42 30l9-4v13l-9 5z',a),
  water:()=>p('M5 16l11-6 31 14 4 5-5 10-9 2L7 27z',b)+p('M5 16l11-6 31 14-8 7z',d)+p('M10 17l7-4 29 13-7 4z',a)+p('M5 16l34 15 12-2-5 9-9 3L7 27z',c),
  pipe:tube,elbow:()=>p('M9 14l16 6q8 3 11 8l9 11-9 6-9-12-20-9z',b)+p('M10 14l16 6q7 2 12 9l5 8-4 3-9-11q-3-4-8-6l-13-5z',d),
  outlet:()=>p('M6 17l18-9 23 13-9 8v10l-9 6-7-4V29z',b)+p('M6 17l18-9 23 13-20 11z',d)+p('M13 17l11-6 16 10-13 7z',a),
  cap:()=>p('M13 12l9-4 22 11v14L32 43 13 33z',b)+p('M13 12l9-4 22 11-11 6z',d)+p('M16 17l17 9v14l-17-8z',c),
  dry:()=>p('M5 26l15-8 31 8-15 10z',c)+p('M5 26l31 10v6L5 31z',a)+'<circle cx="23" cy="21" r="10" fill="'+b+'" stroke="'+d+'" stroke-width="2"/><circle cx="23" cy="21" r="4" fill="'+a+'"/>',
  closure:()=>p('M4 22l7-4 6 3 3 6 5-3 7 2 4 6 5-3 9 4-1 8-12 1-32-15z',a)+p('M4 22l7-4 6 3 3 6 5-3 7 2 4 6 5-3 9 4-12 5z',c),
  strap:()=>p('M8 14l7-4 1 13q2 11 10 14t12-5l2-10 8 2-2 14q-5 11-18 7Q11 39 9 26z',b)+p('M8 14l7-4 2 3-7 5z M40 22l8 2-1 3-8-2z',d),
  sealant:()=>'<g transform="rotate(27 28 25)"><rect x="10" y="16" width="28" height="16" rx="3" fill="'+b+'"/><rect x="14" y="18" width="15" height="12" rx="1" fill="'+d+'"/><path d="M38 19l13 5-13 5z" fill="'+a+'"/></g>',
  paint:()=>p('M12 17h31l-3 24q-13 8-25 0z',b)+p('M16 22h23l-2 13q-10 5-19 0z','#3ea48e')+'<ellipse cx="27.5" cy="16" rx="16" ry="7" fill="'+d+'" stroke="'+a+'" stroke-width="1.3"/><path d="M13 20q2 18 24 13l5-10" fill="none" stroke="'+d+'" stroke-width="1.5"/>'
 };
 return '<svg class="sr-boq-symbol" data-symbol="'+type+'" aria-hidden="true" focusable="false" width="49" height="42" viewBox="0 0 56 50"><rect x="1" y="1" width="54" height="48" rx="8" fill="#eff5f7"/><ellipse cx="30" cy="41" rx="19" ry="4" fill="#496c80" opacity=".14"/>'+art[type]()+'</svg>';
}
