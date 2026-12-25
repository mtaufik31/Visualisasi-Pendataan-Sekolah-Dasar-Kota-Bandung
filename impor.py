"""Jalankan dengan Python 3 dan openpyxl. Format mengikuti Excel ETL Kelompok 5."""
import sys,json,openpyxl
from pathlib import Path
sheet=openpyxl.load_workbook(sys.argv[1],read_only=True,data_only=True).active
rows=iter(sheet.values)
columns=next(rows)
fields='periode nama_kecamatan nama_kelurahan npsn nama_sekolah status_sekolah longitude latitude'.split()
indices=[columns.index(key) for key in fields]
data=[[r[i] for i in indices] for r in rows if any(r)]
assert data and all(all(r) and r[5] in ('NEGERI','SWASTA') for r in data)
assert len(set((r[0],r[3]) for r in data))==len(data)
Path(__file__).with_name('data.js').write_text('const records = '+json.dumps(sorted(data),ensure_ascii=False)+';\n',encoding='utf8')
print(len(data),len(set(r[3] for r in data)),[(min(x),max(x)) for x in list(zip(*data))[6:]])
