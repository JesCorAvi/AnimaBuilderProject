"""
Genera especificaciones exactas de fórmulas por hoja en analysis/specs/*.md
a partir de analysis/04_all_formulas_raw.jsonl para implementar src/engine/
citando siempre la hoja y celda exacta de Ficha Anima v8.7.0.xlsm.
"""
from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JSONL = ROOT / "analysis" / "04_all_formulas_raw.jsonl"
SPECS_DIR = ROOT / "analysis" / "specs"

TARGET_SHEETS = [
    "Resumen",
    "General",
    "Principal",
    "PDs",
    "Combate",
    "Ki",
    "Místicos",
    "Metamagia",
    "Sheele",
    "Psíquicos",
    "Elan",
    "Personalización",
    "Creación de Técnicas",
]


def safe_name(s: str) -> str:
    return (
        s.lower()
        .replace(" ", "_")
        .replace("á", "a")
        .replace("é", "e")
        .replace("í", "i")
        .replace("ó", "o")
        .replace("ú", "u")
        .replace("ñ", "n")
    )


def main() -> None:
    SPECS_DIR.mkdir(parents=True, exist_ok=True)
    by_sh: dict[str, list[dict]] = defaultdict(list)
    with open(JSONL, encoding="utf-8") as f:
        for line in f:
            row = json.loads(line)
            if row["sheet"] in TARGET_SHEETS:
                by_sh[row["sheet"]].append(row)

    for sh in TARGET_SHEETS:
        rows = sorted(by_sh[sh], key=lambda r: (r["row"], r["col"]))
        # Group repetitive R1C1 patterns for readability while preserving EVERY unique formula!
        seen: dict[str, list[dict]] = defaultdict(list)
        for r in rows:
            seen[r["r1c1"]].append(r)

        lines = [f"# Formula Spec — `{sh}` ({len(rows)} formulas, {len(seen)} unique patterns)\n"]
        # Sort by first cell occurrence
        groups = sorted(seen.values(), key=lambda g: (g[0]["row"], g[0]["col"]))
        for g in groups:
            first = g[0]
            cells = [x["cell"] for x in g]
            if len(cells) == 1:
                hdr = f"`{first['cell']}`"
            else:
                hdr = f"`{cells[0]}`..`{cells[-1]}` (x{len(cells)}: {', '.join(cells[:8])}{'...' if len(cells) > 8 else ''})"
            val = repr(first["cached_value"])
            lines.append(f"- {hdr} = `{first['formula']}`  *(cached: {val})*")
        out = SPECS_DIR / f"{safe_name(sh)}.md"
        out.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"  Wrote {out.relative_to(ROOT)} ({len(rows)} formulas -> {len(seen)} patterns)")


if __name__ == "__main__":
    main()
