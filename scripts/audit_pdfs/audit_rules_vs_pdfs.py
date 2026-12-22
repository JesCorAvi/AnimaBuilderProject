"""Fase C — Auditoría cruzada de tablas y reglas clave entre src/data/*.json (Excel v8.7.0)
y los libros oficiales Core Exxet, Arcana Exxet, Dominus Exxet y Prometheus Exxet.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "src" / "data"
REF_DIR = ROOT / "referencia"
OUT = ROOT / "analysis" / "rules_vs_pdfs_audit.json"


def check_pdf_mentions(pdf_name: str, terms: list[str]) -> dict[str, list[int]]:
    doc = pymupdf.open(str(REF_DIR / pdf_name))
    hits: dict[str, list[int]] = {t: [] for t in terms}
    for i, page in enumerate(doc):
        txt = (page.get_text("text") or "").lower()
        for t in terms:
            if t.lower() in txt and len(hits[t]) < 5:
                hits[t].append(i + 1)
    doc.close()
    return hits


def main() -> int:
    core = json.loads((DATA_DIR / "core_tables.json").read_text(encoding="utf-8"))
    ki = json.loads((DATA_DIR / "ki_techniques.json").read_text(encoding="utf-8"))
    cats = json.loads((DATA_DIR / "categories.json").read_text(encoding="utf-8"))
    mag = json.loads((DATA_DIR / "magic.json").read_text(encoding="utf-8"))

    # Verificaciones cruzadas puntuales de reglas oficiales clave
    findings: list[dict[str, Any]] = []

    # 1. Tabla de Bonos de Características (Core Exxet pág. 16: 1->-30, 5->0, 10->+15, 15->+30, 20->+45)
    expected_bonuses = {1: -30, 2: -20, 3: -10, 4: -5, 5: 0, 6: 5, 7: 5, 8: 10, 9: 10, 10: 15, 15: 30, 20: 45}
    for val, exp in expected_bonuses.items():
        row = next((r for r in core["bonoStats"] if r["value"] == val), None)
        if row and row["bonus"] != exp:
            findings.append({
                "area": "Tabla_BonoStats",
                "excel_val": row["bonus"],
                "core_exxet_val": exp,
                "status": "discrepancia",
                "note": f"Stat {val}: Excel={row['bonus']} vs Core Exxet={exp}",
            })

    # 2. Costes CM de habilidades clave del Ki (Dominus Exxet)
    ki_cm_ref = {
        "Uso del Ki": 40,
        "Control del Ki": 30,
        "Detección del Ki": 20,
        "Erudición": 10,
        "Aura de combate": 40,
        "Ocultación del Ki": 10,
        "Uso del Némesis": 70,
        "Armadura de vacío": 20,
    }
    all_ki = ki["habilidadesKi"] + ki["habilidadesNemesis"]
    for name, exp_cm in ki_cm_ref.items():
        hit = next((h for h in all_ki if h["nombre"].lower() == name.lower()), None)
        if hit and hit["costeCM"] != exp_cm:
            findings.append({
                "area": "Ki_CM",
                "item": name,
                "excel_val": hit["costeCM"],
                "official_val": exp_cm,
                "status": "discrepancia",
            })

    # 3. Número de categorías y vías de magia
    core_pages = check_pdf_mentions(
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        ["límite de desventajas", "turno natural", "armadura dura", "mano torpe", "libre acceso"],
    )
    arcana_pages = check_pdf_mentions(
        "edoc.site_edg9108-anima-arcana-exxet.pdf",
        ["metamagia", "sheele", "teoremas", "onmyodo", "shamanica"],
    )
    dominus_pages = check_pdf_mentions(
        "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
        ["némesis", "sello del dragón", "ars magnus", "acumulación plena"],
    )

    summary = {
        "categoriesCount": len(cats["categorias"]),
        "magicPathsCount": len(mag["vias"]),
        "spellsCount": len(mag["conjuros"]),
        "kiAbilitiesCount": len(ki["habilidadesKi"]),
        "nemesisAbilitiesCount": len(ki["habilidadesNemesis"]),
        "coreExxetRefs": core_pages,
        "arcanaExxetRefs": arcana_pages,
        "dominusExxetRefs": dominus_pages,
        "tableDiscrepancies": findings,
    }
    OUT.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Cross-audit complete: {len(findings)} discrepancies found -> {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
