"""
Fase 3 — Enriquecimiento textual desde los 10 PDFs oficiales de ./referencia/
usando PyMuPDF (pymupdf).

REGLA INNEGOCIABLE #7:
- NUNCA modifica ni sobrescribe valores numéricos extraídos del Excel.
- Solo añade campos opcionales de texto (`descripcionPdf`, `fuentePdf`, `paginaPdf`)
  para elementos donde el Excel carece de descripción o tiene texto abreviado.
- Solo lectura sobre ./referencia/.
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


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", s).strip()


def load_pdf_pages(pdf_names: list[str]) -> list[dict[str, Any]]:
    """Indexa páginas de los PDFs oficiales para búsqueda rápida y determinista."""
    corpus: list[dict[str, Any]] = []
    for fname in pdf_names:
        path = REF_DIR / fname
        if not path.exists():
            print(f"  [WARN] PDF no encontrado: {fname}")
            continue
        doc = pymupdf.open(str(path))
        print(f"  Indexing {fname} ({len(doc)} pages)...")
        for i, page in enumerate(doc):
            txt = page.get_text("text") or ""
            if len(txt) < 40:
                continue
            cleaned = re.sub(r"[ \t]+", " ", txt.replace("\r\n", "\n"))
            # Normalize per-line preserving newlines so heading regex matches accurately!
            norm_lines = [norm(ln) for ln in cleaned.splitlines()]
            corpus.append({
                "file": fname,
                "page": i + 1,
                "text": cleaned,
                "norm": "\n".join(norm_lines),
            })
        doc.close()
    return corpus


def find_snippet(
    term: str,
    corpus: list[dict[str, Any]],
    preferred_files: set[str],
    context_chars: int = 480,
) -> dict[str, Any] | None:
    """
    Busca una entrada por nombre exacto (normalizado, como línea de encabezado
    o seguido de ':' / 'Coste' / 'Efecto' / 'Nivel' / 'Acción') y devuelve
    un extracto limpio de texto + cita (archivo y página).
    """
    base_raw = term.split("(")[0].strip()
    base_raw = re.sub(r"^[\+\-\s]+", "", base_raw)
    t = norm(term)
    t_clean = norm(base_raw)
    candidates = [t] if t == t_clean or len(t_clean) < 4 else [t, t_clean]
    candidates = [c for c in candidates if len(c) >= 4]
    if not candidates:
        return None

    ordered = [p for p in corpus if p["file"] in preferred_files] + [
        p for p in corpus if p["file"] not in preferred_files
    ]

    for cand in candidates:
        # Match heading line in normalized text (handles PDFs where title sits on its own line)
        pat_heading = re.compile(
            r"(?:^|\n)\s*" + re.escape(cand) + r"\s*(?:[:.\-–]|\n|$)",
            re.IGNORECASE,
        )
        # Fallback: match inline title followed by metadata markers
        pat_inline = re.compile(
            r"\b" + re.escape(cand) + r"\s*(?::|\n\s*(?:coste|nivel|accion|efecto|cm|requisito|gnosis|descripcion))",
            re.IGNORECASE,
        )
        for pat in (pat_heading, pat_inline):
            for p in ordered:
                if cand not in p["norm"]:
                    continue
                m = pat.search(p["norm"])
                if not m:
                    continue
                # Find best corresponding position inside original text
                raw_pat = re.compile(re.escape(base_raw if cand == t_clean else term), re.IGNORECASE)
                raw_m = raw_pat.search(p["text"])
                pos = raw_m.start() if raw_m else min(m.start(), len(p["text"]) - 1)
                raw_chunk = p["text"][pos : pos + context_chars]
                # Remove control chars/tabs and collapse whitespace
                lines = [ln.strip() for ln in raw_chunk.replace("\t", " ").splitlines() if ln.strip()]
                joined = re.sub(r"\s+", " ", " ".join(lines)).strip()
                if len(joined) > 65:
                    last_dot = joined.rfind(". ")
                    if last_dot > 120:
                        joined = joined[: last_dot + 1]
                    return {
                        "descripcionPdf": joined,
                        "fuentePdf": p["file"],
                        "paginaPdf": p["page"],
                    }
    return None


def main() -> None:
    print("Loading 10 official Anima PDFs with PyMuPDF...")
    # Index the primary rulebooks first (all 10 PDFs)
    corpus = load_pdf_pages(PDF_PRIORITY)
    print(f"Indexed {len(corpus)} non-empty pages across {len(PDF_PRIORITY)} PDFs.")

    stats: dict[str, str] = {}

    # 1. Enrich Advantages & Disadvantages (Excel only has names & costs!)
    adv_path = DATA_DIR / "advantages.json"
    adv = json.loads(adv_path.read_text(encoding="utf-8"))
    adv_hit = 0
    adv_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "edoc.site_edg9108-anima-arcana-exxet.pdf",
        "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
        "Anima Beyond Fantasy - prometheus exxet.pdf",
        "anima_Complemento_Web_Anima_Vol_1.pdf",
        "anima_Complemento_Web_Anima_Vol_2.pdf",
        "Anima_Complemento_Web_vol3.pdf",
    }
    for item in adv["ventajasYDesventajas"]:
        res = find_snippet(item["nombre"], corpus, adv_books)
        if res:
            item.update(res)
            adv_hit += 1
    adv_path.write_text(json.dumps(adv, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["advantages"] = f"{adv_hit}/{len(adv['ventajasYDesventajas'])}"

    # 2. Enrich Psychic Powers (Excel has effect tiers, PDFs add lore/full rules)
    psi_path = DATA_DIR / "psychic.json"
    psi = json.loads(psi_path.read_text(encoding="utf-8"))
    psi_hit = 0
    psi_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "anima_Complemento_Web_Anima_Vol_1.pdf",
    }
    for item in psi["poderes"]:
        res = find_snippet(item["nombre"], corpus, psi_books)
        if res:
            item.update(res)
            psi_hit += 1
    psi_path.write_text(json.dumps(psi, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["psychic_powers"] = f"{psi_hit}/{len(psi['poderes'])}"

    # 3. Enrich Ki & Nemesis abilities (Excel only has names & CM costs!)
    ki_path = DATA_DIR / "ki_techniques.json"
    ki = json.loads(ki_path.read_text(encoding="utf-8"))
    ki_books = {
        "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
    }
    ki_hit = 0
    for item in ki["habilidadesKi"] + ki["habilidadesNemesis"]:
        res = find_snippet(item["nombre"], corpus, ki_books)
        if res:
            item.update(res)
            ki_hit += 1
    ki_path.write_text(json.dumps(ki, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["ki_and_nemesis"] = f"{ki_hit}/{len(ki['habilidadesKi']) + len(ki['habilidadesNemesis'])}"

    # 4. Enrich Spells that have short descriptions or add page reference
    mag_path = DATA_DIR / "magic.json"
    mag = json.loads(mag_path.read_text(encoding="utf-8"))
    mag_books = {
        "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
        "edoc.site_edg9108-anima-arcana-exxet.pdf",
    }
    mag_hit = 0
    for sp in mag["conjuros"]:
        if len(sp.get("efecto", "")) < 180:
            res = find_snippet(sp["nombre"], corpus, mag_books, context_chars=360)
            if res:
                sp.update(res)
                mag_hit += 1
    mag_path.write_text(json.dumps(mag, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["spells_enriched"] = f"{mag_hit}/{len(mag['conjuros'])}"

    # 5. Enrich Martial Arts & Ars Magnus (only when description missing/short)
    ca_path = DATA_DIR / "combat_arts.json"
    ca = json.loads(ca_path.read_text(encoding="utf-8"))
    ca_hit = 0
    for am in ca["artesMarciales"]:
        if len(am.get("especial", "")) < 100:
            res = find_snippet(am["nombre"], corpus, ki_books, context_chars=360)
            if res:
                am.update(res)
                ca_hit += 1
    for ar in ca["arsMagnus"]:
        if len(ar.get("descripcion", "")) < 100:
            res = find_snippet(ar["nombre"], corpus, ki_books, context_chars=360)
            if res:
                ar.update(res)
                ca_hit += 1
    ca_path.write_text(json.dumps(ca, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["martial_arts_ars"] = f"{ca_hit}/{len(ca['artesMarciales']) + len(ca['arsMagnus'])}"

    # 6. Enrich Races & Nephilims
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
        res = find_snippet(rc["nombre"], corpus, race_books, context_chars=420)
        if res:
            rc.update(res)
            race_hit += 1
    race_path.write_text(json.dumps(races, ensure_ascii=False, indent=2), encoding="utf-8")
    stats["races"] = f"{race_hit}/{len(races)}"

    # Update manifest metadata
    rep_path = DATA_DIR / "_pdf_enrichment_report.json"
    rep_path.write_text(json.dumps({"pdfsIndexed": len(PDF_PRIORITY), "pagesIndexed": len(corpus), "matches": stats}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("PDF Enrichment complete:", stats)


if __name__ == "__main__":
    main()
