"""
Fase C — Re-enriquecimiento textual mejorado con PyMuPDF usando segmentación
por bloques/columnas, filtrado de cabeceras/pies de página, rechazo de portadas,
índices, blurbs publicitarios y filas de tabla.

REGLA INNEGOCIABLE #7:
- NUNCA modifica ni sobrescribe valores numéricos extraídos del Excel.
- Solo actualiza `descripcionPdf`, `fuentePdf`, `paginaPdf`.
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
REF_DIR = ROOT / "referencia"
DATA_DIR = ROOT / "src" / "data"

PDF_PRIORITY = [
    "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
    "edoc.site_edg9108-anima-arcana-exxet.pdf",
    "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
    "Anima Beyond Fantasy - prometheus exxet.pdf",
    "Anima Los que Caminaron con Nosotros.pdf",
    "Anima_Beyond_Fantasy_Gaia_Volumen_I_Más_Allá_de_los_Sueños.pdf",
    "Anima_Beyond_Fantasy_Gaia_Volumen_II_Más_Allá_del_Espejo.pdf",
    "anima_Complemento_Web_Anima_Vol_1.pdf",
    "anima_Complemento_Web_Anima_Vol_2.pdf",
    "Anima_Complemento_Web_vol3.pdf",
]

HEADER_FOOTER_RE = re.compile(
    r"(?:ANIMA\s*:\s*BEYOND\s+FANTASY|CAP[IÍ]TULO\s+\d+|DOMINUS\s+EXXET|ARCANA\s+EXXET|"
    r"PROMETHEUS\s+EXXET|CORE\s+EXXET|Y\s+MUCHO\s+M[AÁ]S|Una\s+extensa\s+lista\s+de\s+dones)",
    re.I,
)
TOC_RE = re.compile(r"\.{4,}|\b\d{1,3}\s*$", re.M)


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s).strip()


def clean_text_chunk(raw: str) -> str:
    # Remove header/footer bleed lines & control characters
    cleaned_lines: list[str] = []
    for ln in raw.replace("\r\n", "\n").replace("\t", " ").splitlines():
        s = ln.strip()
        if not s:
            continue
        if re.match(r"^\d{1,3}$", s):
            continue
        if HEADER_FOOTER_RE.search(s):
            s = HEADER_FOOTER_RE.sub("", s).strip(" :-–·|")
            if not s:
                continue
        s = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]", "", s)
        cleaned_lines.append(s)
    joined = re.sub(r"\s+", " ", " ".join(cleaned_lines)).strip()
    # Fix hyphenated line-breaks ("caracte- rística" -> "característica")
    joined = re.sub(r"(\w)-\s+(\w)", r"\1\2", joined)
    return joined


def is_low_quality(snippet: str) -> bool:
    if len(snippet) < 45:
        return True
    if "...." in snippet or "…" in snippet[:30]:
        return True
    # Reject table-header lines like "Regeneración Descansando Sin descanso Reducción de Negativos"
    if re.search(r"Descansando\s+Sin\s+descanso", snippet, re.I):
        return True
    if re.search(r"Y\s+MUCHO\s+M[AÁ]S|extensa\s+lista\s+de\s+dones|en\s+este\s+libro\s+encontrar", snippet, re.I):
        return True
    # Reject copyright / back-cover pages
    if re.search(r"ISBN|Dep[oó]sito\s+legal|Edge\s+Entertainment|todos\s+los\s+derechos", snippet, re.I):
        return True
    # Reject spell-list summary blocks ("Libre Acceso (1-10)", "Libre Acceso (1-80)", etc.)
    if re.search(r"Libre\s+Acceso\s*\(\s*\d+\s*[-–]\s*\d+\s*\)", snippet, re.I):
        return True
    # Reject snippets starting mid-sentence (lowercase first alpha char)
    first_alpha = re.search(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]", snippet)
    if first_alpha and first_alpha.group(0).islower():
        return True
    # Reject pure number soup (stat tables)
    digits = sum(ch.isdigit() for ch in snippet)
    if len(snippet) > 0 and digits / len(snippet) > 0.35:
        return True
    # Reject spell/power index lists with almost no punctuation
    if len(snippet) > 120 and snippet.count(".") == 0 and ":" not in snippet:
        return True
    return False


def _line_matches_heading(line_norm: str, cand: str, strict_exact: bool = False) -> bool:
    """Comprueba si la línea de título coincide exactamente con `cand` (sin colisiones de prefijo como 'Descarga' vs 'Descarga mayor')."""
    cleaned = line_norm.strip(" :-–—·•\t")
    if not cleaned:
        return False
    if cleaned == cand:
        return True
    # Allow trailing metadata like ": 2 PC", "(Coste 1)", "— Ventaja", "Nivel: 10"
    if strict_exact:
        return bool(
            re.match(
                r"^" + re.escape(cand) + r"\s*(?:[:.\-–—]|\(\s*(?:\d|coste|nivel|pc|cm)|\s+nivel\s*:|\s*$)",
                cleaned,
                re.I,
            )
        )
    # For prose paragraphs starting with "Nombre. Descripción..." or "Nombre: Descripción..."
    if re.match(r"^" + re.escape(cand) + r"\s*(?:[:.\-–—]|\(\s*[^)]{1,24}\)\s*[:.\-–—]?)\s*\S", cleaned, re.I):
        return True
    # Heading followed immediately by a sentence word ONLY if cand >= 12 chars and not followed by "mayor/menor/avanzad/superior/mejorad"
    if len(cand) >= 12:
        m = re.match(r"^" + re.escape(cand) + r"\s+([a-z0-9]+)", cleaned, re.I)
        if m and m.group(1) not in {"mayor", "menor", "avanzado", "avanzada", "superior", "mejorado", "mejorada", "natural", "total", "plena", "pleno", "del", "de", "la", "el", "en", "con", "sin", "ii", "iii"}:
            return True
    return False


def load_pdf_blocks(pdf_names: list[str]) -> list[dict[str, Any]]:
    """Extrae bloques ordenados por columna (izquierda->derecha, arriba->abajo) evitando mezcla horizontal."""
    corpus: list[dict[str, Any]] = []
    for fname in pdf_names:
        path = REF_DIR / fname
        if not path.exists():
            continue
        doc = pymupdf.open(str(path))
        print(f"  Indexing blocks: {fname} ({len(doc)} pp)...")
        for i, page in enumerate(doc):
            page_no = i + 1
            # Saltar portadas/índices iniciales en libros grandes
            if len(doc) > 30 and page_no <= 6:
                continue
            pw = page.rect.width or 600
            ph = page.rect.height or 800
            raw_blocks = page.get_text("blocks")
            # Keep only text blocks (type == 0) inside body margins (exclude headers/footers)
            text_blocks = [
                b for b in raw_blocks
                if b[6] == 0 and b[1] > ph * 0.05 and b[3] < ph * 0.94 and len(str(b[4]).strip()) > 10
            ]
            # Sort into left column then right column (two-column layout aware!)
            mid = pw * 0.48
            text_blocks.sort(key=lambda b: (0 if b[0] < mid else 1, b[1]))
            col_text = "\n\n".join(str(b[4]).strip() for b in text_blocks)
            if len(col_text) < 60:
                continue
            norm_lines = [norm(ln) for ln in col_text.splitlines()]
            corpus.append({
                "file": fname,
                "page": page_no,
                "text": col_text,
                "norm": "\n".join(norm_lines),
                "blocks": [str(b[4]).strip() for b in text_blocks],
            })
        doc.close()
    return corpus


def find_clean_snippet(
    term: str,
    corpus: list[dict[str, Any]],
    preferred_files: set[str],
    context_chars: int = 520,
    required_keywords: tuple[str, ...] = (),
    strict_exact: bool = False,
    reject_generic: bool = False,
) -> dict[str, Any] | None:
    base_raw = term.split("(")[0].strip()
    base_raw = re.sub(r"^[\+\-\s]+", "", base_raw)
    t = norm(term)
    t_clean = norm(base_raw)
    if reject_generic and t_clean in {"area", "alcance", "dano", "duracion", "velocidad", "escudo", "curacion", "ataque", "defensa", "crear", "destruir"}:
        # Solo aceptar si el término completo (con disciplina) coincide exactamente
        candidates = [t] if len(t) >= 6 else []
    else:
        candidates = [t] if t == t_clean or len(t_clean) < 4 else [t, t_clean]
    candidates = [c for c in candidates if len(c) >= 4]
    if not candidates:
        return None

    ordered = [p for p in corpus if p["file"] in preferred_files] + [
        p for p in corpus if p["file"] not in preferred_files
    ]

    for cand in candidates:
        for p in ordered:
            if cand not in p["norm"]:
                continue
            for bi, blk in enumerate(p["blocks"]):
                lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
                if not lines:
                    continue
                first_norm = norm(lines[0])
                matched_line_idx = -1
                if _line_matches_heading(first_norm, cand, strict_exact=strict_exact):
                    matched_line_idx = 0
                elif not strict_exact:
                    for li, ln in enumerate(lines[:3]):
                        if _line_matches_heading(norm(ln), cand, strict_exact=True):
                            matched_line_idx = li
                            break
                if matched_line_idx < 0:
                    continue
                # Construir bloque a partir de la línea de título coincidente
                combined = "\n".join(lines[matched_line_idx:])
                if len(combined) < 180 and bi + 1 < len(p["blocks"]):
                    nxt = p["blocks"][bi + 1].strip()
                    # No anexar si el siguiente bloque parece otro encabezado de lista corta sin puntuación
                    nxt_norm = norm(nxt)
                    if not ("libre acceso (" in nxt_norm or nxt_norm.startswith("efectos: rutinario")):
                        combined = f"{combined} {nxt}"
                cleaned = clean_text_chunk(combined)[:context_chars]
                if is_low_quality(cleaned):
                    continue
                if required_keywords:
                    cl_norm = norm(cleaned)
                    if not any(kw in cl_norm for kw in required_keywords):
                        continue
                # Para conjuros/poderes psíquicos, verificar que no sean tablas sin texto narrativo
                if strict_exact and cleaned.lower().startswith("efectos: rutinario"):
                    continue
                last_dot = cleaned.rfind(". ")
                if last_dot > 120:
                    cleaned = cleaned[: last_dot + 1]
                return {
                    "descripcionPdf": cleaned,
                    "fuentePdf": p["file"],
                    "paginaPdf": p["page"],
                }
    return None


def clear_pdf_fields(item: dict[str, Any]) -> None:
    for k in ("descripcionPdf", "fuentePdf", "paginaPdf"):
        item.pop(k, None)


def main() -> None:
    print("Loading 10 official PDFs with column-aware PyMuPDF block sorting...")
    corpus = load_pdf_blocks(PDF_PRIORITY)
    print(f"Indexed {len(corpus)} body pages across {len(PDF_PRIORITY)} PDFs.")

    stats: dict[str, str] = {}

    # 1. Advantages & Disadvantages
    adv_path = DATA_DIR / "advantages.json"
    adv = json.loads(adv_path.read_text(encoding="utf-8"))
    adv_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "edoc.site_edg9108-anima-arcana-exxet.pdf",
        "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
        "Anima Beyond Fantasy - prometheus exxet.pdf",
        "anima_Complemento_Web_Anima_Vol_1.pdf",
        "anima_Complemento_Web_Anima_Vol_2.pdf",
        "Anima_Complemento_Web_vol3.pdf",
    }
    adv_hit = 0
    for item in adv["ventajasYDesventajas"]:
        clear_pdf_fields(item)
        res = find_clean_snippet(item["nombre"], corpus, adv_books)
        if res:
            item.update(res)
            adv_hit += 1
    adv_path.write_text(json.dumps(adv, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["advantages"] = f"{adv_hit}/{len(adv['ventajasYDesventajas'])}"

    # 2. Psychic Powers
    psi_path = DATA_DIR / "psychic.json"
    psi = json.loads(psi_path.read_text(encoding="utf-8"))
    psi_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "anima_Complemento_Web_Anima_Vol_1.pdf",
    }
    psi_hit = 0
    for item in psi["poderes"]:
        clear_pdf_fields(item)
        res = find_clean_snippet(
            item["nombre"],
            corpus,
            psi_books,
            required_keywords=("nivel:", "accion:", "efecto:", "efectos:", "dificultad", "mantenimiento"),
            strict_exact=True,
            reject_generic=True,
        )
        if res:
            item.update(res)
            psi_hit += 1
    psi_path.write_text(json.dumps(psi, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["psychic_powers"] = f"{psi_hit}/{len(psi['poderes'])}"

    # 3. Ki & Nemesis
    ki_path = DATA_DIR / "ki_techniques.json"
    ki = json.loads(ki_path.read_text(encoding="utf-8"))
    ki_books = {
        "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
    }
    ki_hit = 0
    for item in ki["habilidadesKi"] + ki["habilidadesNemesis"]:
        clear_pdf_fields(item)
        res = find_clean_snippet(item["nombre"], corpus, ki_books)
        if res:
            item.update(res)
            ki_hit += 1
    ki_path.write_text(json.dumps(ki, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["ki_and_nemesis"] = f"{ki_hit}/{len(ki['habilidadesKi']) + len(ki['habilidadesNemesis'])}"

    # 4. Magic Spells (only where Excel effect text is short)
    mag_path = DATA_DIR / "magic.json"
    mag = json.loads(mag_path.read_text(encoding="utf-8"))
    mag_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "edoc.site_edg9108-anima-arcana-exxet.pdf",
    }
    mag_hit = 0
    for sp in mag["conjuros"]:
        clear_pdf_fields(sp)
        if len(sp.get("efecto", "")) < 180:
            res = find_clean_snippet(
                sp["nombre"],
                corpus,
                mag_books,
                context_chars=420,
                required_keywords=("nivel:", "efecto:"),
                strict_exact=True,
                reject_generic=True,
            )
            if res:
                sp.update(res)
                mag_hit += 1
    mag_path.write_text(json.dumps(mag, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["spells_enriched"] = f"{mag_hit}/{len(mag['conjuros'])}"

    # 5. Martial Arts & Ars Magnus (skip duplicate base headings if already described)
    ca_path = DATA_DIR / "combat_arts.json"
    ca = json.loads(ca_path.read_text(encoding="utf-8"))
    ca_hit = 0
    for am in ca["artesMarciales"]:
        clear_pdf_fields(am)
        if len(am.get("especial", "")) < 100:
            res = find_clean_snippet(am["nombre"], corpus, ki_books, context_chars=400)
            if res:
                am.update(res)
                ca_hit += 1
    for ar in ca["arsMagnus"]:
        clear_pdf_fields(ar)
        if len(ar.get("descripcion", "")) < 100:
            res = find_clean_snippet(ar["nombre"], corpus, ki_books, context_chars=400)
            if res:
                ar.update(res)
                ca_hit += 1
    ca_path.write_text(json.dumps(ca, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["martial_arts_ars"] = f"{ca_hit}/{len(ca['artesMarciales']) + len(ca['arsMagnus'])}"

    # 6. Races & Nephilims
    race_path = DATA_DIR / "races.json"
    races = json.loads(race_path.read_text(encoding="utf-8"))
    race_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "Anima Los que Caminaron con Nosotros.pdf",
        "Anima_Beyond_Fantasy_Gaia_Volumen_I_Más_Allá_de_los_Sueños.pdf",
        "Anima_Beyond_Fantasy_Gaia_Volumen_II_Más_Allá_del_Espejo.pdf",
    }
    race_hit = 0
    for rc in races:
        clear_pdf_fields(rc)
        res = find_clean_snippet(rc["nombre"], corpus, race_books, context_chars=460)
        if res:
            rc.update(res)
            race_hit += 1
    race_path.write_text(json.dumps(races, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["races"] = f"{race_hit}/{len(races)}"

    rep_path = DATA_DIR / "_pdf_enrichment_report.json"
    rep_path.write_text(
        json.dumps(
            {
                "mode": "column_aware_blocks_v2",
                "pdfsIndexed": len(PDF_PRIORITY),
                "pagesIndexed": len(corpus),
                "matches": stats,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print("Clean PDF enrichment complete:", stats)


if __name__ == "__main__":
    main()
