from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a='<h1>ໃບປະເມີນໂຄງຫຼັງຄາ · DRAFT</h1></header><div class="hero">'
b='<h1>ໃບປະເມີນໂຄງຫຼັງຄາ · DRAFT</h1></header><p class="warn">ສະເພາະໂຄງຫຼັງຄາຫຼັກ (MAIN FRAME ONLY) · ບໍ່ລວມໂຄງຖັກລຸ່ມທີ່ຄິດໄລ່ແຍກ · ບໍ່ໄດ້ກວດການຮັບນ້ຳໜັກ ຫຼືແຮງລົມ · ສະຫວັນນະເຂດແມ່ນບ່ອນອ້າງອີງເທົ່ານັ້ນ.</p><div class="hero">'
assert s.count(a)==1
p.write_text(s.replace(a,b,1))
