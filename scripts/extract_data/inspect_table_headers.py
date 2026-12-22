"""
Inspecciona encabezados exactos (fila anterior y primeras 2 filas de datos) de las
tablas clave en Tablas, Tablas Magia, Tablas Técnicas, Tablas Sheele y Tablas psiquica.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import openpyxl
from openpyxl.utils import column_index_from_string, get_column_letter

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"

TARGETS = [
    ("Tablas", "C13:E17"),
    ("Tablas", "G13:J17"),
    ("Tablas", "L13:N17"),
    ("Tablas", "P13:Q17"),
    ("Tablas", "C37:H41"),
    ("Tablas", "J37:K41"),
    ("Tablas", "M36:O40"),
    ("Tablas", "Q37:R41"),
    ("Tablas", "T41:U45"),
    ("Tablas", "T25:U38"),
    ("Tablas", "W26:Y37"),
    ("Tablas", "AA26:AC36"),
    ("Tablas", "AE26:AG34"),
    ("Tablas", "AI26:AJ32"),
    ("Tablas", "W46:AF54"),
    ("Tablas", "C68:N73"),
    ("Tablas", "P68:AA73"),
    ("Tablas", "C106:F139"),
    ("Tablas", "J108:BL112"),
    ("Tablas", "C137:C145"),
    ("Tablas", "G140:Z145"),
    ("Tablas", "D200:AC205"),
    ("Tablas", "AD200:BI205"),
    ("Tablas", "BJ200:CI205"),
    ("Tablas", "E223:T225"),
    ("Tablas", "L234:S240"),
    ("Tablas", "C255:J261"),
    ("Tablas", "M280:M336"),
    ("Tablas", "D579:R584"),
    ("Tablas", "V618:AI623"),
    ("Tablas", "D637:Y643"),
    ("Tablas", "AC800:AV806"),
    ("Tablas", "X578:AA584"),
    ("Tablas", "X585:AA591"),
    ("Tablas", "X602:AA607"),
    ("Tablas", "AE597:AK600"),
    ("Tablas", "AC589:AF594"),
    ("Tablas", "AH578:AK586"),
    ("Tablas", "D849:AC854"),
    ("Tablas", "AE854:AG860"),
    ("Tablas", "E946:N951"),
    ("Tablas", "R946:AB951"),
    ("Tablas", "C984:R990"),
    ("Tablas", "E1050:L1053"),
    ("Tablas", "C1064:M1071"),
    ("Tablas", "P1064:Q1069"),
    ("Tablas", "S1064:U1069"),
    ("Tablas", "W1063:X1069"),
    ("Tablas", "E1088:K1099"),
    ("Tablas", "E1103:M1115"),
    ("Tablas", "C1118:W1124"),
    ("Tablas", "D1189:N1194"),
    ("Tablas", "D1209:W1214"),
    ("Tablas", "E1248:J1254"),
    ("Tablas", "O1248:S1254"),
    ("Tablas", "W1246:Y1252"),
    ("Tablas", "E1763:R1769"),
    ("Tablas", "T1763:Y1769"),
    ("Tablas", "Z1064:Z1070"),
    ("Tablas", "O1109:P1115"),
    ("Tablas", "C131:C134"),
    ("Tablas", "F111:F117"),
    ("Tablas", "C1074:N1085"),
    ("Tablas", "BO106:DC107"),
    ("Tablas", "AC597:AC610"),
    ("Tablas", "T577:U581"),
    ("Tablas Magia", "B4:AA10"),
    ("Tablas Magia", "D396:AA402"),
    ("Tablas Técnicas", "C7:L15"),
    ("Tablas Técnicas", "O7:X15"),
    ("Tablas Técnicas", "O90:P105"),
    ("Tablas Técnicas", "O163:Q169"),
    ("Tablas Técnicas", "O197:S205"),
    ("Tablas Técnicas", "C652:M658"),
    ("Tablas Técnicas", "U839:V845"),
    ("Tablas Sheele", "C3:N14"),
    ("Tablas Sheele", "C16:N25"),
    ("Tablas Sheele", "M28:M35"),
    ("Tablas Sheele", "C88:R96"),
    ("Tablas Sheele", "C201:L207"),
    ("Tablas psiquica", "D4:S12"),
    ("Tablas psiquica", "U4:AH10"),
    ("Tablas psiquica", "AJ4:AL11"),
    ("Tablas psiquica", "U112:U120"),
    ("Tablas psiquica", "AC119:AF124"),
]


def main() -> None:
    wb = openpyxl.load_workbook(str(XLSM), data_only=True, read_only=True)
    # Group by sheet
    by_sh: dict[str, list[str]] = {}
    for sh, rng in TARGETS:
        by_sh.setdefault(sh, []).append(rng)

    out_lines: list[str] = ["# Headers Detail — Tablas*\n"]
    for sh, ranges in by_sh.items():
        out_lines.append(f"\n## `{sh}`\n")
        ws = wb[sh]
        # Compute max row/col needed
        parsed = []
        max_r = 0
        for rng in ranges:
            m = re.match(r"([A-Z]+)(\d+):([A-Z]+)(\d+)", rng)
            assert m
            c1, r1, c2, r2 = column_index_from_string(m.group(1)), int(m.group(2)), column_index_from_string(m.group(3)), int(m.group(4))
            parsed.append((rng, c1, r1, c2, r2))
            max_r = max(max_r, r2)
        grid: dict[tuple[int, int], object] = {}
        for r_i, row in enumerate(ws.iter_rows(min_row=1, max_row=max_r, values_only=True), start=1):
            for c_i, val in enumerate(row, start=1):
                if val is not None:
                    grid[(r_i, c_i)] = val
        for rng, c1, r1, c2, r2 in parsed:
            out_lines.append(f"### `{rng}`")
            cols_hdr = " | ".join(get_column_letter(c) for c in range(c1, c2 + 1))
            out_lines.append(f"cols: {cols_hdr}")
            for r in range(r1, r2 + 1):
                vals = []
                for c in range(c1, c2 + 1):
                    v = grid.get((r, c), "")
                    s = str(v).replace("\n", " ").replace("|", "/")
                    if len(s) > 40:
                        s = s[:37] + "..."
                    vals.append(s)
                out_lines.append(f"r{r}: " + " | ".join(vals))
            out_lines.append("")
    wb.close()
    dest = ROOT / "analysis" / "05b_table_headers_detail.md"
    dest.write_text("\n".join(out_lines), encoding="utf-8")
    print(f"Wrote {dest} ({len(out_lines)} lines)")


if __name__ == "__main__":
    main()
