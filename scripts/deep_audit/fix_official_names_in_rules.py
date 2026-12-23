import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
adv_list = json.loads((ROOT / "src/data/advantages.json").read_text(encoding="utf-8"))["ventajasYDesventajas"]
adv_names = {x["nombre"] for x in adv_list}

print("Check curacion/inm/venen/don:")
for kw in ("curación", "inmun", "bloqueo", "magia", "don"):
    print(f"  {kw}:", [n for n in sorted(adv_names) if kw in n.lower()][:12])

pr_path = ROOT / "src/data/prerequisites_rules.json"
pr = json.loads(pr_path.read_text(encoding="utf-8"))

# Replace incompatibility pairs strictly with verified official names from advantages.json
pairs = [
    ("Difícil de matar", "Salud enfermiza", "No se puede combinar Difícil de matar con Salud enfermiza."),
    ("Difícil de matar", "Endeble", "Difícil de matar y Endeble son incompatibles."),
    ("Reflejos rápidos", "Reacción lenta", "Reflejos rápidos es incompatible con Reacción lenta."),
    ("Infatigable", "Exhausto", "Infatigable es incompatible con Exhausto."),
    ("Afortunado", "Desafortunado", "No puedes ser Afortunado y Desafortunado a la vez."),
    ("Buena suerte", "Mala suerte", "No puedes tener Buena suerte y Mala suerte a la vez."),
    ("Rec. superior de magia", "Lenta recuperación de magia", "Recuperación superior y lenta de magia son incompatibles."),
    ("Rec. superior de magia", "Magia estanca", "Magia estanca impide recuperar Zeón."),
    ("Don", "Don incompleto", "Poseer el Don completo es incompatible con Don incompleto."),
]
adv_bases = {n.split(" (")[0] for n in adv_names}
verified_pairs = []
for a, b, reason in pairs:
    assert (a in adv_names or a in adv_bases), f"Missing A: {a}"
    assert (b in adv_names or b in adv_bases), f"Missing B: {b}"
    verified_pairs.append({"a": a, "b": b, "reason": reason})

# Add verified pairs only if both exist in advantages.json (check optional extra pairs)
for a, b, reason in [
    ("Resistencia física excepcional", "Salud enfermiza", "Resistencia física excepcional y Salud enfermiza son incompatibles."),
    ("Sentidos agudos", "Ceguera", "Sentidos agudos contradice Ceguera."),
    ("Sentidos agudos", "Sordera", "Sentidos agudos contradice Sordera."),
    ("Sentido del equilibrio", "Torpeza", "Sentido del equilibrio y Torpeza son incompatibles."),
    ("Acceso libre a dis. psiquicas", "Acceso a 1 disciplina psiquica", "Ya tienes acceso libre a disciplinas psíquicas."),
    ("Lenta curación", "Curación rápida", "Lenta curación y Curación rápida son incompatibles."),
]:
    if (a in adv_names or a in adv_bases) and (b in adv_names or b in adv_bases):
        verified_pairs.append({"a": a, "b": b, "reason": reason})

pr["advantageIncompatibilities"] = verified_pairs

# Also verify ALL ki_techniques names (keep Inhumanidad/Zen in case imported/checked directly)
pr_path.write_text(json.dumps(pr, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Updated {pr_path}: {len(verified_pairs)} verified incompatibility pairs")
for vp in verified_pairs:
    print(f"  {vp['a']} <-> {vp['b']}")
