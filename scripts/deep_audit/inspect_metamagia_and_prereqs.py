import json
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
import openpyxl
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"

print("=== CHECK PREREQUISITES_RULES.JSON ===")
d = json.loads((ROOT / "src/data/prerequisites_rules.json").read_text(encoding="utf-8"))
for nm in ("Yuuse Batojutsu", "Kiai", "Guardián", "Virgo", "Capricornius", "Sagittarius", "Taurus", "Eliodón", "Espada del Dragón", "Dominio", "Magister", "Inhumanidad", "Zen", "Mushin"):
    for sec in ("arsMagnus", "artesMarciales"):
        for k, v in d[sec].items():
            if nm.lower() in k.lower():
                clean = {kk: vv for kk, vv in v.items() if kk != "rawFormula" and vv}
                print(f"[{sec}] {k}: {clean}  || raw={v['rawFormula'][:90]}")

print("\n=== CHECK AM WITH EMPTY PARSED BUT NON-EMPTY RAW ===")
for sec in ("artesMarciales", "arsMagnus"):
    for k, v in d[sec].items():
        clean = {kk: vv for kk, vv in v.items() if kk != "rawFormula" and vv}
        if not clean and v["rawFormula"].strip() not in ("", "-"):
            print(f"UNPARSED [{sec}] {k}: {v['rawFormula'][:140]}")

print("\n=== CHECK METAMAGIA SHEET DRAWINGS / BORDERS / LABELS ===")
wb = openpyxl.load_workbook(XLSM, data_only=True)
ws = wb["Metamagia"]
print("Metamagia dims:", ws.dimensions, "merged:", len(ws.merged_cells.ranges))
for r in range(1, 65):
    row_items = []
    for c in range(1, 36):
        val = ws.cell(r, c).value
        if val not in (None, ""):
            row_items.append(f"({c}:{val})")
    if row_items:
        print(f"R{r:02d}: " + " ".join(row_items[:15]))

print("\n=== CHECK ALL ZIP DRAWINGS REFS ===")
with zipfile.ZipFile(XLSM) as zf:
    for name in sorted(zf.namelist()):
        if "drawing" in name.lower() or "metamagia" in name.lower() or "sheet" in name.lower() and "rels" in name.lower():
            if "drawing" in name.lower() and name.endswith(".xml"):
                data = zf.read(name).decode("utf-8", errors="ignore")
                anchors = data.count("Anchor")
                lines = data.count("prst=\"line\"") + data.count("straightConnector") + data.count("connector") + data.count("cxnSp")
                print(f"  {name}: len={len(data)} anchors={anchors} connectors={lines}")

print("\n=== CHECK METAMAGIA IN PDFs ===")
for pdf in sorted((ROOT / "referencia").glob("*.pdf")):
    doc = pymupdf.open(pdf)
    hits = []
    for i, page in enumerate(doc):
        txt = page.get_text()
        if "metamagia" in txt.lower() or "esferas" in txt.lower() and "magia" in txt.lower() and "alta magia" in txt.lower():
            hits.append(i + 1)
    if hits:
        print(f"  {pdf.name}: {len(hits)} hits, first 10={hits[:10]}")
