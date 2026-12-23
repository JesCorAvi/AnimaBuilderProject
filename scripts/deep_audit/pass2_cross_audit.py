"""
Pasada 2 — Auditoría cruzada independiente hoja por hoja sobre las 23 hojas de
`Ficha Anima v8.7.0.xlsm` contra el código real en `src/`.
"""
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

    print("=== KEYS ===")
    for nm, obj in [("inv", inv), ("cf", cf), ("dv", dv), ("ct", ct), ("cm", cm)]:
        print(nm, list(obj.keys()) if isinstance(obj, dict) else type(obj).__name__)

    sheets = inv.get("sheets", inv) if isinstance(inv, dict) else inv
    print(f"\n=== ALL {len(sheets)} SHEETS ===")
    for s in sheets:
        name = s.get("name", s.get("title", "?"))
        state = s.get("state", "visible")
        rows = s.get("max_row", s.get("rows", "?"))
        cols = s.get("max_col", s.get("cols", "?"))
        # count DVs / CFs / alerts / comments / controls
        cf_n = len(cf.get("by_sheet", {}).get(name, [])) if isinstance(cf.get("by_sheet"), dict) else 0
        dv_n = len(dv.get("by_sheet", {}).get(name, [])) if isinstance(dv.get("by_sheet"), dict) else 0
        if cf_n == 0 and isinstance(cf.get("rules"), list):
            cf_n = sum(1 for r in cf["rules"] if r.get("sheet") == name)
        if dv_n == 0 and isinstance(dv.get("validations"), list):
            dv_n = sum(1 for r in dv["validations"] if r.get("sheet") == name)
        cm_n = sum(1 for c in cm.get("comments", []) if c.get("sheet") == name) if isinstance(cm.get("comments"), list) else 0
        al_n = sum(1 for a in cm.get("alert_formulas", []) if a.get("sheet") == name) if isinstance(cm.get("alert_formulas"), list) else 0
        print(f"  {name:24s} | state={state:10s} | {rows}x{cols} | CF={cf_n:4d} | DV={dv_n:3d} | cmt={cm_n} | alert={al_n}")

    print("\n=== ALL 7 COMMENTS ===")
    for c in cm.get("comments", []):
        print(" ", c.get("sheet"), c.get("cell"), "=>", str(c.get("text", "")).replace("\n", " ")[:180])

    print("\n=== ALL CONTROLS (VML / ctrlProps / activeX) ===")
    for sec in ("vml_controls", "ctrl_props", "activex", "vml", "activeX"):
        arr = ct.get(sec)
        if isinstance(arr, list):
            print(f"  [{sec}] count={len(arr)}")
            for item in arr:
                print("   ", {k: v for k, v in item.items() if k in ("sheet", "type", "objectType", "name", "caption", "text", "linkedCell", "fmlaLink", "macro", "fmlaMacro", "file")})
    if not any(isinstance(ct.get(k), list) for k in ("vml_controls", "ctrl_props", "activex", "vml", "activeX")):
        print("  CT sample:", json.dumps(ct, ensure_ascii=False)[:1500])

    print("\n=== INTERESTING DVs NOT YET INSPECTED (non-Metamagia) ===")
    dv_list = dv.get("validations", [])
    if not dv_list and isinstance(dv.get("by_sheet"), dict):
        for sh, arr in dv["by_sheet"].items():
            for r in arr:
                r = dict(r)
                r["sheet"] = sh
                dv_list.append(r)
    seen = set()
    for r in dv_list:
        sh = r.get("sheet", "?")
        if sh in ("Metamagia", "Tablas", "Tablas Técnicas", "Tablas psiquica", "Tablas conjuros"):
            continue
        sig = (sh, r.get("type"), str(r.get("formula1", ""))[:70], r.get("errorTitle") or "", r.get("promptTitle") or "")
        if sig in seen:
            continue
        seen.add(sig)
        if r.get("error") or r.get("prompt") or r.get("x14") or any(tok in str(r.get("formula1", "")) for tok in ("INDIRECT", "OFFSET", "IF", "Lista", "Tabla_")):
            print(f"  {sh:20s} {str(r.get('sqref','')):14s} | {r.get('type')} | {str(r.get('formula1',''))[:65]} | err={r.get('error','')[:50]} | pmt={r.get('prompt','')[:40]}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
