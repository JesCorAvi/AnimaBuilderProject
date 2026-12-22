"""
Pasada 1 — Auditoría forense profunda OOXML (ZIP/XML bruto, sin depender de openpyxl)
sobre `./referencia/Ficha Anima v8.7.0.xlsm` (SOLO LECTURA).

Genera en `./analysis/deep_audit/`:
  - 01_conditional_formatting.json
  - 02_validations_and_dropdowns.json
  - 03_controls_and_widgets.json
  - 04_comments_and_formula_alerts.json
"""
from __future__ import annotations

import json
import re
import zipfile
from pathlib import Path
from typing import Any
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
OUT_DIR = ROOT / "analysis" / "deep_audit"

NS = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "rel": "http://schemas.openxmlformats.org/package/2006/relationships",
    "x14": "http://schemas.microsoft.com/office/spreadsheetml/2009/9/main",
    "xm": "http://schemas.microsoft.com/office/excel/2006/main",
    "xdr": "http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "ax": "http://schemas.microsoft.com/office/activeX/2009/8/activex",
    "v": "urn:schemas-microsoft-com:vml",
    "x": "urn:schemas-microsoft-com:office:excel",
}


def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[1] if "}" in tag else tag


def parse_xml(z: zipfile.ZipFile, name: str) -> ET.Element | None:
    if name not in z.namelist():
        return None
    return ET.fromstring(z.read(name))


def resolve_rel_path(base_dir: str, target: str) -> str:
    if target.startswith("/"):
        return target.lstrip("/")
    parts = [p for p in (base_dir + "/" + target).split("/") if p and p != "."]
    out: list[str] = []
    for p in parts:
        if p == "..":
            if out:
                out.pop()
        else:
            out.append(p)
    return "/".join(out)


def load_workbook_sheets(z: zipfile.ZipFile) -> list[dict[str, str]]:
    wb = parse_xml(z, "xl/workbook.xml")
    rels = parse_xml(z, "xl/_rels/workbook.xml.rels")
    assert wb is not None and rels is not None
    rel_map: dict[str, str] = {}
    for rel in rels.findall("rel:Relationship", NS):
        rel_map[rel.attrib["Id"]] = resolve_rel_path("xl", rel.attrib["Target"])
    sheets: list[dict[str, str]] = []
    for sh in wb.findall(".//main:sheets/main:sheet", NS):
        rid = sh.attrib.get(f"{{{NS['r']}}}id", "")
        sheets.append({
            "name": sh.attrib.get("name", ""),
            "sheetId": sh.attrib.get("sheetId", ""),
            "state": sh.attrib.get("state", "visible"),
            "path": rel_map.get(rid, ""),
        })
    return sheets


def parse_dxfs(z: zipfile.ZipFile) -> list[dict[str, Any]]:
    styles = parse_xml(z, "xl/styles.xml")
    if styles is None:
        return []
    dxfs: list[dict[str, Any]] = []
    for dxf in styles.findall("main:dxfs/main:dxf", NS):
        info: dict[str, Any] = {}
        font = dxf.find("main:font", NS)
        if font is not None:
            if font.find("main:strike", NS) is not None:
                info["strike"] = True
            if font.find("main:b", NS) is not None:
                info["bold"] = True
            if font.find("main:i", NS) is not None:
                info["italic"] = True
            color = font.find("main:color", NS)
            if color is not None:
                info["fontColor"] = color.attrib.get("rgb") or color.attrib.get("theme") or color.attrib.get("indexed")
        fill = dxf.find("main:fill", NS)
        if fill is not None:
            for ctag in ("bgColor", "fgColor"):
                col = fill.find(f".//main:{ctag}", NS)
                if col is not None:
                    val = col.attrib.get("rgb") or col.attrib.get("theme") or col.attrib.get("indexed")
                    if val:
                        info[f"fill_{ctag}"] = val
        numfmt = dxf.find("main:numFmt", NS)
        if numfmt is not None:
            info["numFmt"] = numfmt.attrib.get("formatCode", "")
        dxfs.append(info)
    return dxfs


def extract_sheet_rels(z: zipfile.ZipFile, sheet_path: str) -> list[dict[str, str]]:
    p = Path(sheet_path)
    rels_path = f"{p.parent.as_posix()}/_rels/{p.name}.rels"
    root = parse_xml(z, rels_path)
    if root is None:
        return []
    out: list[dict[str, str]] = []
    for rel in root.findall("rel:Relationship", NS):
        out.append({
            "id": rel.attrib.get("Id", ""),
            "type": rel.attrib.get("Type", "").rsplit("/", 1)[-1],
            "target": resolve_rel_path(p.parent.as_posix(), rel.attrib.get("Target", "")),
        })
    return out


def extract_cf(z: zipfile.ZipFile, sheets: list[dict[str, str]], dxfs: list[dict[str, Any]]) -> dict[str, Any]:
    total_rules = 0
    total_x14 = 0
    by_sheet: dict[str, list[dict[str, Any]]] = {}

    for sh in sheets:
        el = parse_xml(z, sh["path"])
        if el is None:
            continue
        rules: list[dict[str, Any]] = []

        # Standard <conditionalFormatting>
        for cf in el.findall("main:conditionalFormatting", NS):
            sqref = cf.attrib.get("sqref", "")
            for r in cf.findall("main:cfRule", NS):
                dxf_id_raw = r.attrib.get("dxfId")
                dxf_style = dxfs[int(dxf_id_raw)] if dxf_id_raw is not None and dxf_id_raw.isdigit() and int(dxf_id_raw) < len(dxfs) else {}
                formulas = [f.text or "" for f in r.findall("main:formula", NS)]
                rules.append({
                    "kind": "standard",
                    "sqref": sqref,
                    "type": r.attrib.get("type", ""),
                    "operator": r.attrib.get("operator", ""),
                    "priority": r.attrib.get("priority", ""),
                    "stopIfTrue": r.attrib.get("stopIfTrue") == "1",
                    "text": r.attrib.get("text", ""),
                    "formulas": formulas,
                    "dxf": dxf_style,
                })
                total_rules += 1

        # Extended <x14:conditionalFormattings>
        for xcf in el.findall(".//x14:conditionalFormatting", NS):
            sqref_el = xcf.find("xm:sqref", NS)
            sqref = (sqref_el.text or "").strip() if sqref_el is not None else ""
            for xr in xcf.findall("x14:cfRule", NS):
                formulas = [(f.text or "") for f in xr.findall("xm:f", NS)]
                dxf_el = xr.find("x14:dxf", NS)
                dxf_style: dict[str, Any] = {}
                if dxf_el is not None:
                    fc = dxf_el.find(".//main:font/main:color", NS)
                    if fc is not None:
                        dxf_style["fontColor"] = fc.attrib.get("rgb") or fc.attrib.get("theme")
                    if dxf_el.find(".//main:font/main:strike", NS) is not None:
                        dxf_style["strike"] = True
                    bg = dxf_el.find(".//main:fill//main:bgColor", NS)
                    if bg is not None:
                        dxf_style["fill_bgColor"] = bg.attrib.get("rgb") or bg.attrib.get("theme")
                rules.append({
                    "kind": "x14",
                    "sqref": sqref,
                    "type": xr.attrib.get("type", ""),
                    "operator": xr.attrib.get("operator", ""),
                    "priority": xr.attrib.get("priority", ""),
                    "stopIfTrue": xr.attrib.get("stopIfTrue") == "1",
                    "formulas": formulas,
                    "dxf": dxf_style,
                })
                total_x14 += 1

        if rules:
            by_sheet[sh["name"]] = rules

    return {
        "summary": {
            "sheetsWithCF": len(by_sheet),
            "standardRules": total_rules,
            "x14Rules": total_x14,
            "totalRules": total_rules + total_x14,
        },
        "bySheet": by_sheet,
    }


def extract_validations(z: zipfile.ZipFile, sheets: list[dict[str, str]]) -> dict[str, Any]:
    total_std = 0
    total_x14 = 0
    by_sheet: dict[str, list[dict[str, Any]]] = {}

    for sh in sheets:
        el = parse_xml(z, sh["path"])
        if el is None:
            continue
        items: list[dict[str, Any]] = []

        for dv in el.findall(".//main:dataValidations/main:dataValidation", NS):
            f1 = dv.findtext("main:formula1", default="", namespaces=NS)
            f2 = dv.findtext("main:formula2", default="", namespaces=NS)
            items.append({
                "kind": "standard",
                "sqref": dv.attrib.get("sqref", ""),
                "type": dv.attrib.get("type", ""),
                "operator": dv.attrib.get("operator", ""),
                "errorStyle": dv.attrib.get("errorStyle", "stop"),
                "allowBlank": dv.attrib.get("allowBlank") == "1",
                "showInputMessage": dv.attrib.get("showInputMessage") == "1",
                "showErrorMessage": dv.attrib.get("showErrorMessage") == "1",
                "promptTitle": dv.attrib.get("promptTitle", ""),
                "prompt": dv.attrib.get("prompt", ""),
                "errorTitle": dv.attrib.get("errorTitle", ""),
                "error": dv.attrib.get("error", ""),
                "formula1": f1,
                "formula2": f2,
            })
            total_std += 1

        for xdv in el.findall(".//x14:dataValidations/x14:dataValidation", NS):
            sqref = xdv.findtext("xm:sqref", default="", namespaces=NS)
            f1 = xdv.findtext("x14:formula1/xm:f", default="", namespaces=NS)
            f2 = xdv.findtext("x14:formula2/xm:f", default="", namespaces=NS)
            items.append({
                "kind": "x14",
                "sqref": sqref,
                "type": xdv.attrib.get("type", ""),
                "operator": xdv.attrib.get("operator", ""),
                "errorStyle": xdv.attrib.get("errorStyle", "stop"),
                "allowBlank": xdv.attrib.get("allowBlank") == "1",
                "showInputMessage": xdv.attrib.get("showInputMessage") == "1",
                "showErrorMessage": xdv.attrib.get("showErrorMessage") == "1",
                "promptTitle": xdv.attrib.get("promptTitle", ""),
                "prompt": xdv.attrib.get("prompt", ""),
                "errorTitle": xdv.attrib.get("errorTitle", ""),
                "error": xdv.attrib.get("error", ""),
                "formula1": f1,
                "formula2": f2,
            })
            total_x14 += 1

        if items:
            by_sheet[sh["name"]] = items

    return {
        "summary": {
            "sheetsWithValidations": len(by_sheet),
            "standardValidations": total_std,
            "x14Validations": total_x14,
            "totalValidations": total_std + total_x14,
        },
        "bySheet": by_sheet,
    }


def extract_controls(z: zipfile.ZipFile, sheets: list[dict[str, str]]) -> dict[str, Any]:
    by_sheet: dict[str, dict[str, Any]] = {}
    form_controls_total = 0
    activex_total = 0
    drawings_buttons_total = 0

    for sh in sheets:
        el = parse_xml(z, sh["path"])
        if el is None:
            continue
        rels = extract_sheet_rels(z, sh["path"])
        rel_by_id = {r["id"]: r for r in rels}

        sheet_ctrls: list[dict[str, Any]] = []
        # <controls><control r:id="..." name="..." shapeId="..."/></controls>
        for ctrl in el.findall(".//main:controls/main:control", NS):
            rid = ctrl.attrib.get(f"{{{NS['r']}}}id", "")
            rinfo = rel_by_id.get(rid, {})
            target = rinfo.get("target", "")
            entry: dict[str, Any] = {
                "name": ctrl.attrib.get("name", ""),
                "shapeId": ctrl.attrib.get("shapeId", ""),
                "relType": rinfo.get("type", ""),
                "target": target,
            }
            if target and target in z.namelist() and target.endswith(".xml"):
                cxml = parse_xml(z, target)
                if cxml is not None:
                    entry["rootTag"] = strip_ns(cxml.tag)
                    entry["attrib"] = dict(cxml.attrib)
                    if strip_ns(cxml.tag) == "formControlPr":
                        form_controls_total += 1
                    elif strip_ns(cxml.tag) == "ocx":
                        activex_total += 1
            sheet_ctrls.append(entry)

        # VML drawings (form controls: checkbox linked cell, button macro, label)
        vml_items: list[dict[str, Any]] = []
        for rel in rels:
            if rel["type"] == "vmlDrawing" and rel["target"] in z.namelist():
                raw_vml = z.read(rel["target"]).decode("utf-8", errors="replace")
                # Parse <v:shape> blocks safely with regex (VML often has loose namespaces)
                for m in re.finditer(r"<v:shape\b[^>]*>(.*?)</v:shape>", raw_vml, re.S | re.I):
                    blk = m.group(0)
                    cd_m = re.search(r'<x:ClientData\b[^>]*ObjectType="([^"]+)"[^>]*>(.*?)</x:ClientData>', blk, re.S | re.I)
                    if not cd_m:
                        continue
                    otype = cd_m.group(1)
                    cd_body = cd_m.group(2)
                    if otype == "Note":
                        continue
                    id_m = re.search(r'\bid="([^"]+)"', m.group(0))
                    anchor_m = re.search(r"<x:Anchor>(.*?)</x:Anchor>", cd_body, re.S | re.I)
                    fmla_link = re.search(r"<x:FmlaLink>(.*?)</x:FmlaLink>", cd_body, re.S | re.I)
                    fmla_macro = re.search(r"<x:FmlaMacro>(.*?)</x:FmlaMacro>", cd_body, re.S | re.I)
                    fmla_range = re.search(r"<x:FmlaRange>(.*?)</x:FmlaRange>", cd_body, re.S | re.I)
                    checked_m = re.search(r"<x:Checked>(.*?)</x:Checked>", cd_body, re.S | re.I)
                    text_m = re.search(r"<v:textbox\b[^>]*>(.*?)</v:textbox>", blk, re.S | re.I)
                    caption = ""
                    if text_m:
                        caption = re.sub(r"<[^>]+>", " ", text_m.group(1))
                        caption = re.sub(r"\s+", " ", caption).strip()
                    vml_items.append({
                        "id": id_m.group(1) if id_m else "",
                        "objectType": otype,
                        "caption": caption,
                        "anchor": (anchor_m.group(1).strip() if anchor_m else ""),
                        "linkedCell": (fmla_link.group(1).strip() if fmla_link else ""),
                        "macro": (fmla_macro.group(1).strip() if fmla_macro else ""),
                        "range": (fmla_range.group(1).strip() if fmla_range else ""),
                        "checked": (checked_m.group(1).strip() if checked_m else ""),
                    })

        # Drawing shapes with text (often clickable macro buttons!)
        drawing_macros: list[dict[str, Any]] = []
        for rel in rels:
            if rel["type"] == "drawing" and rel["target"] in z.namelist():
                dxml = parse_xml(z, rel["target"])
                if dxml is None:
                    continue
                for anc in dxml:
                    macro = ""
                    for sp in anc.iter():
                        if strip_ns(sp.tag) in ("sp", "pic", "cxnSp") and sp.attrib.get("macro"):
                            macro = sp.attrib["macro"]
                    texts = [t.text.strip() for t in anc.findall(".//a:t", NS) if t.text and t.text.strip()]
                    if macro or (texts and len(" ".join(texts)) < 60):
                        frm = anc.find("xdr:from", NS)
                        pos = ""
                        if frm is not None:
                            c = frm.findtext("xdr:col", default="", namespaces=NS)
                            r = frm.findtext("xdr:row", default="", namespaces=NS)
                            if c or r:
                                pos = f"col{c},row{r}"
                        drawing_macros.append({
                            "pos": pos,
                            "macro": macro,
                            "text": " ".join(texts),
                        })
                        if macro:
                            drawings_buttons_total += 1

        if sheet_ctrls or vml_items or drawing_macros:
            by_sheet[sh["name"]] = {
                "controls": sheet_ctrls,
                "vmlControls": vml_items,
                "drawingButtons": drawing_macros,
            }

    # Also dump all ctrlProp*.xml and activeX*.xml raw metadata for completeness
    raw_ctrl_props: list[dict[str, Any]] = []
    for nm in sorted(n for n in z.namelist() if n.startswith("xl/ctrlProps/") and n.endswith(".xml")):
        x = parse_xml(z, nm)
        if x is not None:
            raw_ctrl_props.append({"file": nm, "tag": strip_ns(x.tag), "attrib": dict(x.attrib)})

    raw_activex: list[dict[str, Any]] = []
    for nm in sorted(n for n in z.namelist() if n.startswith("xl/activeX/") and n.endswith(".xml")):
        x = parse_xml(z, nm)
        if x is not None:
            raw_activex.append({
                "file": nm,
                "classid": x.attrib.get(f"{{{NS['ax']}}}classid", ""),
                "persistence": x.attrib.get(f"{{{NS['ax']}}}persistence", ""),
                "attrib": dict(x.attrib),
            })

    return {
        "summary": {
            "sheetsWithControls": len(by_sheet),
            "formControlsInSheetXml": form_controls_total,
            "activexInSheetXml": activex_total,
            "rawCtrlPropXmlFiles": len(raw_ctrl_props),
            "rawActiveXXmlFiles": len(raw_activex),
            "drawingMacroButtons": drawings_buttons_total,
            "vmlControlsTotal": sum(len(v["vmlControls"]) for v in by_sheet.values()),
        },
        "rawCtrlProps": raw_ctrl_props,
        "rawActiveX": raw_activex,
        "bySheet": by_sheet,
    }


def extract_comments_and_alerts(z: zipfile.ZipFile, sheets: list[dict[str, str]]) -> dict[str, Any]:
    # 1. Comments mapped to sheet via sheet rels
    comments_by_sheet: dict[str, list[dict[str, str]]] = {}
    total_comments = 0
    for sh in sheets:
        rels = extract_sheet_rels(z, sh["path"])
        c_items: list[dict[str, str]] = []
        for rel in rels:
            if rel["type"] == "comments" and rel["target"] in z.namelist():
                cx = parse_xml(z, rel["target"])
                if cx is None:
                    continue
                authors = [a.text or "" for a in cx.findall("main:authors/main:author", NS)]
                for cm in cx.findall("main:commentList/main:comment", NS):
                    ref = cm.attrib.get("ref", "")
                    auth_idx = cm.attrib.get("authorId", "")
                    author = authors[int(auth_idx)] if auth_idx.isdigit() and int(auth_idx) < len(authors) else ""
                    txt = "".join(t.text or "" for t in cm.findall(".//main:t", NS)).strip()
                    c_items.append({"cell": ref, "author": author, "text": txt})
                    total_comments += 1
        if c_items:
            comments_by_sheet[sh["name"]] = c_items

    # 2. Scan formulas for IF/IFS/CHOOSE/LOOKUP returning warning/requirement/error/status strings
    ALERT_WORD_RE = re.compile(
        r'"([^"]*(?:exces|falta|requi|necesit|incomp|opuest|error|máx|max|mín|min|límite|limite|'
        r'permit|prohib|no pued|no tien|no es|debes|aviso|alerta|cuidado|solo|sólo|imposib|'
        r'desbloque|pendiente|selecciona|elige|ningun|inválid|invalid|mayor|menor|menos|más de|'
        r'punti|acumul|mantener|armadura|arma|don|psíq|psiq|némes|nemes|ki|zeón|zeon|sheele|'
        r'elan|via|vía|nivel|cm|cv|pd|pc|bono|penal|desvent|ventaj|artes?|grado|base|avanz|'
        r'suprem|físic|fisic|torpe|libre|metamagia|teorema)[^"]*)"',
        re.I,
    )
    alerts_by_sheet: dict[str, list[dict[str, str]]] = {}
    total_alert_formulas = 0
    zeroing_if_count = 0

    for sh in sheets:
        el = parse_xml(z, sh["path"])
        if el is None:
            continue
        seen_patterns: set[str] = set()
        sheet_alerts: list[dict[str, str]] = []
        for c in el.findall(".//main:sheetData/main:row/main:c", NS):
            f_el = c.find("main:f", NS)
            if f_el is None or not f_el.text:
                continue
            ft = f_el.text.strip()
            ref = c.attrib.get("r", "")
            # Check text literals inside conditional formulas
            if any(fn in ft.upper() for fn in ("IF(", "IFS(", "CHOOSE(", "SWITCH(")):
                matches = [m.group(1) for m in ALERT_WORD_RE.finditer(ft)]
                # Deduplicate purely structural row-shifted formulas by stripping row numbers
                if matches:
                    # Keep literal alerts (filter out formula-name references like "Coste" prefixes or pure sheet lookups)
                    filtered = [m for m in matches if len(m) >= 4 and not re.match(r"^(?:Coste|Apto en campo)", m)]
                    if filtered:
                        sig = "|".join(sorted(set(filtered)))
                        total_alert_formulas += 1
                        if sig not in seen_patterns:
                            seen_patterns.add(sig)
                            sheet_alerts.append({
                                "cell": ref,
                                "messages": filtered[:8],
                                "formula": ft[:500],
                            })
                # Count zeroing guards on requirements (skip trivial empty checks)
                if re.search(r",\s*0\s*\)|,\s*\"-\"\s*", ft) and re.search(r"(?:VLOOKUP|COUNTIF|MATCH|AND\(|OR\()", ft, re.I):
                    zeroing_if_count += 1
        if sheet_alerts:
            alerts_by_sheet[sh["name"]] = sheet_alerts

    return {
        "summary": {
            "sheetsWithComments": len(comments_by_sheet),
            "totalComments": total_comments,
            "sheetsWithAlertFormulas": len(alerts_by_sheet),
            "totalAlertFormulaCells": total_alert_formulas,
            "uniqueAlertPatterns": sum(len(v) for v in alerts_by_sheet.values()),
            "requirementZeroingFormulas": zeroing_if_count,
        },
        "commentsBySheet": comments_by_sheet,
        "alertFormulasBySheet": alerts_by_sheet,
    }


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(XLSM, "r") as z:
        sheets = load_workbook_sheets(z)
        dxfs = parse_dxfs(z)
        print(f"Loaded {len(sheets)} sheets and {len(dxfs)} dxf styles from {XLSM.name}")

        cf = extract_cf(z, sheets, dxfs)
        (OUT_DIR / "01_conditional_formatting.json").write_text(json.dumps(cf, ensure_ascii=False, indent=2), encoding="utf-8")
        print("01 CF:", cf["summary"])

        dv = extract_validations(z, sheets)
        (OUT_DIR / "02_validations_and_dropdowns.json").write_text(json.dumps(dv, ensure_ascii=False, indent=2), encoding="utf-8")
        print("02 DV:", dv["summary"])

        ct = extract_controls(z, sheets)
        (OUT_DIR / "03_controls_and_widgets.json").write_text(json.dumps(ct, ensure_ascii=False, indent=2), encoding="utf-8")
        print("03 CTRL:", ct["summary"])

        cm = extract_comments_and_alerts(z, sheets)
        (OUT_DIR / "04_comments_and_formula_alerts.json").write_text(json.dumps(cm, ensure_ascii=False, indent=2), encoding="utf-8")
        print("04 CM/ALERTS:", cm["summary"])

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
