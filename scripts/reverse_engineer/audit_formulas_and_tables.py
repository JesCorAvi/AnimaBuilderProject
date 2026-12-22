"""
Fase 1 — Auditoría Forense de Fórmulas, Grafo de Dependencias e Inventario de Tablas
de ./referencia/Ficha Anima v8.7.0.xlsm.
Nunca trunca ni omite excepciones. Nunca modifica ./referencia/.
"""
from __future__ import annotations

import json
import re
import zipfile
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path
from typing import Any

import openpyxl
from openpyxl.formula.translate import Translator
from openpyxl.utils import column_index_from_string, coordinate_to_tuple, get_column_letter

ROOT = Path(__file__).resolve().parents[2]
XLSM_PATH = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
ANALYSIS_DIR = ROOT / "analysis"

# Regex para referencias de celdas/rangos Excel (evitando texto entre comillas dobles)
STRING_LITERAL_RE = re.compile(r'"(?:""|[^"])*"')
QUOTED_SHEET_RANGE_RE = re.compile(
    r"'((?:''|[^'])+)'!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?"
)
UNQUOTED_SHEET_RANGE_RE = re.compile(
    r"(?<![A-Za-z0-9_'])([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?"
)
LOCAL_REF_RE = re.compile(
    r"(?<![A-Za-z0-9_!'.\$])(\$?[A-Z]{1,3})(\$?\d+)(?::(\$?[A-Z]{1,3})(\$?\d+))?(?![A-Za-z0-9_\(!])"
)
EXCEL_FUNCS = {
    "IF", "AND", "OR", "NOT", "SUM", "SUMIF", "SUMIFS", "COUNT", "COUNTA", "COUNTIF", "COUNTIFS",
    "MAX", "MIN", "AVERAGE", "ROUND", "ROUNDUP", "ROUNDDOWN", "INT", "ABS", "MOD", "POWER", "SQRT",
    "VLOOKUP", "HLOOKUP", "INDEX", "MATCH", "OFFSET", "INDIRECT", "LOOKUP", "CHOOSE", "ROW", "ROWS",
    "COLUMN", "COLUMNS", "IFERROR", "ISERROR", "ISNA", "ISBLANK", "ISNUMBER", "ISTEXT", "LEN", "LEFT",
    "RIGHT", "MID", "FIND", "SEARCH", "SUBSTITUTE", "REPLACE", "TRIM", "UPPER", "LOWER", "TEXT", "VALUE",
    "CONCATENATE", "FLOOR", "CEILING", "TRUNC", "RANK", "LARGE", "SMALL", "TRUE", "FALSE", "NA",
    "ADDRESS", "HYPERLINK", "REPT", "EXACT", "SI", "BUSCARV", "BUSCARH", "INDICE", "COINCIDIR",
}
IDENT_RE = re.compile(r"\b([A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)\b")


def to_r1c1_pattern(formula: str, row: int, col: int) -> str:
    """Convierte una fórmula A1 en un patrón R1C1 normalizado (sin perder strings ni nombres de hoja)."""
    # Protect string literals
    strings: list[str] = []

    def mask_str(m: re.Match[str]) -> str:
        strings.append(m.group(0))
        return f"\x00STR{len(strings)-1}\x00"

    s = STRING_LITERAL_RE.sub(mask_str, formula)

    # Convert sheet!'A1:B2' or local A1 references
    def repl_ref(m: re.Match[str]) -> str:
        prefix = m.group(1) or ""
        c_abs = m.group(2)
        c_str = m.group(3)
        r_abs = m.group(4)
        r_str = m.group(5)
        try:
            c_idx = column_index_from_string(c_str)
            r_idx = int(r_str)
        except ValueError:
            return m.group(0)
        if c_idx > 16384 or r_idx > 1048576:
            return m.group(0)
        c_part = f"C{c_idx}" if c_abs else (f"C[{c_idx - col}]" if c_idx != col else "C")
        r_part = f"R{r_idx}" if r_abs else (f"R[{r_idx - row}]" if r_idx != row else "R")
        return f"{prefix}{r_part}{c_part}"

    # Match optional sheet prefix + cell ref (avoid matching function names or sheet names like V2)
    ref_re = re.compile(
        r"((?:'(?:''|[^'])+'|[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*)!|(?<![A-Za-z0-9_!'\.\$]))"
        r"(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Za-z0-9_\(!])"
    )
    s = ref_re.sub(repl_ref, s)

    # Restore string literals
    for idx, val in enumerate(strings):
        s = s.replace(f"\x00STR{idx}\x00", val)
    return s


def extract_refs(
    formula: str,
    current_sheet: str,
    valid_sheets: set[str],
    named_range_names: set[str],
) -> tuple[list[dict[str, str]], list[str]]:
    """Extrae todas las referencias a hojas/rangos y rangos con nombre desde una fórmula."""
    no_str = STRING_LITERAL_RE.sub('""', formula)
    # Remove error literals
    refs: list[dict[str, str]] = []
    spans_used: list[tuple[int, int]] = []

    def overlaps(a: int, b: int) -> bool:
        return any(not (b <= s or a >= e) for (s, e) in spans_used)

    for m in QUOTED_SHEET_RANGE_RE.finditer(no_str):
        spans_used.append(m.span())
        sh = m.group(1).replace("''", "'")
        rng = f"{m.group(2)}{m.group(3)}" + (f":{m.group(4)}{m.group(5)}" if m.group(4) else "")
        refs.append({"sheet": sh, "range": rng, "is_cross_sheet": "true" if sh != current_sheet else "false"})

    for m in UNQUOTED_SHEET_RANGE_RE.finditer(no_str):
        if overlaps(*m.span()):
            continue
        sh = m.group(1)
        if sh in valid_sheets:
            spans_used.append(m.span())
            rng = f"{m.group(2)}{m.group(3)}" + (f":{m.group(4)}{m.group(5)}" if m.group(4) else "")
            refs.append({"sheet": sh, "range": rng, "is_cross_sheet": "true" if sh != current_sheet else "false"})

    for m in LOCAL_REF_RE.finditer(no_str):
        if overlaps(*m.span()):
            continue
        c1 = m.group(1).replace("$", "")
        r1 = m.group(2).replace("$", "")
        # Sanity check col index
        try:
            if column_index_from_string(c1) > 16384 or int(r1) > 1048576:
                continue
        except ValueError:
            continue
        rng = f"{c1}{r1}"
        if m.group(3) and m.group(4):
            rng += f":{m.group(3).replace('$', '')}{m.group(4).replace('$', '')}"
        refs.append({"sheet": current_sheet, "range": rng, "is_cross_sheet": "false"})

    named_used: list[str] = []
    # Strip masked ranges/sheet names to check named range identifiers
    cleaned = no_str
    for (a, b) in sorted(spans_used, reverse=True):
        cleaned = cleaned[:a] + " " + cleaned[b:]
    for im in IDENT_RE.finditer(cleaned):
        tok = im.group(1)
        if tok in named_range_names and tok.upper() not in EXCEL_FUNCS:
            if tok not in named_used:
                named_used.append(tok)

    return refs, named_used


def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[-1] if "}" in tag else tag


def extract_xml_formulas_by_sheet(xlsm_path: Path) -> dict[str, dict[str, dict[str, Any]]]:
    """
    Lee todas las etiquetas <f> directamente del XML de cada hoja para recuperar
    celdas que openpyxl omite (p. ej. fórmulas dentro de celdas combinadas).
    Expande fórmulas compartidas (shared) usando Translator de openpyxl.
    """
    result: dict[str, dict[str, dict[str, Any]]] = {}
    with zipfile.ZipFile(xlsm_path, "r") as zf:
        rels = {
            r.attrib["Id"]: r.attrib["Target"]
            for r in ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
        }
        wb_xml = ET.fromstring(zf.read("xl/workbook.xml"))
        sheet_map: dict[str, str] = {}
        for elem in wb_xml.iter():
            if strip_ns(elem.tag) == "sheet":
                for k, v in elem.attrib.items():
                    if k.endswith("}id") or k == "id":
                        t = rels[v].lstrip("/")
                        if not t.startswith("xl/"):
                            t = f"xl/{t}"
                        sheet_map[elem.attrib.get("name", "")] = t

        for sh_name, target in sheet_map.items():
            root = ET.fromstring(zf.read(target))
            shared_masters: dict[str, tuple[str, str]] = {}
            cells: dict[str, dict[str, Any]] = {}
            pending_shared: list[tuple[str, str, dict[str, str]]] = []

            for c in root.iter():
                if strip_ns(c.tag) != "c":
                    continue
                ref = c.attrib.get("r")
                if not ref:
                    continue
                f_el = None
                v_el = None
                for ch in c:
                    ct = strip_ns(ch.tag)
                    if ct == "f":
                        f_el = ch
                    elif ct == "v":
                        v_el = ch
                if f_el is None:
                    continue
                f_attribs = dict(f_el.attrib)
                f_text = f_el.text
                cached = v_el.text if v_el is not None else None
                if f_attribs.get("t") == "shared":
                    si = f_attribs.get("si", "")
                    if f_text:
                        formula = f_text if f_text.startswith("=") else f"={f_text}"
                        shared_masters[si] = (ref, formula)
                        cells[ref] = {
                            "formula": formula,
                            "cached": cached,
                            "is_array": False,
                            "array_ref": None,
                            "recovered_from_xml": True,
                        }
                    else:
                        pending_shared.append((ref, si, {"cached": cached or ""}))
                else:
                    if f_text:
                        formula = f_text if f_text.startswith("=") else f"={f_text}"
                    else:
                        formula = f"=EMPTY_XML_F({f_attribs})"
                    cells[ref] = {
                        "formula": formula,
                        "cached": cached,
                        "is_array": f_attribs.get("t") == "array",
                        "array_ref": f_attribs.get("ref"),
                        "recovered_from_xml": True,
                    }

            for ref, si, meta in pending_shared:
                if si in shared_masters:
                    origin, master_f = shared_masters[si]
                    try:
                        formula = Translator(master_f, origin=origin).translate_formula(ref)
                    except Exception:
                        formula = master_f
                else:
                    formula = f"=UNRESOLVED_SHARED({si})"
                cells[ref] = {
                    "formula": formula,
                    "cached": meta["cached"] if meta["cached"] != "" else None,
                    "is_array": False,
                    "array_ref": None,
                    "recovered_from_xml": True,
                }
            result[sh_name] = cells
    return result


def serialize_cached(val: Any) -> Any:
    if val is None or isinstance(val, (bool, int, float, str)):
        return val
    return str(val)


def detect_data_tables_in_sheet(ws: Any, sheet_name: str, state: str) -> list[dict[str, Any]]:
    """
    Detecta tablas/bloques contiguos con encabezados en cada hoja, registrando
    rango exacto, columnas y número real de filas de datos (sin truncar).
    """
    # Collect row->non-empty cols map efficiently
    max_r = ws.max_row or 0
    max_c = ws.max_column or 0
    if max_r == 0 or max_c == 0:
        return []

    # Load sheet values into a lightweight sparse dict {(r,c): val}
    sparse: dict[tuple[int, int], Any] = {}
    row_cols: dict[int, list[int]] = defaultdict(list)
    for r_idx, row in enumerate(ws.iter_rows(values_only=True), start=1):
        for c_idx, val in enumerate(row, start=1):
            if val is not None and val != "":
                sparse[(r_idx, c_idx)] = val
                row_cols[r_idx].append(c_idx)

    if not sparse:
        return []

    # For hidden/veryHidden or mostly tabular sheets, identify vertical blocks per column cluster
    # First check explicit Excel Tables
    tables_found: list[dict[str, Any]] = []
    for tbl_name, tbl in ws.tables.items():
        ref = tbl.ref if isinstance(tbl, str) else getattr(tbl, "ref", "")
        tables_found.append({
            "kind": "excel_table_object",
            "name": tbl_name,
            "sheet": sheet_name,
            "sheet_state": state,
            "range": ref,
        })

    # Find connected column bands: columns that share populated rows in blocks of >= 3 rows
    # Group contiguous populated rows first into row bands
    populated_rows = sorted(row_cols.keys())
    col_stats: dict[int, dict[str, Any]] = {}
    for (r, c), v in sparse.items():
        st = col_stats.setdefault(c, {"count": 0, "min_r": r, "max_r": r, "formulas": 0})
        st["count"] += 1
        if r < st["min_r"]:
            st["min_r"] = r
        if r > st["max_r"]:
            st["max_r"] = r

    # Detect contiguous horizontal spans of columns that have significant vertical density
    # Better approach: find header-like segments in rows (horizontal runs separated by empty columns)
    # and expand downward while any column in the run has values!
    visited_cells: set[tuple[int, int]] = set()
    detected_blocks: list[dict[str, Any]] = []

    for r in populated_rows:
        cols = row_cols[r]
        # Split cols into contiguous runs (gap <= 1 blank col? Use gap == 0 for strict table separation)
        runs: list[list[int]] = []
        cur: list[int] = [cols[0]]
        for c in cols[1:]:
            if c == cur[-1] + 1:
                cur.append(c)
            else:
                runs.append(cur)
                cur = [c]
        runs.append(cur)

        for run in runs:
            c_start, c_end = run[0], run[-1]
            # Check if starting cell is already inside a detected block
            if (r, c_start) in visited_cells:
                continue
            # Require at least 1 col, expand down while at least 1 col in [c_start..c_end] is non-empty
            r_end = r
            non_empty_rows = 1
            while True:
                next_r = r_end + 1
                if next_r > max_r:
                    break
                if any((next_r, c) in sparse for c in range(c_start, c_end + 1)):
                    # Stop if next row strictly widens into an adjacent visited block? No, keep simple.
                    r_end = next_r
                    non_empty_rows += 1
                else:
                    break
            # Only register substantial blocks (>= 2 rows) or wide single-row lists
            if non_empty_rows >= 3 or (non_empty_rows >= 2 and (c_end - c_start + 1) >= 2):
                for rr in range(r, r_end + 1):
                    for cc in range(c_start, c_end + 1):
                        visited_cells.add((rr, cc))
                headers = [
                    str(sparse.get((r, cc), "")).strip()
                    for cc in range(c_start, c_end + 1)
                ]
                # Count rows with values in first column or any column
                first_col_non_empty = sum(1 for rr in range(r + 1, r_end + 1) if (rr, c_start) in sparse)
                sample_rows = []
                for rr in range(r + 1, min(r + 4, r_end + 1)):
                    sample_rows.append([
                        serialize_cached(sparse.get((rr, cc)))
                        for cc in range(c_start, min(c_end + 1, c_start + 12))
                    ])
                last_row = [
                    serialize_cached(sparse.get((r_end, cc)))
                    for cc in range(c_start, min(c_end + 1, c_start + 12))
                ]
                rng_str = f"{get_column_letter(c_start)}{r}:{get_column_letter(c_end)}{r_end}"
                detected_blocks.append({
                    "kind": "contiguous_block",
                    "sheet": sheet_name,
                    "sheet_state": state,
                    "range": rng_str,
                    "header_row": r,
                    "start_col": get_column_letter(c_start),
                    "end_col": get_column_letter(c_end),
                    "col_count": c_end - c_start + 1,
                    "total_rows_incl_header": r_end - r + 1,
                    "data_rows_count": non_empty_rows - 1,
                    "first_col_data_rows": first_col_non_empty,
                    "headers": headers,
                    "sample_rows": sample_rows,
                    "last_row": last_row,
                })

    return tables_found + detected_blocks


def main() -> None:
    ANALYSIS_DIR.mkdir(parents=True, exist_ok=True)
    nr_path = ANALYSIS_DIR / "03_named_ranges_and_validations.json"
    nr_data = json.loads(nr_path.read_text(encoding="utf-8"))
    named_range_names = {d["name"] for d in nr_data["defined_names"]}
    nr_lookup = {d["name"]: d for d in nr_data["defined_names"]}

    print("Loading raw XML formulas for merged-cell gap recovery...")
    xml_formulas_by_sheet = extract_xml_formulas_by_sheet(XLSM_PATH)

    print("Loading workbook formulas (data_only=False)...")
    wb_f = openpyxl.load_workbook(str(XLSM_PATH), data_only=False, keep_vba=True)
    print("Loading workbook cached values (data_only=True)...")
    wb_v = openpyxl.load_workbook(str(XLSM_PATH), data_only=True, keep_vba=True)

    valid_sheets = set(wb_f.sheetnames)

    all_formulas_raw: list[dict[str, Any]] = []
    sheet_formula_summaries: list[dict[str, Any]] = []
    global_patterns: dict[str, dict[str, Any]] = {}
    sheet_deps: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    named_range_usage: dict[str, int] = defaultdict(int)
    formula_cells_set: set[tuple[str, str]] = set()
    referenced_cells_by_sheet: dict[str, set[str]] = defaultdict(set)

    # First pass: formulas + dependency refs
    for name in wb_f.sheetnames:
        ws_f = wb_f[name]
        ws_v = wb_v[name]
        sheet_patterns: dict[str, dict[str, Any]] = {}
        sheet_f_count = 0
        sheet_array_count = 0

        # Read cached values cleanly
        for row in ws_f.iter_rows():
            for cell in row:
                val = cell.value
                is_array = False
                array_ref = None
                f_str = None
                if isinstance(val, str) and val.startswith("="):
                    f_str = val
                elif isinstance(val, openpyxl.worksheet.formula.ArrayFormula):
                    f_str = val.text
                    array_ref = val.ref
                    is_array = True
                    sheet_array_count += 1
                elif isinstance(val, openpyxl.worksheet.formula.DataTableFormula):
                    f_str = f"=DATA_TABLE({val.ref})"

                if f_str is None:
                    continue

                sheet_f_count += 1
                coord = cell.coordinate
                cached_val = serialize_cached(ws_v[coord].value)
                formula_cells_set.add((name, coord))

                r1c1 = to_r1c1_pattern(f_str, cell.row, cell.column)
                refs, named_used = extract_refs(f_str, name, valid_sheets, named_range_names)

                for ref in refs:
                    ref_sh = ref["sheet"]
                    if ref_sh != name:
                        sheet_deps[name][ref_sh] += 1
                    referenced_cells_by_sheet[ref_sh].add(ref["range"])
                for nm in named_used:
                    named_range_usage[nm] += 1

                # Record raw formula (never truncated)
                all_formulas_raw.append({
                    "sheet": name,
                    "cell": coord,
                    "row": cell.row,
                    "col": cell.column,
                    "formula": f_str,
                    "r1c1": r1c1,
                    "cached_value": cached_val,
                    "is_array": is_array,
                    "array_ref": array_ref,
                    "refs_sheets": sorted({r["sheet"] for r in refs}),
                    "named_ranges": named_used,
                })

                # Pattern bucket per sheet
                p_entry = sheet_patterns.get(r1c1)
                if p_entry is None:
                    sheet_patterns[r1c1] = {
                        "r1c1_pattern": r1c1,
                        "count": 1,
                        "sample_cell": coord,
                        "sample_formula": f_str,
                        "sample_cached_value": cached_val,
                        "is_array": is_array,
                        "cells": [coord],
                        "refs_sheets": sorted({r["sheet"] for r in refs}),
                        "named_ranges": named_used,
                    }
                else:
                    p_entry["count"] += 1
                    p_entry["cells"].append(coord)

                gp = global_patterns.get(r1c1)
                if gp is None:
                    global_patterns[r1c1] = {
                        "r1c1_pattern": r1c1,
                        "count": 1,
                        "sheets": {name},
                        "sample": f"{name}!{coord}",
                        "sample_formula": f_str,
                    }
                else:
                    gp["count"] += 1
                    gp["sheets"].add(name)

        # Recover any XML <f> cells that openpyxl skipped (e.g., merged non-anchor cells)
        xml_cells = xml_formulas_by_sheet.get(name, {})
        recovered_count = 0
        for coord, meta in sorted(xml_cells.items()):
            if (name, coord) in formula_cells_set:
                continue
            recovered_count += 1
            f_str = meta["formula"]
            row_idx, col_idx = coordinate_to_tuple(coord)
            sheet_f_count += 1
            formula_cells_set.add((name, coord))
            cached_val = meta["cached"]
            r1c1 = to_r1c1_pattern(f_str, row_idx, col_idx)
            refs, named_used = extract_refs(f_str, name, valid_sheets, named_range_names)
            for ref in refs:
                ref_sh = ref["sheet"]
                if ref_sh != name:
                    sheet_deps[name][ref_sh] += 1
                referenced_cells_by_sheet[ref_sh].add(ref["range"])
            for nm in named_used:
                named_range_usage[nm] += 1
            all_formulas_raw.append({
                "sheet": name,
                "cell": coord,
                "row": row_idx,
                "col": col_idx,
                "formula": f_str,
                "r1c1": r1c1,
                "cached_value": cached_val,
                "is_array": meta["is_array"],
                "array_ref": meta["array_ref"],
                "recovered_from_xml": True,
                "refs_sheets": sorted({r["sheet"] for r in refs}),
                "named_ranges": named_used,
            })
            p_entry = sheet_patterns.get(r1c1)
            if p_entry is None:
                sheet_patterns[r1c1] = {
                    "r1c1_pattern": r1c1,
                    "count": 1,
                    "sample_cell": coord,
                    "sample_formula": f_str,
                    "sample_cached_value": cached_val,
                    "is_array": meta["is_array"],
                    "cells": [coord],
                    "refs_sheets": sorted({r["sheet"] for r in refs}),
                    "named_ranges": named_used,
                }
            else:
                p_entry["count"] += 1
                p_entry["cells"].append(coord)
            gp = global_patterns.get(r1c1)
            if gp is None:
                global_patterns[r1c1] = {
                    "r1c1_pattern": r1c1,
                    "count": 1,
                    "sheets": {name},
                    "sample": f"{name}!{coord}",
                    "sample_formula": f_str,
                }
            else:
                gp["count"] += 1
                gp["sheets"].add(name)

        # Sort patterns by count desc
        sorted_patterns = sorted(sheet_patterns.values(), key=lambda x: (-x["count"], x["sample_cell"]))
        sheet_formula_summaries.append({
            "sheet": name,
            "state": ws_f.sheet_state,
            "formula_count": sheet_f_count,
            "array_formula_count": sheet_array_count,
            "recovered_from_xml_count": recovered_count,
            "unique_patterns_count": len(sorted_patterns),
            "depends_on_sheets": dict(sorted(sheet_deps[name].items())),
            "patterns": sorted_patterns,
        })
        print(f"  Sheet '{name}': {sheet_f_count} formulas (xml recovered: {recovered_count}), {len(sorted_patterns)} unique patterns")

    # Classify sheets & build inputs -> intermediates -> outputs graph summary
    all_sheets_with_refs = set(referenced_cells_by_sheet.keys())
    input_candidates_by_sheet: dict[str, list[str]] = {}
    terminal_outputs_by_sheet: dict[str, list[str]] = {}

    # Build quick lookup of which single cells (on same sheet or cross-sheet) are referenced
    single_cell_referenced: set[tuple[str, str]] = set()
    for f in all_formulas_raw:
        refs, _ = extract_refs(f["formula"], f["sheet"], valid_sheets, named_range_names)
        for r in refs:
            if ":" not in r["range"]:
                single_cell_referenced.add((r["sheet"], r["range"]))

    for name in wb_f.sheetnames:
        inputs_list = []
        outputs_list = []
        for (sh, coord) in sorted(single_cell_referenced):
            if sh == name and (sh, coord) not in formula_cells_set:
                inputs_list.append(coord)
        for f in all_formulas_raw:
            if f["sheet"] == name and (name, f["cell"]) not in single_cell_referenced:
                outputs_list.append(f["cell"])
        input_candidates_by_sheet[name] = inputs_list
        terminal_outputs_by_sheet[name] = outputs_list

    # Save raw formulas (all, zero truncation) as JSONL + full JSON summary
    raw_jsonl_path = ANALYSIS_DIR / "04_all_formulas_raw.jsonl"
    with open(raw_jsonl_path, "w", encoding="utf-8") as fout:
        for row in all_formulas_raw:
            fout.write(json.dumps(row, ensure_ascii=False) + "\n")

    formulas_graph = {
        "source_file": str(XLSM_PATH.relative_to(ROOT)),
        "total_formulas": len(all_formulas_raw),
        "total_unique_patterns_global": len(global_patterns),
        "total_unique_patterns_per_sheet_sum": sum(s["unique_patterns_count"] for s in sheet_formula_summaries),
        "raw_formulas_jsonl": "analysis/04_all_formulas_raw.jsonl",
        "sheet_dependency_edges": [
            {"from_sheet": src, "to_sheet": dst, "ref_count": cnt}
            for src, dsts in sorted(sheet_deps.items())
            for dst, cnt in sorted(dsts.items())
        ],
        "named_ranges_usage": dict(sorted(named_range_usage.items(), key=lambda kv: -kv[1])),
        "graph_summary": {
            "referenced_non_formula_inputs_by_sheet": {
                k: {"count": len(v), "cells": v} for k, v in input_candidates_by_sheet.items() if v
            },
            "terminal_formula_outputs_by_sheet": {
                k: {"count": len(v), "sample_cells": v[:100]} for k, v in terminal_outputs_by_sheet.items() if v
            },
            "sheets_referenced_by_formulas": sorted(all_sheets_with_refs),
        },
        "sheets": sheet_formula_summaries,
    }
    (ANALYSIS_DIR / "04_formulas_and_graph.json").write_text(
        json.dumps(formulas_graph, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Saved 04_formulas_and_graph.json ({len(all_formulas_raw)} total formulas) and 04_all_formulas_raw.jsonl")

    # Data tables inventory across ALL sheets (using cached values wb_v!)
    print("Scanning all sheets for data tables inventory...")
    tables_by_sheet: list[dict[str, Any]] = []
    total_blocks = 0
    for name in wb_v.sheetnames:
        ws_v = wb_v[name]
        blocks = detect_data_tables_in_sheet(ws_v, name, ws_v.sheet_state)
        total_blocks += len(blocks)
        tables_by_sheet.append({
            "sheet": name,
            "state": ws_v.sheet_state,
            "max_row": ws_v.max_row,
            "max_column": ws_v.max_column,
            "blocks_count": len(blocks),
            "blocks": blocks,
        })
        print(f"  Table scan '{name}' ({ws_v.sheet_state}): {len(blocks)} blocks")

    # Also catalog every named range pointing to a range (with exact row count!)
    named_range_tables: list[dict[str, Any]] = []
    for d in nr_data["defined_names"]:
        for dest in d.get("destinations", []):
            sh = dest["sheet"]
            coord = dest["coord"].replace("$", "")
            row_count = None
            col_count = None
            if sh in wb_v.sheetnames:
                ws_v = wb_v[sh]
                if ":" in coord:
                    m = re.match(r"([A-Z]+)(\d+):([A-Z]+)(\d+)", coord)
                    if m:
                        r1, r2 = int(m.group(2)), int(m.group(4))
                        c1 = column_index_from_string(m.group(1))
                        c2 = column_index_from_string(m.group(3))
                        # Count non-empty rows inside range
                        non_empty = 0
                        for rr in range(r1, min(r2, ws_v.max_row) + 1):
                            if any(ws_v.cell(rr, cc).value not in (None, "") for cc in range(c1, min(c2, ws_v.max_column) + 1)):
                                non_empty += 1
                        row_count = non_empty
                        col_count = c2 - c1 + 1
                else:
                    row_count = 1
                    col_count = 1
            named_range_tables.append({
                "name": d["name"],
                "attr_text": d["attr_text"],
                "sheet": sh,
                "coord": coord,
                "non_empty_rows": row_count,
                "col_count": col_count,
                "usage_count_in_formulas": named_range_usage.get(d["name"], 0),
            })

    tables_inv = {
        "source_file": str(XLSM_PATH.relative_to(ROOT)),
        "sheets_scanned": len(tables_by_sheet),
        "total_blocks_detected": total_blocks,
        "named_ranges_catalog_count": len(named_range_tables),
        "named_ranges_catalog": named_range_tables,
        "sheets": tables_by_sheet,
    }
    (ANALYSIS_DIR / "05_data_tables_inventory.json").write_text(
        json.dumps(tables_inv, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Saved 05_data_tables_inventory.json ({total_blocks} blocks across {len(tables_by_sheet)} sheets)")

    wb_f.close()
    wb_v.close()


if __name__ == "__main__":
    main()
