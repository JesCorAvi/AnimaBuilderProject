import zipfile
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"

wb_f = openpyxl.load_workbook(XLSM, data_only=False)
ws = wb_f["Metamagia"]
print("=== METAMAGIA KEY FORMULAS ===")
print("T37 (Metamagia cost):", ws["T37"].value)
print("R37 (Usado):", ws["R37"].value)
print("P37 (Max):", ws["P37"].value)
print("R6 (Ocultar Nv Inf):", ws["R6"].value)
print("T12:", ws["T12"].value)

print("\n=== CHECK METAMAGIA NODE COORDINATES & NEIGHBORING COST CELLS ===")
for r in (10, 11, 15, 20, 25, 26, 28, 30, 33, 35, 37, 40, 42, 44, 45, 50, 55, 59, 60):
    items = []
    for c in range(1, 36):
        v = ws.cell(r, c).value
        if v not in (None, ""):
            items.append((c, str(v)[:32]))
    print(f"R{r:02d}: {items}")

print("\n=== CHECK METAMAGIA INPUT CELLS (0 / =IF / validation) ===")
for dv in ws.data_validations.dataValidation:
    print("  DV:", dv.sqref, dv.type, dv.formula1)

print("\n=== CHECK METAMAGIA XML DRAWING/MEDIA/RELS ===")
with zipfile.ZipFile(XLSM) as zf:
    # find sheet xml for Metamagia
    wb_xml = zf.read("xl/workbook.xml").decode("utf-8", errors="ignore")
    print("drawing9.xml content:", zf.read("xl/drawings/drawing9.xml").decode("utf-8", errors="ignore")[:1000])
    print("media files:", [n for n in zf.namelist() if "media/" in n])
    for n in sorted(zf.namelist()):
        if "worksheets/_rels/" in n:
            txt = zf.read(n).decode("utf-8", errors="ignore")
            if "drawing" in txt:
                print(n, txt[:400])

print("\n=== CHECK METAMAGIA CF RULES ===")
import json
cf = json.loads((ROOT / "analysis/deep_audit/01_conditional_formatting.json").read_text(encoding="utf-8"))
m_cf = cf["sheets"].get("Metamagia", cf.get("Metamagia", []))
if isinstance(cf, dict):
    for k in cf.keys():
        if k != "sheets":
            pass
    if "bySheet" in cf:
        m_cf = cf["bySheet"].get("Metamagia", [])
print("Metamagia CF count:", len(m_cf))
for rule in m_cf[:20]:
    print(" ", rule)
