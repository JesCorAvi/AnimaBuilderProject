"""
Fase 2 — Genera docs/PARITY_MATRIX.md exclusivamente a partir de ./analysis/.
Cada hoja, macro VBA, tabla interna y módulo de cálculo recibe un ID único
(MOD-XX, VBA-XX, TBL-XX, CALC-XX) con estado inicial `[ ] Pendiente`.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
A = ROOT / "analysis"
OUT = ROOT / "docs" / "PARITY_MATRIX.md"


def main() -> None:
    s_inv = json.loads((A / "01_sheets_inventory.json").read_text(encoding="utf-8"))
    v_idx = json.loads((A / "02_vba_macros" / "macros_index.json").read_text(encoding="utf-8"))
    f_gr = json.loads((A / "04_formulas_and_graph.json").read_text(encoding="utf-8"))
    t_inv = json.loads((A / "05_data_tables_inventory.json").read_text(encoding="utf-8"))

    formula_by_sheet = {sh["sheet"]: sh for sh in f_gr["sheets"]}

    # Build lookup of named ranges row counts
    nr_rows: dict[str, str] = {}
    for c in t_inv["named_ranges_catalog"]:
        key = c["name"]
        if key not in nr_rows or (c["non_empty_rows"] or 0) > 0:
            nr_rows[key] = f"{c['sheet']}!{c['coord']} ({c['non_empty_rows']} filas, {c['col_count']} cols)"

    lines: list[str] = [
        "# PARITY_MATRIX.md — Contrato de Paridad con `Ficha Anima v8.7.0.xlsm`",
        "",
        "Generado automáticamente desde `./analysis/` (no editar IDs manualmente).",
        "Verificado programáticamente en Fase 6 por `scripts/verify_parity_complete.py`.",
        "",
        f"- **Fuente:** `{s_inv['source_file']}` (SHA-256: `{s_inv['source_sha256'][:16]}...`)",
        f"- **Hojas:** {s_inv['sheets_count']} ({s_inv['visible_sheets_count']} visibles, {s_inv['hidden_sheets_count']} ocultas)",
        f"- **Fórmulas totales:** {f_gr['total_formulas']:,} ({f_gr['total_unique_patterns_global']:,} patrones R1C1 únicos)",
        f"- **Módulos VBA:** {v_idx['modules_count']} ({v_idx['total_procedures']} procedimientos, {v_idx['total_vba_lines']} líneas)",
        f"- **Bloques de tablas detectados:** {t_inv['total_blocks_detected']} | **Rangos con nombre:** {t_inv['named_ranges_catalog_count']}",
        "",
        "---",
        "",
        "## 1. Hojas y Módulos del Libro (`MOD-XX`)",
        "",
        "| ID | Estado | Hoja | Visibilidad | Fórmulas | Patrones | Implementación / Equivalente | Test |",
        "|---|---|---|---|---:|---:|---|---|",
    ]

    for idx, sh in enumerate(s_inv["sheets"], start=1):
        mod_id = f"MOD-{idx:02d}"
        fs = formula_by_sheet.get(sh["name"], {})
        lines.append(
            f"| {mod_id} | [ ] Pendiente | `{sh['name']}` | `{sh['state']}` | "
            f"{sh['formula_cells_raw_xml']:,} | {fs.get('unique_patterns_count', 0):,} | — | — |"
        )

    lines.extend([
        "",
        "---",
        "",
        "## 2. Macros y Procedimientos VBA (`VBA-XX`)",
        "",
        "| ID | Estado | Módulo | Procedimiento | Tipo | Líneas | Trigger UI / Acción | Implementación / Equivalente | Test |",
        "|---|---|---|---|---|---:|---|---|---|",
    ])

    for idx, p in enumerate(v_idx["procedures"], start=1):
        vba_id = f"VBA-{idx:02d}"
        trigs = ", ".join(f"{t['sheet']}:{t['text'] or t['control_name']}" for t in p.get("triggered_by", []))
        trigs = trigs.replace("\r", " ").replace("\n", " ").strip() or ("Evento" if p["is_event"] else "Macro interna")
        lines.append(
            f"| {vba_id} | [ ] Pendiente | `{p['module']}` | `{p['name']}` | `{p['kind']}` | "
            f"{p['line_count']} | {trigs} | — | — |"
        )

    lines.extend([
        "",
        "---",
        "",
        "## 3. Tablas y Catálogos Internos (`TBL-XX`)",
        "",
        "Cada tabla extraída a `src/data/` debe coincidir exactamente con el origen y conteo de filas de `./analysis/05_data_tables_inventory.json`.",
        "",
        "| ID | Estado | Catálogo / Tabla | Origen en Excel (Rango / Filas) | Archivo `src/data/` | Test |",
        "|---|---|---|---|---|---|",
    ])

    canonical_tables = [
        ("Tabla de Bonos de Características", "Tabla_BonoStats"),
        ("Tabla de Fuerza (carga/daño)", "Tabla_Fuerza"),
        ("Tabla de Alcance por Fuerza", "Tabla_AlcanceFUE"),
        ("Tabla de Acumulaciones de Ki", "Tabla_Acum"),
        ("Tabla de Regeneración", "Tabla_Regen"),
        ("Tabla de Tipo de Movimiento", "Tabla_TipoMovimiento"),
        ("Tabla de Valores Base", "Tabla_ValoresBase"),
        ("Tabla de Número de Acciones", "Tabla_NumAcciones"),
        ("Tabla de Límites de Secundarias", "Tabla_LímiteSecundarias"),
        ("Tabla de Dificultades", "Tabla_Dificultades"),
        ("Tabla de Gnosis", "Tabla_Gnosis"),
        ("Tabla de Cordura", "Tabla_Cordura"),
        ("Tabla de Fama", "Tabla_Fama"),
        ("Tabla de Idiomas", "Tabla_Idiomas"),
        ("Tabla de Creación de Seres", "Tabla_CreaciónSeres"),
        ("Tabla de Experiencia Total (Niveles 0-20+)", "Tabla_ExpTotal"),
        ("Tabla de Experiencia Necesaria", "Tabla_ExpNecesaria"),
        ("Géneros, Etnias, Clases Sociales, Regiones, Lenguas", "Regiones"),
        ("Razas y Nephilims", "Tabla_Razas"),
        ("Raíces Culturales", "Tabla_RaicesCulturales"),
        ("Categorías y Costes/Bonos Base", "Tabla_Categorías"),
        ("Bonos Base por Categoría", "Bonos_Cat_Base"),
        ("Bonos Base por Raza", "Bonos_Raza_Base"),
        ("Habilidades Secundarias (Oficiales + Extra)", "Habilidades_Secundarias"),
        ("Legados de Sangre", "Tabla_LegadosSangre"),
        ("Ventajas y Desventajas (Comunes, Don, Psi, Trasfondo, Desv.)", "Tabla_Ventajas"),
        ("Armaduras", "Tabla_Armaduras"),
        ("Yelmos", "Tabla_Yelmos"),
        ("Armas y Escudos", "Tabla_ArmasyEscudos"),
        ("Municiones", "Tabla_Municiones"),
        ("Penalizador Arma Distinta", "Tabla_ArmaDistinta"),
        ("Tablas de Armas y Arquetipos", "Tabla_ArmasArquetípicas"),
        ("Tipologías de Armas", "Tabla_Tipologías"),
        ("Armas Enormes y Calidades", "Tabla_ArmasEnormes"),
        ("Cualidades y Características Géminis", "Tabla_CaracterísticasGéminis"),
        ("Equipo de Artes Marciales", "Tabla_EquipoArtesMarciales"),
        ("Artes Marciales (Básicas/Avanzadas/Bonos)", "Tabla_ArtesMarciales"),
        ("Tablas de Armas de Artes Marciales", "Tabla_AM_Armas"),
        ("Tablas de Estilo de Combate", "Tabla_Tabla_Estilos"),
        ("Ars Magnus", "Tabla_ArsMagnus"),
        ("Tablas Sobrenaturales (Místicas/Psíquicas)", "Tabla_TablasSobrenat"),
        ("Catálogo Completo de Conjuros (`Tablas Magia`)", "Tabla_Conjuros"),
        ("Vías de Magia y Opuestas", "Tabla_VíasOpuestas"),
        ("Subvías: Vías Permitidas / Prohibidas", "Tabla_Subvías_VíasPermitidas"),
        ("Nivel de Magia y Límites", "Tabla_NivelMagia"),
        ("Número de Conjuros Libre Acceso", "Tabla_NumeroConjurosLA"),
        ("Magia Innata, Coste Conjuros, Desequilibrio Elemental", "Tabla_MagiaInnata"),
        ("Teoremas de Magia y Magia Natural", "Tabla_MagiaNatural_DifBase"),
        ("Especializaciones de Conjurador e Invocaciones", "Invocaciones"),
        ("Disciplinas Psíquicas", "Tabla_DisciplinasPsi"),
        ("Poderes Psíquicos (`Tablas psiquica`)", "Tabla_PoderesPsi"),
        ("Potencial Psíquico y Potencial por CV", "Tabla_PotPsi"),
        ("Patrones Mentales", "Tabla_PatronesM"),
        ("Habilidades Esenciales (Criaturas)", "Tabla_HabEsenciales"),
        ("Poderes de Criatura y Listas", "Tabla_PodCriatura"),
        ("Elan (14 Deidades + Personalizado)", "Tabla_Elan"),
        ("Modificadores de Elan", "Tabla_ModElan"),
        ("Efectos de Técnicas de Ki (`Tablas Técnicas` C8:L643)", "EXT:Tablas Técnicas!C8:L643"),
        ("Lista y Clases de Efectos Técnicas (`Tablas Técnicas` O8:X88)", "EXT:Tablas Técnicas!O8:X88"),
        ("Desventajas de Técnicas de Ki (`Tablas Técnicas` O198:S301)", "EXT:Tablas Técnicas!O198:S301"),
        ("Reducción de CM/Ki y Elementos/Legado (`Tablas Técnicas` O91:P105)", "EXT:Tablas Técnicas!O91:P105"),
        ("Tipos y Mejoras de Sheele (`Tablas Sheele` C4:G12, C89:L198)", "EXT:Tablas Sheele!C89:L198"),
        ("Escala Zeón / Controlar de Sheele (`Tablas Sheele` I4:J13, C17:N25)", "EXT:Tablas Sheele!I4:J13"),
        ("Elementos y Críticos Ki", "Tabla_ElementosKiCrit"),
        ("Opciones de Aplicación de Raíces Culturales / Cercanía Dragón", "Tabla_Cercanía_Dragón"),
    ]

    for idx, (label, key) in enumerate(canonical_tables, start=1):
        tbl_id = f"TBL-{idx:02d}"
        if key.startswith("EXT:"):
            origin = key[4:]
        else:
            origin = nr_rows.get(key, f"`{key}`")
        lines.append(f"| {tbl_id} | [ ] Pendiente | {label} | `{origin}` | — | — |")

    lines.extend([
        "",
        "---",
        "",
        "## 4. Motores y Mecánicas de Cálculo (`CALC-XX`)",
        "",
        "| ID | Estado | Mecánica / Cálculo | Hojas / Referencias Excel | Módulo `src/engine/` | Test |",
        "|---|---|---|---|---|---|",
    ])

    calcs = [
        ("Características base, raza, edad, bonos, penalizadores y modificadores temporales", "Principal, Personalización"),
        ("Cálculo de Bono de Característica (`Tabla_BonoStats`) y Presencia", "Principal, Tablas"),
        ("Cálculo de PV (Vida), Regeneración, Cansancio, Tipo de Movimiento y Carga/Fuerza", "Principal, Tablas"),
        ("Resistencias (RF, RE, RV, RM, RP) con base, característica, raza, ventajas y especiales", "Principal, Personalización"),
        ("Turno Natural y Ajuste de Nivel (Raza / Nephilim / Ventajas / Poderes)", "Principal, General"),
        ("Progresión de Nivel (0-20+), XP total/necesaria y cálculo de PD totales", "PDs, Tablas"),
        ("Límites de PD (Primarias Combinadas/Individual/Más Conveniente/Máximo, Sobrenatural, Psíquico, Secundarias)", "PDs, Tablas"),
        ("Multiclase (cambio de categoría entre niveles: Categorías 1..5 y costes dinámicos)", "PDs, Tablas"),
        ("Compra de Primarias de Combate (HA, HD, HP, HE, Llevar Armadura) y Bonos Naturales/Categoría", "PDs, Combate"),
        ("Habilidades Secundarias (51 oficiales + extras, bonos naturales, especializaciones, ventajas, pen. armadura)", "PDs, Tablas, Personalización"),
        ("Ventajas, Desventajas, Puntos de Creación (PC) y Legados de Sangre + validaciones de requisitos", "Principal, PDs"),
        ("Habilidades Esenciales y Poderes de Criatura (puntos de destino, niveles, costes, efectos)", "Principal, Tablas"),
        ("Tablas de Armas, Armas Similares/Mixtas/Distintas, Tablas de Estilo, Artes Marciales y Ars Magnus", "PDs, Combate, Tablas"),
        ("Armaduras combinadas (regla dura + 2 blandas/naturales), Yelmos, TA por tipo de daño y penalizadores", "Combate, Tablas"),
        ("Estadísticas de Armas (equipadas/personalizadas), 1M/2M, calidad, enorme, mano torpe, alcance, rotura, entereza, presencia, críticos", "Combate, Personalización, Tablas"),
        ("Combate Sin Armas / Artes Marciales (Turno, HA, HD, HP, HE, Daño)", "Combate, PDs, Tablas"),
        ("Puntos de Ki, Acumulaciones por característica, CM usado/final y Detección/Ocultación de Ki", "Ki, PDs"),
        ("Habilidades del Ki y Némesis (requisitos, costes en CM, cadena de dependencias)", "Ki"),
        ("Sellos del Dragón (Madera, Metal, Aire, Agua, Fuego — menores y mayores)", "Ki"),
        ("Creador completo de Técnicas de Ki (efectos, opciones, costes Ki/CM, ventajas/desventajas, mantenimiento, niveles, validación)", "Creación de Técnicas, Tablas Técnicas"),
        ("Economía Mística: Zeón, Regeneración/ACT, Múltiplo de Regeneración, Proyección Mágica Of./Def., Nivel de Magia", "PDs, Místicos"),
        ("Vías de Magia, Vías Opuestas, Subvías, Teoremas, Magia Natural, Especialidad de Conjurador", "Místicos, Tablas"),
        ("Conjuros (de vía y libre acceso), límites por nivel de vía, conjuros especializados y Grimorios", "Místicos, Grimorio Magia, Grimorio de Vía"),
        ("Convocación / Invocación (Convocar, Controlar, Atar, Desconvocar) y Mantenimientos", "PDs, Místicos"),
        ("Metamagia (selección, costes de nivel/zeón, árbol de dependencias)", "Metamagia, Místicos"),
        ("Sheele (tipo, mejoras generales y elementales, stats, zeón máximo, vuelo, costes y requisitos)", "Sheele, Tablas Sheele"),
        ("Economía Psíquica: CV libres/gastados, Potencial Psíquico (con incremento), Proyección Psíquica, Innatos", "PDs, Psíquicos"),
        ("Disciplinas Psíquicas, Poderes Psíquicos (filtros disponibles/requisitos), Patrones Mentales y Grimorio Psíquico", "Psíquicos, Grimorio Psíquica, Tablas psiquica"),
        ("Elan (14 deidades + Elan personalizado), dones/poderes, costes, requisitos y prohibiciones", "Elan, Personalización, Tablas"),
        ("Personalización avanzada (Raíces culturales, armas/armaduras/técnicas/Elan personalizados, transformaciones Tuan Dalyr/Vetala, Sue Aman, Cercanía Dragón, Familiar/Marioneta)", "Personalización, Tablas"),
        ("Idiomas (base + extras) y Notas multi-hoja consolidadas para Resumen/PDF", "Principal, General, Resumen"),
        ("Exportación PDF / Vista de impresión (Resumen, Sheele, Equipo, Notas, modo ahorro de tinta) y exportación Grimorios", "Resumen, General, Sheele, Grimorios"),
        ("Importación/Exportación JSON, autoguardado multi-personaje IndexedDB (Dexie.js) y Modo Partida en vivo", "App Web"),
    ]

    for idx, (label, sheets) in enumerate(calcs, start=1):
        lines.append(f"| CALC-{idx:02d} | [ ] Pendiente | {label} | {sheets} | — | — |")

    lines.append("")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(
        f"Wrote {OUT.relative_to(ROOT)}: "
        f"{s_inv['sheets_count']} MOD, {v_idx['total_procedures']} VBA, "
        f"{len(canonical_tables)} TBL, {len(calcs)} CALC"
    )


if __name__ == "__main__":
    main()
