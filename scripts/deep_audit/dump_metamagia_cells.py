import json
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"

wb = openpyxl.load_workbook(XLSM, data_only=False)
wbv = openpyxl.load_workbook(XLSM, data_only=True)
ws = wb["Metamagia"]
wsv = wbv["Metamagia"]

print("=== METAMAGIA DVs ===")
for dv in ws.data_validations.dataValidation:
    print(f"  {dv.sqref} | {dv.type} | {dv.formula1}")

print("\n=== ALL 68 METAMAGIA INPUT CELLS IN T37 ===")
t37 = ws["T37"].value
import re
cells = re.findall(r"[A-Z]+\d+", t37)
print("Total cells in T37:", len(cells))

# Also look at VBA for Metamagia or sheet events!
print("\n=== CHECK MERGED CELLS & OFFSETS FOR EACH INPUT CELL ===")
for coord in cells:
    col_str = re.match(r"[A-Z]+", coord).group()
    row = int(re.search(r"\d+", coord).group())
    c = openpyxl.utils.column_index_from_string(col_str)
    # Find nearest name above (row-3..row-1, col c-1)
    name_v = wsv.cell(row - 3, c - 1).value
    name_f = ws.cell(row - 3, c - 1).value
    val_cost = ws.cell(row, c).value
    req_v = wsv.cell(row, c - 1).value
    cur_f = ws.cell(row, c).value
    print(f"  {coord:4s} (r={row:2d},c={c:2d}) | name={str(name_v):32s} | req={str(req_v):6s} | cost_val={wsv.cell(row, c+1).value} | cell_f={cur_f}")
    if name_v is None:
        # scan nearby
        for rr in range(max(1, row-5), row+2):
            for cc in range(max(1, c-3), min(37, c+2)):
                vv = wsv.cell(rr, cc).value
                if isinstance(vv, str) and len(vv) > 4:
                    print(f"      nearby ({rr},{cc})={vv}")

print("\n=== CHECK VBA FOR METAMAGIA ===")
vba_dir = ROOT / "analysis" / "02_vba_macros"
if vba_dir.exists():
    for f in sorted(vba_dir.glob("*")):
        txt = f.read_text(encoding="utf-8", errors="ignore")
        if "metamagia" in txt.lower() or "metamag" in txt.lower():
            print(f"  VBA hit: {f.name}")
            for i, line in enumerate(txt.splitlines(), 1):
                if "meta" in line.lower():
                    print(f"    L{i}: {line[:120]}")
