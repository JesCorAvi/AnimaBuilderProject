"""
Fase 3 — Extractor determinista del 100 % de las tablas y catálogos de
./referencia/Ficha Anima v8.7.0.xlsm hacia src/data/*.json.

Regla innegociable:
- Solo lectura sobre ./referencia/.
- Nunca modifica ni redondea valores numéricos del Excel.
- Genera src/data/_extraction_manifest.json con el conteo exacto de filas
  por tabla para validación contra analysis/05_data_tables_inventory.json.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import openpyxl
from openpyxl.utils import column_index_from_string

ROOT = Path(__file__).resolve().parents[2]
XLSM = ROOT / "referencia" / "Ficha Anima v8.7.0.xlsm"
DATA_DIR = ROOT / "src" / "data"


def clean_val(v: Any) -> Any:
    if v is None:
        return None
    if isinstance(v, bool):
        return v
    if isinstance(v, int):
        return v
    if isinstance(v, float):
        if v.is_integer():
            return int(v)
        return round(v, 10)
    if isinstance(v, str):
        s = v.replace("\r\n", "\n").replace("\r", "\n").strip()
        return s if s != "" else None
    return str(v).strip()


def to_num(v: Any, default: int | float = 0) -> int | float:
    c = clean_val(v)
    if c is None or isinstance(c, bool):
        return default
    if isinstance(c, (int, float)):
        return c
    if isinstance(c, str):
        s = c.replace(",", ".").strip()
        try:
            f = float(s)
            return int(f) if f.is_integer() else f
        except ValueError:
            return default
    return default


def to_str(v: Any, default: str = "") -> str:
    c = clean_val(v)
    if c is None:
        return default
    return str(c)


def load_sheet_grid(wb: openpyxl.Workbook, name: str) -> dict[tuple[int, int], Any]:
    ws = wb[name]
    grid: dict[tuple[int, int], Any] = {}
    for r_i, row in enumerate(ws.iter_rows(values_only=True), start=1):
        for c_i, val in enumerate(row, start=1):
            if val is not None:
                grid[(r_i, c_i)] = val
    return grid


def cell(g: dict[tuple[int, int], Any], r: int, c: int | str) -> Any:
    ci = column_index_from_string(c) if isinstance(c, str) else c
    return clean_val(g.get((r, ci)))


def non_empty_list(g: dict[tuple[int, int], Any], r1: int, r2: int, col: str) -> list[str]:
    out: list[str] = []
    for r in range(r1, r2 + 1):
        v = cell(g, r, col)
        if v is not None:
            out.append(str(v))
    return out


def extract_core_tables(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    counts: dict[str, int] = {}

    bono_stats = [
        {"value": to_num(cell(gt, r, "C")), "bonus": to_num(cell(gt, r, "D")), "cost": to_num(cell(gt, r, "E"))}
        for r in range(14, 34)
    ]
    counts["Tabla_BonoStats"] = len(bono_stats)

    fuerza = [
        {
            "fue": to_num(cell(gt, r, "G")),
            "bonusRotura": to_num(cell(gt, r, "H")),
            "pesoNatural": to_num(cell(gt, r, "I")),
            "cargaMaxima": to_num(cell(gt, r, "J")),
        }
        for r in range(14, 34)
    ]
    counts["Tabla_Fuerza"] = len(fuerza)

    alcance_fue = [
        {
            "fue": to_num(cell(gt, r, "L")),
            "alcanceExtra": to_num(cell(gt, r, "M")),
            "calidadArma": to_str(cell(gt, r, "N")),
        }
        for r in range(14, 34)
    ]
    counts["Tabla_AlcanceFUE"] = len(alcance_fue)

    acum = [
        {"value": to_num(cell(gt, r, "P")), "accum": to_num(cell(gt, r, "Q"))}
        for r in range(14, 34)
    ]
    counts["Tabla_Acum"] = len(acum)

    regen = [
        {
            "con": to_num(cell(gt, r, "C")),
            "regeneracion": to_num(cell(gt, r, "D")),
            "descansando": to_str(cell(gt, r, "E")),
            "unidad": to_str(cell(gt, r, "F")),
            "redNegativos": to_str(cell(gt, r, "G")),
            "especial": to_str(cell(gt, r, "H")),
        }
        for r in range(38, 66)
    ]
    counts["Tabla_Regen"] = len(regen)

    tipo_mov = [
        {"agi": to_num(cell(gt, r, "J")), "movimiento": to_str(cell(gt, r, "K"))}
        for r in range(38, 58)
    ]
    counts["Tabla_TipoMovimiento"] = len(tipo_mov)

    valores_base = [
        {
            "stat": to_num(cell(gt, r, "M")),
            "pvZeon": to_num(cell(gt, r, "N")),
            "actBase": to_num(cell(gt, r, "O")),
        }
        for r in range(37, 57)
    ]
    counts["Tabla_ValoresBase"] = len(valores_base)

    num_acciones = [
        {"desPlusAgi": to_num(cell(gt, r, "Q")), "numAcciones": to_num(cell(gt, r, "R"))}
        for r in range(38, 46)
    ]
    counts["Tabla_NumAcciones"] = len(num_acciones)

    limite_sec = [
        {"valor": to_num(cell(gt, r, "T")), "limite": to_num(cell(gt, r, "U"))}
        for r in range(42, 46)
    ]
    counts["Tabla_LímiteSecundarias"] = len(limite_sec)

    dificultades = [
        {"valor": to_num(cell(gt, r, "T")), "codigo": to_str(cell(gt, r, "U"))}
        for r in range(26, 39)
    ]
    counts["Tabla_Dificultades"] = len(dificultades)

    gnosis = [
        {
            "gnosis": to_num(cell(gt, r, "W")),
            "pds": to_num(cell(gt, r, "X")),
            "pcs": to_num(cell(gt, r, "Y")),
        }
        for r in range(27, 38)
    ]
    counts["Tabla_Gnosis"] = len(gnosis)

    cordura = [
        {
            "sumStats": to_num(cell(gt, r, "AA")),
            "saludMental": to_str(cell(gt, r, "AB")),
            "umbral": to_str(cell(gt, r, "AC")),
        }
        for r in range(27, 37)
    ]
    counts["Tabla_Cordura"] = len(cordura)

    fama = [
        {
            "fama": to_num(cell(gt, r, "AE")),
            "reconocimiento": to_str(cell(gt, r, "AF")),
            "umbral": to_str(cell(gt, r, "AG")),
        }
        for r in range(27, 35)
    ]
    counts["Tabla_Fama"] = len(fama)

    idiomas = [
        {"int": to_num(cell(gt, r, "AI")), "numIdiomas": to_num(cell(gt, r, "AJ"))}
        for r in range(27, 47)
    ]
    counts["Tabla_Idiomas"] = len(idiomas)

    creacion_seres = [
        {
            "fuePlusCon": to_num(cell(gt, r, "W")),
            "tamano": to_str(cell(gt, r, "X")),
            "turnoBase": to_num(cell(gt, r, "Y")),
            "tipoMovimiento": to_num(cell(gt, r, "Z")),
            "multAcum": to_num(cell(gt, r, "AA")),
            "armadura": to_num(cell(gt, r, "AB")),
            "atFisico": to_num(cell(gt, r, "AC")),
            "armaNatural": to_num(cell(gt, r, "AD")),
            "rotura": to_num(cell(gt, r, "AE")),
            "entereza": to_num(cell(gt, r, "AF")),
        }
        for r in range(47, 55)
    ]
    counts["Tabla_CreaciónSeres"] = len(creacion_seres)

    # Exp tables: rows 69..99 (nivel 0..30), cols ajuste nivel 0..10 (D..N and Q..AA)
    exp_total = []
    for r in range(69, 100):
        lvl = cell(gt, r, "C")
        if lvl is None:
            continue
        by_adj = [to_num(cell(gt, r, c)) for c in range(4, 15)]
        exp_total.append({"nivel": to_num(lvl), "porAjuste": by_adj})
    counts["Tabla_ExpTotal"] = len(exp_total)

    exp_necesaria = []
    for r in range(69, 100):
        lvl = cell(gt, r, "P")
        if lvl is None:
            continue
        by_adj = [to_num(cell(gt, r, c)) for c in range(17, 28)]
        exp_necesaria.append({"nivel": to_num(lvl), "porAjuste": by_adj})
    counts["Tabla_ExpNecesaria"] = len(exp_necesaria)

    generos = non_empty_list(gt, 107, 109, "C")
    etnias = non_empty_list(gt, 113, 128, "C")
    opciones_rc = non_empty_list(gt, 132, 134, "C")
    regiones_raw = non_empty_list(gt, 138, 194, "C")
    counts["Regiones"] = len(regiones_raw)
    clases_sociales = non_empty_list(gt, 136, 139, "F")
    cercania_dragon = non_empty_list(gt, 112, 117, "F")
    counts["Tabla_Cercanía_Dragón"] = len(cercania_dragon)
    tipos_ser = non_empty_list(gt, 121, 129, "F")

    # Lenguas BO107:DC107
    lenguas = []
    c_start = column_index_from_string("BO")
    c_end = column_index_from_string("DC")
    cat_lang = "Comunes"
    for c in range(c_start, c_end + 1):
        v = cell(gt, 107, c)
        if v is None:
            continue
        s = str(v)
        if s.startswith(">"):
            cat_lang = s.lstrip("> ").title()
        else:
            lenguas.append({"nombre": s, "tipo": cat_lang})

    arma_distinta = [
        {"tipo": to_str(cell(gt, r, "T")), "penalizador": to_num(cell(gt, r, "U"))}
        for r in range(578, 582)
    ]
    counts["Tabla_ArmaDistinta"] = len(arma_distinta)

    armas_enormes = [
        {
            "tamanoArma": to_str(cell(gt, r, "AE")),
            "tamanoMinimo": to_num(cell(gt, r, "AF")),
            "tamanoNoPen": to_num(cell(gt, r, "AG")),
            "fueExtra": to_num(cell(gt, r, "AH")),
            "multDano": to_num(cell(gt, r, "AI")),
            "enterezaExtra": to_num(cell(gt, r, "AJ")),
            "roturaExtra": to_num(cell(gt, r, "AK")),
        }
        for r in range(598, 601)
    ]
    counts["Tabla_ArmasEnormes"] = len(armas_enormes)

    calidades = [to_num(cell(gt, r, "AC")) for r in range(598, 611) if cell(gt, r, "AC") is not None]

    equipo_am = [
        {
            "nombre": to_str(cell(gt, r, "AC")),
            "bonoDano": to_num(cell(gt, r, "AD")),
            "penTurno": to_num(cell(gt, r, "AE")),
            "penHaHd": to_num(cell(gt, r, "AF")),
        }
        for r in range(590, 595)
    ]
    counts["Tabla_EquipoArtesMarciales"] = len(equipo_am)

    carac_geminis = [
        {
            "dificultad": to_str(cell(gt, r, "AH")),
            "resistenciaPv": to_num(cell(gt, r, "AI")),
            "ta": to_num(cell(gt, r, "AJ")),
            "cualidades": to_num(cell(gt, r, "AK")),
        }
        for r in range(579, 587)
    ]
    counts["Tabla_CaracterísticasGéminis"] = len(carac_geminis)

    tablas_armas = [
        {
            "nombre": to_str(cell(gt, r, "X")),
            "coste": to_num(cell(gt, r, "Y")),
            "descripcion": to_str(cell(gt, r, "Z")),
        }
        for r in range(579, 585)
    ]
    counts["Tabla_TablasArmas"] = len(tablas_armas)

    armas_arquetipicas = [
        {
            "nombre": to_str(cell(gt, r, "X")),
            "coste": to_num(cell(gt, r, "Y")),
            "armasTexto": to_str(cell(gt, r, "Z")),
            "armas": [w.strip() for w in to_str(cell(gt, r, "Z")).split(",") if w.strip()],
        }
        for r in range(586, 602)
    ]
    counts["Tabla_ArmasArquetípicas"] = len(armas_arquetipicas)

    tipologias = [
        {
            "nombre": to_str(cell(gt, r, "X")),
            "coste": to_num(cell(gt, r, "Y")),
            "armasTexto": to_str(cell(gt, r, "Z")),
            "armas": [w.strip() for w in to_str(cell(gt, r, "Z")).split(",") if w.strip()],
        }
        for r in range(603, 615)
    ]
    counts["Tabla_Tipologías"] = len(tipologias)

    tablas_sobrenat = [
        {
            "nombre": to_str(cell(gt, r, "E")),
            "coste": to_num(cell(gt, r, "F")),
            "descripcion": to_str(cell(gt, r, "G")),
        }
        for r in range(1051, 1054)
    ]
    counts["Tabla_TablasSobrenat"] = len(tablas_sobrenat)

    limites_ki = [
        {
            "nombre": to_str(cell(gt, r, "D")),
            "coste": to_num(cell(gt, r, "E")),
            "descripcion": to_str(cell(gt, r, "F")),
        }
        for r in range(1065, 1072)
    ]
    counts["Tabla_Límites"] = len(limites_ki)

    elementos_ki = [
        {"elemento": to_str(cell(gt, r, "O")), "critico": to_str(cell(gt, r, "P"))}
        for r in range(1110, 1116)
    ]
    counts["Tabla_ElementosKiCrit"] = len(elementos_ki)

    criticos = non_empty_list(gt, 49, 56, "Q")

    data = {
        "bonoStats": bono_stats,
        "fuerza": fuerza,
        "alcanceFUE": alcance_fue,
        "acumulaciones": acum,
        "regeneracion": regen,
        "tipoMovimiento": tipo_mov,
        "valoresBase": valores_base,
        "numAcciones": num_acciones,
        "limiteSecundarias": limite_sec,
        "dificultades": dificultades,
        "gnosis": gnosis,
        "cordura": cordura,
        "fama": fama,
        "idiomasPorInt": idiomas,
        "creacionSeres": creacion_seres,
        "expTotal": exp_total,
        "expNecesaria": exp_necesaria,
        "generos": generos,
        "etnias": etnias,
        "clasesSociales": clases_sociales,
        "regiones": regiones_raw,
        "opcionesAplicacionRC": opciones_rc,
        "cercaniaDragon": cercania_dragon,
        "tiposSer": tipos_ser,
        "lenguas": lenguas,
        "armaDistinta": arma_distinta,
        "armasEnormes": armas_enormes,
        "calidades": calidades,
        "equipoArtesMarciales": equipo_am,
        "caracteristicasGeminis": carac_geminis,
        "tablasArmas": tablas_armas,
        "armasArquetipicas": armas_arquetipicas,
        "tipologias": tipologias,
        "tablasSobrenat": tablas_sobrenat,
        "limitesKi": limites_ki,
        "elementosKi": elementos_ki,
        "criticos": criticos,
        "localizacionesArmadura": non_empty_list(gt, 583, 586, "AC"),
        "tiposArmadura": non_empty_list(gt, 578, 580, "AC"),
        "manosArma": non_empty_list(gt, 578, 579, "AE"),
        "tiposAccion": non_empty_list(gt, 8, 9, "E"),
        "altPaladin": non_empty_list(gt, 8, 9, "G"),
        "sueAmanOpciones": non_empty_list(gt, 107, 108, "F"),
        "siNo": non_empty_list(gt, 8, 9, "C"),
    }
    return data, counts


def extract_races(gt: dict[tuple[int, int], Any]) -> tuple[list[dict[str, Any]], dict[str, int]]:
    races = []
    # Header r108: J..AC
    for r in range(109, 130):
        name = cell(gt, r, "J")
        if name is None:
            continue
        races.append({
            "nombre": str(name),
            "esNephilim": r <= 118 and str(name).startswith("Nephilim"),
            "resistencias": {
                "RF": to_num(cell(gt, r, "K")),
                "RE": to_num(cell(gt, r, "L")),
                "RV": to_num(cell(gt, r, "M")),
                "RM": to_num(cell(gt, r, "N")),
                "RP": to_num(cell(gt, r, "O")),
            },
            "ajusteNivel": to_num(cell(gt, r, "P")),
            "caracteristicas": {
                "AGI": to_num(cell(gt, r, "Q")),
                "CON": to_num(cell(gt, r, "R")),
                "DES": to_num(cell(gt, r, "S")),
                "FUE": to_num(cell(gt, r, "T")),
                "INT": to_num(cell(gt, r, "U")),
                "PER": to_num(cell(gt, r, "V")),
                "POD": to_num(cell(gt, r, "W")),
                "VOL": to_num(cell(gt, r, "X")),
            },
            "tamano": to_num(cell(gt, r, "Y")),
            "regeneracion": to_num(cell(gt, r, "Z")),
            "cansancio": to_num(cell(gt, r, "AA")),
            "natura": to_num(cell(gt, r, "AB")),
            "descripciones": to_str(cell(gt, r, "AC")),
        })
    return races, {"Tabla_Razas": len(races)}


def extract_categories(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    # Header row 201, cols D (4) .. CI (87)
    headers: list[str] = []
    for c in range(4, 88):
        h = cell(gt, 201, c)
        headers.append(str(h) if h is not None else f"col_{c}")

    categories = []
    for r in range(202, 224):
        name = cell(gt, r, "D")
        if name is None:
            continue
        raw_cols: dict[str, int | float | str] = {}
        for idx, c in enumerate(range(4, 88)):
            key = headers[idx]
            val = cell(gt, r, c)
            if key in ("Categoría", "Arquetipo 1", "Arquetipo 2", "Arquetipo"):
                raw_cols[key] = to_str(val)
            elif key.startswith("col_"):
                if val is not None:
                    raw_cols[key] = val if isinstance(val, (int, float, str)) else str(val)
            else:
                raw_cols[key] = to_num(val)
        categories.append({
            "nombre": str(name),
            "arquetipo1": to_str(cell(gt, r, "CF")),
            "arquetipo2": to_str(cell(gt, r, "CG")),
            "arquetipo": to_str(cell(gt, r, "CH")),
            "columnas": raw_cols,
        })

    # Also store Bonos_Cat_Base headers (row 224, cols E..CE)
    bonos_cat_base_headers = [
        to_str(cell(gt, 224, c)) for c in range(5, column_index_from_string("CE") + 1)
    ]
    return {
        "headers": headers,
        "bonosCatBaseHeaders": bonos_cat_base_headers,
        "categorias": categories,
    }, {"Tabla_Categorías": len(categories)}


def extract_secondary_skills(gt: dict[tuple[int, int], Any], gpds: dict[tuple[int, int], Any]) -> tuple[list[dict[str, Any]], dict[str, int]]:
    # Map skill name -> attribute & group from PDs sheet rows 129..184
    pds_info: dict[str, dict[str, Any]] = {}
    cur_group = ""
    for r in range(129, 185):
        grp = cell(gpds, r, "B") or cell(gpds, r, "D")
        if cell(gpds, r, "D") is not None:
            cur_group = to_str(cell(gpds, r, "D"))
        elif grp is not None and not str(grp).startswith("="):
            cur_group = to_str(grp)
        sname = cell(gpds, r, "E")
        attr = cell(gpds, r, "H")
        if sname is not None:
            pds_info[to_str(sname)] = {
                "filaPDs": r,
                "grupo": cur_group,
                "caracteristica": to_str(attr),
            }

    skills = []
    for r in range(281, 337):
        name = cell(gt, r, "M")
        if name is None:
            continue
        sn = str(name)
        is_custom = sn.startswith("#")
        info = pds_info.get(sn, {})
        # Fallback for exact row mapping: official r281..331 -> PDs r129..179
        pds_row = info.get("filaPDs")
        if pds_row is None and not is_custom:
            candidate_row = 129 + (r - 281)
            if candidate_row <= 184:
                pds_row = candidate_row
        skills.append({
            "orden": r - 280,
            "nombre": sn,
            "oficial": not is_custom,
            "grupo": info.get("grupo", "Extra" if is_custom else ""),
            "caracteristica": info.get("caracteristica", to_str(cell(gpds, pds_row, "H")) if pds_row else ""),
            "filaPDs": pds_row or (180 + (r - 332)),
        })
    return skills, {"Habilidades_Secundarias": len(skills)}


def extract_cultural_roots(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    # Row 140: social classes; Row 141: composite key Region+Clase; Col G (7): skill name; rows 142..196
    c_start = column_index_from_string("H")
    c_end = column_index_from_string("DF")
    roots: list[dict[str, Any]] = []
    skills = [to_str(cell(gt, r, "G")) for r in range(142, 197) if cell(gt, r, "G") is not None]
    skill_rows = [r for r in range(142, 197) if cell(gt, r, "G") is not None]

    for c in range(c_start, c_end + 1):
        key = cell(gt, 141, c)
        clase = cell(gt, 140, c)
        if key is None:
            continue
        bonos: dict[str, int] = {}
        bonos_esp: dict[str, dict[str, Any]] = {}
        for r in skill_rows:
            val = cell(gt, r, c)
            if val is None:
                continue
            skill_name = to_str(cell(gt, r, "G"))
            if isinstance(val, (int, float)) and val != 0:
                bonos[skill_name] = int(val)
            elif isinstance(val, str):
                m = re.match(r"^\s*(\d+)\s+.*\(.*\)", val)
                if m:
                    bonos_esp[skill_name] = {"valor": int(m.group(1)), "texto": val.strip()}
        # Derive region name by stripping clase suffix if possible
        key_s = str(key)
        clase_s = to_str(clase)
        region_s = key_s[:-len(clase_s)] if clase_s and key_s.endswith(clase_s) else key_s
        entry: dict[str, Any] = {
            "clave": key_s,
            "region": region_s,
            "claseSocial": clase_s,
            "bonos": bonos,
        }
        if bonos_esp:
            entry["bonosEspecializados"] = bonos_esp
        roots.append(entry)
    return {"habilidades": skills, "raices": roots}, {"Tabla_RaicesCulturales": len(skill_rows) + 1}


def extract_advantages(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    items: list[dict[str, Any]] = []
    cur_section = "Comunes"
    rows_raw = 0
    for r in range(256, 570):
        name = cell(gt, r, "E")
        if name is None:
            continue
        rows_raw += 1
        s = str(name)
        if s.startswith(">"):
            cur_section = s.lstrip("> ").strip()
            continue
        coste = to_num(cell(gt, r, "F"))
        tipo = to_str(cell(gt, r, "J")) or cur_section
        items.append({
            "fila": r,
            "nombre": s,
            "coste": coste,
            "seccion": cur_section,
            "tipo": tipo,
            "esDesventaja": r >= 498 or "DESVENTAJA" in cur_section.upper() or coste < 0,
            "implementada": to_str(cell(gt, r, "I")),
        })

    # Blood Legacies L235:S257 (rows 235..257)
    legacies: list[dict[str, Any]] = []
    for r in range(236, 258):
        name = cell(gt, r, "N")
        if name is None:
            continue
        legacies.append({
            "fila": r,
            "nombre": str(name),
            "coste": to_num(cell(gt, r, "O")),
            "descripcion": to_str(cell(gt, r, "R")),
        })

    return {
        "ventajasYDesventajas": items,
        "legadosDeSangre": legacies,
    }, {
        "Tabla_Ventajas_rows": rows_raw,
        "Tabla_LegadosSangre": len(legacies) + 1,
    }


def extract_equipment(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    armaduras: list[dict[str, Any]] = []
    cur_cat = "Blandas"
    for r in range(580, 633):
        name = cell(gt, r, "D")
        if name is None:
            continue
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        armaduras.append({
            "nombre": s,
            "categoria": cur_cat,
            "requerimiento": to_num(cell(gt, r, "E")),
            "penNatural": to_num(cell(gt, r, "F")),
            "restMovimiento": to_num(cell(gt, r, "G")),
            "entereza": to_num(cell(gt, r, "H")),
            "presencia": to_num(cell(gt, r, "I")),
            "localizacion": to_str(cell(gt, r, "J")),
            "clase": to_str(cell(gt, r, "K")),
            "ta": {
                "FIL": to_num(cell(gt, r, "L")),
                "CON": to_num(cell(gt, r, "M")),
                "PEN": to_num(cell(gt, r, "N")),
                "CAL": to_num(cell(gt, r, "O")),
                "ELE": to_num(cell(gt, r, "P")),
                "FRI": to_num(cell(gt, r, "Q")),
                "ENE": to_num(cell(gt, r, "R")),
            },
        })

    yelmos: list[dict[str, Any]] = []
    for r in range(620, 629):
        name = cell(gt, r, "V")
        if name is None:
            continue
        yelmos.append({
            "nombre": str(name),
            "requerimiento": to_num(cell(gt, r, "W")),
            "penPercepcion": to_num(cell(gt, r, "X")),
            "entereza": to_num(cell(gt, r, "Y")),
            "presencia": to_num(cell(gt, r, "Z")),
            "localizacion": to_str(cell(gt, r, "AA")),
            "clase": to_str(cell(gt, r, "AB")),
            "ta": {
                "FIL": to_num(cell(gt, r, "AC")),
                "CON": to_num(cell(gt, r, "AD")),
                "PEN": to_num(cell(gt, r, "AE")),
                "CAL": to_num(cell(gt, r, "AF")),
                "ELE": to_num(cell(gt, r, "AG")),
                "FRI": to_num(cell(gt, r, "AH")),
                "ENE": to_num(cell(gt, r, "AI")),
            },
        })

    armas: list[dict[str, Any]] = []
    cur_cat = "Base"
    rows_armas_raw = 0
    for r in range(638, 841):
        name = cell(gt, r, "D")
        if name is None:
            continue
        rows_armas_raw += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        tip_raw = to_str(cell(gt, r, "K"))
        tip_parts = [t.strip() for t in tip_raw.split("/")]
        armas.append({
            "fila": r,
            "nombre": s,
            "categoria": cur_cat,
            "dano": to_num(cell(gt, r, "E")),
            "turno": to_num(cell(gt, r, "F")),
            "fueReq": to_num(cell(gt, r, "G")),
            "fueReq2M": to_num(cell(gt, r, "H")),
            "critico1": to_str(cell(gt, r, "I")),
            "critico2": to_str(cell(gt, r, "J")),
            "tipoArma": tip_raw,
            "tipologia1": tip_parts[0] if len(tip_parts) > 0 else "-",
            "tipologia2": tip_parts[1] if len(tip_parts) > 1 else "-",
            "entereza": to_num(cell(gt, r, "M")),
            "rotura": to_num(cell(gt, r, "N")),
            "presencia": to_num(cell(gt, r, "O")),
            "bonusParada": to_num(cell(gt, r, "P")),
            "bonusEsquiva": to_num(cell(gt, r, "Q")),
            "cadencia": to_str(cell(gt, r, "R")),
            "recarga": to_str(cell(gt, r, "S")),
            "alcance": to_str(cell(gt, r, "T")),
            "fuerzaProyectil": to_str(cell(gt, r, "U")),
            "especial": to_str(cell(gt, r, "V")),
            "tamano": to_str(cell(gt, r, "X")),
            "atrDano": to_num(cell(gt, r, "Y")),
        })

    municiones: list[dict[str, Any]] = []
    for r in range(801, 825):
        name = cell(gt, r, "AC")
        if name is None:
            continue
        compat = [
            to_str(cell(gt, r, c))
            for c in range(column_index_from_string("AE"), column_index_from_string("AV") + 1)
            if cell(gt, r, c) is not None
        ]
        municiones.append({
            "arma": str(name),
            "compatible": compat,
        })

    return {
        "armaduras": armaduras,
        "yelmos": yelmos,
        "armasYEscudos": armas,
        "municiones": municiones,
    }, {
        "Tabla_Armaduras": sum(1 for r in range(580, 633) if cell(gt, r, "D") is not None),
        "Tabla_Yelmos": len(yelmos) + 1,
        "Tabla_ArmasyEscudos": rows_armas_raw,
        "Tabla_Municiones": len(municiones),
    }


def extract_combat_arts(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    artes: list[dict[str, Any]] = []
    cur_cat = "Básicas"
    raw_am = 0
    for r in range(850, 940):
        name = cell(gt, r, "D")
        if name is None:
            continue
        raw_am += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        artes.append({
            "fila": r,
            "nombre": s,
            "categoria": cur_cat,
            "danoBase": to_num(cell(gt, r, "E")),
            "bonoDano": to_num(cell(gt, r, "F")),
            "cmTotal": to_num(cell(gt, r, "G")),
            "bonoAtaque": to_num(cell(gt, r, "H")),
            "bonoEsquiva": to_num(cell(gt, r, "I")),
            "bonoParada": to_num(cell(gt, r, "J")),
            "bonoTurno": to_num(cell(gt, r, "K")),
            "bonoEntereza": to_num(cell(gt, r, "L")),
            "bonoRotura": to_num(cell(gt, r, "M")),
            "especial": to_str(cell(gt, r, "N")),
            "critico1": to_str(cell(gt, r, "T")),
            "critico2": to_str(cell(gt, r, "U")),
            "bonoMaestroAt": to_num(cell(gt, r, "V")),
            "bonoMaestroDef": to_num(cell(gt, r, "W")),
            "danoMaximo": to_num(cell(gt, r, "X")),
            "ha": to_num(cell(gt, r, "AA")),
            "he": to_num(cell(gt, r, "AB")),
            "hp": to_num(cell(gt, r, "AC")),
        })

    tablas_am_armas: list[dict[str, Any]] = []
    cur_cat = "Básicas"
    raw_amw = 0
    for r in range(947, 978):
        name = cell(gt, r, "E")
        if name is None:
            continue
        raw_amw += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        tablas_am_armas.append({
            "nombre": s,
            "categoria": cur_cat,
            "coste": to_num(cell(gt, r, "F")),
            "descripcion": to_str(cell(gt, r, "I")),
            "ha": to_num(cell(gt, r, "K")),
            "he": to_num(cell(gt, r, "L")),
            "hp": to_num(cell(gt, r, "M")),
            "arteMarcial": to_str(cell(gt, r, "N")),
        })

    tablas_estilo: list[dict[str, Any]] = []
    for r in range(947, 969):
        name = cell(gt, r, "R")
        if name is None:
            continue
        tablas_estilo.append({
            "nombre": str(name),
            "coste": to_num(cell(gt, r, "S")),
            "repetible": bool(to_num(cell(gt, r, "T"))),
            "descripcion": to_str(cell(gt, r, "U")),
            "descripcionMultiple": to_str(cell(gt, r, "Y")),
        })

    ars_magnus: list[dict[str, Any]] = []
    cur_cat = "Menores"
    raw_ars = 0
    for r in range(985, 1047):
        name = cell(gt, r, "E")
        if name is None:
            continue
        raw_ars += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        ars_magnus.append({
            "fila": r,
            "nombre": s,
            "categoria": cur_cat,
            "pd": to_num(cell(gt, r, "F")),
            "cm": to_num(cell(gt, r, "G")),
            "descripcion": to_str(cell(gt, r, "J")),
        })

    return {
        "artesMarciales": artes,
        "tablasArmasAM": tablas_am_armas,
        "tablasEstilo": tablas_estilo,
        "arsMagnus": ars_magnus,
        "listaArtesMarciales": non_empty_list(gt, 855, 891, "AE"),
        "gradosBasicas": non_empty_list(gt, 855, 857, "AF"),
        "gradosAvanzadas": non_empty_list(gt, 855, 856, "AG"),
    }, {
        "Tabla_ArtesMarciales": raw_am,
        "Tabla_AM_Armas": raw_amw,
        "Tabla_Tabla_Estilos": len(tablas_estilo),
        "Tabla_ArsMagnus": raw_ars,
    }


def extract_ki_techniques(gtt: dict[tuple[int, int], Any], gki: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    efectos_opciones: list[dict[str, Any]] = []
    cur_group = ""
    for r in range(10, 644):
        ef = cell(gtt, r, "C")
        if ef is None:
            continue
        s = str(ef)
        if s.startswith(">"):
            cur_group = s.lstrip("> ").strip()
            continue
        efectos_opciones.append({
            "fila": r,
            "grupo": cur_group,
            "efecto": s,
            "opcion": to_str(cell(gtt, r, "D")),
            "costeKi1": to_num(cell(gtt, r, "E")),
            "costeKi2": to_num(cell(gtt, r, "F")),
            "cm": to_num(cell(gtt, r, "G")),
            "mantenimiento": to_num(cell(gtt, r, "H")),
            "sostenimientoMenor": to_num(cell(gtt, r, "I")),
            "sostenimientoMayor": to_num(cell(gtt, r, "J")),
            "nivelMinimo": to_num(cell(gtt, r, "K")),
            "referencia": to_str(cell(gtt, r, "L")),
        })

    efectos_defs: list[dict[str, Any]] = []
    cur_cat = ""
    for r in range(9, 89):
        name = cell(gtt, r, "O")
        if name is None:
            continue
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        efectos_defs.append({
            "nombre": s,
            "categoria": cur_cat,
            "refOpciones": to_str(cell(gtt, r, "P")),
            "tipo": to_str(cell(gtt, r, "Q")),
            "clase": to_str(cell(gtt, r, "R")),
            "caracteristicas": to_str(cell(gtt, r, "S")),
            "elementos": [x for x in [to_str(cell(gtt, r, "T")), to_str(cell(gtt, r, "U")), to_str(cell(gtt, r, "V"))] if x],
            "todosElementos": to_str(cell(gtt, r, "W")),
        })

    desventajas_opciones: list[dict[str, Any]] = []
    cur_dgrp = ""
    for r in range(200, 302):
        name = cell(gtt, r, "O")
        if name is None:
            continue
        s = str(name)
        if s.startswith(">"):
            cur_dgrp = s.lstrip("> ").strip()
            continue
        desventajas_opciones.append({
            "fila": r,
            "grupo": cur_dgrp,
            "desventaja": s,
            "opcion": to_str(cell(gtt, r, "P")),
            "cm": to_num(cell(gtt, r, "Q")),
            "nivelMinimo": to_num(cell(gtt, r, "R")),
            "referencia": to_str(cell(gtt, r, "S")),
        })

    desventajas_defs: list[dict[str, Any]] = []
    for r in range(165, 193):
        name = cell(gtt, r, "O")
        if name is None:
            continue
        desventajas_defs.append({
            "nombre": str(name),
            "refOpciones": to_str(cell(gtt, r, "P")),
            "clase": to_str(cell(gtt, r, "Q")),
        })

    reduccion_cm = [to_num(cell(gtt, r, "O")) for r in range(92, 98) if cell(gtt, r, "O") is not None]
    reduccion_ki = [to_num(cell(gtt, r, "P")) for r in range(92, 98) if cell(gtt, r, "P") is not None]
    elementos = [to_str(cell(gtt, r, "O")) for r in range(100, 106) if cell(gtt, r, "O") is not None]

    # Extract Ki & Nemesis abilities straight from Ki sheet rows 10..62 (with tree depth!)
    habilidades_ki: list[dict[str, Any]] = []
    for r in range(10, 63):
        raw_parts = [to_str(cell(gki, r, c)) for c in range(11, 16)]
        name_candidates = [(idx, p) for idx, p in enumerate(raw_parts) if p and not all(ch in "├│└─ \t" for ch in p)]
        if not name_candidates:
            continue
        depth_col, name = name_candidates[-1]
        name = name.strip()
        if name.startswith("├") or name.startswith("└"):
            name = name.lstrip("├└│─ ").strip()
            depth_col += 1
        cost_cm = to_num(cell(gki, r, "Q")) or to_num(cell(gki, r, "P"))
        habilidades_ki.append({
            "fila": r,
            "nombre": name,
            "costeCM": int(cost_cm),
            "profundidad": depth_col,
            "rama": "Ki",
        })

    habilidades_nemesis: list[dict[str, Any]] = []
    for r in range(43, 63):
        raw_parts = [to_str(cell(gki, r, c)) for c in range(3, 8)]
        name_candidates = [(idx, p) for idx, p in enumerate(raw_parts) if p and not all(ch in "├│└─ \t" for ch in p)]
        if not name_candidates:
            continue
        depth_col, name = name_candidates[-1]
        name = name.strip()
        if name.startswith("├") or name.startswith("└"):
            name = name.lstrip("├└│─ ").strip()
            depth_col += 1
        cost_cm = to_num(cell(gki, r, "H"))
        if name and cost_cm > 0:
            habilidades_nemesis.append({
                "fila": r,
                "nombre": name,
                "costeCM": int(cost_cm),
                "profundidad": depth_col,
                "rama": "Némesis",
            })

    return {
        "efectosOpciones": efectos_opciones,
        "efectosDefs": efectos_defs,
        "desventajasOpciones": desventajas_opciones,
        "desventajasDefs": desventajas_defs,
        "reduccionCM": reduccion_cm,
        "reduccionKi": reduccion_ki,
        "elementos": elementos,
        "habilidadesKi": habilidades_ki,
        "habilidadesNemesis": habilidades_nemesis,
    }, {
        "TablasTécnicas_Efectos": len(efectos_opciones),
        "TablasTécnicas_Defs": len(efectos_defs),
        "TablasTécnicas_Desventajas": len(desventajas_opciones),
        "TablasTécnicas_DesventajasDefs": len(desventajas_defs),
    }


def extract_magic(gt: dict[tuple[int, int], Any], gtm: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    vias: list[dict[str, Any]] = []
    for r in range(1089, 1100):
        name = cell(gt, r, "E")
        if name is None:
            continue
        op_raw = to_str(cell(gt, r, "G"))
        vias.append({
            "nombre": str(name),
            "tipo": to_str(cell(gt, r, "F")),
            "opuestas": [o.strip() for o in op_raw.split(",") if o.strip()],
        })

    subvias_prohibidas: list[dict[str, Any]] = []
    for r in range(1119, 1133):
        name = cell(gt, r, "C")
        if name is None:
            continue
        proh = [to_str(cell(gt, r, c)) for c in range(4, 11) if cell(gt, r, c) is not None]
        subvias_prohibidas.append({"nombre": str(name), "viasProhibidas": proh})

    subvias_permitidas_por_via: dict[str, list[str]] = {}
    via_cols = list(range(column_index_from_string("M"), column_index_from_string("W") + 1))
    for c in via_cols:
        via_name = to_str(cell(gt, 1118, c))
        if not via_name:
            continue
        mode = "permitidas"
        allowed: list[str] = []
        for r in range(1119, 1135):
            v = cell(gt, r, c)
            if v is None:
                continue
            s = str(v)
            if "PROHIBIDAS" in s.upper():
                mode = "prohibidas"
            elif "PERMITIDAS" in s.upper():
                mode = "permitidas"
            elif mode == "permitidas":
                allowed.append(s)
        subvias_permitidas_por_via[via_name] = allowed

    nivel_magia = [
        {"int": to_num(cell(gt, r, "P")), "nivelMagia": to_num(cell(gt, r, "Q"))}
        for r in range(1065, 1085)
    ]

    num_conjuros_la = [
        {
            "nivelVia": to_num(cell(gt, r, "S")),
            "viaMayor": to_num(cell(gt, r, "T")),
            "viaMenor": to_num(cell(gt, r, "U")),
        }
        for r in range(1065, 1085)
    ]

    magia_innata = [
        {"act": to_num(cell(gt, r, "E")), "potencial": to_num(cell(gt, r, "F"))}
        for r in range(1104, 1114)
    ]

    coste_conjuros = [
        {"nivelConjuro": to_num(cell(gt, r, "M")), "coste": to_num(cell(gt, r, "N"))}
        for r in range(1076, 1086)
    ]

    magia_natural_dif = [
        {"nivelEfecto": to_num(cell(gt, r, "G")), "controlPod": to_num(cell(gt, r, "H"))}
        for r in range(1078, 1083)
    ]

    # Spells from Tablas Magia D6:AA680
    conjuros: list[dict[str, Any]] = []
    cur_section = ""
    raw_spells = 0
    for r in range(6, 681):
        name = cell(gtm, r, "D")
        if name is None:
            continue
        raw_spells += 1
        s = str(name)
        if s.startswith(">"):
            cur_section = s.lstrip("> ").strip()
            continue
        via_cerrada_raw = to_str(cell(gtm, r, "AA"))
        conjuros.append({
            "fila": r,
            "id": to_str(cell(gtm, r, "B")) or f"row_{r}",
            "nombre": s,
            "seccion": cur_section,
            "via": to_str(cell(gtm, r, "E")),
            "nivel": to_num(cell(gtm, r, "F")),
            "diario": to_str(cell(gtm, r, "G")),
            "tipo": to_str(cell(gtm, r, "H")),
            "accion": to_str(cell(gtm, r, "I")),
            "intReq": {
                "base": to_num(cell(gtm, r, "J")),
                "intermedio": to_num(cell(gtm, r, "K")),
                "avanzado": to_num(cell(gtm, r, "L")),
                "arcano": to_num(cell(gtm, r, "M")),
            },
            "zeon": {
                "base": to_num(cell(gtm, r, "N")),
                "intermedio": to_num(cell(gtm, r, "O")),
                "avanzado": to_num(cell(gtm, r, "P")),
                "arcano": to_num(cell(gtm, r, "Q")),
            },
            "mantenimiento": {
                "base": to_str(cell(gtm, r, "R")),
                "intermedio": to_str(cell(gtm, r, "S")),
                "avanzado": to_str(cell(gtm, r, "T")),
                "arcano": to_str(cell(gtm, r, "U")),
            },
            "grados": {
                "base": to_str(cell(gtm, r, "V")),
                "intermedio": to_str(cell(gtm, r, "W")),
                "avanzado": to_str(cell(gtm, r, "X")),
                "arcano": to_str(cell(gtm, r, "Y")),
            },
            "efecto": to_str(cell(gtm, r, "Z")),
            "viasCerradas": [v.strip() for v in via_cerrada_raw.split(",") if v.strip()],
        })

    # Invocaciones Z1065:Z1239
    invocaciones: list[dict[str, str]] = []
    cur_inv_cat = "Arcanos"
    raw_inv = 0
    for r in range(1065, 1240):
        v = cell(gt, r, "Z")
        if v is None:
            continue
        raw_inv += 1
        s = str(v)
        if s.startswith(">"):
            cur_inv_cat = s.lstrip("> ").strip()
        else:
            invocaciones.append({"nombre": s, "categoria": cur_inv_cat})

    return {
        "vias": vias,
        "subviasProhibidas": subvias_prohibidas,
        "subviasPermitidasPorVia": subvias_permitidas_por_via,
        "nivelMagia": nivel_magia,
        "numConjurosLA": num_conjuros_la,
        "magiaInnata": magia_innata,
        "costeConjuros": coste_conjuros,
        "magiaNaturalDifBase": magia_natural_dif,
        "teoremas": non_empty_list(gt, 1075, 1079, "E"),
        "especialidadesConjurador": non_empty_list(gt, 1075, 1088, "I"),
        "tiposConjuro": non_empty_list(gt, 1075, 1080, "K"),
        "invocaciones": invocaciones,
        "conjuros": conjuros,
    }, {
        "Tabla_VíasOpuestas": len(vias),
        "Tabla_NivelMagia": len(nivel_magia),
        "Tabla_NumeroConjurosLA": len(num_conjuros_la),
        "Tabla_MagiaInnata": len(magia_innata),
        "Tabla_MagiaNatural_DifBase": len(magia_natural_dif),
        "Tabla_Conjuros": raw_spells,
        "Invocaciones": raw_inv,
    }


def extract_metamagic(gmeta: dict[tuple[int, int], Any]) -> tuple[list[dict[str, Any]], dict[str, int]]:
    """
    Extrae el árbol completo de nodos de Metamagia desde la hoja `Metamagia`
    identificando pares (nombre, nivel, coste) en su cuadrícula visual.
    """
    nodes: list[dict[str, Any]] = []
    seen_coords: set[tuple[int, int]] = set()
    # Scan grid for numeric cost cells in rows 10..65 next to/below "Nv X" labels
    for r in range(8, 66):
        for c in range(2, 36):
            val = clean_val(gmeta.get((r, c)))
            if isinstance(val, str) and not val.startswith("Nv ") and val not in (
                "Sí", "No", "Categoría:", "Habilidades metamágicas", "Nivel de Magia",
                "Nivel Máximo", "Nivel Usado", "Metamagia", "Nivel de Magia usado",
            ) and len(val) > 3 and not val.startswith("=") and not val.startswith("("):
                # Look nearby for cost (5, 10, 20, etc.) and "Nv X"
                cost = None
                level = None
                for dr in range(0, 5):
                    for dc in range(0, 4):
                        nv = clean_val(gmeta.get((r + dr, c + dc)))
                        if isinstance(nv, str) and re.match(r"^Nv\s+\d+$", nv):
                            level = int(nv.split()[1])
                        elif isinstance(nv, int) and nv in (5, 10, 15, 20, 25, 30, 40) and (dr >= 1 or dc >= 1):
                            if cost is None and (r + dr, c + dc) != (r, c):
                                cost = nv
                if cost is not None and (r, c) not in seen_coords:
                    seen_coords.add((r, c))
                    nodes.append({
                        "fila": r,
                        "col": c,
                        "nombre": val,
                        "costeNivel": cost,
                        "nivelArquetipo": level,
                    })
    return nodes, {"Metamagia_nodos": len(nodes)}


def extract_sheele(gs: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    tipos: list[dict[str, Any]] = []
    elem_cols = {
        "Aire": "G", "Agua": "H", "Fuego": "I", "Tierra": "J",
        "Luz": "K", "Oscuridad": "L", "Naturaleza": "M", "Ilusión": "N",
    }
    for r in range(5, 13):
        tname = cell(gs, r, "C")
        if tname is None:
            continue
        ts = str(tname)
        ec = elem_cols.get(ts)
        stats: dict[str, int] = {}
        if ec:
            for sr in range(18, 26):
                sname = to_str(cell(gs, sr, "F"))
                if sname:
                    stats[sname.upper()] = int(to_num(cell(gs, sr, ec)))
        tipos.append({
            "tipo": ts,
            "nombrePorDefecto": to_str(cell(gs, r, "G")),
            "stats": stats,
        })

    escala_zeon = [
        {"controlar": to_num(cell(gs, r, "I")), "zeonMaximo": to_num(cell(gs, r, "J"))}
        for r in range(5, 14)
        if cell(gs, r, "I") is not None
    ]

    mejoras: list[dict[str, Any]] = []
    cur_group = "Generales"
    raw_mej = 0
    for r in range(91, 198):
        name = cell(gs, r, "C")
        if name is None:
            continue
        raw_mej += 1
        s = str(name)
        if s.startswith(">"):
            cur_group = s.lstrip("> ").strip()
            continue
        mejoras.append({
            "fila": r,
            "nombre": s,
            "grupo": cur_group,
            "enCuadroPoderes": bool(to_num(cell(gs, r, "G"))),
            "descripcion": to_str(cell(gs, r, "L")),
        })

    poderes_base: list[dict[str, Any]] = []
    cur_tipo = ""
    for r in range(203, 243):
        c_val = cell(gs, r, "C")
        e_val = cell(gs, r, "E")
        if c_val is None:
            continue
        cs = str(c_val)
        if cs in elem_cols:
            cur_tipo = cs
            p1 = to_str(cell(gs, r, "E"))
            p2 = to_str(cell(gs, r, "F"))
            poderes_base.append({"tipo": cur_tipo, "poderes": [p for p in [p1, p2] if p], "descripciones": {}})
        elif cur_tipo and poderes_base and poderes_base[-1]["tipo"] == cur_tipo:
            poderes_base[-1]["descripciones"][cs] = to_str(e_val)

    return {
        "tipos": tipos,
        "vinculadaOpciones": non_empty_list(gs, 4, 6, "L"),
        "escalaZeon": escala_zeon,
        "mejoras": mejoras,
        "poderesBase": poderes_base,
    }, {
        "Sheele_Tipos": len(tipos),
        "Sheele_EscalaZeon": len(escala_zeon),
        "Sheele_Mejoras": raw_mej,
    }


def extract_psychic(gt: dict[tuple[int, int], Any], gtp: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    disciplinas = [
        {
            "nombre": to_str(cell(gt, r, "D")),
            "modificador": to_str(cell(gt, r, "E")),
        }
        for r in range(1190, 1203)
        if cell(gt, r, "D") is not None
    ]

    pot_by_vol = [
        {"vol": to_num(cell(gt, r, "W")), "potencial": to_num(cell(gt, r, "X"))}
        for r in range(1064, 1084)
    ]

    pot_by_cv = [
        {"cvs": to_num(cell(gt, r, "L")), "bonusPotPsi": to_num(cell(gt, r, "M"))}
        for r in range(1104, 1114)
    ]

    patrones = [
        {
            "nombre": to_str(cell(gt, r, "D")),
            "coste": to_num(cell(gt, r, "E")),
            "coste2": to_num(cell(gt, r, "F")),
            "descripcion": to_str(cell(gt, r, "G")),
            "opuesto": to_str(cell(gt, r, "H")),
            "penalizador": to_str(cell(gt, r, "J")),
            "bonos": to_str(cell(gt, r, "R")),
        }
        for r in range(1210, 1226)
        if cell(gt, r, "D") is not None
    ]

    # Map numeric bonus table from U6:AH111
    bonos_map: dict[str, dict[str, Any]] = {}
    for r in range(7, 112):
        pname = cell(gtp, r, "U")
        if pname is None or str(pname).startswith(">"):
            continue
        bonos_map[str(pname)] = {
            "potMin": to_str(cell(gtp, r, "V")),
            "potFin": to_str(cell(gtp, r, "W")),
            "RUT": to_str(cell(gtp, r, "X")),
            "FAC": to_str(cell(gtp, r, "Y")),
            "MED": to_str(cell(gtp, r, "Z")),
            "DIF": to_str(cell(gtp, r, "AA")),
            "MDF": to_str(cell(gtp, r, "AB")),
            "ABS": to_str(cell(gtp, r, "AC")),
            "CIM": to_str(cell(gtp, r, "AD")),
            "IMP": to_str(cell(gtp, r, "AE")),
            "INH": to_str(cell(gtp, r, "AF")),
            "ZEN": to_str(cell(gtp, r, "AG")),
        }

    tiers = ["RUT", "FAC", "MED", "DIF", "MDF", "ABS", "CIM", "IMP", "INH", "ZEN"]
    poderes: list[dict[str, Any]] = []
    cur_disc = ""
    raw_pow = 0
    for r in range(7, 146):
        name = cell(gtp, r, "D")
        if name is None:
            continue
        raw_pow += 1
        s = str(name)
        if s.startswith(">"):
            cur_disc = s.lstrip("> ").strip()
            continue
        efectos = {tiers[i]: to_str(cell(gtp, r, 9 + i)) for i in range(10)}
        poderes.append({
            "fila": r,
            "nombre": s,
            "disciplina": to_str(cell(gtp, r, "E")) or cur_disc,
            "nivel": to_num(cell(gtp, r, "F")),
            "mantenido": to_str(cell(gtp, r, "G")),
            "accion": to_str(cell(gtp, r, "H")),
            "efectos": efectos,
            "bonos": bonos_map.get(s),
        })

    matriciales = non_empty_list(gtp, 8, 11, "AK")

    return {
        "disciplinas": disciplinas,
        "potencialPorVol": pot_by_vol,
        "potencialPorCV": pot_by_cv,
        "patronesMentales": patrones,
        "poderes": poderes,
        "poderesMatriciales": matriciales,
    }, {
        "Tabla_DisciplinasPsi": len(disciplinas),
        "Tabla_PotPsi": len(pot_by_vol),
        "Tabla_PotPsitporCV": len(pot_by_cv),
        "Tabla_PatronesM": len(patrones),
        "Tabla_PoderesPsi": raw_pow,
    }


def extract_creatures(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    esenciales: list[dict[str, Any]] = []
    cur_cat = ""
    raw_es = 0
    for r in range(1249, 1456):
        name = cell(gt, r, "E")
        if name is None:
            continue
        raw_es += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        esenciales.append({
            "fila": r,
            "nombre": s,
            "categoria": cur_cat,
            "gnosis": to_num(cell(gt, r, "F")),
            "coste": to_num(cell(gt, r, "G")),
            "implementada": to_str(cell(gt, r, "I")),
        })

    poderes: list[dict[str, Any]] = []
    cur_cat = ""
    raw_pod = 0
    for r in range(1249, 1756):
        name = cell(gt, r, "O")
        if name is None:
            continue
        raw_pod += 1
        s = str(name)
        if s.startswith(">"):
            cur_cat = s.lstrip("> ").strip()
            continue
        poderes.append({
            "fila": r,
            "nombre": s,
            "categoria": cur_cat,
            "gnosis": to_num(cell(gt, r, "P")),
            "coste": to_num(cell(gt, r, "Q")),
        })

    return {
        "habilidadesEsenciales": esenciales,
        "poderesCriatura": poderes,
        "listaPoderesCriatura": non_empty_list(gt, 1247, 1336, "W"),
        "listaHabilidadesEsenciales": non_empty_list(gt, 1338, 1425, "W"),
    }, {
        "Tabla_HabEsenciales": raw_es,
        "Tabla_PodCriatura": raw_pod,
    }


def extract_elan(gt: dict[tuple[int, int], Any]) -> tuple[dict[str, Any], dict[str, int]]:
    deidades: list[dict[str, Any]] = []
    cur_deity: dict[str, Any] | None = None
    raw_rows = 0
    for r in range(1764, 1964):
        name = cell(gt, r, "E")
        g_val = cell(gt, r, "G")
        if name is None:
            continue
        raw_rows += 1
        if str(g_val) == "Elan" or str(name) in (
            "Mikael", "Zemial", "Uriel", "Jedah", "Gabriel", "Noah", "Rafael",
            "Erebus", "Azrael", "Abbadon", "Barakiel", "Eriol", "Edamiel", "Meseguis",
            "Personalizado", "Elan Personalizado",
        ):
            cur_deity = {"nombre": str(name), "dones": []}
            deidades.append(cur_deity)
            continue
        if cur_deity is not None:
            cur_deity["dones"].append({
                "fila": r,
                "nombre": str(name),
                "elanMin": to_num(cell(gt, r, "G")),
                "requisito": to_str(cell(gt, r, "H")),
                "coste": to_num(cell(gt, r, "I")),
                "descripcion": to_str(cell(gt, r, "L")),
            })

    deity_names = {
        "Mikael", "Zemial", "Uriel", "Jedah", "Gabriel", "Noah", "Rafael",
        "Erebus", "Azrael", "Abbadon", "Barakiel", "Eriol", "Edamiel", "Meseguis",
    }
    modificadores: list[dict[str, Any]] = []
    cur_m_deity: dict[str, Any] | None = None
    mod_rows = 0
    for r in range(1764, 1885):
        t_val = cell(gt, r, "T")
        u_val = cell(gt, r, "U")
        v_val = cell(gt, r, "V")
        x_val = cell(gt, r, "X")
        if t_val is None and v_val is None and x_val is None:
            continue
        mod_rows += 1
        if t_val is not None and str(t_val).strip() in deity_names:
            cur_m_deity = {"deidad": str(t_val).strip(), "menor50": [], "mayor50": [], "penalizadores": []}
            modificadores.append(cur_m_deity)
            continue
        if cur_m_deity is not None:
            if t_val is not None:
                cur_m_deity["menor50"].append({"evento": str(t_val), "valor": to_num(u_val)})
            if v_val is not None:
                cur_m_deity["mayor50"].append({"evento": str(v_val), "valor": to_num(cell(gt, r, "W"))})
            if x_val is not None:
                cur_m_deity["penalizadores"].append({"evento": str(x_val), "valor": to_num(cell(gt, r, "Y"))})

    return {
        "deidades": deidades,
        "modificadores": modificadores,
        "listaLuzYOscuridad": non_empty_list(gt, 1763, 1776, "C"),
    }, {
        "Tabla_Elan_rows": raw_rows,
        "Tabla_Elan_deidades": len(deidades),
        "Tabla_ModElan_rows": mod_rows,
        "Tabla_ModElan_deidades": len(modificadores),
    }


def write_json(name: str, payload: Any) -> int:
    path = DATA_DIR / name
    text = json.dumps(payload, ensure_ascii=False, indent=2)
    path.write_text(text, encoding="utf-8")
    return len(text.encode("utf-8"))


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Loading cached values from {XLSM} ...")
    wb = openpyxl.load_workbook(str(XLSM), data_only=True, read_only=True)

    gt = load_sheet_grid(wb, "Tablas")
    gtm = load_sheet_grid(wb, "Tablas Magia")
    gtt = load_sheet_grid(wb, "Tablas Técnicas")
    gs = load_sheet_grid(wb, "Tablas Sheele")
    gtp = load_sheet_grid(wb, "Tablas psiquica")
    gpds = load_sheet_grid(wb, "PDs")
    gki = load_sheet_grid(wb, "Ki")
    gmeta = load_sheet_grid(wb, "Metamagia")
    wb.close()

    manifest: dict[str, Any] = {"sourceFile": "referencia/Ficha Anima v8.7.0.xlsm", "files": {}, "tableCounts": {}}

    jobs = [
        ("core_tables.json", extract_core_tables(gt)),
        ("races.json", extract_races(gt)),
        ("categories.json", extract_categories(gt)),
        ("secondary_skills.json", extract_secondary_skills(gt, gpds)),
        ("cultural_roots.json", extract_cultural_roots(gt)),
        ("advantages.json", extract_advantages(gt)),
        ("equipment.json", extract_equipment(gt)),
        ("combat_arts.json", extract_combat_arts(gt)),
        ("ki_techniques.json", extract_ki_techniques(gtt, gki)),
        ("magic.json", extract_magic(gt, gtm)),
        ("metamagic.json", extract_metamagic(gmeta)),
        ("sheele.json", extract_sheele(gs)),
        ("psychic.json", extract_psychic(gt, gtp)),
        ("creatures.json", extract_creatures(gt)),
        ("elan.json", extract_elan(gt)),
    ]

    for fname, (data, counts) in jobs:
        sz = write_json(fname, data)
        manifest["files"][fname] = {"bytes": sz, "tables": counts}
        manifest["tableCounts"].update(counts)
        print(f"  Wrote src/data/{fname} ({sz:,} bytes) -> {counts}")

    write_json("_extraction_manifest.json", manifest)
    print(f"Done! {len(jobs)} data files extracted.")


if __name__ == "__main__":
    main()
