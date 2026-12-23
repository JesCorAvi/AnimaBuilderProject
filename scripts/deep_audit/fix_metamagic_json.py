"""
Regenera src/data/metamagic.json con valores 100% exactos extraídos de las 68 celdas de entrada
referenciadas por `Metamagia!T37` en `./referencia/Ficha Anima v8.7.0.xlsm`.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
OUT = ROOT / "src" / "data" / "metamagic.json"

def main() -> int:
    wb = openpyxl.load_workbook(XLSM, data_only=False)
    wbv = openpyxl.load_workbook(XLSM, data_only=True)
    ws = wb["Metamagia"]
    wsv = wbv["Metamagia"]

    t37 = ws["T37"].value
    coords = re.findall(r"[A-Z]+\d+", t37)
    rows = []
    for coord in coords:
        col_str = re.match(r"[A-Z]+", coord).group()
        row = int(re.search(r"\d+", coord).group())
        c = openpyxl.utils.column_index_from_string(col_str)
        name = str(wsv.cell(row - 3, c - 1).value or "").strip()
        req_raw = wsv.cell(row, c - 1).value
        req_num = None
        if isinstance(req_raw, str) and "Nv" in req_raw:
            m = re.search(r"\d+", req_raw)
            if m:
                req_num = int(m.group())
        cost_val = wsv.cell(row, c + 1).value
        cost = int(cost_val) if cost_val is not None else 0
        rows.append({
            "fila": row - 3,
            "col": c - 1,
            "nombre": name,
            "costeNivel": cost,
            "nivelArquetipo": req_num,
        })

    rows.sort(key=lambda x: (x["fila"], x["col"]))
    assert len(rows) == 68, f"Expected 68 Metamagia nodes, got {len(rows)}"
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {OUT}: {len(rows)} nodes")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
