# -*- coding: utf-8 -*-
"""
Extractor integral del Bestiario de Anima: Beyond Fantasy.
Solo lee ./referencia/ (estrictamente solo lectura) y genera 7 catálogos JSON
en src/data/bestiary/ con solo bloques mecánicos (sin lore literario íntegro ni imágenes).

Fuentes:
  1. Core Exxet Cap. 27 (pp. 319-334) -> seres_core.json
  2. Los que Caminaron con Nosotros Cap. 1 (pp. 8-167) -> seres_lqc.json
  3. Complemento Web Vol. 1 (pp. 7-13, excluye Dragón de Gaira duplicado) -> seres_web.json
  4. Core Exxet Cap. 25 (pp. 300-303, sin Animales) -> arquetipos_core.json
  5. Gaïa Vol. I (Arquetipos genéricos, pp. 37-242) -> arquetipos_gaia1.json
  6. Gaïa Vol. II (Arquetipos genéricos, pp. 29-156) -> arquetipos_gaia2.json
  7. Animales (Core p.303 + Gaïa I pp.298-299 + animales de Gaïa II) -> animales.json
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
REF = ROOT / "referencia"
OUT_DIR = ROOT / "src" / "data" / "bestiary"

CORE_PDF = REF / "edoc.site_anima-beyond-fantasy-core-exxet.pdf"
LQC_PDF = REF / "Anima Los que Caminaron con Nosotros.pdf"
GAIA1_PDF = REF / "Anima_Beyond_Fantasy_Gaia_Volumen_I_Más_Allá_de_los_Sueños.pdf"
GAIA2_PDF = REF / "Anima_Beyond_Fantasy_Gaia_Volumen_II_Más_Allá_del_Espejo.pdf"
WEB1_PDF = REF / "anima_Complemento_Web_Anima_Vol_1.pdf"

# Cargar categorías y secundarias oficiales del proyecto
CATEGORIES_DATA = json.loads((ROOT / "src" / "data" / "categories.json").read_text(encoding="utf-8"))
VALID_CATEGORIES: list[str] = [c["nombre"] for c in CATEGORIES_DATA["categorias"]]

SEC_SKILLS_DATA = json.loads((ROOT / "src" / "data" / "secondary_skills.json").read_text(encoding="utf-8"))
OFFICIAL_SKILLS: list[str] = [s["nombre"] for s in SEC_SKILLS_DATA if s.get("oficial")]


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s).strip().lower()


def slugify(s: str) -> str:
    s = norm(s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "item"


def clean_ws(s: str) -> str:
    s = s.replace("\u00a0", " ").replace("\u2019", "'").replace("´", "'").replace("`", "'")
    s = s.replace("\u2013", "-").replace("\u2014", "-")
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{2,}", "\n", s)
    return s.strip()


def unspace_caps(s: str) -> str:
    """Corrige títulos espaciados tipo 'L u m i n a r i a' -> 'Luminaria'."""
    t = s.strip()
    # Solo si la mayoría de tokens son de 1 letra
    tokens = t.split()
    if len(tokens) >= 4 and sum(1 for tok in tokens if len(tok) == 1) / len(tokens) >= 0.7:
        # Reconstruir respetando dobles espacios originales como separador de palabras
        parts = re.split(r" {2,}|\t+", t)
        joined = " ".join("".join(p.split()) for p in parts if p.strip())
        # Arreglar separaciones obvias si venían con un solo espacio
        if len(joined.split()) == 1 and len(joined) > 10:
            fixes = {
                "DoncelladelaLuz": "Doncella de la Luz",
                "SeñordelasTinieblas": "Señor de las Tinieblas",
                "Señordelas": "Señor de las",
            }
            for k, v in fixes.items():
                if joined == k:
                    return v
        return joined
    return re.sub(r"\s+", " ", t).strip()


# Mapeo de categorías oficiales (tolerante a erratas de los PDFs)
CAT_MAP: dict[str, str] = {norm(c): c for c in VALID_CATEGORIES}
CAT_ALIASES: dict[str, str] = {
    "nobel": "Novel",
    "noble": "Novel",
    "novell": "Novel",
    "convocador": "Conjurador",
    "guerrero convocador": "Guerrero Conjurador",
    "maestro de armas": "Maestro en Armas",
    "maestro en armas": "Maestro en Armas",
    "asesina": "Asesino",
    "guerrero acróbata": "Guerrero Acróbata",
    "guerrero acrobata": "Guerrero Acróbata",
    "guerrero á crobata": "Guerrero Acróbata",
    "guerrero mentalista": "Guerrero Mentalista",
    "paladin oscuro": "Paladín Oscuro",
    "paladin": "Paladín",
    "ladron": "Ladrón",
}


def map_category(raw: str) -> str:
    n = norm(raw)
    n = re.sub(r"\s*\([^)]*\)\s*$", "", n).strip()
    n = n.rstrip(".;:,")
    if n in CAT_MAP:
        return CAT_MAP[n]
    if n in CAT_ALIASES:
        return CAT_ALIASES[n]
    # Búsqueda parcial por prefijo/igualdad
    for k, v in CAT_ALIASES.items():
        if n == k or n.startswith(k + " "):
            return v
    for k, v in CAT_MAP.items():
        if n.startswith(k):
            return v
    return raw.strip()


# Mapeo de habilidades secundarias
SKILL_MAP: dict[str, str] = {norm(s): s for s in OFFICIAL_SKILLS}
SKILL_ALIASES: dict[str, str] = {
    "esconderse": "Ocultarse",
    "sigilio": "Sigilo",
    "resisitir el dolor": "Res. Dolor",
    "resistir el dolor": "Res. Dolor",
    "resistir dolor": "Res. Dolor",
    "proezas de fuerza": "P. Fuerza",
    "proezas de fuerzas": "P. Fuerza",
    "proezas fuerza": "P. Fuerza",
    "valoracion magica": "V. Mágica",
    "v. magica": "V. Mágica",
    "trucos de manos": "T. Manos",
    "t. manos": "T. Manos",
    "tramperia": "Trampería",
    "navegacion": "Navegación",
    "persuasion": "Persuasión",
    "tasacion": "Tasación",
    "musica": "Música",
    "cerrajeria": "Cerrajería",
    "tactica": "Tactica",
    "ocultacion del ki": "Ocultación Ki",
    "ocultacion ki": "Ocultación Ki",
    "deteccion del ki": "Detección Ki",
    "deteccion ki": "Detección Ki",
    "confeccion": "Confección",
    "orfebreria": "Orfebrería",
    "caligrafia ritual": "Caligrafía ritual",
    "confeccion de marionetas": "Conf. marionetas",
    "conf. marionetas": "Conf. marionetas",
    "herbolaria": "Herbolaria",
    "herboristeria": "Herbolaria",
    "estetica": "Estilo",
    "abrir cerraduras": "Cerrajería",
    "robar": "Robo",
    "ocultacion": "Ocultarse",
    "bailar": "Baile",
    "rastreas": "Rastrear",
}


def map_skill(raw: str) -> str:
    n = norm(raw)
    n = re.sub(r"\([^)]*\)", "", n).strip().rstrip(".,;:")
    if n in SKILL_MAP:
        return SKILL_MAP[n]
    if n in SKILL_ALIASES:
        return SKILL_ALIASES[n]
    return raw.strip()


def clean_pdf_lines(text: str) -> list[str]:
    """Elimina cabeceras/pies de página, marcas de agua y líneas decorativas."""
    out: list[str] = []
    for raw in text.splitlines():
        l = raw.replace("\u00a0", " ").strip()
        if not l:
            continue
        # Marcas de agua / créditos / números de página espaciados
        if "Eduardo De la Flor" in l:
            continue
        if re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", l):
            continue
        if re.match(r"^Ilustrado por\b", l, re.I):
            continue
        if re.match(r"^[0-9\s]{3,12}$", l) and len(re.findall(r"\d", l)) <= 3 and ("  " in l or "\t" in raw or len(l.split()) >= 2):
            continue
        if l in {"8", "", "", "¡Miau!"}:
            continue
        if re.match(r"^Tabla\s+[IVX0-9]+\s*:", l, re.I):
            continue
        if re.match(r"^(Ra[ií]ces culturales y clase social|Valor$|Clase social$|Equipo inicial$)", l, re.I):
            continue
        out.append(l)
    return out


def extract_range_text(doc: pymupdf.Document, p1_start: int, p1_end: int) -> list[tuple[int, str]]:
    """Devuelve lista de (pagina_1idx, linea_limpia) para un rango de páginas."""
    rows: list[tuple[int, str]] = []
    for p1 in range(p1_start, p1_end + 1):
        txt = doc[p1 - 1].get_text()
        for l in clean_pdf_lines(txt):
            rows.append((p1, l))
    return rows


def parse_first_int(s: str) -> int | None:
    if not s:
        return None
    m = re.search(r"-?\d+(?:\.\d{3})*", s)
    if not m:
        return None
    return int(m.group(0).replace(".", ""))


def parse_stats_compact(text: str) -> dict[str, int | None]:
    stats: dict[str, int | None] = {}
    # Corrige erratas tipo "CON 9:" o "DES 4:" o "CON:" o "Vol: -"
    fixed = re.sub(r"\b(AGI|DES|CON|FUE|PER|INT|VOL|POD)\s+(\d+)\s*:", r"\1: \2", text, flags=re.I)
    for k in ["AGI", "DES", "CON", "FUE", "PER", "INT", "VOL", "POD"]:
        m = re.search(rf"\b{k}\s*:\s*(-|/|\d+)", fixed, re.I)
        if m:
            v = m.group(1)
            stats[k] = None if v in ("-", "/") else int(v)
    return stats


def parse_res_block(text: str) -> dict[str, int]:
    res: dict[str, int] = {}
    fixed = text.replace(",50", " 50").replace("RE ,", "RE ")
    for k in ["RF", "RE", "RV", "RM", "RP"]:
        m = re.search(rf"\b{k}\s*[:\s]\s*(\d+)", fixed)
        if m:
            res[k] = int(m.group(1))
    return res


def parse_skills_list(text: str) -> list[dict[str, Any]]:
    """Convierte 'Advertir 120 (Olfato 150), Buscar 105, Sigilo 50.' en lista estructurada."""
    if not text:
        return []
    clean = re.sub(r"\s+", " ", text).strip()
    # Cortar posibles pies de página o narrativa pegada tras punto final (ej. ". 1 Hay tantas..." o ". El Emperador...")
    clean = re.sub(r"\s*0,\s*\((\d+)\)", r" 0 (\1)", clean)
    clean = clean.replace("Herbolaria 5 Historia (local) 5", "Herbolaria 5, Historia (local) 5")
    m_cut = re.search(r"\.\s+(?:\d+\b|[A-ZÁÉÍÓÚÑ][a-záéíóúñ])", clean)
    if m_cut:
        clean = clean[: m_cut.start()]
    clean = clean.rstrip(".")
    if norm(clean) in ("ninguna", "ningunas", "variable", "variables", "na", "no"):
        return []
    # Dividir por comas o punto y coma fuera de paréntesis
    parts: list[str] = []
    depth = 0
    buf = []
    for ch in clean:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(0, depth - 1)
        if ch in (",", ";") and depth == 0:
            if buf:
                parts.append("".join(buf).strip())
                buf = []
        else:
            buf.append(ch)
    if buf:
        parts.append("".join(buf).strip())

    skills: list[dict[str, Any]] = []
    for p in parts:
        p = p.strip().rstrip(".")
        if not p:
            continue
        # Casos: "Advertir 100 (70)", "Advertir 100 (Olfato 130)", "Advertir 5(15)", "Ciencia 120 (geología)"
        m = re.match(r"^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ.\s']+?)\s+(\d+)\s*(\([^)]+\))?$", p)
        if m:
            raw_name = m.group(1).strip()
            val = int(m.group(2))
            extra = (m.group(3) or "").strip()
            skills.append({
                "nombre": map_skill(raw_name),
                "nombreOriginal": raw_name,
                "valor": val,
                "nota": extra,
            })
        else:
            # Caso "80 Escuchar" raro o texto suelto
            m2 = re.match(r"^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ.\s']+?)\s*\(([^)]+)\)\s*(\d+)$", p)
            if m2:
                raw_name = m2.group(1).strip()
                skills.append({
                    "nombre": map_skill(raw_name),
                    "nombreOriginal": raw_name,
                    "valor": int(m2.group(3)),
                    "nota": f"({m2.group(2)})",
                })
            elif re.search(r"\d+", p):
                skills.append({
                    "nombre": p,
                    "nombreOriginal": p,
                    "valor": parse_first_int(p) or 0,
                    "nota": "parse_parcial",
                })
    return skills


def parse_compact_entry(
    raw_name: str,
    cat_line: str,
    body_text: str,
    source_meta: dict[str, Any],
) -> dict[str, Any]:
    """Parsea una ficha compacta (Core Cap. 25, Gaïa I, Gaïa II, Animales)."""
    body = re.sub(r"\s+", " ", body_text).strip()
    # Arreglar palabras partidas por guion de salto de línea
    body = re.sub(r"([a-záéíóúñ])- ([a-záéíóúñ])", r"\1\2", body)

    m_cn = re.search(r"Categor[ií]a\s+([^;\n]+?)\s*(?:;\s*|\s+)(?=Nivel\s+\d+)Nivel\s+(\d+)", cat_line, re.I)
    cat_raw = m_cn.group(1).strip() if m_cn else "Novel"
    nivel = int(m_cn.group(2)) if m_cn else 0

    # Extraer línea principal (antes de AGI:)
    idx_agi = re.search(r"\bAGI\s*:", body)
    head = body[: idx_agi.start()].strip() if idx_agi else body

    # Turno, PV, TA, HA, HP/HE/HD, Armas, Daño, Proyección Mágica
    def grab(pattern: str, src: str = head) -> str:
        m = re.search(pattern, src, re.I)
        return m.group(1).strip().rstrip(";,. ") if m else ""

    turno_txt = grab(r"Turno\s*[:\s]\s*([^;]+)")
    if not turno_txt:
        m_bare_t = re.match(r"^(\d+(?:/\d+)?)\s*;\s*Pv\b", head, re.I)
        if m_bare_t:
            turno_txt = m_bare_t.group(1)
    pv_txt = grab(r"\bPv\s*[:\s]\s*([^;]+)")
    ta_txt = grab(r"\bTA\s*[:\s]\s*([^;]+)")
    ha_txt = grab(r"\bHA\s*[:\s]?\s*(\d[^;]*)")
    hp_txt = grab(r"\bHP\s*[:\s]?\s*([^;]+)")
    he_txt = grab(r"\bHE\s*[:\s]?\s*([^;]+)")
    hd_txt = grab(r"\bHD\s*[:\s]?\s*([^;]+)")
    armas_txt = grab(r"\bArmas?\s*[:\s]\s*([^;]+?)(?=\s*;\s*Daño|\s+Daño\b|$)")
    dano_txt = grab(r"\bDaño\s*[:\s]\s*([^;]+)")
    pm_txt = grab(r"Proyecci[oó]n\s+M[aá]gica\s*[:\s]\s*([^;]+)")

    # Extraer bloque stats y el resto
    stats = parse_stats_compact(body)
    after_stats = body
    m_pod = re.search(r"\bPOD\s*:\s*(?:-|/|\d+)\s*(.*)$", body, re.I)
    if m_pod:
        after_stats = m_pod.group(1).strip()

    # Separar secciones etiquetadas después de POD:
    # Habilidades:, ACT, Convocar, Acumulaciones, Ki, Habilidades del Ki, Especial, Resistencias
    def slice_label(lbl_pat: str, stop_pat: str, txt: str) -> str:
        m = re.search(lbl_pat, txt, re.I)
        if not m:
            return ""
        rest = txt[m.end():]
        ms = re.search(stop_pat, rest, re.I)
        return (rest[:ms.start()] if ms else rest).strip().rstrip("; ")

    all_stops = r"(?=\b(?:Habilidades\s+del\s+Ki|Habilidades|Especial|Resistencias|ACT|Convocar|Acumulaciones|Ki|Nota|Potencial\s+Ps[ií]quico|Proyecci[oó]n\s+Ps[ií]quica)\s*[:\s]|$)"
    hab_txt = slice_label(r"\bHabilidades\s*:\s*", all_stops, after_stats)
    # Caso especial "Habilidades del Ki"
    hab_ki_txt = slice_label(r"\bHabilidades\s+del\s+Ki\s*:\s*", all_stops, after_stats)
    especial_txt = slice_label(r"\bEspecial\s*:\s*", r"(?=\b(?:Resistencias|Nota|Habilidades\s+del\s+Ki|ACT|Convocar)\s*[:\s]|$)", after_stats)
    res_txt = slice_label(r"\bResistencias\s*:\s*", r"(?=\bNota\s*:|$)", after_stats)
    nota_txt = slice_label(r"\bNota\s*:\s*", r"$", after_stats)

    # Magia / Convocatoria
    act_val: int | None = None
    zeon_val: int | None = None
    nivel_via_txt = ""
    m_act = re.search(r"\bACT\s*[:\s]\s*(\d+)", after_stats, re.I)
    if m_act:
        act_val = int(m_act.group(1))
    m_zeon = re.search(r"\bZeon\s*[:\s]\s*([\d.]+)", after_stats, re.I)
    if m_zeon:
        zeon_val = int(m_zeon.group(1).replace(".", ""))
    m_nv = re.search(r"Nivel\s+en\s+V[ií]a\s*[:\s]\s*([^.;]+)", after_stats, re.I)
    if m_nv:
        nivel_via_txt = m_nv.group(1).strip()

    convocar_vals: dict[str, int] = {}
    for ck, field in [("Convocar", "convocar"), ("Dominar", "dominar"), ("Controlar", "dominar"), ("Atar", "atar"), ("Desconvocar", "desconvocar")]:
        mc = re.search(rf"\b{ck}\s*[:\s]\s*(\d+)", after_stats, re.I)
        if mc:
            convocar_vals[field] = int(mc.group(1))

    # Ki
    ki_txt = slice_label(r"\bKi\s*:\s*", all_stops, after_stats)
    acum_txt = slice_label(r"\bAcumulaciones?\s*:\s*", all_stops, after_stats)

    # Si no había HA pero había nota tipo "HA 50; HP 50" sin punto y coma o con coma
    def clean_num(s: str) -> int | None:
        return parse_first_int(s) if s else None

    # Detectar Acumulación de daño en Especial o PV
    es_acum = bool(re.search(r"acumulaci[oó]n", f"{pv_txt} {hd_txt} {especial_txt}", re.I))

    hd_val: int | None = None
    hd_tipo = ""
    if hp_txt:
        hd_val = clean_num(hp_txt)
        hd_tipo = "HP"
    elif he_txt:
        hd_val = clean_num(he_txt)
        hd_tipo = "HE"
    elif hd_txt:
        hd_val = clean_num(hd_txt)
        hd_tipo = "Acumulación" if re.search(r"acum", hd_txt, re.I) else "HD"

    # Parsear resistencias
    res = parse_res_block(res_txt)
    if not res:
        res = parse_res_block(after_stats)

    # Tipo de ser
    tipo_ser = "Natural"
    if source_meta["seccion"] == "animales":
        tipo_ser = "Natural"

    nombre = re.sub(r"\s+", " ", raw_name).strip().rstrip(".,;:")
    # Limpiar encabezados pegados y erratas de acentuación obvias en títulos
    nombre = re.sub(r"^(COMUNES|MALEANTES|LUCHADORES Y SOLDADOS|MÍSTICOS|ANIMALES)\s+", "", nombre).strip()
    title_fixes = {
        "Guardía Manterro": "Guardia Manterro",
        "Guardía de Sangre Arquetípico": "Guardia de Sangre Arquetípico",
        "Guia profesional": "Guía profesional",
        "Chaman": "Chamán",
    }
    nombre = title_fixes.get(nombre, nombre)

    item: dict[str, Any] = {
        "id": f"{source_meta['idPrefix']}-{slugify(nombre)}",
        "nombre": nombre,
        "subtitulo": source_meta.get("subtitulo", ""),
        "seccion": source_meta["seccion"],
        "subseccion": source_meta.get("subseccion", ""),
        "fuente": source_meta["fuente"],
        "pagina": source_meta["pagina"],
        "nivel": nivel,
        "categoria": map_category(cat_raw),
        "categoriaOriginal": cat_raw,
        "tipoCriatura": tipo_ser,
        "gnosis": 10 if source_meta["seccion"] != "animales" else 0,
        "claseTexto": "",
        "pv": clean_num(pv_txt) or 0,
        "pvTexto": pv_txt,
        "acumulacionDano": es_acum,
        "stats": stats,
        "resistencias": res,
        "turno": clean_num(turno_txt),
        "turnoTexto": turno_txt,
        "ha": clean_num(ha_txt),
        "haTexto": ha_txt,
        "hd": hd_val,
        "hdTipo": hd_tipo,
        "hdTexto": hp_txt or he_txt or hd_txt,
        "armasTexto": armas_txt,
        "danoTexto": dano_txt,
        "taTexto": ta_txt,
        "magia": {
            "act": act_val,
            "actTexto": str(act_val) if act_val is not None else "",
            "zeon": zeon_val,
            "proyeccionMagica": clean_num(pm_txt),
            "proyeccionMagicaTexto": pm_txt,
            "nivelMagiaTexto": nivel_via_txt,
            "convocatoria": convocar_vals,
        } if (act_val or zeon_val or pm_txt or nivel_via_txt or convocar_vals) else None,
        "psiquicos": None,
        "ki": {
            "kiTexto": ki_txt,
            "acumulacionesTexto": acum_txt,
            "habilidadesTexto": hab_ki_txt,
            "tecnicasTexto": "",
        } if (ki_txt or acum_txt or hab_ki_txt) else None,
        "habilidadesEsenciales": [],
        "poderes": [],
        "especial": especial_txt,
        "tamanoTexto": "",
        "regeneracionTexto": "",
        "movimientoTexto": "",
        "cansancioTexto": "",
        "habilidadesSecundarias": parse_skills_list(hab_txt),
        "notaMecanica": nota_txt,
        "formatoOrigen": "compacto",
    }
    return item


def extract_compact_section(
    doc: pymupdf.Document,
    p_start: int,
    p_end: int,
    id_prefix: str,
    seccion: str,
    fuente: str,
    region_rules: list[tuple[int, str, str]] | None = None,
    sub_header_fn=None,
) -> list[dict[str, Any]]:
    """
    Extrae bloques compactos ('Categoría X; Nivel N') continuando entre páginas.
    """
    rows = extract_range_text(doc, p_start, p_end)
    entries: list[dict[str, Any]] = []
    # Localizar todos los índices donde aparece 'Categoría ...; Nivel N' (incl. 'Categoría Noble Nivel 3' sin ';')
    anchors: list[int] = []
    for idx, (p1, l) in enumerate(rows):
        if re.search(r"^Categor[ií]a\s+[^;]{2,35}(?:;\s*|\s+)Nivel\s+\d+", l, re.I):
            anchors.append(idx)

    # Seguimiento de subsección (por página o encabezado en texto)
    current_sub = ""
    for ai, anchor in enumerate(anchors):
        p1, cat_line = rows[anchor]
        # Nombre = línea inmediatamente anterior que no sea basura ni final de entrada previa
        name_idx = anchor - 1
        while name_idx >= 0 and (
            re.match(r"^(COMUNES|MALEANTES|LUCHADORES Y SOLDADOS|M[IÍ]STICOS|ANIMALES|A n i m a l e s)$", rows[name_idx][1], re.I)
            or rows[name_idx][1].startswith("Arquetipos genéricos")
            or rows[name_idx][1].endswith(".")
            or len(rows[name_idx][1]) > 75
        ):
            name_idx -= 1
        # Evitar retroceder hasta la entrada anterior
        if ai > 0 and name_idx <= anchors[ai - 1]:
            raw_name = rows[anchor - 1][1]
        else:
            raw_name = rows[name_idx][1] if name_idx >= 0 else f"SinNombre_{p1}_{anchor}"
        # Si la línea justo antes del nombre tiene un encabezado de sección, actualizar subsección
        search_from = (anchors[ai - 1] + 1) if ai > 0 else 0
        for j in range(search_from, anchor):
            if sub_header_fn:
                new_sub = sub_header_fn(rows[j][0], rows[j][1])
                if new_sub:
                    current_sub = new_sub

        # Cuerpo = desde anchor+1 hasta el inicio del siguiente nombre (o fin de Resistencias/Nota)
        if ai + 1 < len(anchors):
            next_anchor = anchors[ai + 1]
            # retroceder 1 para el nombre de la siguiente entrada
            body_end = next_anchor - 1
            # Si hay encabezados de sección antes del siguiente nombre, cortar ahí
            for j in range(anchor + 1, body_end):
                txt_j = rows[j][1]
                if re.match(r"^(COMUNES|MALEANTES|LUCHADORES Y SOLDADOS|M[IÍ]STICOS|ANIMALES|A n i m a l e s)$", txt_j, re.I) or "Arquetipos genéricos" in txt_j:
                    body_end = j
                    break
        else:
            body_end = len(rows)

        # Además, cortar en el primer punto final tras "Resistencias:" si hay texto narrativo posterior
        body_lines: list[str] = []
        seen_res = False
        for j in range(anchor + 1, body_end):
            lj = rows[j][1]
            if seen_res:
                # Permitir continuación de Resistencias (ej. "(75 Mujeres), RP 75.") o "Nota:"
                if re.match(r"^(Nota\s*:|RF|RE|RV|RM|RP|\d+|\()", lj, re.I) or (not body_lines[-1].endswith(".") and len(lj) < 60):
                    body_lines.append(lj)
                    continue
                break
            body_lines.append(lj)
            if re.search(r"\bResistencias\s*:", lj, re.I):
                seen_res = True

        # Determinar subsección desde reglas por página si existe
        sub = current_sub
        if region_rules:
            for rp, rlabel, _ in region_rules:
                if p1 >= rp:
                    sub = rlabel
        # Arreglar casos donde el nombre se partió en dos líneas (ej. "Caballero" / "de la Cruz")
        if raw_name == "de la Cruz":
            raw_name = "Miembro de la Orden de la Cruz"
        item = parse_compact_entry(
            raw_name,
            cat_line,
            "\n".join(body_lines),
            {
                "idPrefix": id_prefix,
                "seccion": seccion,
                "subseccion": sub,
                "fuente": fuente,
                "pagina": p1,
            },
        )
        entries.append(item)
    return entries


# ==============================================================================
# EXTRACTOR DE BLOQUES COMPLETOS (Core Cap. 27, LQC Cap. 1, Complemento Web 1)
# ==============================================================================

FULL_LABELS = [
    ("nivel", r"^Nivel\s*:\s*"),
    ("clase", r"^Clase\s*:\s*"),
    ("pv", r"^Puntos de [Vv]ida\s*:\s*"),
    ("categoria", r"^(?:Categor[ií]a|Profesi[oó]n)\s*:\s*"),
    ("stats", r"^Fue\s*:\s*"),
    ("resistencias", r"^RF\s+\d+"),
    ("turno", r"^Turno\s*:\s*"),
    ("ha", r"^Habilidad de ataque\s*:\s*"),
    ("hd", r"^Habilidad de defensa\s*:\s*"),
    ("dano", r"^Daño\s*:\s*"),
    ("ta", r"^TA\s*:\s*"),
    ("act", r"^(?:ACT|Act)\s*:\s*"),
    ("zeon", r"^Zeon\s*:\s*"),
    ("pm", r"^Proyecci[oó]n\s+[Mm][aá]gica\s*:\s*"),
    ("nivelMagia", r"^Nivel de (?:magia|V[ií]a)\s*:\s*"),
    ("convocar", r"^Convocar\s*:\s*"),
    ("potencialPsi", r"^Potencial Ps[ií]quico\s*:\s*"),
    ("cvLibres", r"^CV Libres\s*:\s*"),
    ("disciplinas", r"^Disciplinas\s*:?\s*$"),
    ("innatos", r"^Innatos\s*:\s*"),
    ("proyPsi", r"^Proyecci[oó]n Ps[ií]quica\s*:\s*"),
    ("ki", r"^Ki\s*:\s*"),
    ("acumKi", r"^Acumulaci[oó]n(?:es)?\s+de\s+Ki\s*:\s*"),
    ("habKi", r"^Habilidades\s+del\s+Ki\s*:\s*"),
    ("habBasicas", r"^Habilidades\s*:\s*"),
    ("tecnicas", r"^T[eé]cnicas\s*:\s*"),
    ("habEsenciales", r"^Habilidades esenciales\s*:\s*"),
    ("habNaturales", r"^Habilidades naturales\s*:\s*"),
    ("poderes", r"^Poderes\s*:\s*"),
    ("especial", r"^Especial\s*:\s*"),
    ("tamano", r"^Tamaño\s*:\s*"),
    ("regeneracion", r"^Regeneraci[oó]n\s*:\s*"),
    ("movimiento", r"^Tipo de movimiento\s*:\s*"),
    ("cansancio", r"^Cansancio\s*:\s*"),
    ("secundarias", r"^Habilidades Secundarias\s*:\s*"),
]


def match_full_label(line: str) -> str | None:
    for key, pat in FULL_LABELS:
        if re.match(pat, line, re.I):
            return key
    return None


def split_comma_list(text: str) -> list[str]:
    if not text:
        return []
    clean = re.sub(r"\s+", " ", text).strip().rstrip(".")
    if norm(clean) in ("ninguna", "ninguno", "na", "no", "-"):
        return []
    parts: list[str] = []
    depth = 0
    buf: list[str] = []
    for ch in clean:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(0, depth - 1)
        if ch == "," and depth == 0:
            item = "".join(buf).strip()
            if item:
                parts.append(item)
            buf = []
        else:
            buf.append(ch)
    item = "".join(buf).strip()
    if item:
        parts.append(item)
    return parts


def parse_full_creature_lines(
    name: str,
    subtitle: str,
    group_name: str,
    lines_slice: list[str],
    meta: dict[str, Any],
) -> dict[str, Any]:
    """Convierte las líneas de un bloque completo de criatura en dict estructurado."""
    fields: dict[str, list[str]] = {}
    cur_key: str | None = None
    in_disciplinas = False
    disc_lines: list[str] = []

    for l in lines_slice:
        # Las líneas "Tamaño: X   Regeneración: Y" y "Tipo de movimiento: X   Cansancio: Y" suelen venir juntas
        if re.search(r"^Tamaño\s*:", l, re.I) and re.search(r"Regeneraci[oó]n\s*:", l, re.I):
            mt = re.match(r"^Tamaño\s*:\s*(.+?)\s+Regeneraci[oó]n\s*:\s*(.+)$", l, re.I)
            if mt:
                fields["tamano"] = [mt.group(1).strip()]
                fields["regeneracion"] = [mt.group(2).strip()]
                cur_key = "regeneracion"
                continue
        if re.search(r"^Tipo de movimiento\s*:", l, re.I) and re.search(r"Cansancio\s*:", l, re.I):
            mm = re.match(r"^Tipo de movimiento\s*:\s*(.+?)\s+Cansancio\s*:\s*(.+)$", l, re.I)
            if mm:
                fields["movimiento"] = [mm.group(1).strip()]
                fields["cansancio"] = [mm.group(2).strip()]
                cur_key = "cansancio"
                continue
        if re.match(r"^Nota\s*:", l, re.I) and cur_key == "secundarias":
            break

        k = match_full_label(l)
        if k:
            if k == "disciplinas":
                in_disciplinas = True
                cur_key = "disciplinas"
                fields.setdefault("disciplinas", [])
                continue
            in_disciplinas = False
            cur_key = k
            fields.setdefault(k, []).append(l)
            # Fin lógico: si ya estamos en secundarias y la línea termina con punto y la siguiente parece prosa larga
        elif cur_key:
            # Cortar prosa narrativa tras Habilidades Secundarias (terminada en punto)
            if cur_key == "secundarias":
                prev = fields["secundarias"][-1]
                if prev.rstrip().endswith(".") and (len(l) > 45 or not re.search(r"\d", l)):
                    break
                if prev.rstrip().endswith(".") and re.match(r"^[A-ZÁÉÍÓÚÑ][a-z]+ [a-z]", l) and not re.search(r"\d", l):
                    break
                if re.match(r"^(Modus operandi|Según|Desde|Como|A pesar|Al contrario|En |El |La |Los |Las |Pocas|Un |Una |Por )", l) and not re.search(r"\d", l):
                    break
            if in_disciplinas:
                disc_lines.append(l)
            fields[cur_key].append(l)

    def join_val(k: str) -> str:
        raw = " ".join(fields.get(k, [])).strip()
        raw = re.sub(r"([a-záéíóúñ])- ([a-záéíóúñ])", r"\1\2", raw)
        if not raw:
            return ""
        # Quitar etiqueta inicial
        raw = re.sub(r"^(?:Nivel|Clase|Puntos de [Vv]ida|Categor[ií]a|Profesi[oó]n|Turno|Habilidad de ataque|Habilidad de defensa|Daño|TA|ACT|Act|Zeon|Proyecci[oó]n\s+[Mm][aá]gica|Nivel de (?:magia|V[ií]a)|Potencial Ps[ií]quico|CV Libres|Innatos|Proyecci[oó]n Ps[ií]quica|Ki|Acumulaci[oó]n(?:es)?\s+de\s+Ki|Habilidades\s+del\s+Ki|Habilidades\s+esenciales|Habilidades\s+naturales|Habilidades\s+Secundarias|Habilidades|T[eé]cnicas|Poderes|Especial|Tamaño|Regeneraci[oó]n|Tipo de movimiento|Cansancio)\s*:\s*", "", raw, flags=re.I)
        return clean_ws(raw)

    nivel_txt = join_val("nivel")
    nivel = parse_first_int(nivel_txt) or 0
    clase_txt = join_val("clase")
    pv_txt = join_val("pv")
    cat_raw = join_val("categoria") or "Novel"
    stats_raw = " ".join(fields.get("stats", []))
    stats = parse_stats_compact(stats_raw)
    res_raw = " ".join(fields.get("resistencias", []))
    res = parse_res_block(res_raw)

    turno_txt = join_val("turno")
    ha_txt = join_val("ha")
    hd_txt = join_val("hd")
    dano_txt = join_val("dano")
    ta_txt = join_val("ta")

    # Tipo de criatura y Gnosis desde Clase:
    gnosis = 0
    mg = re.search(r"(\d+)\s*(?:/\s*\d+)?\s*$", clase_txt)
    if mg:
        gnosis = int(mg.group(1))
    cl_low = norm(clase_txt)
    if "no muerto" in cl_low and "entre mundos" not in cl_low:
        tipo_ser = "No muerto"
    elif "elemental" in cl_low and "entre mundos" in cl_low:
        tipo_ser = "Entre mundos"
    elif "elemental" in cl_low:
        tipo_ser = "Elemental"
    elif "entre mundos" in cl_low:
        tipo_ser = "Entre mundos"
    elif "anima" in cl_low or "espiritu" in cl_low:
        tipo_ser = "Ánima"
    else:
        tipo_ser = "Natural"

    # Magia
    act_txt = join_val("act")
    zeon_txt = join_val("zeon")
    pm_txt = join_val("pm")
    nv_magia = join_val("nivelMagia")
    conv_raw = " ".join(fields.get("convocar", []))
    conv_vals: dict[str, int] = {}
    if conv_raw:
        for ck, field in [("Convocar", "convocar"), ("Dominar", "dominar"), ("Controlar", "dominar"), ("Atar", "atar"), ("Desconvocar", "desconvocar")]:
            mc = re.search(rf"\b{ck}\s*[:\s]\s*(\d+)", conv_raw, re.I)
            if mc:
                conv_vals[field] = int(mc.group(1))

    has_magic = bool(act_txt or zeon_txt or pm_txt or nv_magia or conv_vals)
    magia = {
        "act": parse_first_int(act_txt),
        "actTexto": act_txt,
        "zeon": parse_first_int(zeon_txt),
        "proyeccionMagica": parse_first_int(pm_txt),
        "proyeccionMagicaTexto": pm_txt,
        "nivelMagiaTexto": nv_magia,
        "convocatoria": conv_vals,
    } if has_magic else None

    # Psíquicos
    pot_txt = join_val("potencialPsi")
    cv_txt = join_val("cvLibres")
    proy_psi_txt = join_val("proyPsi")
    innatos_txt = join_val("innatos")
    disc_txt = clean_ws(" ".join(disc_lines))
    has_psi = bool(pot_txt or cv_txt or proy_psi_txt or disc_txt)
    psiquicos = {
        "potencialTexto": pot_txt,
        "cvLibresTexto": cv_txt,
        "disciplinasTexto": disc_txt,
        "innatosTexto": innatos_txt,
        "proyeccionPsiquica": parse_first_int(proy_psi_txt),
        "proyeccionPsiquicaTexto": proy_psi_txt,
    } if has_psi else None

    # Ki
    ki_txt = join_val("ki")
    acum_ki_txt = join_val("acumKi")
    hab_ki_txt = join_val("habKi") or join_val("habBasicas")
    tec_txt = join_val("tecnicas")
    has_ki = bool(ki_txt or acum_ki_txt or hab_ki_txt or tec_txt)
    ki = {
        "kiTexto": ki_txt,
        "acumulacionesTexto": acum_ki_txt,
        "habilidadesTexto": hab_ki_txt,
        "tecnicasTexto": tec_txt,
    } if has_ki else None

    # HD tipo
    hd_num = parse_first_int(hd_txt)
    if re.search(r"acumulaci[oó]n", hd_txt, re.I):
        hd_tipo = "Acumulación"
        hd_num = None
    elif re.search(r"esquiva", hd_txt, re.I):
        hd_tipo = "HE"
    else:
        hd_tipo = "HP" if hd_num is not None else ""

    es_acum = bool(re.search(r"acumulaci[oó]n", f"{pv_txt} {hd_txt}", re.I))

    especial_parts = [join_val("especial"), join_val("habNaturales")]
    especial_txt = " · ".join(p for p in especial_parts if p)

    tamano_txt = join_val("tamano")
    regen_txt = join_val("regeneracion")
    mov_txt = join_val("movimiento")
    cans_txt = join_val("cansancio")
    sec_txt = join_val("secundarias")

    # Notas automáticas sobre reglas especiales no estándar en ficha de PJ
    notas: list[str] = []
    missing_stats = [k for k in ["AGI", "DES", "CON", "FUE", "INT", "PER", "POD", "VOL"] if stats.get(k) is None]
    if missing_stats:
        notas.append(f"Sin atributo ({', '.join(missing_stats)}: '-') en el libro; se exporta como 0.")
    if re.search(r"acumulaci[oó]n", pv_txt, re.I):
        notas.append(f"PV con Acumulación de daño ({pv_txt}).")
    if "/" in pv_txt:
        notas.append(f"PV con valores múltiples/estructura ({pv_txt}).")
    if gnosis >= 20:
        notas.append(f"Gnosis {gnosis} (ser sobrenatural / Creación de Seres).")
    if re.search(r"tierra|forma humana|bestia|esp[ií]ritu", f"{turno_txt} {ha_txt} {hd_txt}", re.I):
        notas.append("Posee valores condicionales según forma o entorno.")

    display_name = name
    if group_name and norm(group_name) not in norm(name):
        display_name = f"{group_name} ({name})" if name in ("Menor", "Mayor", "Antiguo", "Guerrero", "Sacerdote", "Obrera", "Guerrera", "Arcano", "Faceta Oscura", "Faceta Luminosa", "Hija de Abrael", "Hija de Lilith", "Oni Menor", "Oni Mayor", "Shinigami menor", "Shinigami mayor", "Marioneta menor", "Marioneta mayor", "Portador Menor", "Portador Mayor") else name
    name_overrides = {
        "Los Cuatro Principios": "Silfo, elemental de aire",
        "El Último Ser": "La Sombra de Omega",
        "Omega": "Omega (El Señor del Infinito)",
        "Portador (La Máquina) (Portador Menor)": "Portador Menor (La Máquina)",
        "Portador (La Máquina) (Portador Mayor)": "Portador Mayor (La Máquina)",
    }
    if display_name in name_overrides:
        display_name = name_overrides[display_name]
    if display_name == "La Sombra de Omega" and not subtitle:
        subtitle = "El Último Ser"
    elif display_name == "Omega (El Señor del Infinito)":
        subtitle = "El Señor del Infinito"

    item: dict[str, Any] = {
        "id": f"{meta['idPrefix']}-{slugify(display_name)}",
        "nombre": display_name,
        "subtitulo": subtitle,
        "seccion": meta["seccion"],
        "subseccion": meta.get("subseccion", tipo_ser),
        "fuente": meta["fuente"],
        "pagina": meta["pagina"],
        "nivel": nivel,
        "categoria": map_category(cat_raw),
        "categoriaOriginal": cat_raw,
        "tipoCriatura": tipo_ser,
        "gnosis": gnosis,
        "claseTexto": clase_txt,
        "pv": parse_first_int(pv_txt) or 0,
        "pvTexto": pv_txt,
        "acumulacionDano": es_acum,
        "stats": stats,
        "resistencias": res,
        "turno": parse_first_int(turno_txt),
        "turnoTexto": turno_txt,
        "ha": parse_first_int(ha_txt),
        "haTexto": ha_txt,
        "hd": hd_num,
        "hdTipo": hd_tipo,
        "hdTexto": hd_txt,
        "armasTexto": "",
        "danoTexto": dano_txt,
        "taTexto": ta_txt,
        "magia": magia,
        "psiquicos": psiquicos,
        "ki": ki,
        "habilidadesEsenciales": split_comma_list(join_val("habEsenciales")),
        "poderes": split_comma_list(join_val("poderes")),
        "especial": especial_txt,
        "tamanoTexto": tamano_txt,
        "regeneracionTexto": regen_txt,
        "movimientoTexto": mov_txt,
        "cansancioTexto": cans_txt,
        "habilidadesSecundarias": parse_skills_list(sec_txt),
        "notaMecanica": " ".join(notas),
        "formatoOrigen": "completo",
    }
    return item


def extract_full_creatures(
    doc: pymupdf.Document,
    p_start: int,
    p_end: int,
    id_prefix: str,
    seccion: str,
    fuente: str,
    skip_names: set[str] | None = None,
    group_overrides: dict[int, str] | None = None,
) -> list[dict[str, Any]]:
    rows = extract_range_text(doc, p_start, p_end)
    # Localizar anclas: "Nivel: X" seguido en <=5 líneas por "Puntos de Vida:"
    anchors: list[int] = []
    for i, (p1, l) in enumerate(rows):
        if re.match(r"^Nivel\s*:\s*\d+", l, re.I):
            window = " ".join(r[1] for r in rows[i : min(len(rows), i + 6)])
            if re.search(r"Puntos de [Vv]ida\s*:", window):
                # Descartar el ejemplo explicativo en LQC p.6
                if fuente == "Los que Caminaron con Nosotros" and p1 == 6:
                    continue
                if fuente == "Core Exxet" and p1 == 319:
                    continue
                anchors.append(i)

    # Mapeo TOC -> nombre de grupo por página para variantes como Dragón (Menor/Mayor/Antiguo), Balzak, etc.
    toc = doc.get_toc()
    entries: list[dict[str, Any]] = []
    skip = {norm(x) for x in (skip_names or set())}

    for ai, idx in enumerate(anchors):
        p1 = rows[idx][0]
        # Recoger 1-3 líneas previas candidatas a Nombre + Subtítulo (cortando en texto terminado en '.')
        prev_lines: list[str] = []
        j = idx - 1
        while j >= 0 and len(prev_lines) < 3:
            if ai > 0 and j <= anchors[ai - 1]:
                break
            lj = rows[j][1]
            # Si termina en punto y no es "(Type-100)" o "Ver. 1.0", suele ser párrafo previo
            if lj.endswith(".") and "Ver." not in lj:
                break
            if re.match(r"^(Habilidades Secundarias|Poderes|Especial|Resistencias|RF\s+\d+|Tamaño|Tipo de movimiento)", lj, re.I):
                break
            prev_lines.append(unspace_caps(lj))
            j -= 1
        prev_lines.reverse()

        # Arreglar nombres específicos partidos en 2 líneas
        raw_name = prev_lines[0] if prev_lines else f"Criatura_{p1}"
        subtitle = prev_lines[1] if len(prev_lines) >= 2 else ""
        if len(prev_lines) == 1:
            raw_name = prev_lines[0]
            subtitle = ""
        elif len(prev_lines) >= 3:
            # Ej. "Dragón" / "La Simiente del Mundo" / "Menor"  o  "Señor de las" / "Pesadillas Dementia" / "El Portador de la Locura"
            if prev_lines[0].endswith("de las") or prev_lines[0].endswith("de la"):
                raw_name = f"{prev_lines[0]} {prev_lines[1]}"
                subtitle = prev_lines[2]
            elif prev_lines[1].startswith("("):
                raw_name = f"{prev_lines[0]} {prev_lines[1]}"
                subtitle = prev_lines[2]
            elif prev_lines[2] in ("Menor", "Mayor", "Antiguo", "Guerrero", "Sacerdote", "Obrera", "Guerrera", "Arcano", "Faceta Oscura", "Faceta Luminosa", "Hija de Abrael", "Hija de Lilith", "Oni Menor", "Oni Mayor", "Shinigami menor", "Shinigami mayor", "Marioneta menor", "Marioneta mayor", "Portador Menor", "Portador Mayor"):
                raw_name = prev_lines[2]
                subtitle = prev_lines[1]
            else:
                raw_name = prev_lines[-2]
                subtitle = prev_lines[-1]

        # Nombre de grupo si es variante
        group_name = ""
        if group_overrides and p1 in group_overrides:
            group_name = group_overrides[p1]
        elif raw_name in ("Menor", "Mayor", "Antiguo", "Guerrero", "Sacerdote", "Obrera", "Guerrera", "Arcano", "Faceta Oscura", "Faceta Luminosa", "Hija de Abrael", "Hija de Lilith", "Oni Menor", "Oni Mayor", "Shinigami menor", "Shinigami mayor", "Marioneta menor", "Marioneta mayor", "Portador Menor", "Portador Mayor"):
            # Buscar encabezado TOC más cercano <= p1
            cand = [t for lvl, t, tp in toc if tp <= p1 and lvl in (2, 3) and t not in ("Demonios", "Altos Señores Elementales", "Djinn", "La Máquina")]
            if cand:
                group_name = cand[-1]
        # Si raw_name es "(Type-042)" o "(Type-100)" o "(Type-666)", recuperar desde TOC
        if raw_name.startswith("(") and "Type-" in raw_name:
            cand = [t for lvl, t, tp in toc if tp <= p1 and "Type-" in t]
            if cand:
                raw_name = cand[-1]
        # Caso especial "de las Profundidades" -> "Gusanos de las Profundidades"
        if raw_name.startswith("de las "):
            raw_name = "Gusanos " + raw_name
        # Caso especial "Pesadillas Dementia"
        if raw_name == "Pesadillas Dementia":
            raw_name = "Señor de las Pesadillas Dementia"
        # Caso especial "Raziel Archetypum (Type-100)" vs TOC
        if raw_name.startswith("Raziel"):
            raw_name = raw_name.replace("Arch etypum", "Archetypum").replace("NK -X", "NK-X")

        # Límite superior: siguiente ancla (retrocediendo sus líneas de cabecera)
        next_end = anchors[ai + 1] if ai + 1 < len(anchors) else len(rows)
        if ai + 1 < len(anchors):
            # Retroceder hasta 3 líneas para no comer el nombre de la siguiente criatura
            cut = next_end - 1
            for _ in range(3):
                if cut <= idx:
                    break
                if rows[cut][1].endswith("."):
                    break
                if re.match(r"^(Habilidades Secundarias|RF\s+\d+|Tamaño|Tipo de movimiento)", rows[cut][1], re.I):
                    break
                cut -= 1
            next_end = cut + 1

        slice_lines = [r[1] for r in rows[idx:next_end]]
        item = parse_full_creature_lines(
            raw_name,
            subtitle,
            group_name,
            slice_lines,
            {
                "idPrefix": id_prefix,
                "seccion": seccion,
                "fuente": fuente,
                "pagina": p1,
            },
        )
        if norm(item["nombre"]) in skip:
            continue
        entries.append(item)
    return entries


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report: list[str] = []

    # 1. CORE EXXET CAP. 27 (Seres)
    doc_core = pymupdf.open(CORE_PDF)
    seres_core = extract_full_creatures(
        doc_core, 319, 334, "core-ser", "seres_core", "Core Exxet",
        group_overrides={328: "Dragón", 329: "Dragón"},
    )
    # 4. CORE EXXET CAP. 25 (Arquetipos + Animales)
    core_cap25_sub = None
    def core_sub_fn(_p: int, line: str) -> str | None:
        if line in ("COMUNES", "MALEANTES", "LUCHADORES Y SOLDADOS", "MÍSTICOS", "ANIMALES"):
            return line.capitalize() if line != "MÍSTICOS" else "Místicos"
        return None
    cap25_all = extract_compact_section(
        doc_core, 300, 303, "core-arq", "arquetipos_core", "Core Exxet",
        sub_header_fn=core_sub_fn,
    )
    doc_core.close()

    arquetipos_core = [x for x in cap25_all if x["subseccion"] != "Animales"]
    animales_core = []
    for x in cap25_all:
        if x["subseccion"] == "Animales":
            x["id"] = x["id"].replace("core-arq-", "ani-core-")
            x["seccion"] = "animales"
            x["subseccion"] = "Core Exxet"
            x["gnosis"] = 0
            animales_core.append(x)

    # 2. LOS QUE CAMINARON CON NOSOTROS CAP. 1 (Seres)
    doc_lqc = pymupdf.open(LQC_PDF)
    seres_lqc = extract_full_creatures(
        doc_lqc, 8, 167, "lqc-ser", "seres_lqc", "Los que Caminaron con Nosotros",
        group_overrides={
            25: "Balzak",
            72: "Fantasma",
            89: "Hormiga Roja",
            99: "Portador (La Máquina)",
            108: "Marioneta",
            125: "Oni Ashura",
            152: "Shinigami",
            154: "Sierpe",
            155: "Sierpe",
            156: "Simbiosis",
            158: "Súcubo",
        },
    )
    doc_lqc.close()

    # 3. COMPLEMENTO WEB VOL. 1 (excluye Dragón de Gaira duplicado con LQC)
    doc_web = pymupdf.open(WEB1_PDF)
    seres_web = extract_full_creatures(
        doc_web, 7, 13, "web-ser", "seres_web", "Complemento Web Vol. 1",
        skip_names={"Dragón de Gaira"},
    )
    doc_web.close()

    # 5. GAÏA VOL. I (Arquetipos + Animales)
    doc_g1 = pymupdf.open(GAIA1_PDF)
    g1_rules = [
        (37, "Imperio de Abel", ""),
        (50, "Abel", ""),
        (55, "Ilmora", ""),
        (59, "Helenia", ""),
        (66, "Dalaborn", ""),
        (72, "Alberia", ""),
        (78, "Galgados", ""),
        (85, "Arlan", ""),
        (90, "Kanon", ""),
        (91, "Alianza Azur", ""),
        (99, "Togarini", ""),
        (110, "Bellafonte", ""),
        (111, "Yermos Gélidos", ""),
        (119, "Goldar", ""),
        (125, "Haufman", ""),
        (132, "Hendell", ""),
        (142, "Moth", ""),
        (147, "Dwänholf", ""),
        (156, "Gabriel", ""),
        (163, "Phaion Eien Seimon", ""),
        (169, "El Dominio", ""),
        (175, "Argos / Al-Enneth", ""),
        (184, "Kushistán", ""),
        (191, "Estigia", ""),
        (195, "Salazar", ""),
        (200, "Nanwe", ""),
        (209, "Lucrecio", ""),
        (214, "Kashmir", ""),
        (219, "Baho", ""),
        (232, "Lannet", ""),
        (241, "Shivat", ""),
    ]
    arquetipos_gaia1 = extract_compact_section(
        doc_g1, 37, 243, "g1-arq", "arquetipos_gaia1", "Gaïa Vol. I",
        region_rules=g1_rules,
    )
    animales_gaia1 = extract_compact_section(
        doc_g1, 298, 299, "ani-g1", "animales", "Gaïa Vol. I",
    )
    for x in animales_gaia1:
        x["subseccion"] = "Gaïa Vol. I"
        x["gnosis"] = 0
    doc_g1.close()

    # 6. GAÏA VOL. II (Arquetipos + 4 animales incrustados)
    doc_g2 = pymupdf.open(GAIA2_PDF)
    g2_rules = [
        (29, "Manterra", ""),
        (38, "Corinia", ""),
        (46, "Arabal", ""),
        (56, "Pristina", ""),
        (67, "Ygdramar", ""),
        (76, "Elcia", ""),
        (87, "Espheria", ""),
        (96, "Itzi", ""),
        (105, "Dafne", ""),
        (112, "Bekent", ""),
        (127, "Heinlein", ""),
        (136, "Dravenor", ""),
        (149, "Theresia", ""),
        (156, "Deloran", ""),
    ]
    g2_all = extract_compact_section(
        doc_g2, 29, 157, "g2-arq", "arquetipos_gaia2", "Gaïa Vol. II",
        region_rules=g2_rules,
    )
    doc_g2.close()

    GAIA2_ANIMALS = {"avestruz roja", "bufalo de monta", "lobo de cubal", "gorila gigante alejandrino"}
    arquetipos_gaia2 = []
    animales_gaia2 = []
    for x in g2_all:
        if norm(x["nombre"]) in GAIA2_ANIMALS:
            x["id"] = x["id"].replace("g2-arq-", "ani-g2-")
            x["seccion"] = "animales"
            x["subseccion"] = f"Gaïa Vol. II · {x['subseccion']}"
            x["gnosis"] = 0
            animales_gaia2.append(x)
        else:
            arquetipos_gaia2.append(x)

    animales = animales_core + animales_gaia1 + animales_gaia2

    datasets = {
        "seres_core.json": seres_core,
        "seres_lqc.json": seres_lqc,
        "seres_web.json": seres_web,
        "arquetipos_core.json": arquetipos_core,
        "arquetipos_gaia1.json": arquetipos_gaia1,
        "arquetipos_gaia2.json": arquetipos_gaia2,
        "animales.json": animales,
    }

    # Desduplicar IDs por colisión (ej. "Soldado de elite", "Burgués", "Noble", "Chamán", "Nómada")
    for fname, items in datasets.items():
        seen_ids: dict[str, int] = {}
        for it in items:
            base_id = it["id"]
            if base_id in seen_ids:
                seen_ids[base_id] += 1
                sub_slug = slugify(it.get("subseccion", str(seen_ids[base_id])))
                cand = f"{base_id}-{sub_slug}"
                if cand in seen_ids:
                    cand = f"{cand}-{seen_ids[base_id]}"
                it["id"] = cand
                seen_ids[cand] = 1
            else:
                seen_ids[base_id] = 1
        (OUT_DIR / fname).write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")

    # AUDITORÍA DE ANOMALÍAS
    print("=== CONTEOS EXTRAÍDOS ===")
    total = 0
    for fname, items in datasets.items():
        print(f"  {fname:26s}: {len(items):3d}")
        total += len(items)
    print(f"  {'TOTAL':26s}: {total:3d}")

    anomalies: list[str] = []
    for fname, items in datasets.items():
        for it in items:
            probs = []
            if it["categoria"] not in VALID_CATEGORIES:
                probs.append(f"cat={it['categoriaOriginal']!r}")
            if it["pv"] <= 0:
                probs.append(f"pv={it['pvTexto']!r}")
            if len(it["stats"]) < 8:
                probs.append(f"stats_len={len(it['stats'])}({list(it['stats'].keys())})")
            if len(it["resistencias"]) < 5:
                probs.append(f"res_len={len(it['resistencias'])}({it['resistencias']})")
            if it["turno"] is None and not it["turnoTexto"]:
                probs.append("no_turno")
            if it["ha"] is None and not (it["magia"] and it["magia"].get("proyeccionMagica")):
                probs.append("no_ha_no_pm")
            if not it["nombre"] or len(it["nombre"]) > 65 or "\n" in it["nombre"]:
                probs.append(f"weird_name={it['nombre']!r}")
            if probs:
                anomalies.append(f"[{fname} p.{it['pagina']}] {it['nombre']}: {', '.join(probs)}")

    print(f"\n=== ANOMALÍAS ({len(anomalies)}) ===")
    for a in anomalies[:120]:
        print(" ", a)
    if len(anomalies) > 120:
        print(f"  ... (+{len(anomalies)-120} más)")

    # Guardar reporte en artifact scratch dir (no en src/data/bestiary/)
    audit_path = Path(r"C:\Users\jesus\.gemini\antigravity\brain\f6184e07-e58f-4ece-bc0a-89dcc2954823\scratch\bestiary_audit_report.txt")
    audit_lines = []
    for fname, items in datasets.items():
        audit_lines.append(f"\n=== {fname} ({len(items)}) ===")
        for it in items:
            audit_lines.append(
                f"  p.{it['pagina']:3d} | {it['subseccion']:22s} | Nv {it['nivel']:2d} | {it['categoria']:19s} | PV {it['pv']:5d} | {it['nombre']}"
            )
    audit_lines.append(f"\n=== ANOMALÍAS ({len(anomalies)}) ===")
    audit_lines.extend(anomalies)
    audit_path.write_text("\n".join(audit_lines), encoding="utf-8")
    print(f"\nReporte completo guardado en {audit_path}")


if __name__ == "__main__":
    main()
