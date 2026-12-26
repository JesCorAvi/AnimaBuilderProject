"""
Extractor v2 forense de lore descriptivo, Modus Operandi y descripciones de habilidades/poderes
para las 166 criaturas del Bestiario desde ./referencia/.

Principios de v2:
- Reconstrucción estricta por columnas NO solapadas (elimina mezcla entre columnas, palabras
  en orden inverso y cortes a mitad de palabra como "e" + "l agua" o "L" + "as").
- Uso de metadatos de fuente/negrita (`get_text("dict")`) para distinguir títulos,
  `Modus Operandi` y encabezados reales de habilidades (`Título:`) frente a texto narrativo
  o líneas del bloque de estadísticas.
- Segmentación en flujo continuo por encabezados/bloques de estadísticas reales para Core Exxet,
  Los que Caminaron con Nosotros, Complemento Web Vol. 1 y La Máquina — Varna (cero fuga
  de texto de una criatura a la siguiente).
- Mapa verificado `(página, columnas)` para los spreads apaisados pp. 181–210 y Claudia Dalca pp. 232–233.
- Limpieza de cabeceras, pies de página, marcas de agua, referencias a libros y páginas.
"""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass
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

LANDSCAPE_BOUNDS: list[tuple[float, float]] = [(0, 262), (262, 482), (482, 706), (706, 965)]
PORTRAIT_BOUNDS: list[tuple[float, float]] = [(0, 298), (298, 600)]


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def squash(s: str) -> str:
    return re.sub(r"\s+", "", norm(s))


@dataclass
class LineItem:
    page: int
    col: int
    y0: float
    y1: float
    x0: float
    text: str
    max_size: float
    first_bold: bool
    bold_prefix: str
    all_bold: bool
    is_italic: bool
    gap_before: float = 0.0


def clean_inline(text: str) -> str:
    t = text.replace("\xa0", " ").replace("\t", " ").replace("\x08", "")
    # Quitar glifos privados (PUA) incrustados en PDFs (ej. \ue04b, \ue051)
    t = re.sub(r"[\ue000-\uf8ff]", "", t)
    # Deshacer cortes de palabra con guión
    t = re.sub(r"([a-záéíóúüñA-ZÁÉÍÓÚÜÑ])-\s+([a-záéíóúüñ])", r"\1\2", t)
    # Limpiar espacios dobles
    t = re.sub(r"\s{2,}", " ", t).strip()
    # Quitar espacios antes de puntuación y dobles puntos/comas accidentales
    t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    t = re.sub(r"\.\.(?!\.)", ".", t)
    t = re.sub(r",,+", ",", t)
    # Limpiar comillas/paréntesis sueltos
    t = re.sub(r"\(\s+", "(", t)
    t = re.sub(r"\s+\)", ")", t)
    # Corregir errores conocidos de OCR/maquetación del PDF
    t = t.replace("Cuerpo Contruido", "Cuerpo Construido")
    t = t.replace("Visón Mística", "Visión Mística")
    # Quitar referencias a libros / páginas / capítulos (mantener "Romeo Exxet" que es un personaje y el verbo "caminaron")
    t = re.sub(
        r"\(\s*(?:ver|véase|vease|mirar|consulta[r]?)\s+[^)]*(?:pág|pag|p\.|cap[íi]tulo|libro|exxet|caminaron|ga[iï]a|complemento|bestiario)[^)]*\)",
        "",
        t,
        flags=re.I,
    )
    t = re.sub(r"\b(?:en|del|de)\s+(?:el|la)?\s*(?:Core\s+Exxet|Dominus\s+Exxet|Arcana\s+Exxet|Prom[eé]theus\s+Exxet|Los\s+que\s+Caminaron(?:\s+con\s+Nosotros)?|Ga[iï]a\s+Vol\.?\s*I+|Complemento\s+Web(?:\s+Vol\.?\s*\d+)?)\b", "", t, flags=re.I)
    t = re.sub(r"\b(?:Core\s+Exxet|Dominus\s+Exxet|Arcana\s+Exxet|Los\s+que\s+Caminaron\s+con\s+Nosotros|Ga[iï]a\s+Vol\.?\s*(?:I|II|1|2)|Complemento\s+Web(?:\s+Vol\.?\s*\d+)?)\b", "", t, flags=re.I)
    t = re.sub(r"\s*(?:ver|véase|vease)\s+p[áa]g\.?\s*\d+(?:[–-]\d+)?", "", t, flags=re.I)
    t = re.sub(r"\(\s*p[áa]g\.?\s*\d+(?:[–-]\d+)?\s*\)", "", t, flags=re.I)
    t = re.sub(r"\(\s*\)", "", t)
    t = re.sub(r"\s{2,}", " ", t).strip()
    t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    return t


def is_junk_line(text: str, x0: float, y0: float, x1: float, y1: float, pw: float, ph: float) -> bool:
    t = text.strip()
    if not t:
        return True
    # Texto vertical en margen (créditos de ilustrador)
    if (x1 - x0) < 20 and (y1 - y0) > 40:
        return True
    if re.search(r"Ilustrado por|©|All rights reserved|Edge Entertainment|Anima Project|Wen Yu Li|Luis NCT|Alicia Guillen", t, re.I):
        return True
    # Marcas de agua IP / pie de página
    if re.search(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", t):
        return True
    if y0 > ph - 40 and re.fullmatch(r"[\d\s]+", t):
        return True
    if re.fullmatch(r"(?:\d\s+){1,6}\d?", t):
        return True
    if re.fullmatch(r"\d{1,3}", t):
        return True
    # Pies de ilustración cortos en la parte baja
    if y0 > ph - 58 and len(t) <= 65 and not t.endswith(".") and not re.search(r"\b(?:de|el|la|en|que|su)\b.*,$", t):
        # Cuidado en landscape Bestiario donde la última línea de columna llega hasta h-35..h-45
        if ph > 700 or y0 > ph - 32:
            return True
    # Banners espaciados decorativos (cualquier espaciado entre letras)
    sq_t = squash(t)
    if sq_t in (
        "conocimientosdedravenor",
        "compendio",
        "compendiodeseres",
        "hijosdegaia",
        "mensajeros",
        "modusoperandi",
        "armas",
    ):
        if sq_t == "modusoperandi":
            return False  # NO descartar Modus Operandi!
        return True
    if re.match(r"^Las\s+habilidades\s+secundarias\s+en\s+cursiva", t, re.I):
        return True
    return False


def extract_col_lines(
    page: pymupdf.Page,
    page_num: int,
    col_bounds: list[tuple[float, float]],
    selected_cols: list[int] | None = None,
    min_y: float = 0.0,
    max_y: float | None = None,
) -> list[LineItem]:
    """Extrae líneas ordenadas visualmente (y, x) dentro de columnas estrictamente no solapadas,
    conservando negrita/tamaño desde `get_text("dict")`."""
    pw, ph = page.rect.width, page.rect.height
    y_limit = max_y if max_y is not None else (ph - 26.0)
    want_cols = set(selected_cols) if selected_cols is not None else set(range(len(col_bounds)))

    # Recolectar spans individuales (evita palabras pegadas o invertidas entre columnas)
    # Sin decodificar imágenes embebidas -> ~10x más rápido!
    raw_words_by_col: dict[int, list[dict[str, Any]]] = {c: [] for c in want_cols}
    text_flags = pymupdf.TEXT_PRESERVE_LIGATURES | pymupdf.TEXT_PRESERVE_WHITESPACE
    d = page.get_text("dict", flags=text_flags)
    for b in d.get("blocks", []):
        if b.get("type") != 0:
            continue
        bx0, by0, bx1, by1 = b["bbox"]
        # Ignorar créditos verticales
        if (bx1 - bx0) < 20 and (by1 - by0) > 40:
            continue
        for ln in b.get("lines", []):
            lx0, ly0, lx1, ly1 = ln["bbox"]
            if ly1 < min_y or ly0 > y_limit:
                continue
            for sp in ln.get("spans", []):
                txt = sp.get("text", "")
                if not txt or not txt.strip():
                    continue
                sx0, sy0, sx1, sy1 = sp["bbox"]
                if sy1 < min_y or sy0 > y_limit:
                    continue
                size = float(sp.get("size", 9.0))
                flags = int(sp.get("flags", 0))
                font_name = sp.get("font", "").lower()
                is_bold = bool(flags & 16) or any(k in font_name for k in ("bold", "black", "heavy", "demi", "semibold", "medi"))
                is_italic = bool(flags & 2) or any(k in font_name for k in ("italic", "oblique"))

                # Dividir el span en sub-tokens con posición X proporcional si un span cruza columnas
                # (normalmente los spans no cruzan, pero esto blinda por completo).
                cx = (sx0 + sx1) / 2.0
                target_col = None
                for ci, (xa, xb) in enumerate(col_bounds):
                    if xa <= cx < xb:
                        target_col = ci
                        break
                if target_col is None or target_col not in want_cols:
                    # Comprobar si hay palabras del span dentro de otra columna deseada
                    if (sx1 - sx0) > 120:
                        tokens = re.findall(r"\S+", txt)
                        nchar = max(1, len(txt))
                        for m in re.finditer(r"\S+", txt):
                            wx0 = sx0 + (sx1 - sx0) * (m.start() / nchar)
                            wx1 = sx0 + (sx1 - sx0) * (m.end() / nchar)
                            wcx = (wx0 + wx1) / 2.0
                            for ci, (xa, xb) in enumerate(col_bounds):
                                if ci in want_cols and xa <= wcx < xb:
                                    raw_words_by_col[ci].append({
                                        "x0": wx0, "x1": wx1, "y0": sy0, "y1": sy1,
                                        "text": m.group(0), "size": size,
                                        "bold": is_bold, "italic": is_italic,
                                    })
                                    break
                    continue

                # Guardar si el span tenía espacio real antes/después antes de hacer strip()
                lead_sp = txt[:1].isspace()
                trail_sp = txt[-1:].isspace()
                t_stripped = txt.strip()
                # Separar por palabras manteniendo bbox estimado (permite reordenar palabras invertidas!)
                if " " in t_stripped and pw > ph:
                    nchar = max(1, len(txt))
                    for m in re.finditer(r"\S+", txt):
                        wx0 = sx0 + (sx1 - sx0) * (m.start() / nchar)
                        wx1 = sx0 + (sx1 - sx0) * (m.end() / nchar)
                        raw_words_by_col[target_col].append({
                            "x0": wx0, "x1": wx1, "y0": sy0, "y1": sy1,
                            "text": m.group(0), "size": size,
                            "bold": is_bold, "italic": is_italic,
                            "lead_sp": m.start() > 0 and txt[m.start() - 1].isspace(),
                            "trail_sp": m.end() < len(txt) and txt[m.end()].isspace(),
                        })
                else:
                    raw_words_by_col[target_col].append({
                        "x0": sx0, "x1": sx1, "y0": sy0, "y1": sy1,
                        "text": t_stripped, "size": size,
                        "bold": is_bold, "italic": is_italic,
                        "lead_sp": lead_sp, "trail_sp": trail_sp,
                    })

    # Reordenar palabras dentro de cada columna usando `get_text("words")` en apaisado para exactitud total de bbox
    if pw > ph:
        words_raw = page.get_text("words", flags=text_flags)
        style_buckets: dict[int, list[dict[str, Any]]] = {}
        for c_ws in raw_words_by_col.values():
            for st in c_ws:
                bk = int(st["y0"] // 6)
                style_buckets.setdefault(bk, []).append(st)

        def find_style(wx0: float, wy0: float, wtxt: str) -> tuple[bool, float, bool]:
            bk = int(wy0 // 6)
            best = None
            best_d = 9999.0
            for b in (bk - 1, bk, bk + 1):
                for st in style_buckets.get(b, ()):
                    if abs(st["y0"] - wy0) > 6:
                        continue
                    if wtxt in st["text"] or st["text"] in wtxt:
                        dist = abs(st["x0"] - wx0) + abs(st["y0"] - wy0)
                        if dist < best_d:
                            best_d = dist
                            best = (st["bold"], st["size"], st["italic"])
            return best if best is not None else (False, 9.0, False)

        raw_words_by_col = {c: [] for c in want_cols}
        for w in words_raw:
            wx0, wy0, wx1, wy1, wtxt = w[0], w[1], w[2], w[3], w[4]
            if wy1 < min_y or wy0 > y_limit:
                continue
            wcx = (wx0 + wx1) / 2.0
            for ci, (xa, xb) in enumerate(col_bounds):
                if ci in want_cols and xa <= wcx < xb:
                    ib, sz, ii = find_style(wx0, wy0, wtxt)
                    raw_words_by_col[ci].append({
                        "x0": wx0, "x1": wx1, "y0": wy0, "y1": wy1,
                        "text": wtxt, "size": sz, "bold": ib, "italic": ii,
                        "lead_sp": True, "trail_sp": True,
                    })
                    break

    out_lines: list[LineItem] = []
    for ci in sorted(want_cols):
        toks = raw_words_by_col[ci]
        if not toks:
            continue
        toks.sort(key=lambda t: ((t["y0"] + t["y1"]) / 2.0, t["x0"]))
        grouped: list[list[dict[str, Any]]] = []
        for tk in toks:
            yc = (tk["y0"] + tk["y1"]) / 2.0
            # Tolerancia dependiente del tamaño de fuente para unir capitulares con su palabra
            if not grouped:
                grouped.append([tk])
                continue
            ref_yc = sum((x["y0"] + x["y1"]) / 2.0 for x in grouped[-1]) / len(grouped[-1])
            ref_h = max(x["y1"] - x["y0"] for x in grouped[-1])
            tol = max(4.2, min(7.0, ref_h * 0.45))
            if abs(yc - ref_yc) <= tol:
                grouped[-1].append(tk)
            else:
                grouped.append([tk])

        col_lines: list[LineItem] = []
        prev_y1: float | None = None
        for grp in grouped:
            grp.sort(key=lambda t: t["x0"])
            # Unir tokens que son fragmentos de la misma palabra (ej. "e" + "l", "h" + "umanos", "M" + "ARIONETAS")
            parts: list[str] = []
            prev_x1: float | None = None
            prev_tok: dict[str, Any] | None = None
            for tk in grp:
                tx = tk["text"]
                if prev_x1 is not None and prev_tok is not None:
                    gap = tk["x0"] - prev_x1
                    prev_t = prev_tok["text"]
                    has_explicit_space = bool(prev_tok.get("trail_sp")) or bool(tk.get("lead_sp"))
                    # Solo pegar fragmentos sin espacio explícito en el PDF y casi superpuestos (gap <= 0.15)
                    # o una letra capitular única unida al resto de su palabra
                    if (not has_explicit_space) and gap <= 0.15 and not tx.startswith(("(", "“", '"')) and not prev_t.endswith((".", ",", ";", ":", ")", "”", '"')):
                        parts[-1] = parts[-1] + tx
                    elif (
                        pw > ph
                        and gap < 3.5
                        and len(prev_t) == 1
                        and prev_t.isupper()
                        and prev_t not in ("A", "E", "I", "O", "U", "Y")
                        and tx[0].isalpha()
                    ):
                        # Capitular apaisada ("M" + "ARIONETAS", "L" + "as")
                        parts[-1] = parts[-1] + tx
                    else:
                        parts.append(tx)
                else:
                    parts.append(tx)
                prev_x1 = tk["x1"]
                prev_tok = tk

            line_text = clean_inline(" ".join(parts))
            # Unir secuencias tipo "S o m b r a" (letras sueltas) si TODA la línea es un título corto
            if re.fullmatch(r"(?:[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]\s+){3,}[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]", line_text):
                line_text = line_text.replace(" ", "")

            lx0 = min(t["x0"] for t in grp)
            lx1 = max(t["x1"] for t in grp)
            ly0 = min(t["y0"] for t in grp)
            ly1 = max(t["y1"] for t in grp)
            if is_junk_line(line_text, lx0, ly0, lx1, ly1, pw, ph):
                continue

            max_sz = max(t["size"] for t in grp)
            all_b = all(t["bold"] for t in grp if any(ch.isalpha() for ch in t["text"]))
            all_i = all(t["italic"] for t in grp if any(ch.isalpha() for ch in t["text"]))
            first_b = bool(grp[0]["bold"])
            # Prefijo en negrita antes del primer ":"
            b_parts: list[str] = []
            for t in grp:
                if t["bold"]:
                    b_parts.append(t["text"])
                    if ":" in t["text"]:
                        break
                else:
                    break
            bold_prefix = clean_inline(" ".join(b_parts)).rstrip(":").strip() if b_parts else ""
            gap_before = (ly0 - prev_y1) if prev_y1 is not None else 0.0
            prev_y1 = ly1
            col_lines.append(
                LineItem(
                    page=page_num, col=ci, y0=ly0, y1=ly1, x0=lx0,
                    text=line_text, max_size=max_sz,
                    first_bold=first_b, bold_prefix=bold_prefix,
                    all_bold=all_b, is_italic=all_i, gap_before=gap_before,
                )
            )
        out_lines.extend(col_lines)
    return out_lines


# ---------------------------------------------------------------------------
# Detección de líneas del bloque de estadísticas y estructura editorial
# ---------------------------------------------------------------------------

STAT_KEY_START_RE = re.compile(
    r"^(?:"
    r"Nivel\s*:|Nivell\s*:|"
    r"Clase\s*:|Categor[íi]a\s*:|"
    r"Puntos?\s+de\s+Vida\s*:|Putos\s+de\s+Vida\s*:|"
    r"Fue\s*:|FUE\s*:|AGI\s*:|DES\s*:|CON\s*:|POD\s*:|INT\s*:|VOL\s*:|PER\s*:|"
    r"RF\s+(?:\d+|-)|"
    r"Turno\s*:|"
    r"Hab(?:ilidad(?:es)?)?\.?\s*de\s+Ataque\s*:|"
    r"Hab(?:ilidad(?:es)?)?\.?\s*de\s+Defensa\s*:|"
    r"Da[ñn]o\s*:|"
    r"TA\s*:|"
    r"Habilidades?\s+[Ee]senciales\s*:|"
    r"Habilidades?\s+naturales\s*:|"
    r"Habilidades?\s+[Ss]ecundarias\s*:|"
    r"Habilidades?\s+del?\s+[Kk]i\s*:|"
    r"Habilidades?\s*:|"
    r"Poderes\s*:|"
    r"Poderes\s+Ps[íi]quicos\s*:|"
    r"Disciplinas\s+Ps[íi]quicas\s*:|"
    r"Tama[ñn]o\s*:|"
    r"Regeneraci[óo]n\s*:|"
    r"Tipo\s+de\s+movimiento\s*:|"
    r"Cansancio\s*:|"
    r"Zeon\s*:|ACT\s*:|"
    r"Proyecci[óo]n\s+[Mm][áa]gica\s*:|"
    r"Proyecci[óo]n\s+[Pp]s[íi]quica\s*:|"
    r"Nivel\s+de\s+(?:V[íi]a|Magia)\s*:|"
    r"Convocatoria\s*:|Convocar\s*:|Dominar\s*:|Atar\s*:|Desconvocar\s*:|"
    r"CVs?\s+[Ll]ibres\s*:|Potencial(?:\s+Ps[íi]quico)?\s*:|Innatos\s*:|"
    r"Puntos?\s+de\s+[Kk]i\s*:|Acumulaciones\s*:|"
    r"T[ée]cnicas(?:\s+de\s+Ki)?\s*:|"
    r"Efectos?\s*:|Desventajas?\s*:|CM\s*:|"
    r"Armas\s+naturales\s*:|"
    r"Mantenimiento\s*:"
    r")",
    re.I,
)

NON_ABILITY_TITLES = {
    "nivel", "nivell", "clase", "categoria", "puntos de vida", "putos de vida",
    "fue", "des", "agi", "con", "pod", "int", "vol", "per",
    "turno", "habilidad de ataque", "hab de ataque", "habilidad de defensa", "hab de defensa",
    "dano", "ta", "habilidades esenciales", "poderes", "tamano",
    "regeneracion", "tipo de movimiento", "cansancio", "habilidades secundarias",
    "habilidades naturales", "zeon", "act", "proyeccion magica",
    "proyeccion psiquica", "nivel de via", "nivel de magia",
    "convocar", "dominar", "atar", "desconvocar", "convocatoria",
    "potencial", "potencial psiquico", "cv libres", "cvs libres", "innatos",
    "disciplinas psiquicas", "poderes psiquicos",
    "puntos de ki", "acumulaciones", "habilidades del ki", "habilidades de ki",
    "tecnicas", "tecnicas de ki", "resistencias", "ejemplo", "ver", "nota",
    "atributos", "caracteristicas", "cv", "cm", "efectos", "efecto", "desventajas",
    "modo de empleo", "medi regeneracion",
    "brazo derecho espada turno", "brazo izquierdo escudo turno",
    "pierna derecha e izquierda turno",
}

MODUS_LINE_RE = re.compile(r"^(?:MODUS\s*[Oo]PERANDI|Modus\s*[Oo]perandi)\s*:?\s*(.*)$", re.I)
STAT_CONT_RE = re.compile(
    r"^(?:"
    r"RF\s|RM\s|RP\s|RV\s|RE\s|"
    r"Telequinesis\s*:|Telepat[íi]a\s*:|Piroquinesis\s*:|Crioquinesis\s*:|Electroquinesis\s*:|Clarividencia\s*:|Energ[íi]a\s*:|Luz\s*:|Oscuridad\s*:|"
    r"Incremento\s+F[íi]sico\s*:|Sentidos\s*:|"
    r"Atletismo\s+\d|Acrobacias\s+\d|Advertir\s+\d|Buscar\s+\d|Rastrear\s+\d|Sigilo\s+\d|Ocultarse\s+\d|Intimidar\s+\d|Historia\s+\d|Ocultismo\s+\d|Saltar\s+\d|Trepar\s+\d|Nadar\s+\d|Proezas?\s+de\s+[Ff]uerza\s+\d|Resistir\s+el\s+[Dd]olor\s+\d|Ciencia\s+\d|T[áa]ctica\s+\d|Memorizar\s+\d|Venenos\s+\d|Persuasi[óo]n\s+\d|Tasaci[óo]n\s+\d|Frialdad\s+\d|Liderazgo\s+\d|Truco\s+de\s+[Mm]anos\s+\d|"
    r"Aguante\s+\d|Compostura\s+\d|Suerte\s+\d|Cerrajer[íi]a\s+\d|Forja\s+\d|Navegaci[óo]n\s+\d|Animales\s+\d|Valoraci[óo]n\s+m[áa]gica\s+\d|"
    r"\d+\s+(?:FIL|CON|PEN|CAL|ELE|FRI|ENE)\b|"
    r"\+\d+\s+CV\b|"
    r"AGI\s+\d+\s+DES\s+\d+|"
    r"FUE\s+\d+\s+DES\s+\d+|"
    r"CON\s+\d+\s+POD\s+\d+|"
    r"Nivel\s*:\s*\d|"
    r"CM\s*:\s*\d|"
    r"Habilidades?\s+Secundarias|"
    r"Acumulaci[óo]n\s+de\s+Ki|"
    r"Ki\s*:\s*Fue\b|Fue\s+\d+\s+Des\s+\d+\s+Agi\s+\d+"
    r")",
    re.I,
)


def parse_lines_to_lore(lines: list[LineItem], creature_name: str = "") -> dict[str, Any]:
    """Convierte una secuencia limpia de LineItem en {descripcion, modusOperandi, habilidades}."""
    if not lines:
        return {"descripcion": "", "modusOperandi": "", "habilidades": []}

    # 1. Filtrar líneas del bloque de estadísticas con una máquina de estados clara
    kept: list[LineItem] = []
    in_stat = False
    in_ki_tech_stat = False
    saw_sec_in_stat = False
    saw_body_prose = False
    nn = norm(creature_name)
    base_name = norm(re.sub(r"\([^)]*\)", "", creature_name)).split(",")[0] if creature_name else ""

    for idx, ln in enumerate(lines):
        t = ln.text.strip()
        if not t:
            continue

        # Cortar capítulo II al final de Zopo o inicio de otro capítulo
        if re.match(r"^Cap[íi]tulo\s+(?:[IVX]+|\d+)\b", t, re.I):
            break

        # Detectar inicio de bloque de estadísticas
        if re.match(r"^(?:Nivel|Nivell)\s*:\s*\d+", t, re.I) or (
            re.search(r"Puntos?\s+de\s+Vida\s*:", t, re.I) and re.search(r"\d", t)
        ) or (
            re.search(r"\bCategor[íi]a\s*:", t, re.I) and re.search(r"\b(?:Entre\s+Mundos|Natural|[ÁA]nima|Creaci[óo]n)\b", t, re.I)
        ) or (
            re.match(r"^5\s+Categor[íi]a\s*:", t, re.I)
        ):
            in_stat = True
            saw_sec_in_stat = False
            continue

        # Si estamos dentro de una técnica de Ki (stats tipo CM/Nivel/AGI/Efectos/Desventajas)
        if in_ki_tech_stat:
            if re.match(r"^(?:CM|Nivel|AGI|DES|FUE|CON|POD|VOL|INT|PER|Efectos?|Desventajas?)\b", t, re.I):
                continue
            if re.search(r"\b(?:AGI|DES|FUE|CON|POD)\s+\d", t):
                continue
            # Salir cuando aparezca un párrafo normal largo o un nuevo encabezado
            if len(t) > 55 and not t.startswith("+") and not re.search(r"\bCM\b|\bNivel:\s*\d", t):
                in_ki_tech_stat = False
            else:
                continue

        if in_stat:
            # Si aparece "Modus Operandi" se sale inmediatamente del bloque de estadísticas
            if MODUS_LINE_RE.match(t) and len(t) <= 30:
                in_stat = False
                kept.append(ln)
                continue
            # Detectar línea de Habilidades Secundarias (suele ser la última del stat block)
            if re.match(r"^Habilidades?\s+[Ss]ecundarias\s*:", t, re.I):
                saw_sec_in_stat = True
                continue
            # Saltar líneas explícitas de estadísticas
            if STAT_KEY_START_RE.match(t) or STAT_CONT_RE.match(t):
                continue
            if re.search(r"\bRF\s+(?:\d+|-)\s+RM\s+(?:\d+|-)|\bFue:\s*\d|\bDes:\s*\d|\bTam[aá]ño:\s*\d|\bRegeneraci[óo]n:\s*\d|\bTipo\s+de\s+movimiento:\s*\d|\bCansancio:\s*Incansable|\bMedi(?:o)?\s+Regeneraci[óo]n", t, re.I):
                continue
            if saw_sec_in_stat:
                # Las continuaciones de Habilidades Secundarias suelen tener números seguidos de comas/puntos
                if re.search(r"\b\d{2,3}(?:[,.)\s]|$)", t) and ("," in t or re.fullmatch(r"[\w\sáéíóúñÁÉÍÓÚÑ()\d,./+-]+", t)) and len(re.findall(r"\b\d{2,3}\b", t)) >= 1:
                    if not re.search(r"\b(?:es|son|est[áa]|esta|tienen|puede|pueden|cuando|aunque|entre|como|pero|sin|una|unos|las|los)\b", t, re.I):
                        continue
                # También filtrar continuaciones cortas que terminan en número + punto (ej. "Ocultarse 40.")
                if len(t) <= 55 and re.search(r"\d+\s*(?:\([^)]+\))?\.?$", t) and "," not in t and not re.search(r"\b(?:metros|años|asaltos|niveles|días|turnos)\b", t, re.I):
                    continue
                # Si llegamos a prosa real o a un título de habilidad real -> salir del stat block!
                in_stat = False
                kept.append(ln)
                continue
            else:
                # Aún no hemos visto Habilidades Secundarias; seguir saltando continuaciones del stat block
                # (ej. Poderes, Armas, TA, Disciplinas, Habilidades esenciales, etc.)
                # PERO salir si vemos claramente prosa narrativa (ej. frase larga sin palabras clave de stat block,
                # o cita empezando por “)
                if not re.search(r"\b(?:Armas?|Poderes|Esenciales|Disciplinas|Innatos|Secundarias|Natural|FIL|CON|PEN|CAL|ELE|FRI|ENE|RF|RM|RP|RV|RE|ACT|Zeon|TA|CV|Nivel|Clase|Daño|Turno|Habilidad|Inhumanidad|Exenci[óo]n|Barrera\s+de\s+daño|Daña\s+energ[íi]a|Armadura\s+f[íi]sica|Caracter[íi]sticas|Inmunidad|Necesidad\s+extrema|Sin\s+inconsciencia|Ambidiestr|Despedazador|C[úu]pula\s+destr|Presa\s+\d|Cr[íi]tico\s+incrementado|Llamar\s+el\s+rayo|Angurolax|Otra\s+Existencia|Aura\s+de\s+Vac[íi]o|Absorci[óo]n)\b", t, re.I) and (
                    (t.startswith(("“", '"')) and len(t) > 38)
                    or (len(t) > 48 and t[0].isupper() and re.search(r"\b(?:son|es|se|que|una|uno|estos|estas|para|como|con|por|sus|fue|era|esta|este|todo|si|no|cuando|aunque|existe)\b", t, re.I))
                    or (ln.first_bold and ln.bold_prefix and norm(ln.bold_prefix) not in NON_ABILITY_TITLES and ":" in t and len(t) > 55)
                ):
                    in_stat = False
                    kept.append(ln)
                    continue
                # También salir en casos de líneas de Ki stats tras "Habilidades de Ki"
                continue

        # Saltar líneas sueltas de técnicas de Ki (ej. "CM: 30 AGI 5 DES 6 POD 6 Efectos:")
        if re.match(r"^(?:Nivel:\s*\d+\s+CM:|CM:\s*\d+|Efectos?:|Desventajas?:)", t, re.I) and len(t) < 95:
            in_ki_tech_stat = True
            continue
        if re.match(r"^(?:AGI|DES|FUE|CON|POD)\s+\d+\s+(?:AGI|DES|FUE|CON|POD)\s+\d+", t):
            continue
        if re.match(r"^Puntos?\s+de\s+Ki\b|^Fue\s+\d+\s+Des\s+\d+\s+Agi\s+\d+|^Acumulaci[óo]n\s+de\s+Ki|^Habilidades\s*:\s*Uso\s+del\s+Ki|^Habilidades\s*:\s*.*Control\s+del\s+Ki", t, re.I):
            continue
        if not saw_body_prose and re.search(r"^(?:Inhumanidad|Zen\.?|Erudici[óo]n|Despedazador|Caracter[íi]sticas\s+F[íi]sicas|Cr[íi]tico\s+incrementado|Presa\s+\d|C[úu]pula\s+destr|Barrera\s+de\s+daño)", t, re.I):
            continue
        if re.match(r"^(?:a\s+La\s+M[áa]quina,\s+o\s+bien\s+al\s+poder\s+de\s+Pretoriano|mant[ie]ene?\s+los\s+poderes\s+ps[íi]quicos\s+innatos)", t, re.I):
            continue
        if re.match(r"^Las\s+puntuaciones\s+que\s+aparecen\s+entre\s+par[ée]ntesis", t, re.I):
            continue
        if re.match(r"^TH\s*E$", t):
            continue
        if re.match(r"^Brazo\s+Derecho\b|^Brazo\s+Izquierdo\b|^Pierna\s+Derecha\b|^Cabeza\s+Turno\b", t, re.I):
            continue
        # Saltar subtítulos de criatura ANTES del primer párrafo narrativo (solo si NO llevan punto en medio de una frase!)
        if not saw_body_prose and len(t) <= 68 and "." not in t and not t.endswith(("!", "?", "”", '"', ":")) and not t.startswith(("“", '"')):
            if (
                re.search(r"^(?:La\s+M[áa]quina|Varna|Elemental|Alto\s+Elemental|lto\s+Elemental|No\s+[Mm]uerto|G[óo]lem|olem|Marioneta|Noth$|Sierpe|ierpe|Drag[óo]n|Esp[íi]ritu|sp[íi]ritu|Demonio|Araña|raña|Cad[áa]ver|ad[áa]ver|Engendro|Ogro|Quimera|uimera|Calamidad|Aberraci[óo]n|berraci[óo]n|Trampa|Pretoriano|retoriano|Caballero|aballero|Esqueleto|squeleto|Último|l\s+Último|Señor\s+del\s+Infinito|Simiente|Pretor|Fragmento|Hijo\s+Oscuro|Gate\s+of|Puerta\s+del|Sombra\s+de\s+Omega|a\s+Sombra\s+de|Guardi[áa]n\s+Infernal)", t, re.I)
                or (len(t) <= 38 and t[0].islower() and ln.max_size >= 10.0)
            ):
                continue
        if len(t) >= 55 and re.search(r"\b(?:es|son|se|que|una|uno|los|las|estos|estas|para|como|entre|pero|su|sus)\b", t, re.I):
            saw_body_prose = True
        # Saltar subtítulos de criatura / encabezados repetidos (muy cortos sin punto final)
        if len(t) <= 65 and not t.endswith((".", "!", "?", "”", '"')) and not t.endswith(":"):
            nt = norm(t)
            sq = squash(t)
            if (nn and (nt == nn or sq == squash(nn))) or (base_name and len(base_name) >= 4 and nt == base_name):
                continue
            if re.match(r"^(?:La\s+M[áa]quina\s*\(|Elemental\s+(?:Menor|Mayor|Superior)|No\s+[Mm]uerto|G[óo]lem\s+|Marioneta$|Noth$|Sierpe$|Drag[óo]n$|Esp[íi]ritu\s+|Demonio\s+|El\s+Señor\s+del\s+Infinito$|El\s+Último\s+Ser$|La\s+Simiente\s+del\s+Mundo$|Pretor\s+de\s+la\s+No\s+Vida$|Golem\s+Definitivo|Golem\s+Superior|Espiral\s+de\s+Dualidad$|El\s+Fragmento\s+del\s+Mundo$|Hijo\s+Oscuro|Gate\s+of\s+Memories|La\s+Puerta\s+del\s+Infierno|Poderes\s+Especiales$|Habilidades\s+Especiales$|Técnicas\s+de\s+Ki$|Ki$|Araña\s+Ps[íi]quica$|Cad[áa]ver\s+Animado$|Engendro\s+del\s+Dolor$|Ogro\s+de\s+la\s+Desesperaci[óo]n$|Alto\s+Elemental|Quimera\s+No\s+Muerta$|La\s+Calamidad\s+del\s+Desierto$|Sierpes?\s+del\s+Desierto$|Aberraci[óo]n\s+no\s+Muerta|Trampa\s+Voladora$|Golem\s+Animado$|El\s+Hijo\s+Oscuro)", t, re.I):
                continue
            if re.match(r"^(?:Menor|Mayor|Antiguo|Obrera|Guerrera|Arcano|Principado|Potestas|Superiores?)$", t, re.I):
                continue
            if re.match(r"^[A-ZÁÉÍÓÚÜÑ\s,'-]{5,}$", t) and len(t.split()) <= 6:
                # Encabezado decorativo en mayúsculas (ej. "MALEKITH, PRINCE OF CROWS", "DRUAGA, EL CAÍDO", "NASCAL")
                continue

        # Quitar líneas huérfanas de números/daño o firmas residuales de stat block
        if re.match(r"^año\s+equivalente\s+al\s+nivel\s+de\s+fracaso\)\.?$", t, re.I):
            continue
        if re.match(r"^,?\s*Resistencia\s+al\s+Cansancio\.?\s*Poderes\s*:", t, re.I):
            continue
        if re.match(r"^Clases\s+de\s+drag[óo]n$", t, re.I):
            continue
        if STAT_KEY_START_RE.match(t) and norm(t.split(":", 1)[0]) in NON_ABILITY_TITLES:
            continue

        kept.append(ln)

    # 2. Agrupar líneas limpias en bloques lógicos: descripcion | modusOperandi | habilidades
    desc_paras: list[str] = []
    modus_paras: list[str] = []
    abilities: list[dict[str, str]] = []
    mode = "desc"  # "desc" | "modus" | "ability"

    def append_to_current(text_piece: str, is_new_para: bool) -> None:
        nonlocal mode
        text_piece = text_piece.strip()
        if not text_piece:
            return
        if mode == "modus":
            if modus_paras and not is_new_para:
                modus_paras[-1] = join_smart(modus_paras[-1], text_piece)
            elif modus_paras and modus_paras[-1][-1] not in ".!?:;”\"')":
                modus_paras[-1] = join_smart(modus_paras[-1], text_piece)
            else:
                modus_paras.append(text_piece)
        elif mode == "ability" and abilities:
            if not is_new_para or abilities[-1]["texto"][-1:] not in ".!?:;”\"')":
                abilities[-1]["texto"] = join_smart(abilities[-1]["texto"], text_piece)
            else:
                # Si es un párrafo nuevo después de una habilidad que ya terminó en punto,
                # comprobar si es continuación de esa habilidad o si volvemos a desc (ej. cita/nota larga)
                abilities[-1]["texto"] = f"{abilities[-1]['texto']} {text_piece}".strip()
        else:
            if desc_paras and not is_new_para:
                desc_paras[-1] = join_smart(desc_paras[-1], text_piece)
            elif desc_paras and desc_paras[-1][-1] not in ".!?:;”\"')":
                desc_paras[-1] = join_smart(desc_paras[-1], text_piece)
            else:
                desc_paras.append(text_piece)

    def join_smart(a: str, b: str) -> str:
        if not a:
            return b
        if a.endswith("-") and len(a) >= 2 and a[-2].isalpha() and b[0].islower():
            return a[:-1] + b
        return f"{a} {b}"

    prev_ln: LineItem | None = None
    col_left_x: dict[tuple[int, int], float] = {}
    for ln in kept:
        key = (ln.page, ln.col)
        col_left_x[key] = min(col_left_x.get(key, 9999.0), ln.x0)

    pending_ability_title: str | None = None

    for ln in kept:
        t = ln.text.strip()
        if not t:
            continue

        # Detectar "Modus Operandi" (incluso en líneas que no se cerraron por un título suelto previo)
        m_mod = MODUS_LINE_RE.match(t)
        if m_mod and (len(t) <= 32 or ln.all_bold or ln.first_bold):
            mode = "modus"
            pending_ability_title = None
            rest = m_mod.group(1).strip()
            if rest:
                modus_paras.append(rest)
            prev_ln = ln
            continue
        # También detectar si "Modus Operandi" es el último fragmento de una línea en mayúsculas
        if squash(t) == "modusoperandi":
            mode = "modus"
            pending_ability_title = None
            prev_ln = ln
            continue

        # Detectar salto de párrafo por gap vertical, cambio de columna o sangría
        is_new_col = prev_ln is not None and (ln.page != prev_ln.page or ln.col != prev_ln.col)
        is_indented = (ln.x0 - col_left_x.get((ln.page, ln.col), ln.x0)) >= 8.0
        line_h = max(8.0, ln.y1 - ln.y0)
        is_big_gap = prev_ln is not None and not is_new_col and ln.gap_before > line_h * 0.55
        prev_ended = prev_ln is not None and prev_ln.text.strip()[-1:] in ".!?”\"')"
        is_new_para = (prev_ln is None) or is_big_gap or (is_indented and prev_ended) or (is_new_col and prev_ended)

        # Descartar si la línea es exactamente "Conocimientos de Dravenor"
        if squash(t) == "conocimientosdedravenor":
            prev_ln = ln
            continue

        # Conocimiento Genérico / Básico / Intermedio / Avanzado (Varna)
        m_kn = re.match(r"^(Conocimiento\s+(?:Genérico|Generico|Básico|Basico|Intermedio|Avanzado))\b\s*:?\s*(.*)$", t, re.I)
        if m_kn and (ln.all_bold or ln.first_bold or len(t) <= 40 or ":" in t[:32]):
            pending_ability_title = m_kn.group(1).strip()
            body = m_kn.group(2).strip()
            if body:
                abilities.append({"titulo": pending_ability_title, "texto": body})
                pending_ability_title = None
                mode = "ability"
            prev_ln = ln
            continue

        # Título de habilidad solo en una línea ("Explosión:")
        if t.endswith(":") and len(t) <= 58 and (ln.all_bold or ln.first_bold or len(t.split()) <= 6):
            cand = t[:-1].lstrip("-• ").strip()
            if norm(cand) not in NON_ABILITY_TITLES and len(cand) >= 2 and not re.search(r"\b(?:Nivel|CM|AGI|DES)\b", cand):
                pending_ability_title = cand
                mode = "ability"
                prev_ln = ln
                continue

        if pending_ability_title is not None:
            # Quitar título repetido al inicio si viene duplicado
            body_clean = re.sub(rf"^{re.escape(pending_ability_title)}\s*:\s*", "", t, flags=re.I).strip()
            abilities.append({"titulo": pending_ability_title, "texto": body_clean})
            pending_ability_title = None
            mode = "ability"
            prev_ln = ln
            continue

        # Habilidad con "Título: texto..." al inicio de línea (requiere negrita O patrón claro de habilidad)
        m_ab = re.match(r"^[-•]?\s*([A-ZÁÉÍÓÚÜÑ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9'’‘\"()/\-+\s]{1,50}):\s+(.+)$", t)
        if m_ab:
            cand_title = m_ab.group(1).strip()
            cand_body = m_ab.group(2).strip()
            tn = norm(cand_title)
            is_bold_title = ln.first_bold and bool(ln.bold_prefix)
            # Evitar falsos positivos: títulos de estadísticas, técnicas con Nivel/CM, o frases narrativas con ":"
            looks_valid = (
                tn not in NON_ABILITY_TITLES
                and not tn.startswith(("nivel", "hab ", "habilidad", "poderes", "arma ", "coste ", "dano", "nota ", "ejemplo", "agi ", "des ", "fue ", "con ", "pod ", "brazo ", "pierna "))
                and not re.search(r"\b(?:Nivel|CM|Efectos?)\b|\d{3}", cand_title)
                and not re.search(r"[.;!?]", cand_title)
                and len(cand_title.split()) <= 6
                and len(cand_body) >= 10
                and (is_bold_title or is_new_para or mode == "ability")
            )
            # Caso especial: "Conocimiento..." ya capturado arriba; aceptar "Armas" solo si es negrita
            if tn == "armas" and not is_bold_title:
                looks_valid = False
            # En descripción inicial, exigir negrita o que la línea anterior ya haya cerrado párrafo y no sea una frase
            if mode == "desc" and not is_bold_title:
                if len(cand_title.split()) > 4 or re.search(r"\b(?:que|para|como|pero|donde|cuando|aunque|porque)\b", cand_title, re.I):
                    looks_valid = False
            if looks_valid:
                abilities.append({"titulo": cand_title, "texto": cand_body})
                mode = "ability"
                prev_ln = ln
                continue

        # Si estamos en "desc" pero aparece un subtítulo corto en negrita (ej. "Clases de dragón")
        if ln.all_bold and len(t) <= 45 and not t.endswith(".") and mode != "ability":
            if re.match(r"^(?:Poderes|Habilidades|Especial|Nota|Conocimiento)", t, re.I):
                prev_ln = ln
                continue

        # Añadir texto al bloque activo
        append_to_current(t, is_new_para=is_new_para)
        prev_ln = ln

    # 3. Post-procesado y deduplicación
    def finalize_paras(ps: list[str]) -> str:
        out: list[str] = []
        seen: set[str] = set()
        for p in ps:
            p = clean_inline(p)
            p = re.sub(r"^[,;.\s]+", "", p).strip()
            # Quitar pies de imagen/títulos cortos sueltos al final (ej. "Un Al-Djinn y varios Yinnun", "Dron Menor")
            if len(p) <= 42 and not p.endswith((".", "!", "?", "”", '"')):
                continue
            if len(p) < 20:
                continue
            # Quitar encabezados de criatura repetidos sin punto al final
            if re.match(r"^(?:Dron\s+Menor|Kappel,\s+el\s+Hijo\s+Oscuro|Un\s+Al-Djinn\s+y\s+varios\s+Yinnun)", p, re.I) and not p.endswith("."):
                continue
            k = norm(p)[:80]
            if not k or k in seen:
                continue
            seen.add(k)
            # Si el párrafo anterior no terminó en puntuación y este empieza en minúscula, unirlos
            if out and out[-1][-1] not in ".!?:;”\"')" and p[0].islower():
                out[-1] = clean_inline(f"{out[-1]} {p}")
            else:
                out.append(p)
        return "\n\n".join(out)

    dedup_habs: list[dict[str, str]] = []
    seen_h: set[str] = set()
    for h in abilities:
        ti = clean_inline(h["titulo"]).lstrip("-• ").strip()
        tx = clean_inline(h["texto"])
        # Quitar prefijo repetido
        tx = re.sub(rf"^{re.escape(ti)}\s*:\s*", "", tx, flags=re.I).strip()
        # Quitar cola de otro stat block o banner de Dravenor / título siguiente si se hubiera colado
        tx = re.split(r"\s+(?:Nivel:\s*\d+|Puntos?\s+de\s+Vida:\s*\d|Habilidades?\s+Secundarias:|Conocimientos\s+de\s+Dravenor)", tx, maxsplit=1)[0].strip()
        tx = re.sub(r"\s+Co\s*n\s*o\s*c\s*i\s*m\s*i\s*e\s*n\s*t\s*o\s*s\s+d\s*e\s+D\s*r\s*a\s*v\s*e\s*n\s*o\s*r\s*$", "", tx, flags=re.I).strip()
        tx = re.sub(r"\s+(?:Elhaym|Hecatondies\s+Hecatondies|Marioneta\s+de\s+Ghestal|Dron\s+Menor|Elhaym\s+Los\s+Cuatro\s+Principios|Elementales\s+Los\s+Cuatro\s+Principios)\s*$", "", tx).strip()
        tk = norm(ti)
        if not tk or tk in seen_h or tk in NON_ABILITY_TITLES or len(tx) < 15:
            continue
        seen_h.add(tk)
        dedup_habs.append({"titulo": ti, "texto": tx})

    return {
        "descripcion": finalize_paras(desc_paras),
        "modusOperandi": finalize_paras(modus_paras),
        "habilidades": dedup_habs,
    }


# ---------------------------------------------------------------------------
# Extractores específicos por fuente
# ---------------------------------------------------------------------------

def split_stream_by_markers(lines: list[LineItem], markers: list[tuple[str, Any]]) -> dict[str, list[LineItem]]:
    """Divide una secuencia continua de LineItem usando predicados ordenados `(key, fn(line, next_lines))`."""
    positions: list[tuple[int, str]] = []
    cursor = 0
    for key, pred in markers:
        found = -1
        for i in range(cursor, len(lines)):
            if pred(lines[i], lines[i + 1 : i + 6]):
                found = i
                break
        if found >= 0:
            positions.append((found, key))
            cursor = found + 1
    out: dict[str, list[LineItem]] = {k: [] for k, _ in markers}
    for idx, (start, key) in enumerate(positions):
        end = positions[idx + 1][0] if idx + 1 < len(positions) else len(lines)
        out[key] = lines[start:end]
    return out


def is_short_header(ln: LineItem, target: str) -> bool:
    t = ln.text.strip()
    if len(t) > 65 or t.endswith("."):
        return False
    nt = norm(t)
    sq = squash(t)
    tg = norm(target)
    tsq = squash(target)
    return nt == tg or sq == tsq or (len(t) <= len(target) + 22 and (nt.startswith(tg + " ") or sq.startswith(tsq)))


def build_core_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_CORE)
    stream: list[LineItem] = []
    for p in range(320, 335):
        stream.extend(extract_col_lines(doc[p - 1], p, PORTRAIT_BOUNDS))
    doc.close()

    def stat_near(nxt: list[LineItem], pat: str = r"Nivel\s*:\s*\d") -> bool:
        return any(re.search(pat, x.text, re.I) for x in nxt[:4])

    # Nota: en Core pp. 324-326 los 4 Elementales tienen primero sus 4 stat blocks (p.324)
    # y DESPUÉS sus 4 descripciones/modus/habilidades individuales (pp.325-326)!
    markers: list[tuple[str, Any]] = [
        ("luminaria", lambda ln, nxt: is_short_header(ln, "Luminaria") and ln.page == 320),
        ("lagor", lambda ln, nxt: is_short_header(ln, "Lagor") and ln.page == 320),
        ("nezuacuatil", lambda ln, nxt: is_short_header(ln, "Nezuacuatil") and ln.page == 321),
        ("sombra", lambda ln, nxt: is_short_header(ln, "Sombra") and ln.page == 322 and stat_near(nxt)),
        ("doncella de la luz", lambda ln, nxt: is_short_header(ln, "Doncella de la Luz") and ln.page == 323),
        ("elementales_stats", lambda ln, nxt: ln.page == 324 and "Silfo" in ln.text),
        ("silfo", lambda ln, nxt: ln.page == 325 and is_short_header(ln, "Silfo")),
        ("efreet", lambda ln, nxt: ln.page == 325 and is_short_header(ln, "Efreet")),
        ("titan", lambda ln, nxt: ln.page == 325 and is_short_header(ln, "Titán")),
        ("ondina", lambda ln, nxt: ln.page == 326 and is_short_header(ln, "Ondina")),
        ("hecatondies", lambda ln, nxt: ln.page == 326 and re.search(r"Nivel\s*:\s*9\b", ln.text) and "25" in ln.text),
        ("grendel", lambda ln, nxt: ln.page == 327 and is_short_header(ln, "Grendel")),
        ("dragon", lambda ln, nxt: ln.page == 328 and is_short_header(ln, "Dragón")),
        ("zombi", lambda ln, nxt: ln.page == 329 and is_short_header(ln, "Zombi")),
        ("degollador", lambda ln, nxt: ln.page == 330 and is_short_header(ln, "Degollador")),
        ("asagiri", lambda ln, nxt: ln.page == 331 and is_short_header(ln, "Asagiri")),
        ("filisnogos", lambda ln, nxt: ln.page == 331 and is_short_header(ln, "Filisnogos")),
        ("aberracion", lambda ln, nxt: ln.page == 333 and is_short_header(ln, "Aberración") and ln.col == 0),
        ("senor de las tinieblas", lambda ln, nxt: ln.page == 333 and is_short_header(ln, "Señor de las Tinieblas")),
    ]
    split = split_stream_by_markers(stream, markers)
    parsed = {k: parse_lines_to_lore(v, k) for k, v in split.items() if k != "elementales_stats"}

    # Comprobar mapeo exacto de cada una de las 20 criaturas de Core Exxet
    out: dict[str, dict[str, Any]] = {}
    for e in entries:
        ne = norm(e["nombre"])
        if ne.startswith("silfo"):
            key = "silfo"
        elif ne.startswith("efreet"):
            key = "efreet"
        elif ne.startswith("titan"):
            key = "titan"
        elif ne.startswith("ondina"):
            key = "ondina"
        elif ne.startswith("dragon "):
            key = "dragon"
        else:
            key = ne
        if key in parsed:
            out[e["id"]] = parsed[key]
    return out


def build_lqc_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_LQC)
    raw_toc = [(lvl, title, pg) for lvl, title, pg in doc.get_toc() if 8 <= pg <= 167]
    # Filtrar contenedores
    toc: list[tuple[str, int]] = []
    for _lvl, title, pg in raw_toc:
        if norm(title) in ("altos senores elementales", "termino de juego", "terminos de juego"):
            continue
        toc.append((title, pg))

    stream: list[LineItem] = []
    for p in range(8, 168):
        stream.extend(extract_col_lines(doc[p - 1], p, PORTRAIT_BOUNDS))
    doc.close()

    # Crear marcadores precisos usando el TOC + posición real del título/stat-block en la página `pg`
    def make_toc_pred(title: str, pg: int):
        nt = norm(title)
        base = norm(re.sub(r"\([^)]*\)", "", title)).split(",")[0]
        sq = squash(title)
        bsq = squash(base)

        def pred(ln: LineItem, nxt: list[LineItem]) -> bool:
            if abs(ln.page - pg) > 1:
                return False
            t = ln.text.strip()
            if len(t) > 75 or t.endswith("."):
                return False
            lnt = norm(t)
            lsq = squash(t)
            title_hit = (
                lnt == nt
                or lsq == sq
                or (len(base) >= 4 and (lnt == base or lsq == bsq or lnt.startswith(base + " ")))
            )
            if not title_hit:
                return False
            # Confirmar que es un encabezado real (fuente grande, negrita o bloque Nivel: en las siguientes 5 líneas)
            has_stat = any(re.search(r"Nivel\s*:\s*\d+|Puntos?\s+de\s+Vida\s*:", x.text, re.I) for x in nxt[:5])
            return has_stat or ln.max_size >= 11.5 or ln.all_bold
        return pred

    markers: list[tuple[str, Any]] = [(title, make_toc_pred(title, pg)) for title, pg in toc]
    # Reemplazar Omega para obtener las 3 variantes (La Sombra de Omega, Lucifer, Omega)
    omega_idx = next((i for i, (t, _) in enumerate(markers) if norm(t) == "omega"), None)
    if omega_idx is not None:
        markers[omega_idx : omega_idx + 1] = [
            ("Omega_lore_split", lambda ln, nxt: ln.page == 120 and "El Señor del Infinito" in ln.text),
        ]

    # Segmentar en orden
    positions: list[tuple[int, str]] = []
    cursor = 0
    for i, (key, pred) in enumerate(markers):
        found = -1
        target_pg = toc[i][1] if i < len(toc) else 120
        for idx in range(cursor, len(stream)):
            if stream[idx].page > target_pg + 2:
                break
            if pred(stream[idx], stream[idx + 1 : idx + 6]):
                found = idx
                break
        if found < 0:
            # Respaldo: buscar solo el primer Nivel: en la página exacta `target_pg`
            for idx in range(cursor, len(stream)):
                if stream[idx].page == target_pg and re.search(r"Nivel\s*:\s*\d+", stream[idx].text, re.I):
                    # Retroceder hasta 2 líneas si hay título
                    found = max(cursor, idx - 2)
                    break
        if found >= 0:
            positions.append((found, key))
            cursor = found + 1

    split: dict[str, list[LineItem]] = {}
    for i, (st, key) in enumerate(positions):
        en = positions[i + 1][0] if i + 1 < len(positions) else len(stream)
        split[key] = stream[st:en]

    # Cortar estrictamente las técnicas/bloques de Omega antes de p.130 si existieran
    parsed_by_title: dict[str, dict[str, Any]] = {}
    for key, lns in split.items():
        if key == "Omega_lore_split":
            parsed_by_title["Omega"] = parse_lines_to_lore(lns, "Omega")
        else:
            parsed_by_title[key] = parse_lines_to_lore(lns, key)

    out: dict[str, dict[str, Any]] = {}
    toc_names = list(parsed_by_title.keys())
    for e in entries:
        ne = norm(e["nombre"])
        matched: str | None = None
        if "omega" in ne or ne == "lucifer":
            matched = "Omega"
        elif ne.startswith("portador "):
            matched = "Portador"
        elif "raziel archetypum" in ne:
            matched = next((t for t in toc_names if "raziel" in norm(t) and "100" in t), None)
        else:
            for t in toc_names:
                if squash(t) == squash(e["nombre"]):
                    matched = t
                    break
            if matched is None:
                base = squash(re.sub(r"\([^)]*\)", "", e["nombre"]).split(",")[0])
                for t in toc_names:
                    nt = squash(t)
                    if nt == base:
                        matched = t
                        break
            if matched is None:
                for t in toc_names:
                    nt = norm(t)
                    if len(nt) >= 4 and (nt in ne or ne in nt):
                        matched = t
                        break
        if matched and matched in parsed_by_title:
            out[e["id"]] = parsed_by_title[matched]
    return out


def build_web_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_WEB)
    stream: list[LineItem] = []
    for p in range(7, 13):
        if p - 1 < len(doc):
            stream.extend(extract_col_lines(doc[p - 1], p, PORTRAIT_BOUNDS))
    doc.close()

    markers: list[tuple[str, Any]] = [
        ("goul", lambda ln, nxt: re.search(r"Nivel\s*:\s*2\b", ln.text) and "no muerto 10" in ln.text.lower()),
        ("karridor", lambda ln, nxt: re.search(r"Nivel\s*:\s*8\b", ln.text) and "no muerto 25" in ln.text.lower()),
        ("harekawa", lambda ln, nxt: ln.page == 10 and is_short_header(ln, "Harekawa") or (ln.page == 10 and re.search(r"Nivel\s*:\s*11\b", ln.text))),
        ("gandalfhon", lambda ln, nxt: ln.page == 11 and (is_short_header(ln, "Gandalfhon") or re.search(r"Nivel\s*:\s*10\b", ln.text))),
    ]
    split = split_stream_by_markers(stream, markers)
    out: dict[str, dict[str, Any]] = {}
    for e in entries:
        ne = norm(e["nombre"])
        for k, _ in markers:
            if k in ne:
                out[e["id"]] = parse_lines_to_lore(split[k], e["nombre"])
                break
    return out


def build_extra_lore(entries: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    doc = pymupdf.open(PDF_BESTIARIO)
    out: dict[str, dict[str, Any]] = {}
    by_id = {e["id"]: e for e in entries}

    page_cache: dict[tuple[int, tuple[int, ...] | None, float, float | None], list[LineItem]] = {}

    def collect(slices: list[tuple[int, list[int] | None, float, float | None]]) -> list[LineItem]:
        lns: list[LineItem] = []
        for pg, cols, min_y, max_y in slices:
            ck = (pg, tuple(cols) if cols is not None else None, min_y, max_y)
            if ck not in page_cache:
                page = doc[pg - 1]
                bounds = LANDSCAPE_BOUNDS if page.rect.width > page.rect.height else PORTRAIT_BOUNDS
                page_cache[ck] = extract_col_lines(page, pg, bounds, selected_cols=cols, min_y=min_y, max_y=max_y)
            lns.extend(page_cache[ck])
        return lns

    # Mapa exacto y verificado (página, columnas, min_y, max_y) para pp. 181–210 y Claudia Dalca
    EXACT_SLICES: dict[str, list[tuple[int, list[int] | None, float, float | None]]] = {
        "ext-ser-marioneta-de-los-recuerdos": [(181, [0, 2, 3], 0, None)],
        "ext-ser-marioneta-de-fuego": [(182, [0, 3], 0, None)],
        "ext-ser-guardian-de-los-recuerdos": [(183, [0, 1], 0, None)],
        "ext-ser-sello-defensor": [(184, [0, 2], 0, None)],
        "ext-ser-ophanim": [(184, [3], 0, None), (185, [0, 1, 2, 3], 0, None), (186, [0, 1], 0, None)],
        "ext-ser-noth-principado": [(184, [3], 0, None), (185, [0, 1, 2, 3], 0, None), (187, [0, 2], 0, None)],
        "ext-ser-noth-potestas": [(184, [3], 0, None), (185, [0, 1, 2, 3], 0, None), (187, [3], 0, None), (188, [0], 0, None)],
        "ext-ser-guardian-del-nexo": [(189, [0, 1, 3], 0, None)],
        "ext-ser-hidra-reina": [(190, [0, 1, 2], 0, None)],
        "ext-ser-caballero-dorado": [(190, [3], 0, None), (191, [0, 1], 0, None)],
        "ext-ser-stribog-elemental-de-hielo": [(192, [0, 2, 3], 0, None)],
        "ext-ser-elemental-basico": [(193, [0, 2], 0, None)],
        "ext-ser-pesadilla-viviente": [(193, [3], 0, None), (194, [0], 0, None)],
        "ext-ser-lugubres": [(194, [3], 0, None), (195, [0], 0, None)],
        "ext-ser-marioneta-de-nascal": [(195, [2], 0, None), (196, [0], 0, None)],
        "ext-ser-marioneta-de-ghestal": [(195, [2], 0, None), (196, [1], 0, None), (196, [3], 0, 218)],
        "ext-ser-prototipo-de-nascal": [(197, [0], 0, None)],
        "ext-ser-totem-guardian": [(198, [0, 2], 0, None)],
        "ext-ser-dron-menor": [(199, [0, 1, 2], 0, None)],
        "ext-ser-dron-mayor": [(199, [0, 1, 2], 0, None)],
        "ext-ser-procasian-menor": [(200, [0, 2, 3], 0, None)],
        "ext-ser-procasian-mayor-alfa": [(200, [0, 2, 3], 0, None)],
        "ext-ser-dama-roja": [(201, [0], 0, None)],
        "ext-ser-malekith-senor-de-las-pesadillas": [(202, [0, 1, 2], 0, None), (203, [0], 0, None)],
        "ext-ser-druaga-el-caido": [(203, [2], 0, None), (204, [0, 1], 0, None)],
        "ext-ser-kappel": [(204, [2], 0, None), (205, [0, 1], 0, None)],
        "ext-ser-nascal-maestro-marionetista": [(205, [2], 0, None), (206, [0, 1], 0, None)],
        "ext-ser-el-sin-nombre": [(206, [2], 0, None), (207, [0, 1], 0, None)],
        "ext-ser-avatar-de-baal": [(207, [2, 3], 0, None), (208, [0, 2, 3], 0, None)],
        "ext-ser-ergo-mundus-el-monstruo-definitivo": [(209, [0, 3], 0, None), (210, [0], 0, None)],
        "ext-ser-praefectus-claudia-dalca": [(232, [1], 0, None), (233, [0, 1], 0, None)],
    }

    for cid, slices in EXACT_SLICES.items():
        if cid in by_id:
            out[cid] = parse_lines_to_lore(collect(slices), by_id[cid]["nombre"])

    # La Máquina — Varna (pp. 212–228): flujo continuo dividido estrictamente en cada cabecera de criatura
    varna_stream: list[LineItem] = []
    for p in range(212, 229):
        varna_stream.extend(extract_col_lines(doc[p - 1], p, PORTRAIT_BOUNDS))

    def varna_pred(name: str):
        def pred(ln: LineItem, nxt: list[LineItem]) -> bool:
            if not is_short_header(ln, name):
                return False
            return any("Varna" in x.text or re.search(r"Nivel\s*:\s*\d", x.text, re.I) for x in nxt[:4])
        return pred

    varna_markers: list[tuple[str, Any]] = [
        ("ext-ser-arana-de-tierra", varna_pred("Araña de Tierra")),
        ("ext-ser-sabueso", varna_pred("Sabueso")),
        ("ext-ser-sabueso-alfa", varna_pred("Sabueso Alfa")),
        ("ext-ser-cangrejo", varna_pred("Cangrejo")),
        ("ext-ser-colosal", varna_pred("Colosal")),
        ("ext-ser-fundidor", varna_pred("Fundidor")),
        ("ext-ser-cascaron", varna_pred("Cascarón")),
        ("ext-ser-camaleon", varna_pred("Camaleón")),
        ("ext-ser-leviatan", varna_pred("Leviatán")),
        ("ext-ser-orbe", varna_pred("Orbe")),
        ("ext-ser-portador-leviatan", varna_pred("Portador Leviatán")),
        ("ext-ser-portador-abisal", varna_pred("Portador Abisal")),
    ]
    varna_split = split_stream_by_markers(varna_stream, varna_markers)
    for cid, lns in varna_split.items():
        if cid in by_id:
            out[cid] = parse_lines_to_lore(lns, by_id[cid]["nombre"])

    doc.close()
    return out


def main() -> None:
    core = json.loads((BESTIARY_DIR / "seres_core.json").read_text(encoding="utf-8"))
    lqc = json.loads((BESTIARY_DIR / "seres_lqc.json").read_text(encoding="utf-8"))
    web = json.loads((BESTIARY_DIR / "seres_web.json").read_text(encoding="utf-8"))
    extra = json.loads((BESTIARY_DIR / "seres_extra.json").read_text(encoding="utf-8"))

    lore: dict[str, dict[str, Any]] = {}
    print("Extrayendo Core Exxet...", flush=True)
    lore.update(build_core_lore(core))
    print("Extrayendo LQC...", flush=True)
    lore.update(build_lqc_lore(lqc))
    print("Extrayendo Web Vol. 1...", flush=True)
    lore.update(build_web_lore(web))
    print("Extrayendo Bestiario extra...", flush=True)
    lore.update(build_extra_lore(extra))

    cleaned = {k: v for k, v in sorted(lore.items()) if v["descripcion"] or v["modusOperandi"] or v["habilidades"]}

    # Quitar subtítulo propio o encabezados de variante pegados al inicio de `descripcion` (42 casos)
    meta_by_id = {e["id"]: e for e in (core + lqc + web + extra)}
    VARIANT_LEAD_RES = [
        r"^(?:Guerrero\s+Sacerdote|Sacerdote\s+Guerrero|Guerrera|Obrera)\s+",
        r"^(?:Hija\s+de\s+Abrael\s+Hija\s+de\s+Lilith|Hija\s+de\s+Abrael|Hija\s+de\s+Lilith)\s+",
        r"^(?:Shinigami\s+menor\s+Shinigami\s+mayor|Shinigami\s+menor|Shinigami\s+mayor)\s+",
        r"^(?:Sierpe\s+menor\s+sin\s+alas|Sierpe\s+menor|Sierpe\s+mayor)\s+",
        r"^(?:Oni\s+Menor|Oni\s+Mayor)\s+",
    ]

    # Pulido final determinista para erratas puntuales de maquetación en los PDFs
    for cid, val in cleaned.items():
        sub = (meta_by_id.get(cid, {}).get("subtitulo") or "").strip()
        if sub and len(sub) >= 4 and val["descripcion"]:
            if val["descripcion"].lower().startswith(sub.lower() + " "):
                val["descripcion"] = val["descripcion"][len(sub) :].strip()
        for vre in VARIANT_LEAD_RES:
            val["descripcion"] = re.sub(vre, "", val["descripcion"], flags=re.I).strip()
        if cid == "lqc-ser-oni-ashura-oni-menor" and val["descripcion"].startswith("Tamaño Innatural"):
            val["descripcion"] = ""
        # Limpiar pie de nota residual de Claudia Dalca y separar Notas Curiosas
        if cid == "ext-ser-praefectus-claudia-dalca":
            paras = [
                p for p in val["descripcion"].split("\n\n")
                if not p.startswith("a La Máquina, o bien al poder de Pretoriano")
            ]
            val["descripcion"] = "\n\n".join(paras)
            new_habs: list[dict[str, str]] = []
            for h in val["habilidades"]:
                m_nc = re.split(r"\s*N\s+o\s+ta\s+s\s+C\s+u\s+r\s+i\s+o\s+s\s+a\s+s\s*", h["texto"], maxsplit=1)
                if len(m_nc) == 2:
                    new_habs.append({"titulo": h["titulo"], "texto": m_nc[0].strip()})
                    notas = re.sub(r"\s*-\s*", "\n• ", m_nc[1].strip()).lstrip("\n").strip()
                    new_habs.append({"titulo": "Notas Curiosas", "texto": notas})
                else:
                    new_habs.append(h)
            val["habilidades"] = new_habs
        # Fusionar título accidental "terminado. Las siete reglas son" dentro de "Reglas"
        if cid == "lqc-ser-al-djinn":
            merged: list[dict[str, str]] = []
            for h in val["habilidades"]:
                if h["titulo"].lower().startswith("terminado.") and merged:
                    merged[-1]["texto"] = f"{merged[-1]['texto']} {h['titulo']}: {h['texto']}".strip()
                else:
                    merged.append(h)
            val["habilidades"] = merged
        # Arreglar "Sentir Vida: ..." y pie de ilustración en Observador Espectral
        if cid == "lqc-ser-observador-espectral":
            for h in val["habilidades"]:
                if ":" in h["titulo"]:
                    head, tail = h["titulo"].split(":", 1)
                    h["titulo"] = head.strip()
                    h["texto"] = f"{tail.strip()}, {h['texto']}".strip()
                h["texto"] = re.sub(r"\s+El\s+niño$", "", h["texto"]).strip()
        # Capitalizar "Cualquiera..." en Aura de terror de Malekith
        if cid == "ext-ser-malekith-senor-de-las-pesadillas":
            for h in val["habilidades"]:
                if h["texto"] and h["texto"][0].islower():
                    h["texto"] = h["texto"][0].upper() + h["texto"][1:]
        # Limpiar colas y prefijos de variantes residuales mínimas
        if cid.startswith("core-ser-dragon-"):
            val["descripcion"] = re.sub(r"^(?:Menor|Mayor|Antiguo)(?:\s+(?:Menor|Mayor|Antiguo))*\s+", "", val["descripcion"]).strip()
        val["modusOperandi"] = re.sub(r"\s+Dron\s+Menor$", "", val["modusOperandi"]).strip()
        for h in val["habilidades"]:
            h["texto"] = re.sub(r"\s+Elhaym$", "", h["texto"]).strip()
            h["texto"] = h["texto"].replace("Dr ones", "Drones")
            h["texto"] = h["texto"].replace("m e g a", "mega")
            h["texto"] = re.sub(r"\s+j\s+i\s+n\s+n\s+", " ", h["texto"], flags=re.I).strip()

    OUT_PATH.write_text(json.dumps(cleaned, ensure_ascii=False, indent=2), encoding="utf-8")

    total = len(core) + len(lqc) + len(web) + len(extra)
    missing = [e["id"] for e in (core + lqc + web + extra) if e["id"] not in cleaned]
    no_desc = [k for k, v in cleaned.items() if not v["descripcion"]]
    no_mod = [k for k, v in cleaned.items() if not v["modusOperandi"]]
    no_hab = [k for k, v in cleaned.items() if not v["habilidades"]]
    print(f"Generado {OUT_PATH} ({OUT_PATH.stat().st_size / 1024:.1f} kB)")
    print(f"Cobertura: {len(cleaned)}/{total} criaturas")
    print(f"  sin texto ({len(missing)}): {missing}")
    print(f"  sin descripcion ({len(no_desc)}): {no_desc}")
    print(f"  sin modusOperandi ({len(no_mod)}): {len(no_mod)}")
    print(f"  sin habilidades ({len(no_hab)}): {len(no_hab)}")


if __name__ == "__main__":
    main()
