"""Genera resúmenes legibles sin truncamiento de los volcados de Pasada 1."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DA = ROOT / "analysis" / "deep_audit"


def main() -> None:
    lines: list[str] = []

    # 1. COMMENTS
    cm = json.loads((DA / "04_comments_and_formula_alerts.json").read_text(encoding="utf-8"))
    lines.append("# === ALL COMMENTS (7) ===")
    for sh, items in cm["commentsBySheet"].items():
        for it in items:
            lines.append(f"[{sh}!{it['cell']}] ({it['author']}): {it['text']}")

    # 2. CONTROLS
    ct = json.loads((DA / "03_controls_and_widgets.json").read_text(encoding="utf-8"))
    lines.append("\n# === ALL VML CONTROLS & SHEET CONTROLS ===")
    for sh, data in ct["bySheet"].items():
        lines.append(f"## [{sh}] vml={len(data['vmlControls'])} ctrl={len(data['controls'])} drw={len(data['drawingButtons'])}")
        for v in data["vmlControls"]:
            lines.append(f"  VML {v['objectType']} id={v['id']} cap={v['caption']!r} link={v['linkedCell']} macro={v['macro']} range={v['range']} checked={v['checked']}")
        for c in data["controls"]:
            lines.append(f"  CTRL {c}")
        for b in data["drawingButtons"]:
            if b["macro"] or b["text"]:
                lines.append(f"  DRW {b['pos']} text={b['text']!r} macro={b['macro']}")
    lines.append("\n# === RAW CTRL PROPS (8) ===")
    for p in ct["rawCtrlProps"]:
        lines.append(f"  {p['file']}: {p['tag']} {p['attrib']}")
    lines.append("\n# === RAW ACTIVEX (18) ===")
    for a in ct["rawActiveX"]:
        lines.append(f"  {a['file']}: classid={a['classid']} attrib={a['attrib']}")

    # 3. CF FOR SHEETS THAT WERE TRUNCATED
    cf = json.loads((DA / "01_conditional_formatting.json").read_text(encoding="utf-8"))
    lines.append("\n# === DISTINCT CF PATTERNS (ALL SHEETS) ===")
    for sh, rules in cf["bySheet"].items():
        if sh in ("Grimorio de Vía", "Grimorio Psíquica", "Grimorio Magia", "Tablas"):
            continue
        seen: dict[tuple, tuple[str, list[str]]] = {}
        for r in rules:
            key = (
                r["type"],
                r["operator"],
                tuple(re.sub(r"\d+", "#", f) for f in r["formulas"]),
                str(r["dxf"].get("fontColor", "")),
                str(r["dxf"].get("fill_bgColor", "")),
                bool(r["dxf"].get("strike", False)),
            )
            if key not in seen:
                seen[key] = (r["sqref"], r["formulas"])
        lines.append(f"## [{sh}] total={len(rules)} unique={len(seen)}")
        for k, (sq, fs) in seen.items():
            lines.append(f"  {sq} | {k[0]} {k[1]} strike={k[5]} fc={k[3]} bg={k[4]} | {fs[:2]}")

    # 4. FORMULA ALERT MESSAGES (FILTERED FOR REAL WARNINGS/REQUIREMENTS/ERRORS)
    lines.append("\n# === DISTINCT ALERT FORMULA MESSAGES (USER SHEETS) ===")
    for sh, items in cm["alertFormulasBySheet"].items():
        if sh.startswith("Tablas") or sh in ("NamedRangesList", "Grimorio Magia"):
            continue
        msgs_seen: set[str] = set()
        sh_lines: list[str] = []
        for it in items:
            for msg in it["messages"]:
                if msg in msgs_seen or len(msg) < 6:
                    continue
                if any(kw in msg.lower() for kw in (
                    "exces", "falta", "requi", "necesit", "incomp", "opuest", "error", "máx", "max",
                    "mín", "min", "límite", "limite", "no pued", "no tien", "no dispon", "no es",
                    "no acces", "debes", "aviso", "alerta", "solo", "sólo", "imposib", "inválid",
                    "aprendido", "nivel:", "fuera", "menos", "más de", "sin ", "elig", "seleccion",
                    "ning", "don", "prohib", "ya ", "combin", "manten", "diferent", "repetid", "duplic"
                )):
                    msgs_seen.add(msg)
                    sh_lines.append(f"  {it['cell']}: {msg!r}  <= {it['formula'][:160]}")
        if sh_lines:
            lines.append(f"## [{sh}] ({len(sh_lines)} msgs)")
            lines.extend(sh_lines[:60])

    out = DA / "_pass1_readable_digest.txt"
    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {len(lines)} lines to {out}")


if __name__ == "__main__":
    main()
