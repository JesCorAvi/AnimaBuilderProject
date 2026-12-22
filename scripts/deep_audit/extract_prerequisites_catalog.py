"""
Pasada 1 (versión rápida por iter_rows secuencial) — Extracción de árboles de
prerrequisitos, incompatibilidades, topes y grafos desde `Ficha Anima v8.7.0.xlsm`.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
OUT = ROOT / "analysis" / "deep_audit" / "05_prerequisites_catalog.json"


def read_rows_map(ws, min_r: int, max_r: int, min_c: int, max_c: int) -> dict[int, list[Any]]:
    out: dict[int, list[Any]] = {}
    for i, row in enumerate(ws.iter_rows(min_row=min_r, max_row=max_r, min_col=min_c, max_col=max_c, values_only=True), min_r):
        out[i] = list(row)
    return out


def main() -> int:
    wb_v = openpyxl.load_workbook(str(XLSM), data_only=True, read_only=True)
    wb_f = openpyxl.load_workbook(str(XLSM), data_only=False, read_only=True)

    # Single sequential sweep on Tablas (values)
    t_v = wb_v["Tablas"]
    tab_v: dict[int, list[Any]] = {}
    for i, row in enumerate(t_v.iter_rows(min_row=1, max_row=1800, min_col=1, max_col=35, values_only=True), 1):
        tab_v[i] = list(row)
    t_f = wb_f["Tablas"]
    tab_f_am: dict[int, list[Any]] = read_rows_map(t_f, 854, 948, 22, 30)

    def tv(r: int, c1: int) -> Any:
        row = tab_v.get(r)
        return row[c1 - 1] if row and c1 - 1 < len(row) else None

    # 1. Nivel Sobrenatural (Tablas!S8:X13)
    niveles_sobrenat = [
        {"row": r, "cols_S_to_X": [tv(r, c) for c in range(19, 25)]}
        for r in range(8, 14)
        if any(tv(r, c) is not None for c in range(19, 25))
    ]

    # 2. Ventajas / Desventajas (Tablas rows 303..620)
    vent_headers = [tv(303, c) for c in range(3, 14)]
    vent_sample = []
    vent_count = 0
    for r in range(304, 620):
        nm = tv(r, 3)
        if not nm:
            continue
        vent_count += 1
        if len(vent_sample) < 15:
            vent_sample.append({
                "row": r,
                "C_nombre": str(nm).strip(),
                "D_coste": tv(r, 4),
                "E_col": tv(r, 5),
                "F_col": tv(r, 6),
                "G_col": tv(r, 7),
                "H_col": tv(r, 8),
                "I_tipo": tv(r, 9),
                "J_col": tv(r, 10),
                "K_col": tv(r, 11),
            })

    # 3. Artes Marciales (Tablas rows 854..948)
    am_headers = {c: tv(854, c) for c in range(1, 35) if tv(854, c) is not None}
    am_rows = []
    for r in range(855, 948):
        nm = tv(r, 4) or tv(r, 3)
        if not nm:
            continue
        fr = tab_f_am.get(r, [])
        am_rows.append({
            "row": r,
            "nombre": str(nm).strip(),
            "cols_C_to_AE": [str(tv(r, c)) if tv(r, c) is not None else None for c in range(3, 32)],
            "formula_req_W": str(fr[3] or "") if len(fr) > 3 else "",
        })

    # 4. Ars Magnus (Tablas rows 959..1026)
    ars_headers = {c: tv(959, c) for c in range(1, 20) if tv(959, c) is not None}
    ars_rows = []
    for r in range(960, 1026):
        nm = tv(r, 3) or tv(r, 4)
        if not nm:
            continue
        ars_rows.append({
            "row": r,
            "nombre": str(nm).strip(),
            "cols_C_to_P": [str(tv(r, c)) if tv(r, c) is not None else None for c in range(3, 17)],
        })

    # 5. Magic Vias / Subvias (Tablas 1070..1136)
    vias_rows = [
        {"row": r, "cols_C_to_M": [tv(r, c) for c in range(3, 14)]}
        for r in range(1070, 1136)
        if any(tv(r, c) is not None for c in range(3, 14))
    ]

    # 6. Elan Deidades (Tablas 1760..1785)
    elan_rows = [
        {"row": r, "cols_C_to_K": [tv(r, c) for c in range(3, 12)]}
        for r in range(1760, 1785)
        if any(tv(r, c) is not None for c in range(3, 12))
    ]

    # 7. Principal dynamic lists (AN25..AO41)
    p_v = read_rows_map(wb_v["Principal"], 25, 41, 40, 41)
    p_f = read_rows_map(wb_f["Principal"], 25, 41, 40, 41)
    principal_lists = {
        f"r{r}": {"AN_formula": str(p_f[r][0] or ""), "AO_val": p_v[r][1]}
        for r in range(25, 42)
        if p_f[r][0] is not None or p_v[r][1] is not None
    }

    # 8. Relevant defined names
    wb_names = {
        nm: defn.attr_text
        for nm, defn in wb_f.defined_names.items()
        if any(k in nm.lower() for k in ("ventaj", "desvent", "don", "psi", "patron", "incomp", "arte", "ars", "subv", "elan", "meta", "ki", "nemes", "limit", "sobr", "munic", "calid"))
    }

    # 9. Ki & Nemesis prerequisites directly from Ki sheet
    ki_v = read_rows_map(wb_v["Ki"], 10, 64, 1, 20)
    ki_f = read_rows_map(wb_f["Ki"], 10, 64, 1, 20)
    ki_tree = []
    nem_tree = []
    for r in range(10, 65):
        pf = ki_f[r][15]  # P
        qv = ki_v[r][16]  # Q
        lbl = " ".join(str(x).strip() for x in ki_v[r][10:15] if x)
        if pf is not None or qv is not None:
            ki_tree.append({"row": r, "label": lbl, "cost_Q": qv, "req_formula_P": str(pf or "")})
        if r >= 43:
            hf = ki_f[r][7]  # H
            iv = ki_v[r][8]  # I
            nlbl = " ".join(str(x).strip() for x in ki_v[r][2:7] if x)
            if hf is not None or iv is not None:
                nem_tree.append({"row": r, "label": nlbl, "cost_I": iv, "req_formula_H": str(hf or "")})

    # 10. Metamagia nodes (single sweep)
    m_v = read_rows_map(wb_v["Metamagia"], 1, 68, 1, 38)
    m_f = read_rows_map(wb_f["Metamagia"], 1, 68, 1, 38)
    meta_nodes = []
    for r in sorted(m_v.keys()):
        row_v = m_v[r]
        row_f = m_f.get(r, [])
        for c in range(min(38, len(row_v))):
            v = row_v[c]
            f = row_f[c] if c < len(row_f) else None
            if v is not None and ((isinstance(f, str) and f.startswith("=")) or (isinstance(v, str) and len(v) > 2)):
                meta_nodes.append({
                    "cell": f"{openpyxl.utils.get_column_letter(c + 1)}{r}",
                    "val": round(v, 2) if isinstance(v, float) else v,
                    "formula": f if isinstance(f, str) and f.startswith("=") else "",
                })

    # 11. Psychic Mental Patterns
    tp_v = read_rows_map(wb_v["Tablas psiquica"], 1, 30, 1, 14)
    patrones = [{"row": r, "cols_A_to_M": tp_v[r]} for r in sorted(tp_v.keys()) if any(x is not None for x in tp_v[r])]

    # 12. Personalización controls
    pers_v = read_rows_map(wb_v["Personalización"], 1, 22, 1, 18)
    pers_controls = [{"row": r, "vals_A_to_Q": pers_v[r]} for r in sorted(pers_v.keys()) if any(x is not None for x in pers_v[r])]

    # 13. Creación de Técnicas validation formulas
    ct_f = read_rows_map(wb_f["Creación de Técnicas"], 12, 43, 1, 40)
    def cf(r: int, c0: int) -> str:
        row = ct_f.get(r, [])
        return str(row[c0] or "") if c0 < len(row) else ""
    ct_rules = {
        "U12": cf(12, 20),
        "AK21": cf(21, 36),
        "V23": cf(23, 21),
        "AM33": cf(33, 38),
        "AM34": cf(34, 38),
        "AM35": cf(35, 38),
        "AM36": cf(36, 38),
        "AM37": cf(37, 38),
        "AM38": cf(38, 38),
        "AM39": cf(39, 38),
        "D43": cf(43, 3),
    }

    # 14. PDs validation formulas
    pds_f = read_rows_map(wb_f["PDs"], 25, 195, 1, 40)
    def pf_cell(r: int, c0: int) -> str:
        row = pds_f.get(r, [])
        return str(row[c0] or "") if c0 < len(row) else ""
    pds_rules = {
        "Z29": pf_cell(29, 25),
        "AG49": pf_cell(49, 32),
        "V59": pf_cell(59, 21),
        "AF59": pf_cell(59, 31),
        "AL59": pf_cell(59, 37),
        "V86": pf_cell(86, 21),
        "V104": pf_cell(104, 21),
        "V120": pf_cell(120, 21),
        "AF120": pf_cell(120, 31),
        "AB185": pf_cell(185, 27),
        "AD185": pf_cell(185, 29),
        "AB186": pf_cell(186, 27),
        "AD186": pf_cell(186, 29),
        "AA186": pf_cell(186, 26),
        "AA187": pf_cell(187, 26),
        "T194": pf_cell(194, 19),
    }

    catalog = {
        "nivelesSobrenaturales_Tablas_S8_X13": niveles_sobrenat,
        "principalDynamicLists": principal_lists,
        "relevantDefinedNames": wb_names,
        "ventajasHeaders_row303": vent_headers,
        "ventajasSample": vent_sample,
        "ventajasCount": vent_count,
        "artesMarcialesHeaders_row854": am_headers,
        "artesMarcialesCount": len(am_rows),
        "artesMarciales": am_rows,
        "arsMagnusHeaders_row959": ars_headers,
        "arsMagnus": ars_rows,
        "kiTree": ki_tree,
        "nemesisTree": nem_tree,
        "metamagiaCellsCount": len(meta_nodes),
        "metamagiaCells": meta_nodes,
        "psiquicaPatrones_A1_M30": patrones,
        "elanDeidades_Tablas_1760_1785": elan_rows,
        "personalizacion_A1_Q22": pers_controls,
        "creacionTecnicasValidationFormulas": ct_rules,
        "pdsValidationFormulas": pds_rules,
        "magicViasSubvias_Tablas_1070_1136": vias_rows,
    }
    OUT.write_text(json.dumps(catalog, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    wb_v.close()
    wb_f.close()
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")
    print(f"  artes={len(am_rows)}, ars={len(ars_rows)}, kiTree={len(ki_tree)}, nemTree={len(nem_tree)}, metaCells={len(meta_nodes)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
