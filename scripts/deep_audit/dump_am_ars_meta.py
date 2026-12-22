"""Vuelca todas las fórmulas de Artes Marciales (88), Ars Magnus (42), grafo de Metamagia y Patrones Mentales."""
from __future__ import annotations

import json
import zipfile
from pathlib import Path
import xml.etree.ElementTree as ET
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
DA = ROOT / "analysis" / "deep_audit"


def main() -> None:
    d = json.loads((DA / "06_exact_prereq_formulas.json").read_text(encoding="utf-8"))
    out: list[str] = []

    out.append("# === ALL 88 ARTES MARCIALES PREREQ FORMULAS ===")
    for a in d["artesMarcialesExact"]:
        out.append(f"r{a['row']:3d} | {a['nombre']:30s} | cm={a['cm_E']} | Z={a['req_Z']} | AA={a['AA_f']} | AB={a['AB_f']} | AC={a['AC_f']}")

    out.append("\n# === ALL 42 ARS MAGNUS PREREQ FORMULAS ===")
    for a in d["arsMagnusExact"]:
        out.append(f"r{a['row']:4d} | {a['nombre']:38s} | pd={a['pd_F']} cm={a['cm_G']} | I={a['req_I']}")

    # Inspect Metamagia drawing lines & exact sheet nodes
    wb_v = openpyxl.load_workbook(str(XLSM), data_only=True, read_only=True)
    ms = wb_v["Metamagia"]
    out.append("\n# === METAMAGIA SHEET NODES (row, col, name, cost) ===")
    mr = list(ms.iter_rows(min_row=8, max_row=65, min_col=1, max_col=36, values_only=True))
    for ri, row in enumerate(mr, 8):
        hits = []
        for ci, v in enumerate(row):
            if isinstance(v, str) and len(v.strip()) > 3 and not v.strip().startswith("Nv "):
                hits.append(f"{openpyxl.utils.get_column_letter(ci+1)}{ri}={v.strip()}")
        if hits:
            out.append(f"  r{ri:2d}: " + " | ".join(hits))

    # Inspect Mental Patterns opposition table in Tablas!D1140..L1230
    ts = wb_v["Tablas"]
    out.append("\n# === MENTAL PATTERNS (Tablas rows 1205..1230) ===")
    tr = list(ts.iter_rows(min_row=1205, max_row=1230, min_col=3, max_col=14, values_only=True))
    for ri, row in enumerate(tr, 1205):
        if any(x is not None for x in row):
            out.append(f"  r{ri}: {[x for x in row if x is not None][:8]}")
    # Also check Elan!AL9:AM25 values & Tablas!G1760..P1800
    out.append("\n# === TABLAS G1250:H1260 (Advantage flags) ===")
    adv_t = list(ts.iter_rows(min_row=1248, max_row=1262, min_col=6, max_col=10, values_only=True))
    for ri, row in enumerate(adv_t, 1248):
        if any(x is not None for x in row):
            out.append(f"  r{ri}: {list(row)}")
    wb_v.close()

    # Check Metamagia drawing XML connectors (exact lines drawn on Metamagia sheet!)
    out.append("\n# === METAMAGIA DRAWING CONNECTORS ===")
    with zipfile.ZipFile(XLSM) as z:
        # Find Metamagia sheet path -> rels -> drawing
        wb_xml = ET.fromstring(z.read("xl/workbook.xml"))
        rels_xml = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        ns_r = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
        rmap = {r.attrib["Id"]: r.attrib["Target"] for r in rels_xml}
        mpath = ""
        for sh in wb_xml.iter():
            if sh.tag.endswith("sheet") and sh.attrib.get("name") == "Metamagia":
                mpath = "xl/" + rmap[sh.attrib[ns_r]].lstrip("/").replace("xl/", "")
                break
        if mpath:
            p = Path(mpath)
            srels_p = f"{p.parent.as_posix()}/_rels/{p.name}.rels"
            if srels_p in z.namelist():
                sr = ET.fromstring(z.read(srels_p))
                for rel in sr:
                    if "drawing" in rel.attrib.get("Type", "") and "vml" not in rel.attrib.get("Type", ""):
                        dp = "xl/drawings/" + rel.attrib["Target"].split("/")[-1]
                        if dp in z.namelist():
                            dxml = ET.fromstring(z.read(dp))
                            conns = 0
                            for anc in dxml:
                                frm = anc.find("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}from")
                                to = anc.find("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}to")
                                if frm is not None and to is not None:
                                    c1 = frm.findtext("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}col", "")
                                    r1 = frm.findtext("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}row", "")
                                    c2 = to.findtext("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}col", "")
                                    r2 = to.findtext("{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}row", "")
                                    txt = "".join(t.text or "" for t in anc.iter() if t.tag.endswith("}t")).strip()
                                    if not txt:
                                        conns += 1
                                        if conns <= 80:
                                            out.append(f"  LINE ({c1},{r1}) -> ({c2},{r2})")
                            out.append(f"  Total connectors in {dp}: {conns}")

    out_path = DA / "_am_ars_meta_digest.txt"
    out_path.write_text("\n".join(out), encoding="utf-8")
    print(f"Wrote {len(out)} lines to {out_path}")


if __name__ == "__main__":
    main()
