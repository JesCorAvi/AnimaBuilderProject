"""Auditoria final de paridad: verifica que el 100 % de los ítems en
docs/PARITY_MATRIX.md estén marcados [x] y enlazados a archivos de
implementación y test existentes (o marcados explícitamente como equivalentes N/A
para macros exclusivas de edición en Excel).
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MATRIX = ROOT / "docs" / "PARITY_MATRIX.md"

ROW_RE = re.compile(r"^\|\s*((?:MOD|VBA|TBL|CALC)-\d+)\s*\|\s*\[([ x])\]\s*([^|]*)\|(.*)\|\s*$")


def extract_backticks(text: str) -> list[str]:
    return [m.strip() for m in re.findall(r"`([^`]+)`", text)]


def main() -> int:
    if not MATRIX.exists():
        print("ERROR: docs/PARITY_MATRIX.md no existe.")
        return 1

    text = MATRIX.read_text(encoding="utf-8")
    total = 0
    done = 0
    errors: list[str] = []

    for lineno, line in enumerate(text.splitlines(), 1):
        m = ROW_RE.match(line)
        if not m:
            continue
        item_id, mark, status, rest = m.groups()
        total += 1
        if mark != "x":
            errors.append(f"L{lineno} {item_id}: NO marcado [x] (estado='{status.strip()}')")
            continue
        cols = [c.strip() for c in rest.split("|")]
        if len(cols) < 2:
            errors.append(f"L{lineno} {item_id}: columnas insuficientes")
            continue
        impl_col = cols[-2]
        test_col = cols[-1]
        if not impl_col or impl_col in ("—", "-"):
            errors.append(f"L{lineno} {item_id}: columna Implementación vacía")
        if not test_col or test_col in ("—", "-"):
            errors.append(f"L{lineno} {item_id}: columna Test vacía")

        # Verificar que las rutas de archivo referenciadas existen
        for col_name, col_val in (("impl", impl_col), ("test", test_col)):
            for ref in extract_backticks(col_val):
                clean = ref.split("#")[0].split(":")[0].strip()
                if "/" in clean or clean.endswith((".ts", ".tsx", ".json", ".py", ".md")):
                    if "*" in clean:
                        continue
                    candidate = ROOT / clean
                    if not candidate.exists():
                        errors.append(f"L{lineno} {item_id}: referencia {col_name} no encontrada -> {clean}")

        done += 1

    print(f"PARITY AUDIT: {done}/{total} ítems [x] verificados.")
    if total == 0:
        print("ERROR: No se encontraron filas MOD/VBA/TBL/CALC.")
        return 1
    if errors:
        print(f"ERRORES ({len(errors)}):")
        for e in errors[:40]:
            print("  -", e)
        return 1

    print("OK: 100 % de paridad verificada sin pendientes ni enlaces rotos.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
