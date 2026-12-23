"""
Construye `src/data/prerequisites_rules.json` de forma 100 % determinista a partir de
`analysis/deep_audit/05_prerequisites_catalog.json` y `06_exact_prereq_formulas.json`.
No altera ningún valor numérico existente en `src/data/`.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DA = ROOT / "analysis" / "deep_audit"
OUT = ROOT / "src" / "data" / "prerequisites_rules.json"

# Nombres canónicos de habilidades Ki referenciados sin espacios en fórmulas del Excel
KI_NAME_MAP = {
    "UsodelKi": "Uso del Ki",
    "ControldelKi": "Control del Ki",
    "DeteccióndelKi": "Detección del Ki",
    "Erudición": "Erudición",
    "Extrusióndepresencia": "Extrusión de presencia",
    "Extensióndelauraalarma": "Extensión del aura al arma",
    "Usodelaenergíanecesaria": "Uso de la energía necesaria",
    "Inhumanidad": "Inhumanidad",
    "Zen": "Zen",
    "MultdeCuerpos": "Mult. de cuerpos",
    "MovimientodeMasas": "Mov. de masas",
    "OcultacióndelKi": "Ocultación del Ki",
}

SKILL_NAME_MAP = {
    "T.Manos_final": "T. Manos",
    "P.Fuerza_final": "P. Fuerza",
    "Baile_final": "Baile",
    "Atletismo_final": "Atletismo",
    "Acrobacias_final": "Acrobacias",
    "Estilo_final": "Estilo",
    "Advertir_final": "Advertir",
    "Medicina_final": "Medicina",
    "Música_final": "Música",
}


def parse_prereq_formula(
    formula: str,
    am_by_row: dict[int, str],
    ars_by_row: dict[int, str],
    row_num: int,
    kind: str,
) -> dict[str, Any]:
    req: dict[str, Any] = {
        "minStats": {},
        "minSkills": {},
        "minHA": None,
        "minHD": None,
        "minTurnoSinArmas": None,
        "requiredKi": [],
        "requiredArtsAny": [],
        "requiredArsMagnus": [],
        "requiredStyleTable": None,
        "requiredWeaponTable": None,
        "requiresAnyAdvancedMA": False,
        "requiresKnownHeavyWeapon": False,
        "requiresMedicineSpecAnatomiaAlt": None,
        "requiresOtherFlag": None,
        "rawFormula": formula,
    }
    if not formula or formula.strip() in ("-", ""):
        return req

    # Stats: AGI<10, DES<11, PER<10, POD<11, VOL<10
    for st in ("AGI", "CON", "DES", "FUE", "INT", "PER", "POD", "VOL"):
        m = re.search(rf"\b{st}<(\d+)", formula)
        if m:
            req["minStats"][st] = int(m.group(1))

    # Secondary skills: T.Manos_final<40, Medicina_final<100, etc.
    for sk_tok, sk_name in SKILL_NAME_MAP.items():
        m = re.search(re.escape(sk_tok) + r"<(\d+)", formula)
        if m:
            req["minSkills"][sk_name] = int(m.group(1))
        m2 = re.search(re.escape(sk_tok) + r">=(\d+)", formula)
        if m2 and sk_name != "Medicina":
            req["minSkills"][sk_name] = int(m2.group(1))

    if 'Medicina_final>=100,AND(PDs!I152="Anatomía",Medicina_final>=60)' in formula:
        req["minSkills"]["Medicina"] = 100
        req["requiresMedicineSpecAnatomiaAlt"] = 60
    elif 'Medicina_final>=120,AND(PDs!I152="Anatomía",Medicina_final>=80)' in formula:
        req["minSkills"]["Medicina"] = 120
        req["requiresMedicineSpecAnatomiaAlt"] = 80

    # HA / HD
    for m in re.finditer(r"MAX\(HA_final,HA_SinArmas\)<(\d+)|HA_final<(\d+)|AA\d+<(\d+)", formula):
        val = int(m.group(1) or m.group(2) or m.group(3))
        req["minHA"] = max(req["minHA"] or 0, val)
    for m in re.finditer(r"MAX\((?:AB|AC)\d+,(?:AB|AC)\d+\)<(\d+)|MAX\(HD_final,HD_SinArmas\)<(\d+)|HD_final<(\d+)|(?:AB|AC)\d+<(\d+)", formula):
        val = int(m.group(1) or m.group(2) or m.group(3) or m.group(4))
        req["minHD"] = max(req["minHD"] or 0, val)

    # Turno sin armas (Xing Quan)
    m_turno = re.search(r"Turno_SinArmas_final.*?<(\d+)", formula)
    if m_turno:
        req["minTurnoSinArmas"] = int(m_turno.group(1))

    # Ki abilities: NOT(UsodelKi) etc.
    for tok, ki_name in KI_NAME_MAP.items():
        if re.search(r"NOT\(" + re.escape(tok) + r"\)", formula):
            if ki_name not in req["requiredKi"]:
                req["requiredKi"].append(ki_name)

    # Martial Arts previous degrees: $Y$873 -> name of row 873
    y_refs = [int(x) for x in re.findall(r"\$Y\$(\d+)", formula)]
    if "Tablas!$Y$852+Tablas!$Y$855" in formula:
        req["requiresAnyAdvancedMA"] = True
    elif y_refs:
        names = [am_by_row[r] for r in y_refs if r in am_by_row]
        if names:
            req["requiredArtsAny"] = names

    # Implicit Base -> Avanzado -> Supremo progression for Martial Arts
    if kind == "am" and row_num in am_by_row:
        nm = am_by_row[row_num]
        if nm.endswith("(Avanzado)"):
            base_nm = nm.replace("(Avanzado)", "(Base)")
            if base_nm in am_by_row.values() and base_nm not in req["requiredArtsAny"]:
                req["requiredArtsAny"] = [base_nm]
        elif nm.endswith("(Supremo)"):
            adv_nm = nm.replace("(Supremo)", "(Avanzado)")
            if adv_nm in am_by_row.values() and adv_nm not in req["requiredArtsAny"]:
                req["requiredArtsAny"] = [adv_nm]

    # Ars Magnus previous (Magister)
    for m_h in re.finditer(r"H(\d+)=0", formula):
        ar_r = int(m_h.group(1))
        if ar_r in ars_by_row:
            req["requiredArsMagnus"].append(ars_by_row[ar_r])

    # Style table (Yuuse Batojutsu -> Batto jutsu / Iai jutsu)
    if "Tablas!$R$947" in formula:
        req["requiredStyleTable"] = "Batto jutsu / Iai jutsu"

    # Weapon table (Sagittarius -> Lanzamiento)
    if '"Lanzamiento"' in formula:
        req["requiredWeaponTable"] = "Lanzamiento"

    # Taurus: requires known enormous weapon (Mazo de guerra / Espada bastarda / Mandoble etc.)
    if "L664=\"Conocida\"" in formula:
        req["requiresKnownHeavyWeapon"] = True

    # Special flags (blood/transformation prereqs in Tablas!$P$248..261)
    if "$P$252=0" in formula:
        req["requiresOtherFlag"] = "Sangre de los Caídos / Haima"
    elif "$P$248+$P$249+$P$250" in formula or "Tablas!$P$248" in formula:
        req["requiresOtherFlag"] = "Transformación / Eliodón (Sangre o Poder)"
    elif "$P$261=0" in formula:
        req["requiresOtherFlag"] = "Sello del Dragón (mín. 1 sello)"

    return req


def main() -> int:
    c5 = json.loads((DA / "05_prerequisites_catalog.json").read_text(encoding="utf-8"))
    c6 = json.loads((DA / "06_exact_prereq_formulas.json").read_text(encoding="utf-8"))

    am_by_row = {int(a["row"]): a["nombre"] for a in c6["artesMarcialesExact"]}
    ars_by_row = {int(a["row"]): a["nombre"] for a in c6["arsMagnusExact"]}

    artes_prereqs = {
        a["nombre"]: parse_prereq_formula(a["req_Z"], am_by_row, ars_by_row, int(a["row"]), "am")
        for a in c6["artesMarcialesExact"]
    }
    ars_prereqs = {
        a["nombre"]: parse_prereq_formula(a["req_I"], am_by_row, ars_by_row, int(a["row"]), "ars")
        for a in c6["arsMagnusExact"]
    }

    # Exact Ki parent tree parsed from indentation in Ki!K10:O64
    ki_parents: dict[str, list[str]] = {
        "Uso del Ki": [],
        "Control del Ki": ["Uso del Ki"],
        "Detección del Ki": ["Control del Ki"],
        "Erudición": ["Detección del Ki"],
        "Aura de combate": ["Control del Ki"],
        "Dominio físico": ["Control del Ki"],
        "Cambio físico": ["Dominio físico"],
        "Cambio superior": ["Cambio físico"],
        "Mult. de cuerpos": ["Dominio físico"],
        "Mult. mayor": ["Mult. de cuerpos"],
        "Mult. arcana": ["Mult. mayor"],
        "Magnitud": ["Mult. de cuerpos"],
        "Mag. arcana": ["Magnitud"],
        "Control de la edad": ["Dominio físico"],
        "Imitación de técnicas": ["Control del Ki"],
        "Forzar técnicas": ["Control del Ki"],
        "Eliminación de peso": ["Uso del Ki"],
        "Levitación": ["Eliminación de peso"],
        "Movimiento de objetos": ["Levitación"],
        "Mov. de masas": ["Movimiento de objetos"],
        "Vuelo": ["Levitación"],
        "Extrusión de presencia": ["Uso del Ki"],
        "Armadura de energía": ["Extrusión de presencia"],
        "Armadura mayor": ["Armadura de energía"],
        "Arm. arcana": ["Armadura mayor"],
        "Extensión del aura al arma": ["Extrusión de presencia"],
        "Ataque elemental": ["Extensión del aura al arma"],
        "Daño incrementado": ["Extensión del aura al arma"],
        "Alcance incrementado": ["Extensión del aura al arma"],
        "Velocidad incrementada": ["Extensión del aura al arma"],
        "Destrucción por Ki": ["Extrusión de presencia"],
        "Absorción de energía": ["Extrusión de presencia"],
        "Escudo físico": ["Extrusión de presencia"],
        "Transmisión del Ki": ["Uso del Ki"],
        "Curación por Ki": ["Transmisión del Ki"],
        "Curación superior": ["Curación por Ki"],
        "Estabilizar": ["Curación por Ki"],
        "Sacrificio vital": ["Transmisión del Ki"],
        "Uso de la energía necesaria": ["Uso del Ki"],
        "Ocultación del Ki": ["Uso de la energía necesaria"],
        "Aura de ocultación": ["Ocultación del Ki"],
        "Falsa muerte": ["Ocultación del Ki"],
        "Eliminación de necesidades": ["Uso de la energía necesaria"],
        "Inmunidad elem. FUE": ["Eliminación de necesidades"],
        "Inmunidad elem. FRI": ["Eliminación de necesidades"],
        "Inmunidad elem. ELE": ["Eliminación de necesidades"],
        "Eliminación de penalizadores": ["Uso de la energía necesaria"],
        "Recuperación": ["Eliminación de penalizadores"],
        "Restituir a otros": ["Eliminación de penalizadores"],
        "Aumento de características": ["Uso de la energía necesaria"],
        "Incremento superior": ["Aumento de características"],
        "Técnicas de combate improvisadas": ["Uso del Ki"],
        "Inhumanidad": ["Uso del Ki"],
        "Zen": ["Inhumanidad"],
    }

    # Exact Nemesis parent tree (Ki!C43:G64)
    nem_parents: dict[str, list[str]] = {
        "Uso del Némesis": [],
        "Armadura de vacío": ["Uso del Némesis"],
        "Noht": ["Armadura de vacío"],
        "Anulación de Ki": ["Uso del Némesis"],
        "Anulación de Ki mayor": ["Anulación de Ki"],
        "Anulación de Magia": ["Uso del Némesis"],
        "Anulación de Magia mayor": ["Anulación de Magia"],
        "Anulación de Matrices": ["Uso del Némesis"],
        "Anulación de Matrices mayor": ["Anulación de Matrices"],
        "Anulación de Lazos": ["Uso del Némesis"],
        "Extrusión de Vacío": ["Uso del Némesis"],
        "Forma de Vacío": ["Extrusión de Vacío"],
        "Cuerpo de Vacío": ["Uso del Némesis"],
        "Sin necesidades": ["Cuerpo de Vacío"],
        "Movimiento de Vacío": ["Cuerpo de Vacío"],
        "Esencia de Vacío": ["Cuerpo de Vacío"],
        "Uno con la nada": ["Esencia de Vacío"],
        "Aura de Vacío": ["Uso del Némesis"],
        "Indetección": ["Uso del Némesis"],
        "Inhumanidad": ["Uso del Némesis"],
        "Zen": ["Inhumanidad"],
    }

    # Exact Sub-vías forbidden parent Vías from Tablas!1119:1132
    subvia_forbidden = {
        "Caos": ["Nigromancia", "Ilusión", "Esencia", "Fuego", "Tierra", "Agua"],
        "Conocimiento": ["Destrucción", "Tierra", "Fuego", "Ilusión"],
        "Guerra": ["Esencia", "Aire", "Luz", "Agua", "Ilusión", "Creación"],
        "Literae": ["Nigromancia", "Destrucción", "Esencia", "Fuego", "Aire", "Tierra"],
        "Muerte": ["Creación", "Luz", "Esencia", "Tierra", "Agua", "Aire", "Ilusión"],
        "Musical": ["Destrucción", "Fuego", "Tierra", "Nigromancia"],
        "Nobleza": ["Creación", "Destrucción", "Esencia", "Fuego", "Nigromancia"],
        "Paz": ["Destrucción", "Oscuridad", "Fuego", "Nigromancia", "Ilusión"],
        "Pecado": ["Luz", "Esencia", "Ilusión", "Tierra", "Agua"],
        "Sangre": ["Luz", "Ilusión", "Fuego", "Aire", "Tierra"],
        "Sueños": ["Creación", "Destrucción", "Agua", "Tierra", "Fuego"],
        "Tiempo": ["Nigromancia", "Agua", "Tierra", "Fuego", "Aire", "Esencia", "Ilusión"],
        "Umbral": ["Luz", "Esencia", "Agua", "Creación", "Destrucción"],
        "Vacío": ["Luz", "Creación", "Tierra", "Fuego", "Esencia", "Ilusión"],
    }

    # Exact Supernatural campaign levels from Tablas!S9:X12
    supernatural_levels = {
        "No aplicar": {"maxNivelVia": None, "pctNivelMagia": None, "accesoCM": None, "maxInvocaciones": None},
        "Bajo": {"maxNivelVia": 0, "pctNivelMagia": 0, "accesoCM": 0.25, "maxInvocaciones": 0},
        "Medio": {"maxNivelVia": 10, "pctNivelMagia": 0.1, "accesoCM": 0.5, "maxInvocaciones": 1},
        "Alto": {"maxNivelVia": 20, "pctNivelMagia": 0.25, "accesoCM": 1.0, "maxInvocaciones": 1},
    }

    # Exact Mental Pattern oppositions from Tablas!1210:1216
    mental_pattern_opposites = {
        "Introversión": "Extroversión",
        "Extroversión": "Introversión",
        "Psicopatía": "Compasión",
        "Compasión": "Psicopatía",
        "Cobardía": "Valentía",
        "Valentía": "Cobardía",
    }

    # Mutual advantage/disadvantage incompatibilities (Core / Arcana / Dominus Exxet + Principal!C51:F53)
    incompatibilities = [
        {"a": "Don", "b": "Nulo", "reason": "No puedes poseer el Don y ser Nulo sobrenatural."},
        {"a": "Don", "b": "Incapacidad mágica", "reason": "Incapacidad mágica es incompatible con el Don."},
        {"a": "Difícil de matar", "b": "Enfermizo", "reason": "No se puede combinar Difícil de matar con Enfermizo."},
        {"a": "Difícil de matar", "b": "Endeble", "reason": "Difícil de matar y Endeble son incompatibles."},
        {"a": "Reflejos rápidos", "b": "Reacción lenta", "reason": "Reflejos rápidos es incompatible con Reacción lenta."},
        {"a": "Infatigable", "b": "Exhausto", "reason": "Infatigable es incompatible con Exhausto."},
        {"a": "Afortunado", "b": "Desafortunado", "reason": "No puedes ser Afortunado y Desafortunado a la vez."},
        {"a": "Salud de hierro", "b": "Susceptibilidad a los venenos", "reason": "Salud de hierro contradice la susceptibilidad."},
        {"a": "Atractivo", "b": "Feo", "reason": "Atractivo y Feo son mutuamente excluyentes."},
        {"a": "Recuperación de Ki", "b": "Sin regeneración de Ki", "reason": "Recuperación y falta de regeneración de Ki son incompatibles."},
        {"a": "Rec. superior de magia", "b": "Lenta recuperación de magia", "reason": "Recuperación superior y lenta de magia son incompatibles."},
        {"a": "Rec. superior de magia", "b": "Magia estanca", "reason": "Magia estanca impide recuperar Zeón."},
        {"a": "Recuperación de CVs", "b": "Lenta recuperación psíquica", "reason": "Recuperación de CVs y lenta recuperación psíquica son incompatibles."},
        {"a": "Acumulación plena", "b": "Incapacidad de Ki", "reason": "Acumulación plena exige acceso al Ki."},
    ]

    # Exclusive caster classes for Arma exclusiva (Principal!C51:F53)
    arma_exclusiva_banned_classes = ["Hechicero", "Conjurador", "Mentalista", "Hechicero Mentalista"]

    payload = {
        "artesMarciales": artes_prereqs,
        "arsMagnus": ars_prereqs,
        "kiParents": ki_parents,
        "nemesisParents": nem_parents,
        "subviaForbiddenParents": subvia_forbidden,
        "supernaturalLevels": supernatural_levels,
        "mentalPatternOpposites": mental_pattern_opposites,
        "advantageIncompatibilities": incompatibilities,
        "armaExclusivaBannedClasses": arma_exclusiva_banned_classes,
    }

    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")
    print(f"  AM={len(artes_prereqs)}, Ars={len(ars_prereqs)}, Ki={len(ki_parents)}, Nem={len(nem_parents)}, Subvias={len(subvia_forbidden)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
