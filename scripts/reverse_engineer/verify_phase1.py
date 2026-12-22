"""
Puerta de Salida Fase 1 — Verificación exhaustiva e independiente de ./analysis/.
Valida que no haya archivos vacíos, faltantes ni truncados, comparando contra
la lectura independiente del archivo ZIP/OOXML y oletools de Ficha Anima v8.7.0.xlsm.
"""
from __future__ import annotations

import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

from oletools.olevba import VBA_Parser

ROOT = Path(__file__).resolve().parents[2]
XLSM_PATH = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
ANALYSIS_DIR = ROOT / "analysis"
VBA_DIR = ANALYSIS_DIR / "02_vba_macros"


def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[-1] if "}" in tag else tag


def fail(msg: str, errors: list[str]) -> None:
    print(f"[FAIL] {msg}")
    errors.append(msg)


def ok(msg: str) -> None:
    print(f"[OK]   {msg}")


def main() -> int:
    errors: list[str] = []

    required = [
        ANALYSIS_DIR / "01_sheets_inventory.json",
        VBA_DIR / "macros_index.json",
        ANALYSIS_DIR / "03_named_ranges_and_validations.json",
        ANALYSIS_DIR / "04_formulas_and_graph.json",
        ANALYSIS_DIR / "04_all_formulas_raw.jsonl",
        ANALYSIS_DIR / "05_data_tables_inventory.json",
    ]
    for p in required:
        if not p.exists() or p.stat().st_size == 0:
            fail(f"Falta o está vacío: {p}", errors)
        else:
            ok(f"Existe y no está vacío: {p.relative_to(ROOT)} ({p.stat().st_size:,} bytes)")

    if errors:
        return 1

    # Load JSONs
    s_inv = json.loads((ANALYSIS_DIR / "01_sheets_inventory.json").read_text(encoding="utf-8"))
    v_idx = json.loads((VBA_DIR / "macros_index.json").read_text(encoding="utf-8"))
    nr_dv = json.loads((ANALYSIS_DIR / "03_named_ranges_and_validations.json").read_text(encoding="utf-8"))
    f_gr = json.loads((ANALYSIS_DIR / "04_formulas_and_graph.json").read_text(encoding="utf-8"))
    t_inv = json.loads((ANALYSIS_DIR / "05_data_tables_inventory.json").read_text(encoding="utf-8"))

    # Independently check ZIP workbook sheets & raw formula count
    with zipfile.ZipFile(XLSM_PATH, "r") as zf:
        wb_xml = ET.fromstring(zf.read("xl/workbook.xml"))
        xml_sheets = [
            elem.attrib.get("name", "")
            for elem in wb_xml.iter()
            if strip_ns(elem.tag) == "sheet"
        ]
        xml_defined_names = sum(1 for elem in wb_xml.iter() if strip_ns(elem.tag) == "definedName")
        xml_f_total = 0
        for name in zf.namelist():
            if re.match(r"xl/worksheets/sheet\d+\.xml", name):
                raw = zf.read(name).decode("utf-8", errors="replace")
                xml_f_total += len(re.findall(r"<f(?:\s[^>]*)?(?:>|/>)", raw))

    inv_sheets = [s["name"] for s in s_inv["sheets"]]
    if inv_sheets != xml_sheets:
        fail(f"Mismatch hojas: inventory={len(inv_sheets)} vs xml={len(xml_sheets)}", errors)
    else:
        ok(
            f"Hojas verificadas: {len(inv_sheets)}/{len(xml_sheets)} "
            f"(visible={s_inv['visible_sheets_count']}, hidden={s_inv['hidden_sheets_count']}, veryHidden={s_inv['very_hidden_sheets_count']})"
        )

    # Check VBA modules independently
    vp = VBA_Parser(str(XLSM_PATH))
    raw_modules = list(vp.extract_all_macros()) if vp.detect_vba_macros() else []
    vp.close()
    if len(raw_modules) != v_idx["modules_count"]:
        fail(f"Mismatch módulos VBA: index={v_idx['modules_count']} vs oletools={len(raw_modules)}", errors)
    else:
        ok(f"Módulos VBA verificados: {v_idx['modules_count']} módulos, {v_idx['total_procedures']} procedimientos, {v_idx['total_vba_lines']} líneas")

    for mod in v_idx["modules"]:
        fpath = VBA_DIR / mod["output_file"]
        if not fpath.exists():
            fail(f"Falta archivo de macro VBA extraído: {fpath}", errors)
        elif fpath.stat().st_size != mod["bytes"]:
            fail(f"Tamaño truncado en {mod['output_file']}: disk={fpath.stat().st_size} vs index={mod['bytes']}", errors)

    # Check defined names count
    if nr_dv["defined_names_count"] < xml_defined_names:
        fail(f"Mismatch rangos con nombre: extracted={nr_dv['defined_names_count']} < xml={xml_defined_names}", errors)
    else:
        ok(f"Rangos con nombre: {nr_dv['defined_names_count']} (XML raw: {xml_defined_names}), validaciones: {nr_dv['data_validations_count']}, comentarios: {nr_dv['cell_comments_count']}")

    # Check raw formulas JSONL lines vs total_formulas vs XML <f> count
    with open(ANALYSIS_DIR / "04_all_formulas_raw.jsonl", "r", encoding="utf-8") as fin:
        jsonl_lines = sum(1 for line in fin if line.strip())

    if jsonl_lines != f_gr["total_formulas"]:
        fail(f"Mismatch JSONL vs 04_formulas_and_graph: jsonl={jsonl_lines} vs graph={f_gr['total_formulas']}", errors)
    else:
        ok(f"Fórmulas JSONL consistentes: {jsonl_lines:,}")

    # Note: openpyxl expands shared formulas into individual cells, so openpyxl count >= raw <f> count (or equal if shared counts as tag)
    if jsonl_lines != xml_f_total:
        # Inspect per-sheet difference carefully
        diffs = []
        for s in s_inv["sheets"]:
            if s["formula_cells_openpyxl"] != s["formula_cells_raw_xml"]:
                diffs.append(f"{s['name']}: openpyxl={s['formula_cells_openpyxl']} xml={s['formula_cells_raw_xml']}")
        print(f"[INFO] Diferencia openpyxl vs raw XML <f>: total jsonl={jsonl_lines:,} vs xml={xml_f_total:,} -> {diffs}")
        if jsonl_lines < xml_f_total:
            fail(f"Posible pérdida de fórmulas: openpyxl={jsonl_lines} < xml={xml_f_total}", errors)
        else:
            ok("openpyxl >= raw XML <f> (esperable por expansión de fórmulas compartidas/array)")
    else:
        ok(f"Conteo exacto de fórmulas coincide 1:1 con XML: {jsonl_lines:,}")

    # Check tables inventory covers all sheets
    if t_inv["sheets_scanned"] != len(xml_sheets):
        fail(f"05_data_tables_inventory no cubrió todas las hojas: {t_inv['sheets_scanned']} vs {len(xml_sheets)}", errors)
    else:
        ok(f"Inventario de tablas cubrió {t_inv['sheets_scanned']} hojas ({t_inv['total_blocks_detected']} bloques detectados)")

    if errors:
        print(f"\nVERIFY PHASE 1 FAILED con {len(errors)} errores.")
        return 1
    print("\nVERIFY PHASE 1 PASSED (exit code 0).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
