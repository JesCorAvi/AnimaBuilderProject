"""Genera un resumen estructurado y legible del mapa completo del .xlsm."""
from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
A = ROOT / "analysis"


def main() -> None:
    s = json.loads((A / "01_sheets_inventory.json").read_text(encoding="utf-8"))
    nr = json.loads((A / "03_named_ranges_and_validations.json").read_text(encoding="utf-8"))
    t = json.loads((A / "05_data_tables_inventory.json").read_text(encoding="utf-8"))

    lines: list[str] = ["# Workbook Map Summary — Ficha Anima v8.7.0.xlsm\n"]
    lines.append("## 1. Hojas (23)\n")
    lines.append("| # | Estado | Nombre | CodeName | Dim | NonEmpty | Fórmulas | DV | Comments |")
    lines.append("|---:|---|---|---|---|---:|---:|---:|---:|")
    for sh in s["sheets"]:
        lines.append(
            f"| {sh['index']} | {sh['state']} | `{sh['name']}` | `{sh['code_name']}` | "
            f"{sh['dimensions']} | {sh['non_empty_cells']} | {sh['formula_cells_raw_xml']} | "
            f"{sh['data_validations_count']} | {sh['comments_count']} |"
        )

    lines.append("\n## 2. Comentarios de celda (7)\n")
    for c in nr["cell_comments"]:
        txt = c["text"].replace("\n", " / ")
        lines.append(f"- `{c['sheet']}!{c['cell']}` ({c['author']}): {txt}")

    lines.append("\n## 3. Rangos con nombre por hoja (661)\n")
    by_sh: dict[str, list[dict]] = defaultdict(list)
    for d in nr["defined_names"]:
        if d["name"].startswith("_xlnm."):
            by_sh["_xlnm"].append(d)
        elif d["destinations"]:
            by_sh[d["destinations"][0]["sheet"]].append(d)
        else:
            by_sh["(formula/other)"].append(d)

    for sh_name in sorted(by_sh):
        items = sorted(by_sh[sh_name], key=lambda x: x["name"])
        lines.append(f"\n### `{sh_name}` ({len(items)})\n")
        for d in items:
            scope = f" [local:{d['localSheetName']}]" if d.get("localSheetName") else ""
            lines.append(f"- `{d['name']}`{scope} -> `{d['attr_text']}`")

    lines.append("\n## 4. Bloques en hojas de tablas ocultas\n")
    cat_map = {c["name"]: c for c in t["named_ranges_catalog"]}
    for sh_data in t["sheets"]:
        if sh_data["state"] == "hidden" or sh_data["sheet"] in ("Personalización", "Elan"):
            lines.append(f"\n### Hoja `{sh_data['sheet']}` ({sh_data['state']}, {sh_data['blocks_count']} bloques)\n")
            for b in sh_data["blocks"][:40]:
                if b["kind"] == "contiguous_block":
                    hdr = ", ".join(h for h in b["headers"][:10] if h)
                    lines.append(f"- `{b['range']}`: {b['data_rows_count']} filas (col0={b['first_col_data_rows']}), cols={b['col_count']}, hdr=[{hdr}]")

    # Save named ranges summary for all 5 Tablas* sheets
    lines.append("\n## 5. Rangos con nombre en hojas `Tablas*` (con conteo de filas)\n")
    for c in sorted(t["named_ranges_catalog"], key=lambda x: (x["sheet"], x["coord"])):
        if c["sheet"].startswith("Tablas"):
            lines.append(f"- `{c['name']}` -> `{c['sheet']}!{c['coord']}` (rows={c['non_empty_rows']}, cols={c['col_count']}, refs={c['usage_count_in_formulas']})")

    out = A / "workbook_map_summary.md"
    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {out} ({len(lines)} lines)")


if __name__ == "__main__":
    main()
