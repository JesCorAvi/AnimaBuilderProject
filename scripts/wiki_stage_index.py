"""
Indexador local de fuentes de referencia para la Wiki de Anima: Beyond Fantasy.

REGLAS:
- Estrictamente SOLO LECTURA sobre ./referencia/.
- Ignora .xlsm, .png y .jfif; procesa exclusivamente los 13 archivos oficiales acordados.
- Salida exclusiva en ./.wiki-staging/ (gitignored). Nunca se copia a src/ ni se commitea.
- `El Círculo de Bardos.md` se indexa como fuente oficial de Q&As / Aclaraciones del Autor
  y lore (limpiando imágenes base64 incrustadas), NO como namespace de campaña.

Uso:
    .\\.venv\\Scripts\\python.exe scripts\\wiki_stage_index.py
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
import time
from typing import Any

import pymupdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF_DIR = ROOT / "referencia"
OUT_DIR = ROOT / ".wiki-staging"
PAGES_DIR = OUT_DIR / "pages"

PDF_SOURCES: list[dict[str, str]] = [
    {
        "slug": "core-exxet",
        "book": "Core Exxet",
        "role": "reglas_base",
        "filename": "edoc.site_anima-beyond-fantasy-core-exxet.pdf",
    },
    {
        "slug": "dominus-exxet",
        "book": "Dominus Exxet",
        "role": "subsistema_ki",
        "filename": "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf",
    },
    {
        "slug": "arcana-exxet",
        "book": "Arcana Exxet",
        "role": "subsistema_magia",
        "filename": "edoc.site_edg9108-anima-arcana-exxet.pdf",
    },
    {
        "slug": "prometheus-exxet",
        "book": "Prometheus Exxet",
        "role": "subsistema_artefactos",
        "filename": "Anima Beyond Fantasy - prometheus exxet.pdf",
    },
    {
        "slug": "bestiario",
        "book": "Bestiario",
        "role": "criaturas",
        "filename": "Anima Beyond Fantasy -  Bestiario.pdf",
    },
    {
        "slug": "los-que-caminaron",
        "book": "Los que Caminaron con Nosotros",
        "role": "criaturas",
        "filename": "Anima Los que Caminaron con Nosotros.pdf",
    },
    {
        "slug": "gaia-vol-1",
        "book": "Gaïa Vol. I",
        "role": "lore",
        "filename": "Anima_Beyond_Fantasy_Gaia_Volumen_I_Más_Allá_de_los_Sueños.pdf",
    },
    {
        "slug": "gaia-vol-2",
        "book": "Gaïa Vol. II",
        "role": "lore",
        "filename": "Anima_Beyond_Fantasy_Gaia_Volumen_II_Más_Allá_del_Espejo.pdf",
    },
    {
        "slug": "complemento-web-1",
        "book": "Complemento Web Vol. 1",
        "role": "suplemento",
        "filename": "anima_Complemento_Web_Anima_Vol_1.pdf",
    },
    {
        "slug": "complemento-web-2",
        "book": "Complemento Web Vol. 2",
        "role": "suplemento",
        "filename": "anima_Complemento_Web_Anima_Vol_2.pdf",
    },
    {
        "slug": "complemento-web-3",
        "book": "Complemento Web Vol. 3",
        "role": "suplemento",
        "filename": "Anima_Complemento_Web_vol3.pdf",
    },
    {
        "slug": "compilacion-foros",
        "book": "Compilación de los Foros",
        "role": "faq_autor",
        "filename": "Compilacion_de_los_Foros.pdf",
    },
    {
        "slug": "dramatis-personae-1",
        "book": "Dramatis Personae",
        "role": "personajes",
        "filename": "dramatis_personae_es.pdf",
    },
    {
        "slug": "dramatis-personae-2-final",
        "book": "Dramatis Personae Vol. II",
        "role": "personajes",
        "filename": "Dramatis Personae Vol.II [Revisado FINAL].pdf",
    },
    {
        "slug": "dramatis-personae-2-alt",
        "book": "Dramatis Personae Vol. II (Alt)",
        "role": "personajes_alt",
        "filename": "DramatisPersonaeVolumen2.pdf",
    },
    {
        "slug": "dramatis-personae-jaeger",
        "book": "Dramatis Personae: Les Jaeger",
        "role": "personajes",
        "filename": "Dramatis Personae. Les Jaeger.pdf",
    },
]

CIRCULO_FILENAME = "El Círculo de Bardos.md"

TOPIC_KEYWORDS: dict[str, list[str]] = {
    "combate": [
        "combate", "asalto", "iniciativa", "turno", "ataque", "defensa", "parada",
        "esquiva", "critico", "crítico", "pifia", "presa", "derribo", "desarmar",
        "sorpresa", "armadura", "entereza", "rotura", "cansancio", "maniobra",
        "tabla de daño", "daño", "escudo", "arma", "proyectil", "alcance",
    ],
    "creacion": [
        "creación", "creacion", "categoría", "categoria", "ventaja", "desventaja",
        "legado", "sangre", "secundaria", "raíz", "raza", "nephilim", "característica",
        "puntos de desarrollo", "pds", "puntos de creación", "estado", "enfermedad",
        "veneno", "caída", "caida", "fuego", "asfixia",
    ],
    "magia": [
        "magia", "conjuro", "hechizo", "zeón", "zeon", "act", "acumulación",
        "vía", "subvía", "invocación", "convocar", "elan", "ritual", "metamagia",
        "sheele", "proyección mágica", "libre acceso", "mantenimiento", "teorema",
    ],
    "ki": [
        "ki", "técnica", "tecnica", "arte marcial", "artes marciales", "ars magnus",
        "némesis", "nemesis", "sello del dragón", "dominus", "ocultación", "aura",
        "conocimiento marcial", "limite", "límite", "inhumanidad", "zen",
    ],
    "psiquicos": [
        "psíquico", "psiquico", "mental", "cv", "disciplina", "poder mental",
        "potencial psíquico", "proyección psíquica", "patrón mental", "telequinesis",
        "piroquinesis", "telepatía", "crioquinesis", "energía", "hipersensibilidad",
    ],
    "artefactos": [
        "artefacto", "objeto", "forja", "herrería", "alquimia", "rúnico", "runas",
        "prometheus", "calidad", "material", "gema", "arma especial", "sello",
        "reliquia", "creación de objetos", "encantamiento",
    ],
    "bestiario": [
        "criatura", "bestiario", "dragón", "dragon", "elemental", "demonio",
        "no muerto", "entidad", "gnosis", "habilidad esencial", "naturaleza",
        "arquetipo", "animal", "constructo", "espíritu",
    ],
    "gaia": [
        "gaïa", "gaia", "imperio", "abel", "iglesia", "sammael", "lázarus",
        "togarini", "azur", "solomon", "lucrecio", "elia", "erastil", "varja",
        "dominios", "shajad", "beryl", "continente", "vigilia", "requiem",
        "inquisición", "luces", "sombras", "reino", "nación", "dios", "historia",
    ],
}


def detect_topics(text: str) -> list[str]:
    low = text.lower()
    found: list[str] = []
    for topic, words in TOPIC_KEYWORDS.items():
        if any(w in low for w in words):
            found.append(topic)
    return found


def clean_pdf_text(raw: str) -> str:
    txt = raw.replace("\r\n", "\n").replace("\r", "\n").replace("\u00a0", " ")
    txt = re.sub(r"[ \t]+\n", "\n", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()


def extract_heading_candidates(page_text: str, limit: int = 8) -> list[str]:
    candidates: list[str] = []
    for line in page_text.splitlines():
        s = line.strip()
        if not s or len(s) < 4 or len(s) > 90:
            continue
        if re.fullmatch(r"[\d\s\-–—./·•]+", s):
            continue
        if s.isupper() or re.match(r"^(Capítulo|Capitulo|Tabla|Sección|Seccion|Apéndice|\d+\.)", s, re.I):
            if s not in candidates:
                candidates.append(s)
        if len(candidates) >= limit:
            break
    return candidates


def process_pdf(src: dict[str, str]) -> dict[str, Any]:
    path = REF_DIR / src["filename"]
    if not path.is_file():
        raise FileNotFoundError(f"No se encontró el archivo de referencia: {path}")

    doc = pymupdf.open(path)
    toc_raw = doc.get_toc()
    toc = [
        {"level": int(lvl), "title": str(title).strip(), "pdfPage": int(page)}
        for lvl, title, page in toc_raw
        if str(title).strip()
    ]

    page_records: list[dict[str, Any]] = []
    total_chars = 0
    empty_pages = 0
    low_text_pages: list[int] = []
    out_jsonl = PAGES_DIR / f"{src['slug']}.jsonl"

    with out_jsonl.open("w", encoding="utf-8") as fh:
        for i in range(len(doc)):
            page_num = i + 1
            text = clean_pdf_text(doc[i].get_text("text"))
            total_chars += len(text)
            if len(text) < 20:
                empty_pages += 1
            if len(text) < 80:
                low_text_pages.append(page_num)
            rec = {
                "book": src["book"],
                "slug": src["slug"],
                "pdfPage": page_num,
                "chars": len(text),
                "headings": extract_heading_candidates(text) if not toc else [],
                "text": text,
            }
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
            if not toc and rec["headings"]:
                page_records.append({"pdfPage": page_num, "headings": rec["headings"]})

    page_count = len(doc)
    doc.close()

    return {
        "slug": src["slug"],
        "book": src["book"],
        "role": src["role"],
        "filename": src["filename"],
        "sizeBytes": path.stat().st_size,
        "pages": page_count,
        "emptyPages": empty_pages,
        "lowTextPages": low_text_pages,
        "totalChars": total_chars,
        "tocCount": len(toc),
        "toc": toc,
        "fallbackHeadings": page_records,
        "jsonlPath": f"pages/{src['slug']}.jsonl",
    }


def extract_author_faqs(compilacion_meta: dict[str, Any]) -> dict[str, Any]:
    jsonl_path = OUT_DIR / compilacion_meta["jsonlPath"]
    pages_by_num: dict[int, str] = {}
    with jsonl_path.open("r", encoding="utf-8") as fh:
        for line in fh:
            row = json.loads(line)
            pages_by_num[int(row["pdfPage"])] = str(row["text"])

    toc = compilacion_meta["toc"]
    entries: list[dict[str, Any]] = []
    for idx, item in enumerate(toc):
        start_p = max(1, int(item["pdfPage"]))
        end_p = int(toc[idx + 1]["pdfPage"]) if idx + 1 < len(toc) else compilacion_meta["pages"]
        if end_p < start_p:
            end_p = start_p
        # Recolectar texto del rango de páginas de la sección TOC (hasta 3 págs. por seguridad)
        snippet_pages = list(range(start_p, min(end_p + 1, start_p + 4)))
        joined = "\n\n".join(pages_by_num.get(p, "") for p in snippet_pages)
        topics = detect_topics(f"{item['title']}\n{joined[:3500]}")
        entries.append(
            {
                "id": f"foro-{idx + 1:02d}",
                "level": item["level"],
                "title": item["title"],
                "startPage": start_p,
                "endPage": end_p,
                "topics": topics,
                "preview": re.sub(r"\s+", " ", joined[:360]).strip(),
            }
        )

    # También indexar preguntas explícitas ("P:" / "¿...?") por página
    questions: list[dict[str, Any]] = []
    for pnum in sorted(pages_by_num):
        txt = pages_by_num[pnum]
        for line in txt.splitlines():
            s = line.strip()
            if (s.startswith("¿") and s.endswith("?")) or re.match(r"^(P|Pregunta)\s*[:.]\s*", s, re.I):
                if 12 <= len(s) <= 280:
                    questions.append(
                        {
                            "pdfPage": pnum,
                            "question": s,
                            "topics": detect_topics(s),
                        }
                    )

    return {
        "source": compilacion_meta["filename"],
        "pages": compilacion_meta["pages"],
        "tocEntries": entries,
        "questionCount": len(questions),
        "questions": questions,
    }


def process_circulo_de_bardos() -> dict[str, Any]:
    path = REF_DIR / CIRCULO_FILENAME
    if not path.is_file():
        raise FileNotFoundError(f"No se encontró {path}")

    raw = path.read_text(encoding="utf-8", errors="replace")
    img_matches = re.findall(r"data:image/", raw)
    # Limpiar imágenes base64 incrustadas (inline markdown y reference links)
    cleaned = re.sub(r"!\[[^\]]*\]\(data:image/[^)]+\)", "[imagen omitida]", raw)
    cleaned = re.sub(r"^\[image\d+\]:\s*<data:image/[^>]+>\s*$", "", cleaned, flags=re.M)
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()

    clean_out = OUT_DIR / "circulo_de_bardos_clean.md"
    clean_out.write_text(cleaned, encoding="utf-8")

    lines = cleaned.splitlines()
    sections: list[dict[str, Any]] = []
    heading_positions: list[tuple[int, int, str]] = []

    for idx, line in enumerate(lines):
        m = re.match(r"^(#{1,3})\s+(.+?)\s*$", line)
        if not m:
            continue
        title = re.sub(r"\s*\{#[^}]+\}\s*$", "", m.group(2)).strip()
        title = title.replace("\\", "").strip()
        if not title or title.lower() == "índice":
            continue
        heading_positions.append((idx, len(m.group(1)), title))

    for i, (line_idx, level, title) in enumerate(heading_positions):
        end_idx = heading_positions[i + 1][0] if i + 1 < len(heading_positions) else len(lines)
        body = "\n".join(lines[line_idx:end_idx])
        date_match = re.search(r"(\d{2}/\d{2}/\d{4}|\b20\d{2}\b)", title)
        topics = detect_topics(f"{title}\n{body[:4000]}")
        sections.append(
            {
                "id": f"bardos-{i + 1:03d}",
                "level": level,
                "title": title,
                "date": date_match.group(1) if date_match else None,
                "startLine": line_idx + 1,
                "endLine": end_idx,
                "chars": len(body),
                "topics": topics,
                "preview": re.sub(r"\s+", " ", body[len(lines[line_idx]) : len(lines[line_idx]) + 320]).strip(),
            }
        )

    return {
        "slug": "el-circulo-de-bardos",
        "book": "El Círculo de Bardos",
        "role": "faq_autor_y_lore",
        "filename": CIRCULO_FILENAME,
        "rawSizeBytes": path.stat().st_size,
        "cleanChars": len(cleaned),
        "cleanLines": len(lines),
        "strippedImages": len(img_matches),
        "sectionCount": len(sections),
        "cleanPath": "circulo_de_bardos_clean.md",
        "sections": sections,
    }


def main() -> int:
    t0 = time.time()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PAGES_DIR.mkdir(parents=True, exist_ok=True)

    pdf_results: list[dict[str, Any]] = []
    compilacion_meta: dict[str, Any] | None = None

    print(f"Indexando {len(PDF_SOURCES)} PDFs + {CIRCULO_FILENAME} en {OUT_DIR} ...")
    for src in PDF_SOURCES:
        meta = process_pdf(src)
        pdf_results.append(meta)
        if src["slug"] == "compilacion-foros":
            compilacion_meta = meta
        print(
            f"  [OK] {meta['book']}: {meta['pages']} págs., "
            f"TOC={meta['tocCount']}, vacías={meta['emptyPages']}, chars={meta['totalChars']:,}"
        )

    assert compilacion_meta is not None
    faqs = extract_author_faqs(compilacion_meta)
    (OUT_DIR / "author_faqs.json").write_text(
        json.dumps(faqs, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"  [OK] author_faqs.json: {len(faqs['tocEntries'])} secciones TOC, "
        f"{faqs['questionCount']} preguntas detectadas"
    )

    bardos = process_circulo_de_bardos()
    (OUT_DIR / "circulo_de_bardos_index.json").write_text(
        json.dumps(bardos, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"  [OK] El Círculo de Bardos: {bardos['sectionCount']} secciones, "
        f"{bardos['strippedImages']} imágenes base64 limpiadas, "
        f"{bardos['cleanChars']:,} chars limpios"
    )

    master = {
        "version": 1,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "sourceCount": len(pdf_results) + 1,
        "pdfs": [
            {k: v for k, v in m.items() if k != "toc"} | {"tocCount": m["tocCount"]}
            for m in pdf_results
        ],
        "tocsBySlug": {m["slug"]: m["toc"] for m in pdf_results},
        "circuloDeBardos": {
            k: v for k, v in bardos.items() if k != "sections"
        },
        "authorFaqStats": {
            "tocSections": len(faqs["tocEntries"]),
            "detectedQuestions": faqs["questionCount"],
        },
    }
    (OUT_DIR / "index_master.json").write_text(
        json.dumps(master, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    elapsed = time.time() - t0
    print(f"Completado en {elapsed:.1f}s -> {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
