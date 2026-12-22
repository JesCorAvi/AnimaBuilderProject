"""Extrae literalmente TODAS las fórmulas de prerrequisitos de:
- Artes Marciales (Tablas!D850:AC945)
- Ars Magnus (Tablas!D985:I1030)
- Patrones Mentales opuestos (PDs!AF115:AF119)
- Tablas de Estilos (PDs!AG49:AG58)
- Ventajas/Desventajas (listas Don/Psi/Incompatibles en Tablas!C300:L620 + nombres definidos)
- Armas naturales disponibles (Combate!F33, F63)
- Elan requisitos / exclusividades (Elan!AL9:AM25)
- Metamagia árbol (drawings/shapes líneas conectando esferas en Metamagia)
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
OUT = ROOT / "analysis" / "deep_audit" / "06_exact_prereq_formulas.json"


def read_map(ws, r1: int, r2: int, c1: int, c2: int) -> dict[int, list[Any]]:
    return {
        i: list(row)
        for i, row in enumerate(ws.iter_rows(min_row=r1, max_row=r2, min_col=c1, max_col=c2, values_only=True), r1)
    }


def main() -> int:
    wb_v = openpyxl.load_workbook(str(XLSM), data_only=True, read_only=True)
    wb_f = openpyxl.load_workbook(str(XLSM), data_only=False, read_only=True)

    # 1. Tablas!D850:AC947 (Artes Marciales exact formulas)
    tf_am = read_map(wb_f["Tablas"], 850, 948, 4, 29)
    tv_am = read_map(wb_v["Tablas"], 850, 948, 4, 29)
    artes_exact: list[dict[str, Any]] = []
    for r in range(850, 948):
        nv = tv_am.get(r, [None])[0]
        if not nv or str(nv).startswith(">"):
            continue
        fr = tf_am.get(r, [])
        vr = tv_am.get(r, [])
        artes_exact.append({
            "row": r,
            "nombre": str(nv).strip(),
            "req_Z": str(fr[22] or "") if len(fr) > 22 else "",  # Z = col 26 = idx 22 from D(4)
            "AA_f": str(fr[23] or "") if len(fr) > 23 else "",
            "AB_f": str(fr[24] or "") if len(fr) > 24 else "",
            "AC_f": str(fr[25] or "") if len(fr) > 25 else "",
            "cm_E": vr[1] if len(vr) > 1 else None,
        })

    # Also capture R947 reference for Yuuse Batojutsu
    tv_r947 = read_map(wb_v["Tablas"], 940, 955, 17, 20)
    styles_ref = {r: tv_r947.get(r, []) for r in range(940, 956)}

    # 2. Tablas!D985:J1026 (Ars Magnus exact formulas)
    tf_ars = read_map(wb_f["Tablas"], 985, 1030, 4, 10)
    tv_ars = read_map(wb_v["Tablas"], 985, 1030, 4, 10)
    ars_exact: list[dict[str, Any]] = []
    for r in range(985, 1030):
        nv = tv_ars.get(r, [None, None])[1]  # E = idx 1 from D
        if not nv or str(nv).startswith(">"):
            continue
        fr = tf_ars.get(r, [])
        ars_exact.append({
            "row": r,
            "nombre": str(nv).strip(),
            "pd_F": tv_ars[r][2] if len(tv_ars[r]) > 2 else None,
            "cm_G": tv_ars[r][3] if len(tv_ars[r]) > 3 else None,
            "req_I": str(fr[5] or "") if len(fr) > 5 else "",  # I = col 9 = idx 5 from D
        })

    # 3. PDs!AF114:AG120 (Mental Patterns oppositions)
    pf_pm = read_map(wb_f["PDs"], 114, 121, 5, 34)
    pm_opps = {
        r: {"E": str(pf_pm[r][0] or ""), "AF": str(pf_pm[r][27] or ""), "AG": str(pf_pm[r][28] or "")}
        for r in range(114, 121)
        if r in pf_pm
    }

    # 4. Combate!F33, F63 (Armas naturales availability)
    cf = read_map(wb_f["Combate"], 32, 64, 3, 8)
    combate_nat = {
        "C32": str(cf.get(32, [""])[0] or ""),
        "F33": str(cf.get(33, ["", "", "", ""])[3] or ""),
        "F63": str(cf.get(63, ["", "", "", ""])[3] or ""),
    }

    # 5. Elan!AL9:AM26 (dynamic gift filters)
    ef = read_map(wb_f["Elan"], 9, 26, 36, 40)
    elan_rules = {r: [str(x or "") for x in ef.get(r, [])] for r in range(9, 27)}

    # 6. Defined names for Lista_VentajasDon / Psi / Comun / Desventajas
    adv_lists: dict[str, str] = {}
    for nm, defn in wb_f.defined_names.items():
        if nm in ("Lista_VentajasComun", "Lista_VentajasDon", "Lista_VentajasPsi", "Lista_VentajasDonYPsi", "Lista_VentajasTrasfondo", "Lista_LegadosSangre", "Lista_Desventajas"):
            adv_lists[nm] = defn.attr_text

    # 7. Tablas!C280:L620 — inspect which rows belong to Comunes / Don / Psi / Trasfondo / Desventajas
    tv_v = read_map(wb_v["Tablas"], 280, 620, 3, 12)
    adv_sections: list[dict[str, Any]] = []
    for r in range(280, 621):
        row = tv_v.get(r, [])
        if row and row[0] and (str(row[0]).startswith(">") or str(row[0]).startswith("Lista")):
            adv_sections.append({"row": r, "cols": [str(x) if x is not None else None for x in row]})

    # 8. Also check Tablas!E850 header row for Ars Magnus / Martial Arts bonus cols & Tablas!AI829:AU838 special weapons
    tv_sp = read_map(wb_v["Tablas"], 828, 839, 35, 47)
    special_weapons = [str(tv_sp[r][0]) for r in range(829, 839) if r in tv_sp and tv_sp[r][0]]

    # 9. Check Tablas!G310 (Con. todas las materias), H526, etc.
    out = {
        "artesMarcialesExact": artes_exact,
        "stylesRef_R940_955": styles_ref,
        "arsMagnusExact": ars_exact,
        "psychicPatternOppositions_PDs": pm_opps,
        "combateNaturalWeaponsFormulas": combate_nat,
        "elanDynamicFilters": elan_rules,
        "advantageNamedLists": adv_lists,
        "advantageSectionMarkers": adv_sections,
        "specialQualityLockedWeapons": special_weapons,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    wb_v.close()
    wb_f.close()
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")
    print(f"  artesExact={len(artes_exact)}, arsExact={len(ars_exact)}, specialWeapons={special_weapons}")
    print("  advLists:", adv_lists)
    print("  pm_opps:", json.dumps(pm_opps, ensure_ascii=False))
    print("  combate_nat:", json.dumps(combate_nat, ensure_ascii=False))
    print("  stylesRef R947:", styles_ref.get(947))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
