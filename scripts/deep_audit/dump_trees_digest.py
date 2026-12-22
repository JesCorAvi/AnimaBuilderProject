"""Imprime de forma legible los árboles de Ki, Némesis, Artes Marciales, Ars Magnus, Metamagia y Nivel Sobrenatural."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DA = ROOT / "analysis" / "deep_audit"


def main() -> None:
    d = json.loads((DA / "05_prerequisites_catalog.json").read_text(encoding="utf-8"))
    out: list[str] = []

    out.append("# NIVELES SOBRENATURALES (Tablas!S8:X13)")
    for r in d["nivelesSobrenaturales_Tablas_S8_X13"]:
        out.append(f"  r{r['row']}: {r['cols_S_to_X']}")

    out.append("\n# PRINCIPAL DYNAMIC LISTS (AN25:AO41)")
    for k, v in d["principalDynamicLists"].items():
        out.append(f"  {k}: AN={v['AN_formula']} | AO={v['AO_val']}")

    out.append("\n# KI TREE (54)")
    for r in d["kiTree"]:
        out.append(f"  r{r['row']:2d} | {r['label']:34s} | Q={str(r['cost_Q']):4s} | P={r['req_formula_P']}")

    out.append("\n# NEMESIS TREE (21)")
    for r in d["nemesisTree"]:
        out.append(f"  r{r['row']:2d} | {r['label']:34s} | I={str(r['cost_I']):4s} | H={r['req_formula_H']}")

    out.append("\n# ARTES MARCIALES HEADERS (row 854)")
    out.append("  " + str(d["artesMarcialesHeaders_row854"]))
    out.append("# ARTES MARCIALES SAMPLE WITH REQ COL (first 30)")
    for r in d["artesMarciales"][:30]:
        out.append(f"  r{r['row']} {r['nombre']:28s} | cols={r['cols_C_to_AE'][16:28]} | W_f={r['formula_req_W'][:80]}")

    out.append("\n# ARS MAGNUS HEADERS (row 959)")
    out.append("  " + str(d["arsMagnusHeaders_row959"]))
    for r in d["arsMagnus"][:30]:
        out.append(f"  r{r['row']} {r['nombre']:34s} | cols={r['cols_C_to_P'][:12]}")

    out.append("\n# METAMAGIA NODES (199 cells)")
    for cell in d["metamagiaCells"]:
        if cell["formula"] or (isinstance(cell["val"], str) and len(cell["val"]) > 3):
            out.append(f"  {cell['cell']:4s}: {str(cell['val'])[:50]:50s} | {cell['formula'][:80]}")

    out.append("\n# PERSONALIZACION (A1:Q22)")
    for r in d["personalizacion_A1_Q22"]:
        vals = [x for x in r["vals_A_to_Q"] if x is not None]
        if vals:
            out.append(f"  r{r['row']:2d}: {vals[:8]}")

    out.append("\n# MAGIC VIAS/SUBVIAS (Tablas 1070..1136)")
    for r in d["magicViasSubvias_Tablas_1070_1136"]:
        vals = [x for x in r["cols_C_to_M"] if x is not None]
        if vals:
            out.append(f"  r{r['row']}: {vals[:10]}")

    p = DA / "_trees_digest.txt"
    p.write_text("\n".join(out), encoding="utf-8")
    print(f"Wrote {len(out)} lines to {p}")


if __name__ == "__main__":
    main()
