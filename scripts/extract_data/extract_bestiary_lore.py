"""
Extrae lore descriptivo, Modus Operandi y descripciones de habilidades/poderes
de las 166 criaturas del Bestiario desde los PDFs oficiales de ./referencia/.

Genera:
  src/data/bestiary/seres_lore.json  (mapa Record<entry.id, BestiaryLoreEntry>)

NO modifica los archivos JSON de estadísticas ni ./referencia/.
NO incluye nombres de libros ni números de página en el texto final.
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
BESTIARY_DIR = ROOT / "src" / "data" / "bestiary"
OUT_PATH = BESTIARY_DIR / "seres_lore.json"

PDF_CORE = ROOT / "referencia" / "edoc.site_anima-beyond-fantasy-core-exxet.pdf"
PDF_LQC = ROOT / "referencia" / "Anima Los que Caminaron con Nosotros.pdf"
PDF_WEB = ROOT / "referencia" / "anima_Complemento_Web_Anima_Vol_1.pdf"
PDF_BESTIARIO = ROOT / "referencia" / "Anima Beyond Fantasy -  Bestiario.pdf"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def fix_text(text: str) -> str:
    """Limpia saltos de línea, guiones de corte, espacios múltiples y referencias a libros."""
    if not text:
        return ""
    # Normalizar espacios y comillas
    t = text.replace("\xa0", " ").replace("\t", " ")
    # Deshacer guiones de corte de palabra al final de línea
    t = re.sub(r"([a-záéíóúüñA-ZÁÉÍÓÚÜÑ])-\s*\n\s*([a-záéíóúüñ])", r"\1\2", t)
    # Quitar saltos de línea simples -> espacio
    t = re.sub(r"\s*\n\s*", " ", t)
    # Limpiar espacios dentro de palabras rotas de OCR/capitular (ej. "l as", "tod os", "S o m b r a")
    t = re.sub(r"\s{2,}", " ", t).strip()
    # Quitar espacios antes de puntuación
    t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    # Quitar referencias a páginas / capítulos / libros
    t = re.sub(r"\(\s*(?:ver|véase|vease|mirar|consulta[r]?)\s+[^)]*(?:pág|pag|p\.|cap[íi]tulo|libro|exxet|caminaron|ga[iï]a|complemento|bestiario)[^)]*\)", "", t, flags=re.I)
    t = re.sub(r"\b(?:en|del|de)\s+(?:el|la)?\s*(?:Core\s+Exxet|Dominus\s+Exxet|Arcana\s+Exxet|Prom[eé]theus\s+Exxet|Los\s+que\s+Caminaron(?:\s+con\s+Nosotros)?|Ga[iï]a(?:\s+Vol\.?\s*I+)?|Complemento\s+Web(?:\s+Vol\.?\s*\d+)?)\b", "", t, flags=re.I)
    t = re.sub(r"\b(?:Core\s+Exxet|Dominus\s+Exxet|Arcana\s+Exxet|Los\s+que\s+Caminaron\s+con\s+Nosotros|Ga[iï]a\s+Vol\.?\s*(?:I|II|1|2))\b", "", t, flags=re.I)
    t = re.sub(r"\s*(?:ver|véase)\s+p[áa]g\.?\s*\d+(?:[–-]\d+)?", "", t, flags=re.I)
    t = re.sub(r"\(\s*p[áa]g\.?\s*\d+(?:[–-]\d+)?\s*\)", "", t, flags=re.I)
    t = re.sub(r"\(\s*\)", "", t)
    t = re.sub(r"\s{2,}", " ", t).strip()
    return t


def is_junk_block(text: str, bbox: tuple[float, float, float, float], page_w: float, page_h: float) -> bool:
    t = text.strip()
    if not t:
        return True
    x0, y0, x1, y1 = bbox
    # Créditos verticales de ilustradores o márgenes
    if (x1 - x0) < 22 and (y1 - y0) > 60:
        return True
    if re.search(r"Ilustrado por|©|Artista:|All rights reserved|Edge Entertainment|Anima Project", t, re.I):
        return True
    # Pie de página / numeración / marcas de agua con IP
    if y0 > page_h - 42:
        if re.fullmatch(r"[\d\s]+", t) or re.search(r"\d{1,3}(?:\.\d{1,3}){3}", t):
            return True
    if re.fullmatch(r"(\d\s+){1,6}\d?", t):
        return True
    # Pies de ilustración muy cortos tipo "Zombis y Degolladores" o "Las Garras del Dragón..."
    if y0 > page_h - 60 and len(t) <= 60 and not t.endswith("."):
        return True
    # Encabezados de capítulo sueltos
    if re.fullmatch(r"(?:Capítulo\s+\d+[:\s].*|COMPENDIO|Hijos de Ga[iï]a|Compendio de Seres|C\s*O\s*M\s*P\s*E\s*N\s*D\s*I\s*O)", t, re.I):
        return True
    if re.search(r"^Cap[íi]tulo\s+\d+\s*:", t, re.I):
        return True
    if re.fullmatch(r"\d{1,3}", t):
        return True
    return False


def reconstruct_block_text(page: pymupdf.Page, bbox: tuple[float, float, float, float]) -> str:
    """Reconstruye el texto de un bloque respetando el orden visual (x, y) por línea.
    Corrige bloques con palabras en orden inverso como Bestiario p.182."""
    raw_words = page.get_text("words", clip=pymupdf.Rect(bbox))
    if not raw_words:
        return ""
    # Agrupar en líneas visuales usando y0 con tolerancia de 4pt
    raw_words.sort(key=lambda w: (w[1], w[0]))
    lines: list[list[Any]] = []
    for w in raw_words:
        yc = (w[1] + w[3]) / 2.0
        if not lines or abs(yc - ((lines[-1][0][1] + lines[-1][0][3]) / 2.0)) > 4.5:
            lines.append([w])
        else:
            lines[-1].append(w)
    out_lines: list[str] = []
    for ln in lines:
        ln.sort(key=lambda w: w[0])
        out_lines.append(" ".join(w[4] for w in ln))
    return "\n".join(out_lines)


def get_column_blocks(page: pymupdf.Page, landscape_4col: bool = False) -> list[str]:
    """Devuelve la lista de párrafos/bloques en orden de lectura por columnas."""
    w, h = page.rect.width, page.rect.height
    raw_blocks = page.get_text("blocks")
    items: list[tuple[int, float, str]] = []

    for b in raw_blocks:
        if len(b) < 7 or b[6] != 0:
            continue
        x0, y0, x1, y1, txt = b[0], b[1], b[2], b[3], b[4]
        bbox = (x0, y0, x1, y1)
        if is_junk_block(txt, bbox, w, h):
            continue
        # Usar reconstrucción visual solo si detectamos palabras sueltas raras o desorden
        # (muy barato y seguro para páginas landscape del Bestiario)
        if landscape_4col:
            # Detectar bloques que cruzan la mitad de un spread (muy raro salvo pie de página)
            col_w = w / 4.0
            cx = x0 + min(40.0, (x1 - x0) * 0.25)
            col = min(3, max(0, int(cx / col_w)))
            # En spreads, la columna real es más precisa usando x0:
            if x0 < 255:
                col = 0
            elif x0 < 475:
                col = 1
            elif x0 < 700:
                col = 2
            else:
                col = 3
            text = reconstruct_block_text(page, bbox)
        else:
            mid = w / 2.0
            # Bloque de ancho completo (título o intro superior) -> columna -1 si está arriba
            if (x1 - x0) > w * 0.62 and y0 < 160:
                col = -1
            elif (x0 + min(30.0, (x1 - x0) * 0.2)) < mid:
                col = 0
            else:
                col = 1
            text = txt
        if not text.strip():
            continue
        items.append((col, y0, text.strip()))

    items.sort(key=lambda it: (it[0], round(it[1], 1)))

    # Unir fragmentos de capitular muy cortos (ej. "M" seguido de "ARIONETAS DE LOS RECUERDOS")
    merged: list[str] = []
    i = 0
    while i < len(items):
        cur = items[i][2].strip()
        if len(cur) <= 2 and cur.isalpha() and i + 1 < len(items) and items[i + 1][0] == items[i][0]:
            nxt = items[i + 1][2].strip()
            if nxt and nxt[0].isalpha():
                cur = cur + nxt
                i += 2
                merged.append(cur)
                continue
        merged.append(cur)
        i += 1
    return merged


# Patrones de líneas que pertenecen al bloque de estadísticas (NO son lore ni habilidades)
STAT_START_RE = re.compile(
    r"^(?:"
    r"Nivel\s*:|"
    r"Nivell\s*:|"
    r"Clase\s*:|"
    r"Categor[íi]a\s*:|"
    r"Puntos?\s+de\s+Vida\s*:|"
    r"Putos\s+de\s+Vida\s*:|"
    r"Fue\s*:|FUE\s*:|AGI\s*:|DES\s*:|"
    r"RF\s+\d|RF\s+-|"
    r"Turno\s*:|"
    r"Hab(?:ilidad)?\.?\s*de\s+Ataque\s*:|"
    r"Hab(?:ilidad)?\.?\s*de\s+Defensa\s*:|"
    r"Habilidades?\s+de\s+ataque\s*:|"
    r"Da[ñn]o\s*:|"
    r"TA\s*:|"
    r"Habilidades?\s+[Ee]senciales\s*:|"
    r"Poderes\s*:|"
    r"Poderes\s+Ps[íi]quicos\s*:|"
    r"Disciplinas\s+Ps[íi]quicas\s*:|"
    r"Tama[ñn]o\s*:|"
    r"Regeneraci[óo]n\s*:|"
    r"Tipo\s+de\s+movimiento\s*:|"
    r"Cansancio\s*:|"
    r"Habilidades?\s+[Ss]ecundarias\s*:|"
    r"Habilidades?\s+naturales\s*:|"
    r"Habilidades?\s+del?\s+[Kk]i\s*:|"
    r"Zeon\s*:|"
    r"ACT\s*:|"
    r"Proyecci[óo]n\s+[Mm][áa]gica\s*:|"
    r"Proyecci[óo]n\s+[Pp]s[íi]quica\s*:|"
    r"Nivel\s+de\s+(?:V[íi]a|Magia)\s*:|"
    r"Convocar\s*:|Dominar\s*:|Atar\s*:|Desconvocar\s*:|"
    r"CVs?\s+[Ll]ibres\s*:|Potencial\s*:|Innatos\s*:|"
    r"Puntos?\s+de\s+[Kk]i\s*:|Acumulaciones\s*:|"
    r"T[ée]cnicas\s*:|"
    r"Armas\s+naturales\s*:|"
    r"Nota\s*:?\s*Las\s+habilidades\s+secundarias\s+en\s+cursiva"
    r")",
    re.I,
)

# Etiquetas de habilidad/poder al principio de un párrafo ("Nombre: Descripción...")
ABILITY_PREFIX_RE = re.compile(
    r"^([A-ZÁÉÍÓÚÜÑ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9'’‘\"().,/\-+\s]{1,56}):\s+(.+)$",
    re.S,
)

# Prefijos que NO son habilidades de texto sino claves de tabla/estadística/metadatos
NON_ABILITY_TITLES = {
    "nivel", "nivell", "clase", "categoria", "categoría", "puntos de vida", "putos de vida",
    "fue", "des", "agi", "con", "pod", "int", "vol", "per",
    "turno", "habilidad de ataque", "hab. de ataque", "habilidad de defensa", "hab. de defensa",
    "dano", "daño", "ta", "habilidades esenciales", "poderes", "tamano", "tamaño",
    "regeneracion", "regeneración", "tipo de movimiento", "cansancio", "habilidades secundarias",
    "habilidades naturales", "zeon", "act", "proyeccion magica", "proyección mágica",
    "proyeccion psiquica", "proyección psíquica", "nivel de via", "nivel de vía",
    "nivel de magia", "convocar", "dominar", "atar", "desconvocar",
    "potencial", "cv libres", "cvs libres", "innatos", "disciplinas psiquicas",
    "disciplinas psíquicas", "poderes psiquicos", "poderes psíquicos",
    "puntos de ki", "acumulaciones", "habilidades del ki", "habilidades de ki",
    "tecnicas", "técnicas", "resistencias", "ejemplo", "ver", "nota",
    "atributos", "caracteristicas", "características", "cv",
    "modo de empleo", "armas",
}

MODUS_HEADING_RE = re.compile(r"^(?:Modus\s+[Oo]perandi|MODUS\s+OPERANDI)\b\s*:?\s*(.*)$", re.S)
KNOWLEDGE_HEADING_RE = re.compile(r"^(Conocimiento\s+(?:Básico|Basico|Intermedio|Avanzado))\b\s*:?\s*(.*)$", re.S)


def is_stat_block_text(text: str) -> bool:
    t = text.strip()
    if STAT_START_RE.match(t):
        return True
    # Bloque corto lleno de valores de atributos / resistencias / valores numéricos
    if re.search(r"\bFue\s*:\s*\d|\bAgi\s*:\s*\d|\bRF\s+(?:\d+|-)\s+RM\s+(?:\d+|-)", t, re.I):
        return True
    if re.search(r"\bNivel\s*:\s*\d+\b", t) and re.search(r"Puntos?\s+de\s+Vida\s*:", t, re.I):
        return True
    if re.search(r"Tamaño\s*:\s*\d+", t, re.I) and re.search(r"Regeneraci[óo]n\s*:", t, re.I):
        return True
    if t.startswith("Las habilidades secundarias en cursiva"):
        return True
    if re.search(r"\bMedi(?:o)?\s+Regeneraci[óo]n\b|\bCansancio\s*:\s*Incansable", t, re.I):
        return True
    return False


def looks_like_section_heading(text: str) -> bool:
    t = fix_text(text)
    if not t or len(t) > 55 or t.endswith(".") or ":" in t:
        return False
    words = t.split()
    if len(words) > 7:
        return False
    # Solo títulos capitalizados cortos o mayúsculas
    if t.isupper() and len(t) >= 4:
        return True
    return False


def parse_creature_blocks(blocks: list[str], creature_name: str = "") -> dict[str, Any]:
    """Convierte una secuencia ordenada de bloques de texto en {descripcion, modusOperandi, habilidades}."""
    desc_paras: list[str] = []
    modus_paras: list[str] = []
    abilities: list[dict[str, str]] = []

    mode = "desc"  # "desc" | "modus" | "abilities"
    last_ability_title: str | None = None
    norm_name = norm(creature_name)

    for raw in blocks:
        raw = raw.strip()
        if not raw:
            continue
        # Ignorar el título exacto repetido o subtítulo de una sola línea junto al stat block
        cleaned_check = fix_text(raw)
        if not cleaned_check:
            continue
        if len(cleaned_check) <= 3:
            continue
        # Separar bloques donde "Modus Operandi" está pegado al inicio con salto de línea
        lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]
        if not lines:
            continue

        # Si el primer renglón es "Modus Operandi", cambiar modo
        first_ln = lines[0]
        m_mod = MODUS_HEADING_RE.match(raw)
        if m_mod and len(first_ln) <= 22:
            mode = "modus"
            rest = m_mod.group(1).strip()
            if rest and not is_stat_block_text(rest):
                modus_paras.append(fix_text(rest))
            continue

        # Si es una línea con "Modus Operandi" en medio del texto (raro)
        if re.match(r"^Modus\s+[Oo]perandi\s*$", first_ln, re.I):
            mode = "modus"
            rest = "\n".join(lines[1:]).strip()
            if rest and not is_stat_block_text(rest):
                modus_paras.append(fix_text(rest))
            continue

        # Ignorar bloques que son claramente encabezados del bloque de estadísticas
        if is_stat_block_text(raw):
            # Algunas veces un bloque de Habilidades Secundarias tiene pegado un párrafo de lore abajo
            # Si contiene líneas claras después de un punto final largo, descartar sólo la primera parte si hay >250 chars
            continue

        # Ignorar el título del ser si aparece solo
        norm_check = norm(cleaned_check)
        if norm_name and (norm_check == norm_name or (len(cleaned_check) < 42 and norm_check in norm_name and len(norm_check) >= 5)):
            continue
        # Ignorar subtítulos cortos de tipo justo bajo el nombre
        if len(cleaned_check) <= 45 and re.match(r"^(?:Elemental|Demonio|No\s+Muerto|Esp[íi]ritu|G[óo]lem|Criatura|La\s+M[áa]quina|Varna|Drag[óo]n|Sierpe|Marioneta|Noth|Ser\s+de)\b", cleaned_check, re.I) and not cleaned_check.endswith("."):
            continue
        # Ignorar encabezados en mayúsculas tipo "ARMONIAS..." o "MODUS OPERANDI"
        if re.match(r"^MODUS\s+OPERANDI$", cleaned_check, re.I):
            mode = "modus"
            continue

        # Bloques "Conocimiento Básico/Intermedio/Avanzado" (La Máquina - Varna)
        m_kn = KNOWLEDGE_HEADING_RE.match(cleaned_check)
        if m_kn:
            titulo = m_kn.group(1).strip()
            cuerpo = m_kn.group(2).strip()
            if cuerpo:
                abilities.append({"titulo": titulo, "texto": cuerpo})
                mode = "abilities"
            continue

        # Solo título de habilidad sin cuerpo (ej. "Flecha Eléctrica:") -> guardar para unir con el siguiente bloque
        if cleaned_check.endswith(":") and len(cleaned_check) <= 60 and "\n" not in raw:
            cand = cleaned_check[:-1].strip()
            if norm(cand) not in NON_ABILITY_TITLES and len(cand) >= 2:
                last_ability_title = cand
                continue

        # Si tenemos un título de habilidad pendiente del bloque anterior
        if last_ability_title is not None:
            # Quitar el propio título repetido al inicio del texto si viene duplicado (ej. Bestiario p.181)
            body_clean = re.sub(
                rf"^{re.escape(last_ability_title)}\s*:\s*",
                "",
                cleaned_check,
                flags=re.I,
            ).strip()
            # También quitar variante con tilde/errata parecida (ej. "Cuerpo Contruido:" vs "Cuerpo Construido")
            if body_clean == cleaned_check and ":" in cleaned_check[: len(last_ability_title) + 12]:
                head, tail = cleaned_check.split(":", 1)
                if len(head) <= len(last_ability_title) + 8 and norm(head)[:6] == norm(last_ability_title)[:6]:
                    body_clean = tail.strip()
            if body_clean and not is_stat_block_text(body_clean):
                abilities.append({"titulo": last_ability_title, "texto": body_clean})
            last_ability_title = None
            mode = "abilities"
            continue

        # Ignorar encabezados sueltos tipo "Poderes Especiales"
        if looks_like_section_heading(cleaned_check):
            continue

        # Cortar si aparece una referencia/encabezado a otro capítulo (ej. Zopo -> Capítulo 2)
        cleaned_check = re.split(r"\s+Cap[íi]tulo\s+\d+\b", cleaned_check, maxsplit=1)[0].strip()
        if not cleaned_check:
            break

        # Ignorar si empieza con "Capítulo 2" (corte de capítulo al final de Zopo)
        if re.match(r"^Cap[íi]tulo\s+\d+\b", cleaned_check, re.I):
            break

        # Detectar "Nombre de habilidad: texto..." (puede tener múltiples en un bloque? normalmente 1)
        m_ab = ABILITY_PREFIX_RE.match(cleaned_check)
        if m_ab:
            title = m_ab.group(1).strip()
            body = m_ab.group(2).strip()
            title_norm = norm(title)
            word_count = len(title.split())
            # Filtrar falsos positivos (claves de stat, frases largas, citas)
            is_valid_title = (
                title_norm not in NON_ABILITY_TITLES
                and not title_norm.startswith("nivel ")
                and not title_norm.startswith("hab ")
                and not title_norm.startswith("habilidad")
                and not title_norm.startswith("poderes")
                and not title_norm.startswith("arma ")
                and not title_norm.startswith("coste ")
                and not title_norm.startswith("ejemplo")
                and not title_norm.startswith("dano")
                and not title_norm.startswith("nota ")
                and word_count <= 7
                and len(body) >= 18
                and not title.startswith("“")
                and not title.startswith('"')
                and not re.search(r"\d{3}", title)
            )
            # Algunas habilidades como "Habilidades naturales" o "Armas" sí interesan si tienen texto largo en Modus/Abilities
            if title_norm in ("armas", "habilidades de combate", "poderes naturales") and len(body) >= 40:
                is_valid_title = True
            if is_valid_title:
                # Si el texto es realmente la descripción de una habilidad/poder
                abilities.append({"titulo": title, "texto": body})
                mode = "abilities"
                continue

        # Si el párrafo es muy corto y parece una etiqueta o pie de figura, omitir
        if len(cleaned_check) < 28:
            continue
        # Ignorar líneas de tablas residuales (ej. "0 0 3 0 0 4" o "50 100 150")
        digit_ratio = sum(ch.isdigit() for ch in cleaned_check) / max(1, len(cleaned_check))
        if digit_ratio > 0.35:
            continue

        # Descartar fragmentos de stat blocks que no coincidieron con STAT_START_RE
        if re.search(r"\b(?:FIL|CON|PEN|CAL|ELE|FRI|ENE)\b.*\bTA\b|\bRF\s+\d+\s+RM\s+\d+", cleaned_check):
            continue

        # Clasificar párrafo
        if mode == "modus":
            # Si después de Modus Operandi hay una continuación corta o párrafo táctico
            if len(modus_paras) < 4:
                modus_paras.append(cleaned_check)
            else:
                desc_paras.append(cleaned_check)
        elif mode == "abilities" and abilities:
            # Continuación del texto de la última habilidad (si no empieza como un párrafo narrativo independiente largo tras varias habilidades)
            abilities[-1]["texto"] = f"{abilities[-1]['texto']} {cleaned_check}".strip()
        else:
            desc_paras.append(cleaned_check)

    # Deduplicar habilidades exactas (ej. Bestiario p.182 repite "Cuerpo Construido")
    seen_ab: set[str] = set()
    dedup_abilities: list[dict[str, str]] = []
    for ab in abilities:
        key = norm(ab["titulo"])
        if key in seen_ab:
            continue
        seen_ab.add(key)
        # Limpiar posible basura residual al final si es extremadamente corta
        if len(ab["texto"]) >= 12:
            dedup_abilities.append(ab)

    # Quitar encabezado inicial si solo repite el nombre (incl. capitular espaciada "M ARIONETAS", "D r a g ó n") + subtítulo
    while desc_paras:
        first_p = desc_paras[0]
        # Quitar encabezado inicial si solo repite el nombre (incl. capitular espaciada "M ARIONETAS", "D r a g ó n") + subtítulo
        if len(first_p) <= 75 and not first_p.endswith(".") and not first_p.endswith("”") and not first_p.endswith('"'):
            nfp = norm(first_p)
            nfp_sq = re.sub(r"\s+", "", nfp)
            nn_sq = re.sub(r"\s+", "", norm_name)
            base_sq = re.sub(r"\s+", "", norm(re.sub(r"\([^)]*\)", "", creature_name)).split(",")[0] if creature_name else "")
            if (
                (nn_sq and (nn_sq in nfp_sq or nfp_sq in nn_sq))
                or (base_sq and len(base_sq) >= 4 and (base_sq in nfp_sq or base_sq[:6] in nfp_sq))
                or re.match(r"^[A-ZÁÉÍÓÚÜÑ]\s+[A-ZÁÉÍÓÚÜÑ]{3,}", first_p)
            ):
                desc_paras.pop(0)
                continue
        break

    # Limitar posibles duplicados y unir párrafos partidos entre columnas/páginas
    # (ej. "...pertenecen al mundo" + "real ni al espiritual.")
    def dedup_paras(ps: list[str]) -> str:
        out: list[str] = []
        seen: set[str] = set()
        for p in ps:
            p = p.strip()
            if not p:
                continue
            k = norm(p)[:80]
            if not k or k in seen:
                continue
            seen.add(k)
            if (
                out
                and out[-1]
                and out[-1][-1] not in ".!?:;”\"')"
                and p[0].islower()
            ):
                out[-1] = f"{out[-1]} {p}"
            else:
                out.append(p)
        return "\n\n".join(out)

    # También limpiar cualquier prefijo duplicado dentro de las habilidades
    for ab in dedup_abilities:
        ab["texto"] = re.sub(
            rf"^{re.escape(ab['titulo'])}\s*:\s*",
            "",
            ab["texto"],
            flags=re.I,
        ).strip()
        # Quitar "Puntos de Vida: ..." residual si se coló al final de una habilidad
        ab["texto"] = re.split(r"\s+(?:Nivel:\s*\d+|Puntos?\s+de\s+Vida:\s*\d)", ab["texto"], maxsplit=1)[0].strip()

    return {
        "descripcion": dedup_paras(desc_paras),
        "modusOperandi": dedup_paras(modus_paras),
        "habilidades": dedup_abilities,
    }


def extract_blocks_from_pages(doc: pymupdf.Document, p_start_1: int, p_end_1: int, landscape_4col: bool = False) -> list[str]:
    all_blocks: list[str] = []
    for p in range(p_start_1 - 1, p_end_1):
        if 0 <= p < len(doc):
            all_blocks.extend(get_column_blocks(doc[p], landscape_4col=landscape_4col))
    return all_blocks


def split_blocks_by_markers(blocks: list[str], markers: list[tuple[str, str]]) -> dict[str, list[str]]:
    """Divide una lista de bloques por subsecciones según el orden de aparición de marcadores (key, regex_pattern)."""
    result: dict[str, list[str]] = {k: [] for k, _ in markers}
    current_key: str | None = None
    m_idx = 0

    for blk in blocks:
        flat = fix_text(blk)
        nflat = norm(flat)
        # Comprobar si este bloque inicia el siguiente marcador (ventana de 2 hacia adelante para no atascarse)
        matched = False
        for look in range(m_idx, min(len(markers), m_idx + 3)):
            key, pat = markers[look]
            if len(flat) <= 95 and re.search(pat, nflat):
                current_key = key
                m_idx = look + 1
                matched = True
                break
        if matched:
            continue
        if current_key is not None:
            result[current_key].append(blk)
    return result


def match_entry_to_toc_section(entry_name: str, toc_items: list[tuple[str, int, int]]) -> tuple[int, int] | None:
    """Empareja una entrada del JSON con su sección [start_page, end_page] del TOC."""
    n = norm(entry_name)
    base = norm(re.sub(r"\([^)]*\)", "", entry_name))
    base_comma = norm(entry_name.split(",")[0])

    # 1. Exact match
    for title, s, e in toc_items:
        nt = norm(title)
        if nt == n:
            return (s, e)
    # 2. Match sin paréntesis o antes de coma
    for title, s, e in toc_items:
        nt = norm(title)
        if nt and (nt == base or nt == base_comma):
            return (s, e)
    # 3. Substring robusto
    for title, s, e in toc_items:
        nt = norm(title)
        if len(nt) >= 4 and (nt in n or base in nt):
            return (s, e)
    return None


def build_core_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_CORE)
    toc = [(title, pg) for lvl, title, pg in doc.get_toc() if lvl == 3 and 320 <= pg <= 334]
    # Rango de páginas de cada sección del TOC
    sections: list[tuple[str, int, int]] = []
    for i, (title, pg) in enumerate(toc):
        end_pg = toc[i + 1][1] if i + 1 < len(toc) else 334
        # Si la siguiente sección empieza en una página distinta y no comparte bloque, incluir hasta end_pg - 1
        # salvo si comparten página (en Core p.320, p.331, p.333 sí comparten!)
        if end_pg > pg:
            sections.append((title, pg, end_pg))
        else:
            sections.append((title, pg, pg))

    # Agrupar bloques compartidos por página cuando dos criaturas comparten página
    out: dict[str, dict[str, Any]] = {}

    # Definir rangos exactos de lectura por familia en Core Exxet (pp.320..334)
    core_pages: dict[str, tuple[int, int, str]] = {
        "luminaria": (320, 320, "top"),
        "lagor": (320, 321, "after:lagor"),
        "nezuacuatil": (321, 322, "after:nezuacuatil"),
        "sombra": (322, 323, "after:sombra"),
        "doncella de la luz": (323, 323, "all"),
        "elementales": (324, 325, "all"),
        "hecatondies": (326, 326, "all"),
        "grendel": (327, 327, "all"),
        "dragon": (328, 329, "all"),
        "zombi": (329, 330, "after:zombi"),
        "degollador": (330, 330, "all"),
        "asagiri": (331, 331, "before:filisnogos"),
        "filisnogos": (331, 332, "after:filisnogos"),
        "aberracion": (333, 333, "before:senor de las tinieblas"),
        "senor de las tinieblas": (333, 334, "after:senor de las tinieblas"),
    }

    # Extraer bloques de todas las páginas 320..334 con etiqueta de página
    page_blocks: dict[int, list[str]] = {}
    for p in range(320, 335):
        page_blocks[p] = get_column_blocks(doc[p - 1], landscape_4col=False)

    def find_split(blks: list[str], keyword: str) -> int:
        nk = norm(keyword)
        ksquashed = re.sub(r"\s+", "", nk)
        for idx, b in enumerate(blks):
            fb = fix_text(b)
            # Evitar pies de ilustración de una sola palabra como "Sombras"
            if len(fb) > 85:
                continue
            nb = norm(fb)
            nsquashed = re.sub(r"\s+", "", nb)
            if nb == nk or nsquashed == ksquashed:
                return idx
            # Encabezado con subtítulo: ej. "S o m b r a Elemental Menor de Oscuridad"
            if (nsquashed.startswith(ksquashed) or nb.startswith(nk)) and len(fb.split()) >= 2:
                # Comprobar que no es una frase que termina en punto
                if not fb.endswith("."):
                    return idx
        return -1

    def find_stat_split(blks: list[str], level_re: str) -> int:
        for idx, b in enumerate(blks):
            if re.search(level_re, b, re.I) and re.search(r"Puntos?\s+de\s+Vida\s*:", b, re.I):
                return idx
        return -1

    # Segmentar las 15 familias limpiamente usando los encabezados o stat blocks reales
    fam_blocks: dict[str, list[str]] = {}
    i_lag = find_split(page_blocks[320], "lagor")
    fam_blocks["luminaria"] = page_blocks[320][:i_lag] if i_lag > 0 else page_blocks[320]
    i_nez = find_split(page_blocks[321], "nezuacuatil")
    fam_blocks["lagor"] = (page_blocks[320][i_lag:] if i_lag > 0 else []) + (page_blocks[321][:i_nez] if i_nez > 0 else [])
    i_som = find_split(page_blocks[322], "sombra")
    fam_blocks["nezuacuatil"] = (page_blocks[321][i_nez:] if i_nez > 0 else []) + (page_blocks[322][:i_som] if i_som > 0 else [])
    fam_blocks["sombra"] = page_blocks[322][i_som:] if i_som > 0 else []
    fam_blocks["doncella de la luz"] = page_blocks[323]
    fam_blocks["elementales"] = page_blocks[324] + page_blocks[325]
    fam_blocks["hecatondies"] = page_blocks[326]
    fam_blocks["grendel"] = page_blocks[327]
    # p.329: Zombi empieza en su stat block (Nivel: 1, PV: 65 / No muerto)
    i_zom = find_split(page_blocks[329], "zombi")
    if i_zom <= 0:
        i_zom = find_stat_split(page_blocks[329], r"Nivel\s*:\s*1\b")
    i_deg = find_split(page_blocks[330], "degollador")
    fam_blocks["dragon"] = page_blocks[328] + (page_blocks[329][:i_zom] if i_zom > 0 else page_blocks[329])
    fam_blocks["zombi"] = (page_blocks[329][i_zom:] if i_zom > 0 else []) + (page_blocks[330][:i_deg] if i_deg > 0 else [])
    fam_blocks["degollador"] = page_blocks[330][i_deg:] if i_deg > 0 else page_blocks[330]
    i_fil = find_split(page_blocks[331], "filisnogos")
    fam_blocks["asagiri"] = page_blocks[331][:i_fil] if i_fil > 0 else page_blocks[331]
    fam_blocks["filisnogos"] = (page_blocks[331][i_fil:] if i_fil > 0 else []) + page_blocks[332]
    i_sen = find_split(page_blocks[333], "senor de las tinieblas")
    fam_blocks["aberracion"] = page_blocks[333][:i_sen] if i_sen > 0 else page_blocks[333]
    fam_blocks["senor de las tinieblas"] = (page_blocks[333][i_sen:] if i_sen > 0 else []) + page_blocks[334]

    fam_parsed = {k: parse_creature_blocks(v, k) for k, v in fam_blocks.items()}

    # Para los 4 elementales y los 3 dragones, asignar la familia correspondiente
    for e in entries:
        ne = norm(e["nombre"])
        fkey = None
        if "elemental de" in ne:
            fkey = "elementales"
        elif ne.startswith("dragon "):
            fkey = "dragon"
        else:
            for k in fam_parsed:
                if k == ne or k in ne or ne in k:
                    fkey = k
                    break
        if fkey and fkey in fam_parsed:
            out[e["id"]] = fam_parsed[fkey]
    doc.close()
    return out


def build_lqc_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_LQC)
    # Usar entradas L2 y L3 del capítulo 1 (páginas 8..167)
    raw_toc = [(lvl, title, pg) for lvl, title, pg in doc.get_toc() if 8 <= pg <= 167]
    # Filtrar contenedores como "Altos Señores Elementales" que solo agrupan sub-entradas L3 en la misma página
    toc: list[tuple[str, int]] = []
    for i, (lvl, title, pg) in enumerate(raw_toc):
        nt = norm(title)
        if nt in ("altos senores elementales", "termino de juego", "terminos de juego"):
            continue
        toc.append((title, pg))

    # Calcular bloques de cada página 8..168 una sola vez
    page_blocks: dict[int, list[str]] = {}
    for p in range(8, 169):
        page_blocks[p] = get_column_blocks(doc[p - 1], landscape_4col=False)

    # Extraer por entrada TOC
    toc_sections: list[tuple[str, int, int]] = []
    for i, (title, pg) in enumerate(toc):
        end_pg = toc[i + 1][1] if i + 1 < len(toc) else 168
        # Si la siguiente criatura empieza en una página posterior, no incluir la siguiente entera
        # salvo si queremos recortar por encabezado
        toc_sections.append((title, pg, end_pg))

    # Construir un diccionario de bloques por título TOC, recortando en páginas compartidas
    def find_title_idx(blks: list[str], title: str) -> int:
        nt = norm(title)
        nsq = re.sub(r"\s+", "", nt)
        base = norm(re.sub(r"\([^)]*\)", "", title))
        for idx, b in enumerate(blks):
            fb = fix_text(b)
            nb = norm(fb)
            if len(fb) > 85:
                continue
            if nb == nt or (len(base) >= 4 and (nb == base or re.sub(r"\s+", "", nb) == nsq)):
                return idx
        # Segundo paso más laxo
        for idx, b in enumerate(blks):
            fb = fix_text(b)
            if len(fb) <= 65 and norm(base) and len(base) >= 5 and norm(fb).startswith(base):
                return idx
        return -1

    parsed_by_toc: dict[str, dict[str, Any]] = {}
    for i, (title, sp, ep) in enumerate(toc_sections):
        next_title = toc_sections[i + 1][0] if i + 1 < len(toc_sections) else None
        blks: list[str] = []
        if sp == ep:
            # Comparten misma página con la siguiente
            pb = page_blocks[sp]
            si = find_title_idx(pb, title)
            ei = find_title_idx(pb[si + 1:], next_title) if (next_title and si >= 0) else -1
            if si >= 0 and ei >= 0:
                blks = pb[si:si + 1 + ei]
            elif si >= 0:
                blks = pb[si:]
            else:
                blks = pb
        else:
            for p in range(sp, ep + 1):
                pb = page_blocks.get(p, [])
                if p == sp:
                    si = find_title_idx(pb, title)
                    if si >= 0:
                        # Para la primera criatura de la página, conservar también intro justo antes si es la primera de una página limpia
                        prev_ep = toc_sections[i - 1][2] if i > 0 else -1
                        if prev_ep == sp:
                            blks.extend(pb[si:])
                        else:
                            blks.extend(pb)
                    else:
                        blks.extend(pb)
                elif p == ep and next_title:
                    ei = find_title_idx(pb, next_title)
                    if ei > 0:
                        blks.extend(pb[:ei])
                    # si ei == 0, la siguiente criatura empieza justo arriba de esta página
                else:
                    blks.extend(pb)
        parsed_by_toc[title] = parse_creature_blocks(blks, title)

    toc_lookup = [(t, s, e) for t, s, e in toc_sections]
    out: dict[str, dict[str, Any]] = {}
    for e in entries:
        # Casos especiales por nombre
        ne = norm(e["nombre"])
        matched_title: str | None = None
        # Exacto por nombre
        for t, _, _ in toc_lookup:
            if norm(t) == ne:
                matched_title = t
                break
        if matched_title is None:
            # Sin paréntesis (ej. "Fantasma (Mayor)" -> "Fantasma", "Balzak (Guerrero)" -> "Balzak")
            base = norm(re.sub(r"\([^)]*\)", "", e["nombre"]))
            for t, _, _ in toc_lookup:
                nt = norm(t)
                if nt == base or nt == norm(e["nombre"].split(",")[0]):
                    matched_title = t
                    break
        if matched_title is None:
            # Fallback por página más cercana
            candidates = [(abs(s - e["pagina"]), t) for t, s, _ in toc_lookup if s <= e["pagina"] <= s + 3]
            if candidates:
                candidates.sort()
                # Preferir coincidencia parcial de texto
                for _, t in candidates:
                    nt = norm(t)
                    if nt[:4] in ne or ne[:4] in nt:
                        matched_title = t
                        break
                if matched_title is None:
                    matched_title = candidates[0][1]
        if matched_title and matched_title in parsed_by_toc:
            out[e["id"]] = parsed_by_toc[matched_title]

    doc.close()
    return out


def build_web_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_WEB)
    all_blks: list[str] = []
    for p in range(7, 13):
        if p - 1 < len(doc):
            all_blks.extend(get_column_blocks(doc[p - 1], landscape_4col=False))

    # Los títulos gráficos de Goul y Karridor no tienen texto; segmentamos por sus bloques de Nivel/PV reales
    def find_idx(pred) -> int:
        for i, b in enumerate(all_blks):
            if pred(b):
                return i
        return -1

    i_goul = find_idx(lambda b: re.search(r"Nivel\s*:\s*2\b", b) and re.search(r"no\s+muerto\s+10", b, re.I))
    i_kar = find_idx(lambda b: re.search(r"Nivel\s*:\s*8\b", b) and re.search(r"no\s+muerto\s+25", b, re.I))
    i_har = find_idx(lambda b: re.search(r"Nivel\s*:\s*11\b", b) and re.search(r"Puntos?\s+de\s+Vida", b, re.I))
    if i_har < 0:
        i_har = find_idx(lambda b: re.search(r"Harekawa", b, re.I) and len(b) < 40)
    i_gan = find_idx(lambda b: re.search(r"Nivel\s*:\s*10\b", b) and re.search(r"Puntos?\s+de\s+Vida", b, re.I))
    if i_gan < 0:
        i_gan = find_idx(lambda b: re.search(r"Gandalfhon", b, re.I) and len(b) < 40)

    bounds = {
        "goul": (i_goul, i_kar),
        "karridor": (i_kar, i_har),
        "harekawa": (i_har, i_gan),
        "gandalfhon": (i_gan, len(all_blks)),
    }
    out: dict[str, dict[str, Any]] = {}
    for e in entries:
        ne = norm(e["nombre"])
        for k, (s, en) in bounds.items():
            if k in ne and s >= 0:
                slice_blks = all_blks[s : en if en > s else len(all_blks)]
                out[e["id"]] = parse_creature_blocks(slice_blks, e["nombre"])
                break
    doc.close()
    return out


def build_extra_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_BESTIARIO)
    out: dict[str, dict[str, Any]] = {}

    # Agrupar por página para manejar páginas compartidas (ej. p.187, p.190, p.193, p.196, p.199, p.200)
    by_page: dict[int, list[dict[str, Any]]] = {}
    for e in entries:
        by_page.setdefault(e["pagina"], []).append(e)

    # Páginas contiguas de lore extra pertenecientes al ser anterior/actual en el Bestiario
    extra_lore_pages: dict[int, tuple[list[int], bool]] = {
        # (páginas_adicionales, usar_despues)
        184: ([185], True),   # Sello Defensor / lore previo a Ophanim
        202: ([203], True),   # Malekith
        215: ([216], True),   # Cangrejo
        217: ([218], True),   # Colosal
        220: ([221], True),   # Cascarón
        227: ([228], True),   # Portador Abisal
        232: ([233], True),   # Praefectus Claudia Dalca (continuación de historia y habilidades)
    }

    for pg, grp in sorted(by_page.items()):
        page = doc[pg - 1]
        is_landscape = page.rect.width > page.rect.height
        blks = get_column_blocks(page, landscape_4col=is_landscape)

        # En p.232 Praefectus Claudia Dalca ocupa la mitad derecha (x >= 298) y continúa en p.233
        if pg == 232 and len(grp) == 1:
            e = grp[0]
            right_blks = []
            for b in page.get_text("blocks"):
                if len(b) >= 7 and b[6] == 0 and b[0] >= 295 and not is_junk_block(b[4], b[:4], page.rect.width, page.rect.height):
                    right_blks.append((b[1], b[4].strip()))
            right_blks.sort(key=lambda x: x[0])
            epg = doc[232]  # p.233 (1-indexed)
            cont_blks = get_column_blocks(epg, landscape_4col=False)
            blks = [x[1] for x in right_blks] + cont_blks
            out[e["id"]] = parse_creature_blocks(blks, e["nombre"])
            continue

        # Incluir páginas de continuación si existen y no contienen stat blocks de otro ser
        if pg in extra_lore_pages:
            for ep, _after in [(x, True) for x in extra_lore_pages[pg][0]]:
                epg = doc[ep - 1]
                ep_blks = get_column_blocks(epg, landscape_4col=epg.rect.width > epg.rect.height)
                # Evitar añadir si tiene un bloque de estadísticas de otro ser
                if not any(re.search(r"Puntos?\s+de\s+Vida\s*:", b, re.I) for b in ep_blks):
                    blks.extend(ep_blks)

        if len(grp) == 1:
            e = grp[0]
            # En p.232 Praefectus Claudia Dalca ocupa la mitad derecha (x >= 298)
            if pg == 232:
                raw_blocks = page.get_text("blocks")
                right_blks = []
                for b in raw_blocks:
                    if len(b) >= 7 and b[6] == 0 and b[0] >= 295 and not is_junk_block(b[4], b[:4], page.rect.width, page.rect.height):
                        right_blks.append((b[1], b[4].strip()))
                right_blks.sort(key=lambda x: x[0])
                blks = [x[1] for x in right_blks]
            parsed = parse_creature_blocks(blks, e["nombre"])
            out[e["id"]] = parsed
        else:
            # Varios seres comparten el mismo spread (ej. Noth Principado + Noth Potestas en p.187)
            # Para variantes de la misma familia (Noth, Dron, Procasian), compartir el lore completo del spread
            names_norm = [norm(x["nombre"]) for x in grp]
            shared_family = (
                all("noth" in n for n in names_norm)
                or all("dron" in n for n in names_norm)
                or all("procasian" in n for n in names_norm)
            )
            if shared_family:
                parsed = parse_creature_blocks(blks, grp[0]["nombre"])
                for e in grp:
                    out[e["id"]] = parsed
            else:
                # Dividir el spread por mitad izquierda (x < 480) vs derecha (x >= 480)
                left_blks: list[tuple[int, float, str]] = []
                right_blks: list[tuple[int, float, str]] = []
                for b in page.get_text("blocks"):
                    if len(b) < 7 or b[6] != 0:
                        continue
                    if is_junk_block(b[4], b[:4], page.rect.width, page.rect.height):
                        continue
                    txt = reconstruct_block_text(page, b[:4]) if is_landscape else b[4].strip()
                    col_w = page.rect.width / 4.0 if is_landscape else page.rect.width / 2.0
                    if b[0] < page.rect.width / 2.0:
                        left_blks.append((0 if b[0] < col_w else 1, b[1], txt))
                    else:
                        right_blks.append((0 if b[0] < page.rect.width * 0.75 else 1, b[1], txt))
                left_blks.sort()
                right_blks.sort()
                lp = parse_creature_blocks([x[2] for x in left_blks], "")
                rp = parse_creature_blocks([x[2] for x in right_blks], "")

                # Asignar mitad según en qué lado aparece el nombre de cada criatura
                left_blob = norm(" ".join(x[2] for x in left_blks))
                right_blob = norm(" ".join(x[2] for x in right_blks))
                for e in grp:
                    key_word = norm(re.sub(r"\([^)]*\)", "", e["nombre"])).split()[0]
                    in_l = key_word in left_blob
                    in_r = key_word in right_blob
                    if in_l and not in_r:
                        out[e["id"]] = lp
                    elif in_r and not in_l:
                        out[e["id"]] = rp
                    else:
                        # Ordenar por nombre -> primera en izquierda, segunda en derecha
                        out[e["id"]] = lp if e == grp[0] else rp

    doc.close()
    return out


def main() -> None:
    core = json.loads((BESTIARY_DIR / "seres_core.json").read_text(encoding="utf-8"))
    lqc = json.loads((BESTIARY_DIR / "seres_lqc.json").read_text(encoding="utf-8"))
    web = json.loads((BESTIARY_DIR / "seres_web.json").read_text(encoding="utf-8"))
    extra = json.loads((BESTIARY_DIR / "seres_extra.json").read_text(encoding="utf-8"))

    lore: dict[str, dict[str, Any]] = {}
    lore.update(build_core_lore(core))
    lore.update(build_lqc_lore(lqc))
    lore.update(build_web_lore(web))
    lore.update(build_extra_lore(extra))

    # Filtrar entradas vacías (sin descripción, ni modus, ni habilidades)
    cleaned: dict[str, dict[str, Any]] = {}
    for cid, val in sorted(lore.items()):
        if val["descripcion"] or val["modusOperandi"] or val["habilidades"]:
            cleaned[cid] = val

    OUT_PATH.write_text(json.dumps(cleaned, ensure_ascii=False, indent=2), encoding="utf-8")

    total_creatures = len(core) + len(lqc) + len(web) + len(extra)
    with_desc = sum(1 for v in cleaned.values() if v["descripcion"])
    with_modus = sum(1 for v in cleaned.values() if v["modusOperandi"])
    with_hab = sum(1 for v in cleaned.values() if v["habilidades"])
    missing = [e["id"] for e in (core + lqc + web + extra) if e["id"] not in cleaned]
    print(f"Generado {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} kB)")
    print(f"Cobertura: {len(cleaned)}/{total_creatures} criaturas")
    print(f"  con descripcion:   {with_desc}")
    print(f"  con modusOperandi: {with_modus}")
    print(f"  con habilidades:   {with_hab}")
    if missing:
        print(f"  sin texto ({len(missing)}): {missing}")


if __name__ == "__main__":
    main()
