"""
Fase 1 — Auditoría Forense de Hojas, Controles, Macros VBA, Rangos con Nombre,
Validaciones y Comentarios de ./referencia/Ficha Anima v8.7.0.xlsm.
Nunca modifica ./referencia/.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

import openpyxl
from oletools.olevba import VBA_Parser

ROOT = Path(__file__).resolve().parents[2]
XLSM_PATH = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
ANALYSIS_DIR = ROOT / "analysis"
VBA_DIR = ANALYSIS_DIR / "02_vba_macros"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def safe_filename(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9_.\-]", "_", name)


def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[-1] if "}" in tag else tag


def extract_zip_inventory(xlsm_path: Path) -> dict[str, Any]:
    """Inspecciona la estructura ZIP interna del .xlsm (hojas, controles, drawings, VBA, comments)."""
    with zipfile.ZipFile(xlsm_path, "r") as zf:
        names = sorted(zf.namelist())
        macro_triggers: list[dict[str, Any]] = []
        workbook_sheets_xml: list[dict[str, Any]] = []
        workbook_defined_names_count = 0

        if "xl/workbook.xml" in names:
            root = ET.fromstring(zf.read("xl/workbook.xml"))
            for elem in root.iter():
                t = strip_ns(elem.tag)
                if t == "sheet":
                    workbook_sheets_xml.append({
                        "name": elem.attrib.get("name", ""),
                        "sheetId": elem.attrib.get("sheetId", ""),
                        "state": elem.attrib.get("state", "visible"),
                    })
                elif t == "definedName":
                    workbook_defined_names_count += 1

        # Map sheet xml files -> sheet names via workbook.xml.rels
        rid_to_target: dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in names:
            rels_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
            for rel in rels_root:
                rid_to_target[rel.attrib.get("Id", "")] = rel.attrib.get("Target", "")

        sheet_target_to_name: dict[str, str] = {}
        if "xl/workbook.xml" in names:
            root = ET.fromstring(zf.read("xl/workbook.xml"))
            for elem in root.iter():
                if strip_ns(elem.tag) == "sheet":
                    for k, v in elem.attrib.items():
                        if k.endswith("}id") or k == "id":
                            target = rid_to_target.get(v, "")
                            if target:
                                norm = target.lstrip("/")
                                if not norm.startswith("xl/"):
                                    norm = f"xl/{norm}"
                                sheet_target_to_name[norm] = elem.attrib.get("name", "")

        # Map drawing files -> sheets via xl/worksheets/_rels/*.rels
        drawing_to_sheet: dict[str, str] = {}
        ctrl_to_sheet: dict[str, str] = {}
        vml_to_sheet: dict[str, str] = {}
        for name in names:
            if re.match(r"xl/worksheets/_rels/sheet\d+\.xml\.rels", name):
                sheet_file = name.replace("/_rels/", "/").replace(".rels", "")
                sheet_name = sheet_target_to_name.get(sheet_file, sheet_file)
                rels_root = ET.fromstring(zf.read(name))
                for rel in rels_root:
                    target = rel.attrib.get("Target", "")
                    norm = os.path.normpath(os.path.join("xl/worksheets", target)).replace("\\", "/")
                    rtype = rel.attrib.get("Type", "")
                    if "drawing" in rtype:
                        drawing_to_sheet[norm] = sheet_name
                    elif "ctrlProp" in rtype:
                        ctrl_to_sheet[norm] = sheet_name
                    elif "vmlDrawing" in rtype:
                        vml_to_sheet[norm] = sheet_name

        # Extract macro attributes from drawings (shapes with macro="...")
        for name in names:
            if name.startswith("xl/drawings/") and name.endswith(".xml"):
                raw = zf.read(name).decode("utf-8", errors="replace")
                try:
                    root = ET.fromstring(raw)
                except ET.ParseError:
                    continue
                sheet_name = drawing_to_sheet.get(name, name)
                for sp in root.iter():
                    if strip_ns(sp.tag) in ("sp", "pic", "cxnSp", "grpSp"):
                        macro = sp.attrib.get("macro", "")
                        if macro:
                            # Collect visible text inside shape
                            texts = [
                                el.text.strip()
                                for el in sp.iter()
                                if strip_ns(el.tag) == "t" and el.text and el.text.strip()
                            ]
                            sp_name = ""
                            for el in sp.iter():
                                if strip_ns(el.tag) == "cNvPr":
                                    sp_name = el.attrib.get("name", "")
                                    break
                            macro_triggers.append({
                                "source_type": "drawing_shape",
                                "sheet": sheet_name,
                                "file": name,
                                "control_name": sp_name,
                                "text": " ".join(texts),
                                "macro": macro,
                            })

        # Extract Form Controls from VML drawings (<x:FmlaMacro>...</x:FmlaMacro>)
        vml_controls: list[dict[str, Any]] = []
        for name in names:
            if name.startswith("xl/drawings/") and name.endswith(".vml"):
                raw = zf.read(name).decode("utf-8", errors="replace")
                sheet_name = vml_to_sheet.get(name, name)
                for m in re.finditer(r"<v:shape\b(.*?)</v:shape>", raw, re.DOTALL | re.IGNORECASE):
                    block = m.group(0)
                    macro_m = re.search(r"<x:FmlaMacro>(.*?)</x:FmlaMacro>", block, re.DOTALL)
                    fmla_link = re.search(r"<x:FmlaLink>(.*?)</x:FmlaLink>", block, re.DOTALL)
                    fmla_range = re.search(r"<x:FmlaRange>(.*?)</x:FmlaRange>", block, re.DOTALL)
                    obj_type = re.search(r'ObjectType="([^"]+)"', block)
                    anchor = re.search(r"<x:Anchor>(.*?)</x:Anchor>", block, re.DOTALL)
                    id_m = re.search(r'id="([^"]+)"', block)
                    text_parts = re.findall(r"<font[^>]*>(.*?)</font>", block, re.DOTALL | re.IGNORECASE)
                    clean_text = re.sub(r"<[^>]+>", "", " ".join(text_parts)).strip()
                    item = {
                        "source_type": "vml_form_control",
                        "sheet": sheet_name,
                        "file": name,
                        "control_id": id_m.group(1) if id_m else "",
                        "object_type": obj_type.group(1) if obj_type else "",
                        "text": clean_text,
                        "macro": macro_m.group(1).strip() if macro_m else "",
                        "linked_cell": fmla_link.group(1).strip() if fmla_link else "",
                        "input_range": fmla_range.group(1).strip() if fmla_range else "",
                        "anchor": anchor.group(1).strip() if anchor else "",
                    }
                    vml_controls.append(item)
                    if item["macro"]:
                        macro_triggers.append(item)

        # Count raw XML formula tags per sheet for independent verification
        raw_formula_counts: dict[str, int] = {}
        for name in names:
            if re.match(r"xl/worksheets/sheet\d+\.xml", name):
                sheet_name = sheet_target_to_name.get(name, name)
                raw = zf.read(name).decode("utf-8", errors="replace")
                # Match <f> or <f ...> (not <font>, <fill>, <formula1>, etc.)
                count = len(re.findall(r"<f(?:\s[^>]*)?(?:>|/>)", raw))
                raw_formula_counts[sheet_name] = count

        # List ctrlProps and activeX files
        ctrl_props = []
        for name in names:
            if name.startswith("xl/ctrlProps/") and name.endswith(".xml"):
                raw = zf.read(name).decode("utf-8", errors="replace")
                ctrl_props.append({
                    "file": name,
                    "sheet": ctrl_to_sheet.get(name, ""),
                    "xml": raw,
                })

        activex_files = [n for n in names if "activex" in n.lower()]
        drawing_files = [n for n in names if n.startswith("xl/drawings/")]
        comment_files = [n for n in names if "comments" in n.lower()]

        return {
            "zip_entries_count": len(names),
            "workbook_sheets_xml": workbook_sheets_xml,
            "workbook_defined_names_count": workbook_defined_names_count,
            "sheet_target_to_name": sheet_target_to_name,
            "raw_xml_formula_counts": raw_formula_counts,
            "total_raw_xml_formulas": sum(raw_formula_counts.values()),
            "macro_triggers": macro_triggers,
            "vml_controls": vml_controls,
            "ctrl_props": ctrl_props,
            "activex_files": activex_files,
            "drawing_files": drawing_files,
            "comment_files": comment_files,
            "has_vba_project": "xl/vbaProject.bin" in names,
        }


def parse_vba_procedures(
    code: str,
    sheet_names: list[str],
) -> list[dict[str, Any]]:
    """Parsea procedimientos VBA (Sub/Function/Property) con firmas, líneas, llamadas y referencias."""
    lines = code.splitlines()
    proc_start_re = re.compile(
        r"^\s*(?:(Public|Private|Friend)\s+)?(?:(Static)\s+)?(Sub|Function|Property\s+(?:Get|Let|Set))\s+([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)$",
        re.IGNORECASE,
    )
    proc_end_re = re.compile(r"^\s*End\s+(Sub|Function|Property)\b", re.IGNORECASE)
    sheet_ref_re = re.compile(
        r'(?:Sheets|Worksheets)\s*\(\s*"([^"]+)"\s*\)|(Hoja\d+|Sheet\d+)',
        re.IGNORECASE,
    )
    range_ref_re = re.compile(r'Range\s*\(\s*"([^"]+)"\s*\)|Cells\s*\(([^)]+)\)', re.IGNORECASE)
    comment_header_re = re.compile(r"^\s*'(.*)$")

    procedures: list[dict[str, Any]] = []
    i = 0
    while i < len(lines):
        line = lines[i]
        m = proc_start_re.match(line)
        if m:
            scope = m.group(1) or "Public (default)"
            kind = re.sub(r"\s+", " ", m.group(3))
            name = m.group(4)
            # Capture multiline signature if line continuation '_'
            sig_lines = [line.strip()]
            j = i
            while sig_lines[-1].endswith("_") and j + 1 < len(lines):
                j += 1
                sig_lines.append(lines[j].strip())
            signature = " ".join(s.rstrip("_").strip() for s in sig_lines)

            # Find end
            end_line = j
            while end_line + 1 < len(lines):
                end_line += 1
                if proc_end_re.match(lines[end_line]):
                    break

            body = lines[i : end_line + 1]
            body_text = "\n".join(body)

            # Leading comments right after declaration or just before declaration
            comments: list[str] = []
            k = i - 1
            while k >= 0 and lines[k].strip().startswith("'"):
                comments.insert(0, lines[k].strip().lstrip("'").strip())
                k -= 1
            for bl in body[1:8]:
                cm = comment_header_re.match(bl)
                if cm:
                    txt = cm.group(1).strip()
                    if txt:
                        comments.append(txt)
                elif bl.strip() and not bl.strip().startswith("Dim "):
                    break

            referenced_sheets: list[str] = []
            for sm in sheet_ref_re.finditer(body_text):
                s = sm.group(1) or sm.group(2)
                if s and s not in referenced_sheets:
                    referenced_sheets.append(s)

            # Also check explicit mentions of actual sheet names in code strings
            for sn in sheet_names:
                if f'"{sn}"' in body_text and sn not in referenced_sheets:
                    referenced_sheets.append(sn)

            referenced_ranges: list[str] = []
            for rm in range_ref_re.finditer(body_text):
                r = rm.group(1) or f"Cells({rm.group(2).strip()})"
                if r not in referenced_ranges:
                    referenced_ranges.append(r)

            # Detect event handler
            is_event = "_" in name and (
                name.startswith("Worksheet_")
                or name.startswith("Workbook_")
                or any(name.endswith(sfx) for sfx in (
                    "_Click", "_Change", "_Initialize", "_Activate",
                    "_Deactivate", "_SelectionChange", "_BeforeClose",
                    "_Open", "_AfterUpdate", "_KeyDown", "_DblClick",
                ))
            )

            # Extract potential calls (identifier followed by optional args, excluding keywords)
            procedures.append({
                "name": name,
                "kind": kind,
                "scope": scope,
                "is_event": is_event,
                "start_line": i + 1,
                "end_line": end_line + 1,
                "line_count": len(body),
                "signature": signature,
                "leading_comments": comments,
                "referenced_sheets": referenced_sheets,
                "referenced_ranges_count": len(referenced_ranges),
                "referenced_ranges_sample": referenced_ranges[:25],
                "calls": [],  # populated in second pass across all procedures
                "triggered_by": [],  # populated from drawing/VML triggers
                "raw_body_for_call_scan": body_text,
            })
            i = end_line + 1
        else:
            i += 1
    return procedures


def extract_vba_macros(xlsm_path: Path, sheet_names: list[str], macro_triggers: list[dict[str, Any]]) -> dict[str, Any]:
    VBA_DIR.mkdir(parents=True, exist_ok=True)
    # Remove stale files inside VBA_DIR
    for old in VBA_DIR.glob("*"):
        if old.is_file():
            old.unlink()

    vbaparser = VBA_Parser(str(xlsm_path))
    if not vbaparser.detect_vba_macros():
        return {"has_macros": False, "modules": [], "procedures": []}

    modules: list[dict[str, Any]] = []
    all_procs: list[dict[str, Any]] = []

    for (filename, stream_path, vba_filename, vba_code) in vbaparser.extract_all_macros():
        code = vba_code or ""
        # Normalize CRLF -> LF for consistent hashes & line counts
        code_norm = code.replace("\r\n", "\n").replace("\r", "\n")

        # Determine extension from stream / vba_filename
        ext = Path(vba_filename).suffix.lower()
        if not ext:
            if "Attribute VB_Base" in code_norm and "0{00020820" in code_norm:
                ext = ".cls"
            elif "Attribute VB_Base" in code_norm and "0{00020819" in code_norm:
                ext = ".cls"
            elif "Attribute VB_GlobalNameSpace" in code_norm:
                ext = ".cls"
            else:
                ext = ".bas"
        base = safe_filename(Path(vba_filename).stem)
        out_name = f"{base}{ext}"
        # Avoid collisions
        idx = 1
        while (VBA_DIR / out_name).exists():
            out_name = f"{base}_{idx}{ext}"
            idx += 1

        out_path = VBA_DIR / out_name
        with open(out_path, "w", encoding="utf-8", newline="\n") as vf:
            vf.write(code_norm)

        procs = parse_vba_procedures(code_norm, sheet_names)
        for p in procs:
            p["module"] = vba_filename
            p["file"] = out_name
            all_procs.append(p)

        # Extract module-level declarations (before first proc)
        first_proc_line = procs[0]["start_line"] if procs else len(code_norm.splitlines()) + 1
        header_lines = code_norm.splitlines()[: first_proc_line - 1]
        is_empty_code = all(
            (not l.strip()) or l.strip().startswith("Attribute ") or l.strip().lower().startswith("option ")
            for l in code_norm.splitlines()
        )

        # Detect code name / sheet link for Worksheet/Workbook modules
        vb_name_m = re.search(r'Attribute\s+VB_Name\s*=\s*"([^"]+)"', code_norm)
        vb_name = vb_name_m.group(1) if vb_name_m else Path(vba_filename).stem

        modules.append({
            "container_filename": filename,
            "stream_path": stream_path,
            "vba_filename": vba_filename,
            "vb_name": vb_name,
            "output_file": out_name,
            "bytes": len(code_norm.encode("utf-8")),
            "lines": len(code_norm.splitlines()),
            "sha256": hashlib.sha256(code_norm.encode("utf-8")).hexdigest(),
            "is_empty_boilerplate": is_empty_code,
            "procedures_count": len(procs),
            "procedure_names": [p["name"] for p in procs],
            "header_lines_count": len(header_lines),
        })

    # Second pass: resolve inter-procedure calls & macro triggers
    proc_names_lower = {p["name"].lower(): p["name"] for p in all_procs}
    for p in all_procs:
        body = p.pop("raw_body_for_call_scan", "")
        # Strip string literals and comments to reduce false positives
        cleaned_lines = []
        for ln in body.splitlines()[1:]:  # skip declaration line
            ln_no_str = re.sub(r'"[^"]*"', '""', ln)
            ln_no_comment = ln_no_str.split("'", 1)[0]
            cleaned_lines.append(ln_no_comment)
        cleaned = "\n".join(cleaned_lines)
        calls: list[str] = []
        for ident in set(re.findall(r"\b([A-Za-z_][A-Za-z0-9_]*)\b", cleaned)):
            low = ident.lower()
            if low in proc_names_lower and proc_names_lower[low] != p["name"]:
                calls.append(proc_names_lower[low])
        p["calls"] = sorted(calls)

    # Link UI triggers to procedures
    for trig in macro_triggers:
        raw_macro = trig.get("macro", "")
        # Excel macro strings look like: '[0]!MacroName' or 'Module1.MacroName' or 'Sheet1.MacroName'
        short = raw_macro.split("!")[-1].strip().strip("'")
        proc_part = short.split(".")[-1].lower()
        for p in all_procs:
            if p["name"].lower() == proc_part:
                p["triggered_by"].append({
                    "sheet": trig.get("sheet", ""),
                    "control_name": trig.get("control_name") or trig.get("control_id", ""),
                    "text": trig.get("text", ""),
                    "raw_macro": raw_macro,
                })

    # Run oletools summary keywords/indicators just for awareness
    analysis_results = [
        {"type": kw_type, "keyword": kw, "description": desc}
        for (kw_type, kw, desc) in vbaparser.analyze_macros()
    ]
    vbaparser.close()

    # Save index
    index_data = {
        "source_file": str(XLSM_PATH.relative_to(ROOT)),
        "source_sha256": sha256_file(XLSM_PATH),
        "has_macros": True,
        "modules_count": len(modules),
        "non_empty_modules_count": sum(1 for m in modules if not m["is_empty_boilerplate"]),
        "total_vba_lines": sum(m["lines"] for m in modules),
        "total_procedures": len(all_procs),
        "macro_triggers_count": len(macro_triggers),
        "modules": modules,
        "procedures": all_procs,
        "macro_triggers": macro_triggers,
        "oletools_indicators_count": len(analysis_results),
    }
    (VBA_DIR / "macros_index.json").write_text(
        json.dumps(index_data, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return index_data


def extract_sheets_and_metadata(xlsm_path: Path, zip_info: dict[str, Any]) -> tuple[list[str], dict[str, Any]]:
    print("Loading workbook with openpyxl (data_only=False)...")
    wb = openpyxl.load_workbook(str(xlsm_path), data_only=False, keep_vba=True)
    sheet_names = list(wb.sheetnames)

    sheets_inventory: list[dict[str, Any]] = []
    cell_notes: list[dict[str, Any]] = []
    data_validations_all: list[dict[str, Any]] = []

    for idx, name in enumerate(sheet_names):
        ws = wb[name]
        non_empty_cells = 0
        formula_cells = 0
        array_formula_cells = 0
        comments_count = 0

        for row in ws.iter_rows():
            for cell in row:
                val = cell.value
                if val is not None:
                    non_empty_cells += 1
                    if isinstance(val, str) and val.startswith("="):
                        formula_cells += 1
                    elif isinstance(val, openpyxl.worksheet.formula.ArrayFormula):
                        formula_cells += 1
                        array_formula_cells += 1
                    elif isinstance(val, openpyxl.worksheet.formula.DataTableFormula):
                        formula_cells += 1
                if cell.comment is not None:
                    comments_count += 1
                    cell_notes.append({
                        "sheet": name,
                        "cell": cell.coordinate,
                        "author": cell.comment.author or "",
                        "text": cell.comment.text or "",
                    })

        # Data validations
        dv_list = []
        if ws.data_validations and ws.data_validations.dataValidation:
            for dv in ws.data_validations.dataValidation:
                entry = {
                    "sheet": name,
                    "sqref": str(dv.sqref),
                    "type": dv.type,
                    "operator": dv.operator,
                    "formula1": dv.formula1,
                    "formula2": dv.formula2,
                    "allow_blank": dv.allow_blank,
                    "showDropDown": dv.showDropDown,
                    "errorTitle": dv.errorTitle,
                    "error": dv.error,
                    "promptTitle": dv.promptTitle,
                    "prompt": dv.prompt,
                }
                dv_list.append(entry)
                data_validations_all.append(entry)

        merged_ranges = [str(rng) for rng in ws.merged_cells.ranges]
        tables = []
        for tbl_name, tbl in ws.tables.items():
            tables.append({
                "name": tbl_name,
                "ref": tbl.ref if isinstance(tbl, str) else getattr(tbl, "ref", ""),
            })

        tab_color = None
        if ws.sheet_properties and ws.sheet_properties.tabColor:
            tc = ws.sheet_properties.tabColor
            tab_color = tc.rgb or tc.theme

        protection = bool(ws.protection.sheet) if ws.protection else False
        raw_xml_fcount = zip_info["raw_xml_formula_counts"].get(name, -1)

        sheets_inventory.append({
            "index": idx,
            "name": name,
            "code_name": ws.sheet_properties.codeName if ws.sheet_properties else None,
            "state": ws.sheet_state,
            "dimensions": ws.calculate_dimension(),
            "max_row": ws.max_row,
            "max_column": ws.max_column,
            "non_empty_cells": non_empty_cells,
            "formula_cells_openpyxl": formula_cells,
            "array_formula_cells": array_formula_cells,
            "formula_cells_raw_xml": raw_xml_fcount,
            "merged_cells_count": len(merged_ranges),
            "merged_cells": merged_ranges,
            "data_validations_count": len(dv_list),
            "comments_count": comments_count,
            "tables": tables,
            "conditional_formatting_count": len(ws.conditional_formatting),
            "freeze_panes": str(ws.freeze_panes) if ws.freeze_panes else None,
            "print_area": str(ws.print_area) if ws.print_area else None,
            "tab_color": str(tab_color) if tab_color is not None else None,
            "protected": protection,
            "macro_triggers_count": sum(1 for t in zip_info["macro_triggers"] if t.get("sheet") == name),
            "vml_controls_count": sum(1 for c in zip_info["vml_controls"] if c.get("sheet") == name),
        })

    # Extract ALL defined names directly from xl/workbook.xml so sheet-scoped
    # names (e.g. Cercanía_Dragón, Nivel_Sobrenatural) and print areas are never dropped.
    defined_names_list: list[dict[str, Any]] = []
    with zipfile.ZipFile(xlsm_path, "r") as zf:
        wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
        for elem in wb_root.iter():
            if strip_ns(elem.tag) == "definedName":
                dn_name = elem.attrib.get("name", "")
                dn_text = (elem.text or "").strip()
                lsid_raw = elem.attrib.get("localSheetId")
                lsid = int(lsid_raw) if lsid_raw is not None and lsid_raw.isdigit() else None
                hidden = elem.attrib.get("hidden", "0") in ("1", "true", "TRUE")
                comment = elem.attrib.get("comment")
                # Parse sheet destinations from attr_text (handles comma-separated unions)
                dests = []
                for part in re.findall(r"(?:'((?:''|[^'])+)'|([A-Za-zÀ-ÿ0-9_.]+))!(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?|\$\d+:\$\d+|\$[A-Z]+:\$[A-Z]+)", dn_text):
                    sh = (part[0].replace("''", "'") if part[0] else part[1])
                    coord = part[2]
                    dests.append({"sheet": sh, "coord": coord})
                defined_names_list.append({
                    "name": dn_name,
                    "attr_text": dn_text,
                    "localSheetId": lsid,
                    "localSheetName": sheet_names[lsid] if (lsid is not None and lsid < len(sheet_names)) else None,
                    "hidden": hidden,
                    "comment": comment,
                    "destinations": dests,
                })

    wb.close()

    sheets_out = {
        "source_file": str(XLSM_PATH.relative_to(ROOT)),
        "source_sha256": sha256_file(XLSM_PATH),
        "sheets_count": len(sheets_inventory),
        "visible_sheets_count": sum(1 for s in sheets_inventory if s["state"] == "visible"),
        "hidden_sheets_count": sum(1 for s in sheets_inventory if s["state"] == "hidden"),
        "very_hidden_sheets_count": sum(1 for s in sheets_inventory if s["state"] == "veryHidden"),
        "total_formula_cells_openpyxl": sum(s["formula_cells_openpyxl"] for s in sheets_inventory),
        "total_formula_cells_raw_xml": zip_info["total_raw_xml_formulas"],
        "has_vba_project": zip_info["has_vba_project"],
        "activex_files": zip_info["activex_files"],
        "drawing_files_count": len(zip_info["drawing_files"]),
        "comment_files_count": len(zip_info["comment_files"]),
        "vml_controls": zip_info["vml_controls"],
        "ctrl_props": zip_info["ctrl_props"],
        "sheets": sheets_inventory,
    }
    (ANALYSIS_DIR / "01_sheets_inventory.json").write_text(
        json.dumps(sheets_out, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    nr_dv_out = {
        "source_file": str(XLSM_PATH.relative_to(ROOT)),
        "defined_names_count": len(defined_names_list),
        "defined_names_raw_xml_count": zip_info["workbook_defined_names_count"],
        "defined_names": defined_names_list,
        "data_validations_count": len(data_validations_all),
        "data_validations": data_validations_all,
        "cell_comments_count": len(cell_notes),
        "cell_comments": cell_notes,
    }
    (ANALYSIS_DIR / "03_named_ranges_and_validations.json").write_text(
        json.dumps(nr_dv_out, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    return sheet_names, sheets_out


def main() -> None:
    ANALYSIS_DIR.mkdir(parents=True, exist_ok=True)
    if not XLSM_PATH.exists():
        raise FileNotFoundError(f"Missing {XLSM_PATH}")

    print(f"Auditing: {XLSM_PATH}")
    zip_info = extract_zip_inventory(XLSM_PATH)
    print(
        f"ZIP: {len(zip_info['workbook_sheets_xml'])} sheets, "
        f"{zip_info['total_raw_xml_formulas']} raw XML formulas, "
        f"{len(zip_info['macro_triggers'])} macro triggers, "
        f"{len(zip_info['vml_controls'])} VML controls, "
        f"{len(zip_info['activex_files'])} ActiveX files"
    )

    sheet_names, sheets_out = extract_sheets_and_metadata(XLSM_PATH, zip_info)
    print(f"Saved 01_sheets_inventory.json ({sheets_out['sheets_count']} sheets) and 03_named_ranges_and_validations.json")

    vba_out = extract_vba_macros(XLSM_PATH, sheet_names, zip_info["macro_triggers"])
    print(
        f"Saved 02_vba_macros/ ({vba_out['modules_count']} modules, "
        f"{vba_out['total_procedures']} procedures, "
        f"{vba_out['total_vba_lines']} lines)"
    )


if __name__ == "__main__":
    main()
