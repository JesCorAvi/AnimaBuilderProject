"""Fase C — Auditoría exhaustiva de calidad de textos enriquecidos en src/data/*.json."""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "src" / "data"
OUT_REPORT = ROOT / "analysis" / "pdf_text_quality_audit.json"

BLEED_PATTERNS = [
    re.compile(r"\bANIMA\s*:\s*BEYOND\s+FANTASY\b", re.I),
    re.compile(r"\bCAP[IÍ]TULO\s+\d+\b", re.I),
    re.compile(r"\bDOMINUS\s+EXXET\b", re.I),
    re.compile(r"\bARCANA\s+EXXET\b", re.I),
    re.compile(r"\bPROMETHEUS\s+EXXET\b", re.I),
    re.compile(r"\bCORE\s+EXXET\b", re.I),
    re.compile(r"\ufffd"),
    re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]"),
]


def walk_items(obj: Any, path: str = "") -> list[tuple[str, str, dict[str, Any]]]:
    found: list[tuple[str, str, dict[str, Any]]] = []
    if isinstance(obj, dict):
        if "descripcionPdf" in obj and ("nombre" in obj or "tipo" in obj):
            name = str(obj.get("nombre") or obj.get("tipo") or "")
            found.append((path, name, obj))
        for k, v in obj.items():
            found.extend(walk_items(v, f"{path}.{k}" if path else k))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            found.extend(walk_items(item, f"{path}[{i}]"))
    return found


def main() -> int:
    report: dict[str, Any] = {"files": {}, "summary": {}}
    total_checked = 0
    total_issues = 0

    for fp in sorted(DATA_DIR.glob("*.json")):
        if fp.name.startswith("_"):
            continue
        data = json.loads(fp.read_text(encoding="utf-8"))
        items = walk_items(data)
        if not items:
            continue

        desc_counts = Counter(
            str(it.get("descripcionPdf", "")).strip()[:180]
            for _, _, it in items
            if str(it.get("descripcionPdf", "")).strip()
        )
        file_issues: list[dict[str, Any]] = []
        missing = 0
        too_short = 0
        bleed = 0
        duplicates = 0
        truncated = 0

        for path, name, it in items:
            total_checked += 1
            desc = str(it.get("descripcionPdf") or "").strip()
            if not desc:
                missing += 1
                continue
            if len(desc) < 25:
                too_short += 1
                file_issues.append({"nombre": name, "path": path, "issue": "too_short", "sample": desc})
            if desc.endswith(("...", "-", "—")) and len(desc) > 200:
                truncated += 1
            for pat in BLEED_PATTERNS:
                if pat.search(desc):
                    bleed += 1
                    file_issues.append({"nombre": name, "path": path, "issue": f"bleed:{pat.pattern}", "sample": desc[:140]})
                    break
            key = desc[:180]
            if desc_counts[key] > 1 and len(key) >= 60:
                duplicates += 1
                file_issues.append({"nombre": name, "path": path, "issue": f"duplicate_x{desc_counts[key]}", "sample": desc[:120]})

        total_issues += len(file_issues)
        report["files"][fp.name] = {
            "total_items": len(items),
            "with_pdf_desc": len(items) - missing,
            "missing_pdf_desc": missing,
            "too_short": too_short,
            "bleed_headers_or_corrupt": bleed,
            "duplicates": duplicates,
            "truncated_long": truncated,
            "issues_sample": file_issues[:40],
        }
        print(
            f"{fp.name:25s} total={len(items):3d} pdf={len(items)-missing:3d} "
            f"short={too_short:2d} bleed={bleed:2d} dup={duplicates:2d} trunc={truncated:2d}"
        )

    report["summary"] = {"total_checked": total_checked, "total_issues": total_issues}
    OUT_REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved report to {OUT_REPORT} (total_issues={total_issues})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
