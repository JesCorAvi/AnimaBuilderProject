import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DA = ROOT / "analysis" / "deep_audit"
cm = json.loads((DA / "04_comments_and_formula_alerts.json").read_text(encoding="utf-8"))

targets = {
    ("Místicos", "N27"),
    ("Místicos", "C29"),
    ("PDs", "V86"),
    ("PDs", "V59"),
    ("PDs", "V78"),
    ("PDs", "V81"),
    ("PDs", "T194"),
    ("PDs", "Z29"),
    ("PDs", "V104"),
    ("PDs", "V120"),
    ("PDs", "AA181"),
    ("Principal", "AD24"),
    ("Principal", "AT33"),
    ("Principal", "AT32"),
    ("Principal", "N14"),
    ("Ki", "C31"),
    ("Personalización", "I51"),
    ("Personalización", "I16"),
    ("Combate", "F33"),
    ("Combate", "D56"),
}

for sh, arr in cm["alertFormulasBySheet"].items():
    items = arr if isinstance(arr, list) else arr.get("items", arr.get("alerts", []))
    for it in items:
        cell = it.get("cell", it.get("ref", ""))
        if (sh, cell) in targets:
            print(f"=== {sh}!{cell} ===")
            print(it.get("formula", ""))
