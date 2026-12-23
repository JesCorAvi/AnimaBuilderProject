from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AN = ROOT / "analysis"
DA = AN / "deep_audit"

def main() -> int:
    inv = json.loads((AN / "01_sheets_inventory.json").read_text(encoding="utf-8"))
    cf = json.loads((DA / "01_conditional_formatting.json").read_text(encoding="utf-8"))
    dv = json.loads((DA / "02_validations_and_dropdowns.json").read_text(encoding="utf-8"))
    ct = json.loads((DA / "03_controls_and_widgets.json").read_text(encoding="utf-8"))
    cm = json.loads((DA / "04_comments_and_formula_alerts.json").read_text(encoding="utf-8"))

    print("=== SHEET-BY-SHEET MATRIX (ALL 23 SHEETS) ===")
    for s in inv["sheets"]:
        nm = s["name"]
        cf_n = len(cf["bySheet"].get(nm, [])) if isinstance(cf["bySheet"].get(nm), list) else (cf["bySheet"].get(nm, {}).get("total", 0) if isinstance(cf["bySheet"].get(nm), dict) else 0)
        dv_n = len(dv["bySheet"].get(nm, [])) if isinstance(dv["bySheet"].get(nm), list) else (dv["bySheet"].get(nm, {}).get("total", 0) if isinstance(dv["bySheet"].get(nm), dict) else 0)
        ct_n = len(ct["bySheet"].get(nm, [])) if isinstance(ct["bySheet"].get(nm), list) else (sum(len(v) for v in ct["bySheet"].get(nm, {}).values() if isinstance(v, list)) if isinstance(ct["bySheet"].get(nm), dict) else 0)
        cm_n = len(cm["commentsBySheet"].get(nm, [])) if isinstance(cm["commentsBySheet"].get(nm), list) else 0
        al_n = len(cm["alertFormulasBySheet"].get(nm, [])) if isinstance(cm["alertFormulasBySheet"].get(nm), list) else (cm["alertFormulasBySheet"].get(nm, {}).get("total", 0) if isinstance(cm["alertFormulasBySheet"].get(nm), dict) else 0)
        print(f"  {nm:23s} | {s['state']:7s} | CF={cf_n:4d} | DV={dv_n:3d} | CTRL={ct_n:2d} | CMT={cm_n} | ALERT={al_n:4d}")

    print("\n=== ALL 7 COMMENTS ===")
    for sh, arr in cm["commentsBySheet"].items():
        for c in arr:
            print(f"  {sh}!{c.get('ref', c.get('cell','?'))}: {str(c.get('text','')).replace(chr(10),' ')}")

    print("\n=== ALL CONTROLS BY SHEET ===")
    for sh, info in ct["bySheet"].items():
        if isinstance(info, dict):
            vml = info.get("vmlControls", info.get("vml", []))
            if vml:
                print(f"  [{sh}] ({len(vml)} VML)")
                for v in vml:
                    print("    ", {k: val for k, val in v.items() if k in ("objectType", "caption", "text", "name", "fmlaMacro", "fmlaLink", "linkedCell", "type", "row", "col") and val})
        elif isinstance(info, list) and info:
            print(f"  [{sh}] ({len(info)})", info[:3])

    print("\n=== ALL UNIQUE NON-TRIVIAL ALERT TEXTS ON VISIBLE SHEETS ===")
    skip = {"Tablas", "Tablas Técnicas", "Tablas Magia", "Tablas Sheele", "Tablas psiquica", "NamedRangesList"}
    uniq_alerts = {}
    for sh, obj in cm["alertFormulasBySheet"].items():
        if sh in skip:
            continue
        arr = obj if isinstance(obj, list) else obj.get("items", obj.get("alerts", obj.get("patterns", [])))
        for item in arr:
            strings = item.get("strings", item.get("returnedStrings", []))
            if not strings:
                f = str(item.get("formula", ""))
                if any(w in f.lower() for w in ("exceso", "no ", "falta", "límite", "limite", "error", "incompatible", "requiere", "insufic", "opuest", "tam.", "prohib", "cerrad", "máx", "max", "endeble", "límite", "duplic")):
                    key = (sh, f[:90])
                    uniq_alerts.setdefault(key, item.get("cell", item.get("ref", "")))
            else:
                for st in strings:
                    s2 = str(st).strip()
                    if len(s2) >= 3 and s2 not in ("-", "0", "Sí", "No", ""):
                        if any(w in s2.lower() for w in ("exceso", "no ", "falta", "límite", "limite", "error", "incomp", "req", "insuf", "opuest", "tam.", "prohib", "cerrad", "máx", "endeble", "duplic", "sin ", "aviso", "solo ", "máximo", "cancel")):
                            key = (sh, s2[:90])
                            uniq_alerts.setdefault(key, item.get("cell", item.get("ref", "")))
    for (sh, txt), cell in sorted(uniq_alerts.items()):
        print(f"  {sh:21s} {str(cell):8s} | {txt}")

    print("\n=== SAMPLE OF x14 DVs AND x14 CFs ===")
    for sh, info in dv["bySheet"].items():
        arr = info if isinstance(info, list) else info.get("items", info.get("validations", []))
        for item in arr:
            if item.get("isX14") or item.get("x14") or item.get("error"):
                print(f"  DV {sh}!{item.get('sqref','')} | x14={item.get('isX14',item.get('x14'))} | f={str(item.get('formula1',''))[:55]} | err={str(item.get('error',''))[:50]}")
    for sh, info in cf["bySheet"].items():
        arr = info if isinstance(info, list) else info.get("items", info.get("rules", []))
        for item in arr:
            if item.get("isX14") or item.get("x14"):
                print(f"  CF x14 {sh}!{item.get('sqref','')} | {str(item.get('formulas',item.get('formula','')))[:80]}")

    return 0

if __name__ == "__main__":
    raise SystemExit(main())
