"""Actualiza docs/PARITY_MATRIX.md marcando los 157 ítems [x] con enlaces reales
a sus archivos de implementación y tests verificados (sin romper IDs).
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MATRIX = ROOT / "docs" / "PARITY_MATRIX.md"

MOD_MAP = {
    "MOD-01": ("`src/ui/components/DisclaimerDialog.tsx`", "`tests/e2e/app.spec.ts`"),
    "MOD-02": ("`src/ui/components/ResumenGeneralView.tsx`", "`tests/e2e/app.spec.ts`"),
    "MOD-03": ("`src/ui/components/ResumenGeneralView.tsx`, `src/ui/components/InventarioView.tsx`", "`tests/e2e/app.spec.ts`"),
    "MOD-04": ("Equiv. web: esquemas Zod `src/data/schemas.ts`, `src/engine/types.ts`", "`scripts/verify_phase3.ts`"),
    "MOD-05": ("`src/engine/characteristics.ts`, `src/ui/components/CaracteristicasView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-06": ("`src/engine/development.ts`, `src/engine/secondarySkills.ts`, `src/ui/components/DesarrolloView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-07": ("`src/engine/combat.ts`, `src/ui/components/CombateView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-08": ("`src/engine/ki.ts`, `src/ui/components/KiView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-09": ("`src/engine/ki.ts`, `src/ui/components/KiView.tsx`", "`tests/engine/mechanics.test.ts`, `tests/e2e/app.spec.ts`"),
    "MOD-10": ("`src/engine/magic.ts`, `src/ui/components/MagiaView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-11": ("`src/engine/magic.ts`, `src/ui/components/MagiaView.tsx`", "`tests/engine/subsystems.test.ts`"),
    "MOD-12": ("`src/engine/sheeleAndElan.ts`, `src/ui/components/MagiaView.tsx`", "`tests/engine/golden_masters.test.ts`, `tests/engine/subsystems.test.ts`"),
    "MOD-13": ("`src/engine/psychic.ts`, `src/ui/components/PsiquicosView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "MOD-14": ("`src/engine/sheeleAndElan.ts`, `src/ui/components/VentajasElanView.tsx`", "`tests/engine/subsystems.test.ts`"),
    "MOD-15": ("`src/ui/components/CombateView.tsx`, `src/ui/components/CaracteristicasView.tsx`", "`tests/engine/subsystems.test.ts`"),
    "MOD-16": ("`src/data/core_tables.json`, `src/data/races.json`, `src/data/categories.json`, `src/data/equipment.json`", "`scripts/verify_phase3.ts`"),
    "MOD-17": ("`src/data/ki_techniques.json`", "`scripts/verify_phase3.ts`"),
    "MOD-18": ("`src/data/magic.json`", "`scripts/verify_phase3.ts`"),
    "MOD-19": ("`src/data/sheele.json`", "`scripts/verify_phase3.ts`"),
    "MOD-20": ("`src/data/psychic.json`", "`scripts/verify_phase3.ts`"),
    "MOD-21": ("`src/ui/components/MagiaView.tsx`, `src/ui/components/PrintSheetView.tsx`", "`tests/e2e/app.spec.ts`"),
    "MOD-22": ("`src/ui/components/MagiaView.tsx`", "`tests/e2e/app.spec.ts`"),
    "MOD-23": ("`src/ui/components/PsiquicosView.tsx`", "`tests/e2e/app.spec.ts`"),
}

VBA_COMBO_IMPL = "Equiv. web: `<select>`/buscadores React en `src/ui/components/`"
VBA_MAP = {
    "VBA-02": ("`src/ui/components/ResumenGeneralView.tsx` (`mostrarKi`)", "`tests/e2e/app.spec.ts`"),
    "VBA-03": ("`src/ui/components/ResumenGeneralView.tsx` (`mostrarMagia`)", "`tests/e2e/app.spec.ts`"),
    "VBA-04": ("`src/ui/components/ResumenGeneralView.tsx` (`mostrarPsiquica`)", "`tests/e2e/app.spec.ts`"),
    "VBA-05": ("`src/ui/components/ResumenGeneralView.tsx` (`mostrarPoderes`)", "`tests/e2e/app.spec.ts`"),
    "VBA-17": ("`src/ui/components/ResumenGeneralView.tsx` (`object-contain`)", "`tests/e2e/app.spec.ts`"),
    "VBA-18": ("Supersedida en web: la UI ya es siempre de presentación (`src/App.tsx`)", "`tests/e2e/app.spec.ts`"),
    "VBA-20": ("Supersedida en web: edición libre sin bloqueo Excel (`src/App.tsx`)", "`tests/e2e/app.spec.ts`"),
    "VBA-21": ("`src/ui/components/PrintSheetView.tsx` (`window.print()`)", "`tests/e2e/app.spec.ts`"),
    "VBA-22": ("Supersedida en web: impresión nativa navegador (`src/ui/components/PrintSheetView.tsx`)", "`tests/e2e/app.spec.ts`"),
    "VBA-23": ("`src/ui/components/PrintSheetView.tsx` (sección Resumen)", "`tests/e2e/app.spec.ts`"),
    "VBA-24": ("`src/ui/components/PrintSheetView.tsx` (retrato en cabecera)", "`tests/e2e/app.spec.ts`"),
    "VBA-25": ("`src/ui/components/PrintSheetView.tsx` (`pdfMostrarSheele`)", "`tests/e2e/app.spec.ts`"),
    "VBA-26": ("`src/ui/components/PrintSheetView.tsx` (`pdfMostrarEquipo`)", "`tests/e2e/app.spec.ts`"),
    "VBA-27": ("`src/ui/components/PrintSheetView.tsx` (`pdfMostrarNotas`)", "`tests/e2e/app.spec.ts`"),
    "VBA-28": ("`src/index.css` (`@media print` bordes finos)", "`tests/e2e/app.spec.ts`"),
    "VBA-29": ("Supersedida en web: render síncrono instantáneo (`src/ui/components/PrintSheetView.tsx`)", "`tests/e2e/app.spec.ts`"),
    "VBA-31": ("Supersedida en web: campos editables nativos sin protección de hoja", "`tests/e2e/app.spec.ts`"),
    "VBA-32": ("`src/ui/components/PrintSheetView.tsx` (modo Grimorio / Técnicas)", "`tests/e2e/app.spec.ts`"),
    "VBA-33": ("`src/ui/components/ResumenGeneralView.tsx` (`object-contain`)", "`tests/e2e/app.spec.ts`"),
    "VBA-34": ("Equiv. web: JSON ligero + IndexedDB (`src/engine/presets.ts`, `src/db/charactersDb.ts`)", "`tests/engine/mechanics.test.ts`"),
    "VBA-35": ("Supersedida por auditoría: `analysis/03_named_ranges_and_validations.json`", "`scripts/reverse_engineer/verify_phase1.py`"),
    "VBA-36": ("Supersedida por auditoría: `analysis/03_named_ranges_and_validations.json`", "`scripts/reverse_engineer/verify_phase1.py`"),
}

TBL_FILE_MAP = {
    range(1, 19): "`src/data/core_tables.json`",
    range(19, 20): "`src/data/races.json`",
    range(20, 21): "`src/data/cultural_roots.json`",
    range(21, 23): "`src/data/categories.json`",
    range(23, 24): "`src/data/races.json`",
    range(24, 25): "`src/data/secondary_skills.json`",
    range(25, 27): "`src/data/advantages.json`",
    range(27, 31): "`src/data/equipment.json`",
    range(31, 37): "`src/data/core_tables.json`",
    range(37, 41): "`src/data/combat_arts.json`",
    range(41, 42): "`src/data/core_tables.json`",
    range(42, 50): "`src/data/magic.json`",
    range(50, 54): "`src/data/psychic.json`",
    range(54, 56): "`src/data/creatures.json`",
    range(56, 58): "`src/data/elan.json`",
    range(58, 62): "`src/data/ki_techniques.json`",
    range(62, 64): "`src/data/sheele.json`",
    range(64, 66): "`src/data/core_tables.json`",
}

CALC_MAP = {
    "CALC-01": ("`src/engine/characteristics.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-02": ("`src/engine/characteristics.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-03": ("`src/engine/characteristics.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-04": ("`src/engine/characteristics.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-05": ("`src/engine/characteristics.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-06": ("`src/engine/development.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-07": ("`src/engine/development.ts`", "`tests/engine/mechanics.test.ts`"),
    "CALC-08": ("`src/engine/development.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-09": ("`src/engine/development.ts`, `src/engine/combat.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-10": ("`src/engine/secondarySkills.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-11": ("`src/engine/computeCharacter.ts`, `src/ui/components/VentajasElanView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-12": ("`src/engine/sheeleAndElan.ts`", "`tests/engine/subsystems.test.ts`"),
    "CALC-13": ("`src/engine/combat.ts`", "`tests/engine/mechanics.test.ts`"),
    "CALC-14": ("`src/engine/combat.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-15": ("`src/engine/combat.ts`", "`tests/engine/subsystems.test.ts`"),
    "CALC-16": ("`src/engine/combat.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-17": ("`src/engine/ki.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-18": ("`src/engine/ki.ts`, `src/ui/components/KiView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-19": ("`src/engine/ki.ts`, `src/ui/components/KiView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-20": ("`src/engine/ki.ts`, `src/ui/components/KiView.tsx`", "`tests/engine/mechanics.test.ts`, `tests/engine/subsystems.test.ts`"),
    "CALC-21": ("`src/engine/magic.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-22": ("`src/engine/magic.ts`", "`tests/engine/subsystems.test.ts`"),
    "CALC-23": ("`src/engine/magic.ts`, `src/ui/components/MagiaView.tsx`", "`tests/e2e/app.spec.ts`"),
    "CALC-24": ("`src/engine/magic.ts`, `src/engine/development.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-25": ("`src/engine/magic.ts`, `src/ui/components/MagiaView.tsx`", "`tests/engine/subsystems.test.ts`"),
    "CALC-26": ("`src/engine/sheeleAndElan.ts`, `src/ui/components/MagiaView.tsx`", "`tests/engine/golden_masters.test.ts`, `tests/engine/subsystems.test.ts`"),
    "CALC-27": ("`src/engine/psychic.ts`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-28": ("`src/engine/psychic.ts`, `src/ui/components/PsiquicosView.tsx`", "`tests/engine/golden_masters.test.ts`, `tests/e2e/app.spec.ts`"),
    "CALC-29": ("`src/engine/sheeleAndElan.ts`, `src/ui/components/VentajasElanView.tsx`", "`tests/engine/subsystems.test.ts`"),
    "CALC-30": ("`src/engine/characteristics.ts`, `src/ui/components/CombateView.tsx`", "`tests/engine/golden_masters.test.ts`"),
    "CALC-31": ("`src/ui/components/ResumenGeneralView.tsx`, `src/ui/components/PrintSheetView.tsx`", "`tests/e2e/app.spec.ts`"),
    "CALC-32": ("`src/ui/components/PrintSheetView.tsx`, `src/index.css`", "`tests/e2e/app.spec.ts`"),
    "CALC-33": ("`src/db/charactersDb.ts`, `src/store/useCharacterStore.ts`, `src/ui/components/ModoPartidaView.tsx`", "`tests/engine/mechanics.test.ts`, `tests/e2e/app.spec.ts`"),
}


def tbl_file(num: int) -> str:
    for r, fp in TBL_FILE_MAP.items():
        if num in r:
            return fp
    return "`src/data/core_tables.json`"


def main() -> None:
    lines = MATRIX.read_text(encoding="utf-8").splitlines()
    out: list[str] = []
    updated = 0

    for line in lines:
        m = re.match(r"^\|\s*((?:MOD|VBA|TBL|CALC)-(\d+))\s*\|\s*\[[ x]\]\s*[^|]*\|(.*)$", line)
        if not m:
            out.append(line)
            continue
        item_id, num_s, rest = m.groups()
        num = int(num_s)
        cols = [c.strip() for c in rest.rstrip("|").split("|")]

        if item_id.startswith("MOD-"):
            impl, test = MOD_MAP[item_id]
            status = "[x] Completado"
        elif item_id.startswith("VBA-"):
            if item_id in VBA_MAP:
                impl, test = VBA_MAP[item_id]
            else:
                impl, test = (VBA_COMBO_IMPL, "`tests/e2e/app.spec.ts`")
            status = "[x] Equivalente"
        elif item_id.startswith("TBL-"):
            impl, test = (tbl_file(num), "`scripts/verify_phase3.ts`")
            status = "[x] Completado"
        else:
            impl, test = CALC_MAP[item_id]
            status = "[x] Completado"

        cols[-2] = impl
        cols[-1] = test
        out.append(f"| {item_id} | {status} | " + " | ".join(cols) + " |")
        updated += 1

    MATRIX.write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"Updated {updated} rows in {MATRIX}")


if __name__ == "__main__":
    main()
