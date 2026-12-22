"""
Auditoría complementaria OOXML para elementos que openpyxl ignora:
- Data Validations en extensiones x14:dataValidations (cross-sheet dropdowns modernos).
- Controles ActiveX (activeX*.xml + activeX*.bin metadatos legibles).
- Resumen rápido de las 3 fichas adicionales en ./referencia/ (Drago 2, Emma 6, Ryden 5).
Nunca modifica ./referencia/.
"""
from __future__ import annotations

import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
XLSM_PATH = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
ANALYSIS_DIR = ROOT / "analysis"


def strip_ns(tag: str) -> str:
    return tag.split("}", 1)[-1] if "}" in tag else tag


def extract_x14_validations_and_activex(xlsm_path: Path) -> dict[str, Any]:
    with zipfile.ZipFile(xlsm_path, "r") as zf:
        names = zf.namelist()
        rid_to_target: dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in names:
            for rel in ET.fromstring(zf.read("xl/_rels/workbook.xml.rels")):
                rid_to_target[rel.attrib.get("Id", "")] = rel.attrib.get("Target", "")

        sheet_target_to_name: dict[str, str] = {}
        for elem in ET.fromstring(zf.read("xl/workbook.xml")).iter():
            if strip_ns(elem.tag) == "sheet":
                for k, v in elem.attrib.items():
                    if k.endswith("}id") or k == "id":
                        t = rid_to_target.get(v, "").lstrip("/")
                        if not t.startswith("xl/"):
                            t = f"xl/{t}"
                        sheet_target_to_name[t] = elem.attrib.get("name", "")

        x14_dvs: list[dict[str, Any]] = []
        ole_objects: list[dict[str, Any]] = []
        form_controls_xml: list[dict[str, Any]] = []

        for name in sorted(names):
            if re.match(r"xl/worksheets/sheet\d+\.xml$", name):
                sheet_name = sheet_target_to_name.get(name, name)
                raw = zf.read(name).decode("utf-8", errors="replace")
                root = ET.fromstring(raw)

                # x14:dataValidation inside extLst
                for el in root.iter():
                    t = strip_ns(el.tag)
                    if t == "dataValidation" and "x14" in el.tag:
                        f1 = ""
                        f2 = ""
                        sqref = ""
                        for child in el.iter():
                            ct = strip_ns(child.tag)
                            if ct == "sqref" and child.text:
                                sqref = child.text.strip()
                            elif ct == "formula1":
                                for sub in child.iter():
                                    if strip_ns(sub.tag) == "f" and sub.text:
                                        f1 = sub.text.strip()
                            elif ct == "formula2":
                                for sub in child.iter():
                                    if strip_ns(sub.tag) == "f" and sub.text:
                                        f2 = sub.text.strip()
                        x14_dvs.append({
                            "sheet": sheet_name,
                            "type": el.attrib.get("type", ""),
                            "operator": el.attrib.get("operator", ""),
                            "allowBlank": el.attrib.get("allowBlank", ""),
                            "sqref": sqref,
                            "formula1": f1,
                            "formula2": f2,
                        })
                    elif t == "oleObject":
                        ole_objects.append({
                            "sheet": sheet_name,
                            "progId": el.attrib.get("progId", ""),
                            "shapeId": el.attrib.get("shapeId", ""),
                            "attribs": dict(el.attrib),
                        })
                    elif t == "control":
                        form_controls_xml.append({
                            "sheet": sheet_name,
                            "name": el.attrib.get("name", ""),
                            "shapeId": el.attrib.get("shapeId", ""),
                            "attribs": dict(el.attrib),
                        })

        activex_details: list[dict[str, Any]] = []
        for name in sorted(names):
            if name.startswith("xl/activeX/") and name.endswith(".xml"):
                raw = zf.read(name).decode("utf-8", errors="replace")
                activex_details.append({"file": name, "xml": raw})

        return {
            "x14_data_validations_count": len(x14_dvs),
            "x14_data_validations": x14_dvs,
            "ole_objects_count": len(ole_objects),
            "ole_objects": ole_objects,
            "form_controls_xml_count": len(form_controls_xml),
            "form_controls_xml": form_controls_xml,
            "activex_xml_count": len(activex_details),
            "activex_xml": activex_details,
        }


def inspect_extra_sheets() -> list[dict[str, Any]]:
    ref_dir = ROOT / "referencia"
    extras = []
    for p in sorted(ref_dir.glob("*.xlsm")):
        if p.name == "Ficha Anima v8.7.0.xlsm":
            continue
        with zipfile.ZipFile(p, "r") as zf:
            wb_xml = ET.fromstring(zf.read("xl/workbook.xml"))
            sheets = [
                el.attrib.get("name", "")
                for el in wb_xml.iter()
                if strip_ns(el.tag) == "sheet"
            ]
        extras.append({
            "file": p.name,
            "bytes": p.stat().st_size,
            "sheets_count": len(sheets),
            "sheets": sheets,
        })
    return extras


def main() -> None:
    ext = extract_x14_validations_and_activex(XLSM_PATH)
    ext["extra_example_xlsm_files"] = inspect_extra_sheets()
    out_path = ANALYSIS_DIR / "03b_extensions_and_activex.json"
    out_path.write_text(json.dumps(ext, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Saved {out_path.relative_to(ROOT)}: "
        f"x14_dv={ext['x14_data_validations_count']}, "
        f"ole_objects={ext['ole_objects_count']}, "
        f"form_controls={ext['form_controls_xml_count']}, "
        f"activex_xml={ext['activex_xml_count']}, "
        f"extra_xlsm={len(ext['extra_example_xlsm_files'])}"
    )


if __name__ == "__main__":
    main()
