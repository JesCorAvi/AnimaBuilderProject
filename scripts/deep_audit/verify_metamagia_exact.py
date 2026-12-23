import json
import re
from collections import deque
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"

wb = openpyxl.load_workbook(XLSM, data_only=False)
wbv = openpyxl.load_workbook(XLSM, data_only=True)
ws = wb["Metamagia"]
wsv = wbv["Metamagia"]

# Check how each of the 68 nodes connects via colored cells (non-white fill)
t37 = ws["T37"].value
coords = re.findall(r"[A-Z]+\d+", t37)

nodes = []
coord_to_idx = {}
for idx, coord in enumerate(coords):
    col_str = re.match(r"[A-Z]+", coord).group()
    row = int(re.search(r"\d+", coord).group())
    c = openpyxl.utils.column_index_from_string(col_str)
    name = str(wsv.cell(row - 3, c - 1).value or "").strip()
    req_raw = wsv.cell(row, c - 1).value
    req_num = None
    if isinstance(req_raw, str) and "Nv" in req_raw:
        m = re.search(r"\d+", req_raw)
        if m:
            req_num = int(m.group())
    cost_val = wsv.cell(row, c + 1).value
    cost = int(cost_val) if cost_val is not None else 0
    # Check Excel DV list ($A$1..$A$5) — maybe $A$1 means max 1, etc.
    dv_info = ""
    for dv in ws.data_validations.dataValidation:
        if coord in str(dv.sqref).split():
            dv_info = str(dv.formula1)
    # Check CF rules or exact entry node indicator (color of node cell)
    name_fill = ws.cell(row - 3, c - 1).fill.fgColor.rgb if ws.cell(row - 3, c - 1).fill and ws.cell(row - 3, c - 1).fill.fill_type else None
    node = {
        "id": coord,
        "fila": row - 3,
        "col": c - 1,
        "inputRow": row,
        "inputCol": c,
        "nombre": name,
        "costeNivel": cost,
        "nivelArquetipo": req_num,
        "dv": dv_info,
        "fill": name_fill,
        "box": (row - 3, row, c - 1, c + 1),
    }
    nodes.append(node)
    coord_to_idx[coord] = idx

print("=== CHECK $A$1..$A$5 AND ENTRY NODES (fill/req) ===")
for a in range(1, 6):
    print(f"  A{a} = {wsv.cell(a, 1).value!r}")

print("\n=== COMPARE OLD metamagic.json vs EXACT EXCEL CELLS ===")
old_mm = json.loads((ROOT / "src/data/metamagic.json").read_text(encoding="utf-8"))
old_by_pos = {(x["fila"], x["col"]): x for x in old_mm}
diffs = 0
for n in nodes:
    o = old_by_pos.get((n["fila"], n["col"]))
    if not o or o["nombre"] != n["nombre"] or o["costeNivel"] != n["costeNivel"] or o["nivelArquetipo"] != n["nivelArquetipo"]:
        diffs += 1
        print(f"  DIFF {n['id']} ({n['fila']},{n['col']}) {n['nombre']}: OLD(cost={o['costeNivel'] if o else '?'}, req={o['nivelArquetipo'] if o else '?'}) -> EXCEL(cost={n['costeNivel']}, req={n['nivelArquetipo']}, dv={n['dv']})")
print(f"Total diffs: {diffs} / {len(nodes)}")

# Now show the fill RGB values in rows 10..64 cols 3..35 to identify graph line pixels!
rgb_counts = {}
for r in range(10, 65):
    for c in range(3, 36):
        cell = ws.cell(r, c)
        if cell.fill and cell.fill.fill_type:
            rgb = cell.fill.fgColor.rgb
            rgb_counts[rgb] = rgb_counts.get(rgb, 0) + 1
print("\nFill RGB counts:", sorted(rgb_counts.items(), key=lambda x: -x[1])[:12])
print("\nCheck entry nodes (dv=$A$1? No, check which nodes have exact Arcana Exxet roots):")
# In Arcana Exxet, each of the 68 nodes sits on a 2D map with two main concentric structures:
# Left tree = Combate/Ofensiva/Defensiva? Check border / rgb at row 20 & 50!
for r in (10, 11, 15, 20, 25, 26, 28, 30, 33, 35, 37, 40, 42, 44, 45, 50, 55, 59, 60):
    row_ns = [n for n in nodes if n["fila"] == r]
    if row_ns:
        print(f"R{r:02d}: " + " | ".join(f"{n['id']}:{n['nombre'][:18]}(c{n['costeNivel']},nv{n['nivelArquetipo']},{n['fill']})" for n in row_ns))

# Also check if PDFs are text-searchable for Arcana Exxet
import pymupdf
doc = pymupdf.open(ROOT / "referencia/edoc.site_edg9108-anima-arcana-exxet.pdf")
print("\nArcana Exxet pages:", len(doc), "sample p10 text len:", len(doc[9].get_text()), "p30:", len(doc[29].get_text()), "p60:", len(doc[59].get_text()))
doc2 = pymupdf.open(ROOT / "referencia/edoc.site_anima-beyond-fantasy-core-exxet.pdf")
core_hits = [i+1 for i, p in enumerate(doc2) if "metamagia" in p.get_text().lower()]
print("Core Exxet metamagia hits:", core_hits)
