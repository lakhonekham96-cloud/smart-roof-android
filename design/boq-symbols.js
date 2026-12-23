function boqItemNameHtml(value){return String(value??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
function boqCategoryIcon(item){
 const key=String(item?.key||'');
 const ref=/^refboq_[a-z0-9]+_(\d+)(?:_v7)?$/i.exec(key);
 const mapped=['tile','ridge','ridge','ridge','seal','seal','fix','seal','part','water','water','water','water','ridge','seal','part','part'];
 const type=ref&&mapped[Number(ref[1])]||(/^rain_/i.test(key)?'water':/^paint_/i.test(key)?'paint':/screw|fasten/i.test(key)?'fix':/ridge|barge|apex|hip/i.test(key)?'ridge':/foil|valley|drytech/i.test(key)?'seal':item?.category==='tiles'?'tile':'part');
 const path={
  tile:'M4 5h15l1 13H5z M5 10h14 M5 14h15 M10 5l1 13 M15 5l1 13',
  ridge:'M3 15l9-8 9 8 M5 18l7-6 7 6',
  water:'M3 6v5c0 3 2 5 5 5h7c3 0 5-2 5-5V6 M3 8h17 M14 16v4',
  fix:'M7 5h10 M9 5v4h6V5 M11 9v8l1 3 1-3V9 M10 12l4-2 M10 15l4-2',
  seal:'M4 8l9-4 7 3v10l-9 4-7-3z M4 8l7 3 9-4 M11 11v10',
  paint:'M6 8h12l-1 12H7z M5 8V5h14v3 M10 11v4h3v-4',
  part:'M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9'
 }[type];
 return '<svg class="sr-boq-symbol" data-symbol="'+type+'" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#126963" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
}

