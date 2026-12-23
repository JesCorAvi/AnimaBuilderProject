"""
Fase 1 — Auditoría Visual y Geométrica de Ficha Anima v8.7.0.xlsm (y fichas pobladas reales).
1. Copia archivos de `./referencia/` a un directorio temporal (SOLO LECTURA sobre `./referencia/`).
2. Exporta vía Excel COM (`ExportAsFixedFormat`) TODAS las hojas visibles (17/17) de la plantilla
   a PDF y las convierte a PNG nítidos con PyMuPDF en `tmp_excel_renders/template/`.
3. Exporta las hojas clave de `Drago 2.xlsm` y `Ficha Emma 6 - tecnicista.xlsm` y `Ficha Ryden 5.xlsm`
   en `tmp_excel_renders/populated/`.
4. Extrae la geometría OOXML exacta (combinaciones, encabezados, coordenadas de nodos de Ki/Némesis/Metamagia,
   y conectores de drawings) a `analysis/visual_audit/sheets_layout_geometry.json`.
"""
from __future__ import annotations

import json
import re
import shutil
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

import openpyxl
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
REF = ROOT / "referencia"
OUT_TEMPLATE = ROOT / "tmp_excel_renders" / "template"
OUT_POP = ROOT / "tmp_excel_renders" / "populated"
OUT_GEOM = ROOT / "analysis" / "visual_audit" / "sheets_layout_geometry.json"

SAFE_RE = re.compile(r"[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+")


def safe_name(s: str) -> str:
    return SAFE_RE.sub("_", s).strip("_")


def export_workbook_sheets(src_path: Path, out_dir: Path, sheet_filter: set[str] | None = None, dpi: int = 120) -> list[dict]:
    import win32com.client  # type: ignore

    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    with tempfile.TemporaryDirectory(prefix="anima_vis_") as tmp:
        tmp_xl = Path(tmp) / src_path.name
        shutil.copy2(src_path, tmp_xl)
        excel = win32com.client.DispatchEx("Excel.Application")
        excel.Visible = False
        excel.DisplayAlerts = False
        excel.AskToUpdateLinks = False
        excel.EnableEvents = False
        try:
            wb = excel.Workbooks.Open(str(tmp_xl.resolve()), UpdateLinks=0, ReadOnly=True)
            try:
                for i in range(1, wb.Worksheets.Count + 1):
                    ws = wb.Worksheets(i)
                    # -1 = xlSheetVisible
                    if ws.Visible != -1:
                        continue
                    sh_name = str(ws.Name)
                    if sheet_filter is not None and sh_name not in sheet_filter:
                        continue
                    # Fit each sheet cleanly to 1 page wide so tables & trees are legible
                    try:
                        ws.PageSetup.Zoom = False
                        ws.PageSetup.FitToPagesWide = 1
                        ws.PageSetup.FitToPagesTall = 1 if sh_name in ("Principal", "Combate", "Ki", "Metamagia", "Místicos", "Psíquicos", "Elan", "General", "DISCLAIMER") else 0
                        ws.PageSetup.Orientation = 2 if sh_name in ("Metamagia", "Combate", "Ki", "Místicos", "Psíquicos", "Principal", "Resumen", "PDs", "Grimorio Magia", "Grimorio de Vía", "Grimorio Psíquica", "Personalización") else 1
                    except Exception:
                        pass
                    pdf_path = Path(tmp) / f"{i:02d}_{safe_name(sh_name)}.pdf"
                    ws.ExportAsFixedFormat(0, str(pdf_path))
                    if not pdf_path.exists():
                        results.append({"sheet": sh_name, "error": "PDF not created"})
                        continue
                    doc = pymupdf.open(pdf_path)
                    pages_saved = []
                    # Cap large multi-page grimoires to first 2 pages to keep inspection crisp & fast
                    max_pages = 2 if "Grimorio" in sh_name else (3 if sh_name in ("PDs", "Creación de Técnicas", "Resumen") else len(doc))
                    for p_idx in range(min(len(doc), max_pages)):
                        pix = doc[p_idx].get_pixmap(dpi=dpi)
                        suffix = f"_p{p_idx + 1}" if len(doc) > 1 else ""
                        png_name = f"{i:02d}_{safe_name(sh_name)}{suffix}.png"
                        png_path = out_dir / png_name
                        pix.save(str(png_path))
                        pages_saved.append(str(png_path.relative_to(ROOT)).replace("\\", "/"))
                    total_pages = len(doc)
                    doc.close()
                    results.append({"index": i, "sheet": sh_name, "totalPages": total_pages, "pngs": pages_saved})
                    print(f"  [OK] {src_path.name} -> {sh_name} ({len(pages_saved)}/{total_pages} PNG)")
            finally:
                wb.Close(SaveChanges=False)
        finally:
            excel.Quit()
    return results


def extract_layout_geometry(src_path: Path) -> dict:
    wb = openpyxl.load_workbook(src_path, data_only=True)
    geom: dict = {"source": src_path.name, "visibleSheets": {}, "kiNodes": [], "nemesisNodes": [], "metamagiaNodes": [], "drawings": {}}

    for sh_name in wb.sheetnames:
        ws = wb[sh_name]
        if ws.sheet_state != "visible":
            continue
        merged = [str(rng) for rng in ws.merged_cells.ranges]
        # Detect top section headers (bold or large or merged rows in cols A..AT)
        col_widths = {col: round(dim.width, 1) for col, dim in ws.column_dimensions.items() if dim.width}
        max_r = min(ws.max_row or 1, 210)
        max_c = min(ws.max_column or 1, 52)
        blocks = []
        for r in range(1, max_r + 1):
            row_labels = []
            for c in range(1, max_c + 1):
                cell = ws.cell(r, c)
                v = cell.value
                if isinstance(v, str):
                    txt = v.strip()
                    if 2 <= len(txt) <= 45 and not txt.startswith("="):
                        sz = (cell.font.size or 10) if cell.font else 10
                        bold = bool(cell.font.bold) if cell.font else False
                        if bold or sz >= 11:
                            col_let = openpyxl.utils.get_column_letter(c)
                            row_labels.append({"col": col_let, "c": c, "text": txt, "bold": bold, "size": sz})
            if row_labels:
                blocks.append({"row": r, "labels": row_labels[:12]})
        geom["visibleSheets"][sh_name] = {
            "maxRow": ws.max_row,
            "maxCol": ws.max_column,
            "mergedCount": len(merged),
            "mergedSample": merged[:120],
            "colWidthsCount": len(col_widths),
            "headerRows": blocks[:80],
        }

    # Exact Ki & Nemesis node positions on Ki sheet (read indentation/col!)
    ws_ki = wb["Ki"]
    ki_data = json.loads((ROOT / "src" / "data" / "ki_techniques.json").read_text(encoding="utf-8"))
    ki_names = {h["nombre"]: h for h in ki_data["habilidadesKi"]}
    nem_names = {h["nombre"]: h for h in ki_data["habilidadesNemesis"]}

    for r in range(8, 74):
        for c in range(1, 20):
            v = ws_ki.cell(r, c).value
            if isinstance(v, str):
                s = v.strip()
                if c >= 10 and s in ki_names:
                    geom["kiNodes"].append({"nombre": s, "row": r, "col": c, "costeCM": ki_names[s]["costeCM"], "fila": ki_names[s]["fila"]})
                elif c <= 9 and s in nem_names:
                    geom["nemesisNodes"].append({"nombre": s, "row": r, "col": c, "costeCM": nem_names[s]["costeCM"], "fila": nem_names[s]["fila"]})
    # Also capture Inhumanidad / Zen exact cells on Ki sheet
    for r in range(8, 74):
        for c in range(1, 20):
            v = ws_ki.cell(r, c).value
            if isinstance(v, str) and v.strip() in ("Inhumanidad", "Zen", "Uso del Ki", "Uso del Némesis", "Control del Ki"):
                tag = "ki" if c >= 10 else "nem"
                geom["kiNodes" if tag == "ki" else "nemesisNodes"].append({"nombre": v.strip(), "row": r, "col": c, "special": True})

    # Deduplicate by (nombre, row, col)
    def dedup(arr):
        seen = set()
        out = []
        for x in arr:
            k = (x["nombre"], x["row"], x["col"])
            if k not in seen:
                seen.add(k)
                out.append(x)
        return out

    geom["kiNodes"] = dedup(geom["kiNodes"])
    geom["nemesisNodes"] = dedup(geom["nemesisNodes"])

    # Metamagia exact positions from src/data/metamagic.json
    mm = json.loads((ROOT / "src" / "data" / "metamagic.json").read_text(encoding="utf-8"))
    geom["metamagiaNodes"] = mm

    # Inspect drawings XML counts
    with zipfile.ZipFile(src_path) as zf:
        for nm in sorted(zf.namelist()):
            if nm.startswith("xl/drawings/drawing") and nm.endswith(".xml"):
                xml_txt = zf.read(nm).decode("utf-8", errors="ignore")
                geom["drawings"][nm] = {
                    "bytes": len(xml_txt),
                    "twoCellAnchors": xml_txt.count("twoCellAnchor"),
                    "oneCellAnchors": xml_txt.count("oneCellAnchor"),
                    "cxnSp": xml_txt.count("cxnSp"),
                    "sp": xml_txt.count("<xdr:sp"),
                }

    OUT_GEOM.parent.mkdir(parents=True, exist_ok=True)
    OUT_GEOM.write_text(json.dumps(geom, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved geometry to {OUT_GEOM} ({OUT_GEOM.stat().st_size} bytes)")
    print(f"  visibleSheets={len(geom['visibleSheets'])}, kiNodes={len(geom['kiNodes'])}, nemesisNodes={len(geom['nemesisNodes'])}, metamagiaNodes={len(geom['metamagiaNodes'])}")
    return geom


def main() -> int:
    template = REF / "Ficha Anima v8.7.0.xlsm"
    if not template.exists():
        print("Missing template:", template)
        return 1

    print("=== 1. Extracting OOXML Layout Geometry ===")
    extract_layout_geometry(template)

    print("=== 2. Rendering ALL 17 visible sheets of Ficha Anima v8.7.0.xlsm ===")
    tpl_res = export_workbook_sheets(template, OUT_TEMPLATE, dpi=115)

    print("=== 3. Rendering populated key sheets (Drago 2, Emma 6, Ryden 5) ===")
    pop_res = {}
    drago = REF / "Drago 2.xlsm"
    if drago.exists():
        pop_res["Drago 2"] = export_workbook_sheets(drago, OUT_POP / "drago2", {"Principal", "PDs", "Combate", "Ki", "Resumen"}, dpi=115)
    emma = REF / "Ficha Emma 6 - tecnicista.xlsm"
    if emma.exists():
        pop_res["Emma 6"] = export_workbook_sheets(emma, OUT_POP / "emma6", {"Principal", "Combate", "Ki", "Creación de Técnicas", "Psíquicos"}, dpi=115)
    ryden = REF / "Ficha Ryden 5.xlsm"
    if ryden.exists():
        pop_res["Ryden 5"] = export_workbook_sheets(ryden, OUT_POP / "ryden5", {"Principal", "Místicos", "Metamagia", "Sheele", "Elan"}, dpi=115)

    index_path = ROOT / "tmp_excel_renders" / "index.json"
    index_path.write_text(json.dumps({"template": tpl_res, "populated": pop_res}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE. Index saved to {index_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
