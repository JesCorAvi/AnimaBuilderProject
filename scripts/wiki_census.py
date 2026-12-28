#!/usr/bin/env python3
"""
Censo enciclopédico exhaustivo de Anima: Beyond Fantasy sobre las 17 fuentes
indexadas en `.wiki-staging/` + `src/data/bestiary/` (sin `seres_lore.json`).

Genera `.wiki-staging/encyclopedia_census.json` (gitignored) con inventario
deduplicado de:
  - naciones (países, principados, regiones, zonas independientes, Mar Interior e Interregnos)
  - organizaciones (órdenes, sociedades secretas, iglesias, gremios, escuelas, Poderes en la Sombra)
  - personajes (todos los personajes con nombre y entidades nombradas — oficial vs fan-made)
  - reliquias (artefactos únicos con nombre de Prometheus Exxet y otros manuales)
  - lugares (ciudades, enclaves, islas, accidentes y planos)
  - historia (eras, guerras, eventos, religiones y ensayos culturales)
  - glosario_pendiente (términos de los glosarios de Gaïa I/II que requieren clasificación manual)
"""

from __future__ import annotations

import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
STAGING = ROOT / ".wiki-staging"
PAGES_DIR = STAGING / "pages"
BESTIARY_DIR = ROOT / "src" / "data" / "bestiary"
WIKI_CONTENT_DIR = ROOT / "src" / "content" / "wiki"
OUTPUT_PATH = STAGING / "encyclopedia_census.json"

SOURCE_LABELS: dict[str, str] = {
    "core-exxet": "Core Exxet",
    "dominus-exxet": "Dominus Exxet",
    "arcana-exxet": "Arcana Exxet",
    "prometheus-exxet": "Prometheus Exxet",
    "bestiario": "Bestiario",
    "los-que-caminaron": "Los que Caminaron con Nosotros",
    "gaia-vol-1": "Gaïa Vol. I",
    "gaia-vol-2": "Gaïa Vol. II",
    "complemento-web-1": "Complemento Web Vol. 1",
    "complemento-web-2": "Complemento Web Vol. 2",
    "complemento-web-3": "Complemento Web Vol. 3",
    "compilacion-foros": "Compilación de los Foros",
    "dramatis-personae-1": "Dramatis Personae",
    "dramatis-personae-2-alt": "Dramatis Personae Vol. II",
    "dramatis-personae-2-final": "Dramatis Personae Vol. II (Fan-Made)",
    "dramatis-personae-jaeger": "Dramatis Personae: Les Jaeger (Fan-Made)",
}

# Listas exactas verificadas visualmente / por índice de los 4 PDFs nuevos
DP1_OFFICIAL = [
    ("XII", "Supervisor de los Cuervos de Wissenschaft", 3),
    ("Kali", "Kali Ul Del Serendis — Ejecutora de Selene", 6),
    ("El Coronel", "Señor de Les Jaeger", 8),
    ("Anna Never", "Elisabetta Barbados — Emperatriz de Abel", 10),
    ("Romeo Exxet", "Supremo Alto Inquisidor de la Iglesia de Abel", 12),
    ("Nerelas Ul Del Sylvanus", "El Príncipe Caído", 16),
    ("Griever", "Jonathan Grimm — La Llama Eterna", 18),
    ("Yuri Olson", "Yuri Garvus Olson — El Estratega", 20),
    ("Ophiel", "Ophiel Akerontes Zeros — Señor de Samael", 22),
    ("Kujaku", "Kujaku Asakura — La Princesa Errante", 26),
    ("Alastor", "El Árbitro del Demonio", 28),
]

DP2_OFFICIAL = [
    ("Balthassar", "El Monstruo", 4),
    ("Killrayne", "Ejecutor Imperial Supremo", 8),
    ("Ilumina", "Ángel Oscuro", 12),
    ("Seline Luna", "Señora de las Pesadillas", 14),
    ("Matthew Gaul", "Arconte Supremo", 18),
    ("Konrad Von Rikker", "Comandante de campo de Tol Rauko", 23),
    ("Ángel Fantasma (Dumah Type-1.000)", "Constructo / Ángel Fantasma", 26),
    ("Hringham", "Rey de la No Vida", 29),
    ("Valis Ul Del Vilfain", "Princesa de las Arias", 34),
    ("Kisidan", "Caballero de la Orden del 7º Cielo", 39),
]

# Verificados visualmente en página 2 de `Dramatis Personae Vol.II [Revisado FINAL].pdf` (sello FAN MADE)
DP2_FANMADE_SCANNED = [
    ("Marchosias Lostaroth", 3),
    ("Frederick Adler", 5),
    ("Luther Delacroix", 7),
    ("Sylvia Ul Del Sylvanus", 9),
    ("Kerberos", 11),
    ("Lilith", 15),
    ("Morrigan", 19),
    ("Reindhold", 21),
    ("Mijhail", 23),
    ("Hiro", 26),
    ("Faust Orbatos", 29),
    ("Vayl", 31),
    ("Dereck", 33),
    ("Kagami", 36),
]

# Verificados en índice de `Dramatis Personae. Les Jaeger.pdf` (sello FAN MADE en p. 2)
DP_JAEGER_FANMADE = [
    ("El Coronel", 3, True),  # Ficha base coincide con DP1 oficial
    ("Kristen", 6, False),
    ("Kyler", 8, False),
    ("Reinhold", 10, False),
    ("Kerberos", 12, False),
    ("Adolf Brunner", 16, False),
    ("Frey y Freya", 18, False),
    ("Eve", 20, False),
]

# Entidades nombradas del Bestiario pp. 201–210 (jefes y personajes)
BESTIARY_NAMED_NPCS = [
    ("Malekith, Prince of Cross", 202),
    ("Druaga, El Caído", 204),
    ("Kappel", 205),
    ("Nascal, Maestro Marionetista", 206),
    ("Avatar de Baal", 208),
    ("Ergo Mundus, El Monstruo Definitivo", 209),
]

SKIP_TOC_WORDS = {
    "portada", "contraportada", "creditos", "indice", "staff", "glosario",
    "tramas", "mapa", "raices culturales", "arquetipos genericos",
    "cultura y sociedad", "afrontar lo sobrenatural", "afrontar el fin",
    "accidentes geograficos relevantes", "lugares de interes", "historia de",
    "historia del", "tablas", "tabla ", "el fin del mundo", "relato ",
    "como usar este libro", "cosmologia y", "cosmogonia", "relacion con otras",
    "otras potencias", "notas curiosas", "modus operandi",
}


def norm(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_s = "".join(c for c in nfkd if not unicodedata.combining(c))
    ascii_s = ascii_s.lower().replace("’", "'").replace("´", "'").replace("`", "'")
    ascii_s = re.sub(r"[^a-z0-9]+", " ", ascii_s).strip()
    return ascii_s


def slugify(text: str) -> str:
    s = norm(text).replace(" ", "-")
    return re.sub(r"-+", "-", s).strip("-")


def load_existing_wiki_slugs() -> set[str]:
    slugs: set[str] = set()
    for p in WIKI_CONTENT_DIR.rglob("*.md"):
        raw = p.read_text(encoding="utf-8")
        m = re.search(r"^slug:\s*([^\r\n]+)", raw, flags=re.M)
        if m:
            slugs.add(m.group(1).strip().strip('"').strip("'"))
    return slugs


def load_pages(pdf_slug: str) -> list[dict[str, Any]]:
    path = PAGES_DIR / f"{pdf_slug}.jsonl"
    if not path.exists():
        return []
    out: list[dict[str, Any]] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            out.append(json.loads(line))
    return out


def parse_glossary_pages(pages: list[dict[str, Any]], start_idx: int, end_idx: int, book_label: str) -> list[dict[str, Any]]:
    """Parsea entradas de glosario con formato `<Término> <pág>, <pág>...`."""
    entries: list[dict[str, Any]] = []
    for row in pages[start_idx - 1 : end_idx]:
        txt = row.get("text") or ""
        for raw_line in txt.splitlines():
            line = re.sub(r"\s+", " ", raw_line).strip()
            if not line or len(line) < 4:
                continue
            # Ignorar cabeceras de letra suelta o números de página
            if len(line) <= 3 and re.match(r"^[A-ZÑ0-9\s]+$", line):
                continue
            # Patrón típico: "Abel 3, 4, 28, 30, 41" o "Allen Guybrursh 275"
            m = re.match(r"^([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñüÜ'´`\-\.\s\(\)\",/]+?)\s+(\d{1,3}(?:\s*,\s*\d{1,4})*)\s*,?\s*$", line)
            if not m:
                continue
            term = m.group(1).strip(" ,.;:")
            if len(term) < 3 or term.isdigit():
                continue
            if term.lower() in {"glosario", "indice", "tabla", "capitulo"}:
                continue
            nums = [n.strip() for n in m.group(2).split(",") if n.strip().isdigit()]
            # Filtrar años/typos > 400 (como 2208) manteniendo páginas válidas o guardando raw
            entries.append({
                "term": term,
                "norm": norm(term),
                "book": book_label,
                "pages": nums,
                "raw": line,
            })
    return entries


def extract_gaia_places_and_orgs_from_text(pages: list[dict[str, Any]], start_p: int, end_p: int) -> dict[str, list[dict[str, Any]]]:
    """Extrae sub-entradas bajo TOCs de Gaïa I/II (`Lugares de interés`, `Accidentes geográficos`, etc.)."""
    return {"raw": []}


def should_skip_toc(title: str) -> bool:
    nt = norm(title)
    if not nt or len(nt) < 2:
        return True
    for sw in SKIP_TOC_WORDS:
        if nt == norm(sw) or nt.startswith(norm(sw) + " "):
            return True
    return False


def main() -> None:
    idx_master = json.loads((STAGING / "index_master.json").read_text(encoding="utf-8"))
    tocs = idx_master["tocsBySlug"]
    existing_slugs = load_existing_wiki_slugs()

    # Cargar todos los textos en memoria para conteo rápido de menciones
    all_pages_by_slug: dict[str, list[dict[str, Any]]] = {}
    full_text_norm: dict[str, str] = {}
    for slug in SOURCE_LABELS:
        rows = load_pages(slug)
        all_pages_by_slug[slug] = rows
        if rows:
            joined = "\n".join((r.get("text") or "") for r in rows)
            full_text_norm[slug] = norm(joined)

    bardos_path = STAGING / "circulo_de_bardos_clean.md"
    bardos_text = bardos_path.read_text(encoding="utf-8") if bardos_path.exists() else ""
    bardos_norm = norm(bardos_text)

    # Cargar catálogos de Bestiario (sin seres_lore.json)
    bestiary_entries: list[dict[str, Any]] = []
    bestiary_by_norm: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for bf in sorted(BESTIARY_DIR.glob("*.json")):
        if bf.name == "seres_lore.json":
            continue
        raw = json.loads(bf.read_text(encoding="utf-8"))
        items = raw if isinstance(raw, list) else raw.get("entries", [])
        for it in items:
            bestiary_entries.append(it)
            key = norm(it.get("nombre", ""))
            if key:
                bestiary_by_norm[key].append(it)
            # También indexar la parte antes de la coma ("Nascal, Maestro Marionetista" -> "nascal")
            if "," in it.get("nombre", ""):
                short = norm(it["nombre"].split(",")[0])
                if len(short) >= 4:
                    bestiary_by_norm[short].append(it)

    # =========================================================
    # 1. NACIONES, REGIONES, ZONAS INDEPENDIENTES E INTERREGNOS
    # =========================================================
    naciones: list[dict[str, Any]] = []
    seen_naciones: set[str] = set()

    def add_nacion(name: str, bloc: str, book: str, page: int, kind: str = "Nación / Región"):
        key = norm(name)
        if key in seen_naciones:
            return
        seen_naciones.add(key)
        naciones.append({
            "name": name,
            "slug": slugify(name),
            "bloque": bloc,
            "tipo": kind,
            "sources": [{"book": book, "pages": str(page)}],
            "alreadyInWiki": slugify(name) in existing_slugs,
        })

    # Gaïa Vol. I — Cap. 3
    gaia1_blocks = [
        ("El Sacro Santo Imperio de Abel", ["Abel", "Ilmora", "Helenia", "Dalaborn", "Alberia", "Galgados", "Arlan", "Kanon"]),
        ("La Alianza Azur", ["Togarini", "Remo", "Bellafonte"]),
        ("Los Yermos Gélidos", ["Goldar", "Haufman", "Hendell"]),
        ("Las Tierras Oscuras", ["Moth", "Dwänholf"]),
        ("La Costa de Comercio", ["Gabriel", "Phaion Eien Seimon"]),
        ("Los Estados Episcopales", ["El Dominio", "Argos"]),
        ("Tierras de Al-Enneth", ["Kushistán", "Estigia", "Salazar"]),
        ("Estados Independientes", ["Nanwe", "Lucrecio", "Kashmir", "Baho"]),
        ("Las Tierras Orientales", ["Lannet", "Shivat"]),
        ("El Mar Interior", ["El Mar Interior"]),
    ]
    g1_toc_map: dict[str, int] = {}
    for t in tocs.get("gaia-vol-1", []):
        pg = t.get("pdfPage", 0)
        if 34 <= pg <= 249 and t.get("level", 9) <= 3:
            g1_toc_map.setdefault(norm(t["title"]), pg)

    for bloc, items in gaia1_blocks:
        for nm in items:
            pg = g1_toc_map.get(norm(nm), 0)
            kind = "Mar / Archipiélago" if nm == "El Mar Interior" else ("Capital imperial / Principado" if nm == "Abel" else "Nación / Principado")
            add_nacion(nm, bloc, "Gaïa Vol. I", pg, kind)

    # Gaïa Vol. II — Eurakia + Zonas Independientes + Interregnos
    eurakia_items = [
        ("Manterra", "Eurakia", "Nación de Eurakia"),
        ("Corinia", "Eurakia", "Nación de Eurakia"),
        ("Arabal", "Eurakia", "Nación de Eurakia"),
        ("Pristina", "Eurakia", "Nación de Eurakia"),
        ("Ygdramar", "Eurakia", "Nación de Eurakia"),
        ("Elcia", "Eurakia", "Nación de Eurakia"),
        ("Espheria", "Eurakia", "Nación de Eurakia"),
        ("Itzi", "Eurakia", "Nación de Eurakia"),
        ("Dafne", "Eurakia", "Nación de Eurakia"),
        ("Bekent", "Eurakia", "Nación de Eurakia"),
        ("Zonas Independientes de Eurakia", "Eurakia", "Región / Zonas independientes"),
        ("Heinlein", "Interregnos Próximos", "Interregno"),
        ("Dravenor", "Interregnos Próximos", "Interregno"),
        ("Theresia", "Interregnos Próximos", "Interregno"),
        ("Deloran", "Interregnos Próximos", "Interregno"),
        ("Santa Mariannes", "Otros Interregnos", "Interregno"),
        ("Folkia", "Otros Interregnos", "Interregno"),
        ("Neo Chronia", "Otros Interregnos", "Interregno"),
        ("Magna Pratorum", "Otros Interregnos", "Interregno"),
    ]
    g2_toc_map: dict[str, int] = {}
    for t in tocs.get("gaia-vol-2", []):
        if t.get("level", 9) <= 3:
            g2_toc_map.setdefault(norm(t["title"]), t.get("pdfPage", 0))

    for nm, bloc, kind in eurakia_items:
        lookup = "Zonas Independientes" if nm.startswith("Zonas Independientes") else nm
        pg = g2_toc_map.get(norm(lookup), 0)
        add_nacion(nm, bloc, "Gaïa Vol. II", pg, kind)

    # Extraer también islas del Mar Interior (Gaïa I p. 243–249) como lugares/territorios
    mar_interior_islas: list[dict[str, Any]] = []
    for t in tocs.get("gaia-vol-1", []):
        if 243 <= t.get("pdfPage", 0) <= 249 and t.get("level", 9) >= 4:
            if not should_skip_toc(t["title"]):
                mar_interior_islas.append({"name": t["title"], "book": "Gaïa Vol. I", "page": t["pdfPage"]})

    # =========================================================
    # 2. ORGANIZACIONES, ÓRDENES, FACCIONES Y PODERES
    # =========================================================
    orgs_map: dict[str, dict[str, Any]] = {}

    def add_org(name: str, tipo: str, book: str, page: int | str):
        key = norm(name)
        if not key or len(key) < 3 or should_skip_toc(name):
            return
        if key not in orgs_map:
            orgs_map[key] = {
                "name": name.strip(),
                "slug": slugify(name),
                "tipo": tipo,
                "sources": [],
                "alreadyInWiki": slugify(name) in existing_slugs,
            }
        src = {"book": book, "pages": str(page)}
        if src not in orgs_map[key]["sources"]:
            orgs_map[key]["sources"].append(src)

    # Core Exxet (Organizaciones y Poderes en la Sombra)
    for nm, tipo, pg in [
        ("Tol Rauko", "Orden / Custodios de artefactos", 261),
        ("Samael", "Sociedad secreta sobrenatural", 262),
        ("Sol Negro", "Red mercantil clandestina", 263),
        ("Wissenschaft", "Sociedad científico-arcana", 264),
        ("Selene", "Hermandad secreta de asesinas", 265),
        ("Imperium", "Poder en la Sombra (Humanos)", 268),
        ("Jürgand", "Brazo armado de Imperium (Godkillers)", 269),
        ("La Tecnocracia", "Poder en la Sombra (Sylvain)", 270),
        ("Los Illuminati", "Poder en la Sombra (Duk'zarist)", 271),
        ("Iglesia de Abel", "Institución religiosa imperial", 252),
        ("La Inquisición", "Brazo armado de la Iglesia de Abel", 253),
    ]:
        add_org(nm, tipo, "Core Exxet", pg)

    # Gaïa Vol. I Cap. 5 + Otras organizaciones + facciones clave en TOC
    g1_org_pages = [t for t in tocs.get("gaia-vol-1", []) if 268 <= t.get("pdfPage", 0) <= 273]
    for t in g1_org_pages:
        if t.get("level", 9) in (2, 3) and norm(t["title"]) not in {"otras organizaciones"}:
            add_org(t["title"], "Organización (Gaïa I Cap. 5)", "Gaïa Vol. I", t["pdfPage"])

    org_keywords = [
        "orden de ", "cofradia", "gremio", "circulo", "escuela", "hermandad",
        "clan ", "inquisicion", "senado", "arbitros", "cruzados", "iglesia",
        "les jaeger", "hijos del dragon", "los cinco", "los noth", "ojos del sol",
        "mascarada", "caminantes", "consorcio", "ejercito gremial", "casa ",
        "casas nobles", "paladines", "caballeros", "guardia", "tribunal",
        "corte", "logia", "secta", "culto", "cuervos", "templar", "renegados",
        "siete ", "7o cielo", "7º cielo", "progenie", "dos rosas", "medusas",
    ]
    for book_slug, book_label in [("gaia-vol-1", "Gaïa Vol. I"), ("gaia-vol-2", "Gaïa Vol. II")]:
        for t in tocs.get(book_slug, []):
            nt = norm(t["title"])
            if t.get("level", 9) in (2, 3, 4) and not should_skip_toc(t["title"]):
                if any(kw in nt for kw in org_keywords) and not nt.startswith(("tabla", "arquetipos", "cultura", "historia", "la verdad")):
                    # Evitar títulos de capítulos puros como "Relación con otras organizaciones"
                    if "relacion con" in nt or "historia" in nt or "organizaciones" == nt:
                        continue
                    add_org(t["title"], f"Facción / Institución ({book_label})", book_label, t["pdfPage"])

    # Organizaciones adicionales explícitas conocidas en Core/Gaïa/DP
    for nm, tipo, book, pg in [
        ("Les Jaeger", "Fuerza militar de la Alianza Azur", "Gaïa Vol. I", 92),
        ("Los Árbitros de Azur", "Cuerpo de élite de la Alianza Azur", "Gaïa Vol. I", 92),
        ("El Alto Senado de Abel", "Órgano político imperial", "Gaïa Vol. I", 37),
        ("Los Hijos del Dragón", "Orden secreta de dragones", "Gaïa Vol. II", 177),
        ("Los Cuervos de Wissenschaft", "División de campo de Wissenschaft", "Dramatis Personae", 4),
        ("Orden del 7º Cielo", "Orden de caballería antigua", "Dramatis Personae Vol. II", 39),
        ("Los Escuderos de los Dragones", "Suborden de Hijos del Dragón", "Gaïa Vol. II", 178),
        ("Los Señores de la Guerra", "Coalición / facción histórica", "Gaïa Vol. I", 28),
        ("Los Caminantes", "Organización mística", "Gaïa Vol. I", 270),
        ("La Nueva Cofradía", "Sucesora de La Cofradía", "Gaïa Vol. I", 271),
        ("Logias Perdidas", "Alianza secreta de Sólomon", "Gaïa Vol. I", 285),
    ]:
        add_org(nm, tipo, book, pg)

    # =========================================================
    # 3. RELIQUIAS Y ARTEFACTOS ÚNICOS (Prometheus Exxet Cap. 3)
    # =========================================================
    reliquias_map: dict[str, dict[str, Any]] = {}
    prom_toc = tocs.get("prometheus-exxet", [])
    in_alpha_idx = False
    for t in prom_toc:
        if norm(t["title"]) == "indice por orden alfabetico":
            in_alpha_idx = True
            continue
        if in_alpha_idx and t.get("level", 9) == 3:
            nm = t["title"].strip()
            pg = t.get("pdfPage", 0)
            if not nm or pg < 35:
                continue
            key = norm(nm)
            reliquias_map[key] = {
                "name": nm,
                "slug": slugify(nm),
                "tipo": "Artefacto único",
                "sources": [{"book": "Prometheus Exxet", "pages": str(pg)}],
                "alreadyInWiki": slugify(nm) in existing_slugs,
            }

    # También comprobar cualquier L3 dentro de Prometheus Cap. 3 (pp. 58–115) por si alguno falta en el índice alfabético
    for t in prom_toc:
        pg = t.get("pdfPage", 0)
        if 59 <= pg <= 115 and t.get("level", 9) == 3:
            nm = t["title"].strip()
            key = norm(nm)
            if key and key not in reliquias_map and not should_skip_toc(nm):
                reliquias_map[key] = {
                    "name": nm,
                    "slug": slugify(nm),
                    "tipo": "Artefacto único",
                    "sources": [{"book": "Prometheus Exxet", "pages": str(pg)}],
                    "alreadyInWiki": slugify(nm) in existing_slugs,
                }

    # Reliquias destacadas citadas en DP2 oficial
    for nm, pg in [
        ("Hrotti", 10),
        ("Primum", 21),
        ("Kadru", 38),
        ("Niabat Ean Lucia", 42),
    ]:
        key = norm(nm)
        if key not in reliquias_map:
            reliquias_map[key] = {
                "name": nm,
                "slug": slugify(nm),
                "tipo": "Reliquia / Arma legendaria",
                "sources": [{"book": "Dramatis Personae Vol. II", "pages": str(pg)}],
                "alreadyInWiki": slugify(nm) in existing_slugs,
            }

    # =========================================================
    # 4. LUGARES, CIUDADES, ISLAS Y MARAVILLAS (Gaïa I y II)
    # =========================================================
    lugares_map: dict[str, dict[str, Any]] = {}

    def add_lugar(name: str, tipo: str, book: str, page: int):
        nm = name.strip()
        key = norm(nm)
        if not key or len(key) < 3 or should_skip_toc(nm):
            return
        if key in seen_naciones or key in orgs_map:
            return
        if key not in lugares_map:
            lugares_map[key] = {
                "name": nm,
                "slug": slugify(nm),
                "tipo": tipo,
                "sources": [],
                "alreadyInWiki": slugify(nm) in existing_slugs,
            }
        src = {"book": book, "pages": str(page)}
        if src not in lugares_map[key]["sources"]:
            lugares_map[key]["sources"].append(src)

    # Gaïa I — nivel 4+ dentro de Cap. 3 (ciudades, enclaves, islas, accidentes)
    place_keywords = [
        "ciudad", "isla", "puerto", "fortaleza", "castillo", "torre", "palacio",
        "catedral", "montana", "monte", "bosque", "desierto", "lago", "rio",
        "mar ", "bahia", "cueva", "ruinas", "valle", "puente", "puerta",
        "plaza", "distrito", "templo", "santuario", "academia", "universidad",
        "necrópolis", "necropolis", "reloj", "mortharion", "regalia", "archon",
    ]
    for book_slug, book_label, min_p, max_p in [
        ("gaia-vol-1", "Gaïa Vol. I", 38, 249),
        ("gaia-vol-2", "Gaïa Vol. II", 20, 163),
    ]:
        current_sub = ""
        for t in tocs.get(book_slug, []):
            pg = t.get("pdfPage", 0)
            if not (min_p <= pg <= max_p):
                continue
            nt = norm(t["title"])
            if "lugares de interes" in nt or "accidentes geograficos" in nt or "islas del mar interior" in nt or "zonas de interes" in nt:
                current_sub = t["title"]
                continue
            if t.get("level", 9) <= 3 and book_slug == "gaia-vol-1":
                current_sub = ""
            if t.get("level", 9) >= 4:
                if current_sub or any(pk in nt for pk in place_keywords):
                    if not any(kw in nt for kw in ["tabla ", "arquetipos", "raices", "tramas", "cultura", "afrontar", "historia"]):
                        add_lugar(t["title"], current_sub or "Lugar destacado", book_label, pg)
            elif book_slug == "gaia-vol-2" and t.get("level", 9) == 3 and any(pk in nt for pk in place_keywords):
                add_lugar(t["title"], "Lugar destacado (Gaïa II)", book_label, pg)

    for isl in mar_interior_islas:
        add_lugar(isl["name"], "Isla del Mar Interior", isl["book"], isl["page"])

    # =========================================================
    # 5. HISTORIA, ERAS, EVENTOS, RELIGIONES Y CULTURAS
    # =========================================================
    historia_list: list[dict[str, Any]] = []
    seen_hist: set[str] = set()

    def add_hist(name: str, tipo: str, book: str, page: int):
        key = norm(name)
        if not key or key in seen_hist or should_skip_toc(name):
            return
        seen_hist.add(key)
        historia_list.append({
            "name": name.strip(),
            "slug": slugify(name),
            "tipo": tipo,
            "sources": [{"book": book, "pages": str(page)}],
            "alreadyInWiki": slugify(name) in existing_slugs,
        })

    for t in tocs.get("gaia-vol-1", []):
        pg = t.get("pdfPage", 0)
        lvl = t.get("level", 9)
        if (22 <= pg <= 33 and lvl in (2, 3)) or (252 <= pg <= 267 and lvl == 2) or (274 <= pg <= 289 and lvl == 2):
            tipo = "Historia / Era" if pg <= 33 else ("Religión / Creencia" if pg <= 267 else "Cuento / Mito de Gaïa")
            add_hist(t["title"], tipo, "Gaïa Vol. I", pg)

    for t in tocs.get("gaia-vol-2", []):
        pg = t.get("pdfPage", 0)
        lvl = t.get("level", 9)
        if (166 <= pg <= 169 and lvl == 2) or (170 <= pg <= 183 and lvl in (2, 3)) or (184 <= pg <= 192 and lvl in (2, 3)):
            tipo = "Religión / Creencia" if pg <= 169 else ("Guerra / Misterio de Gaïa" if pg <= 183 else "Cultura no humana")
            add_hist(t["title"], tipo, "Gaïa Vol. II", pg)

    # =========================================================
    # 6. GLOSARIOS DE GAÏA I (pp. 300–303) Y GAÏA II (pp. 201–205)
    # =========================================================
    g1_glossary = parse_glossary_pages(all_pages_by_slug["gaia-vol-1"], 300, 303, "Gaïa Vol. I")
    g2_glossary = parse_glossary_pages(all_pages_by_slug["gaia-vol-2"], 201, 205, "Gaïa Vol. II")

    # =========================================================
    # 7. PERSONAJES Y ENTIDADES NOMBRADAS (exhaustivo + canonStatus)
    # =========================================================
    personajes_map: dict[str, dict[str, Any]] = {}

    def ensure_personaje(
        name: str,
        canon: str = "oficial",
        role: str = "",
        coverage: str = "mencion",
        book: str = "",
        page: str = "",
        statblock_source: str | None = None,
        bestiary_id: str | None = None,
        bestiary_section: str | None = None,
        note: str = "",
    ):
        clean = re.sub(r"\s+", " ", name).strip(" ,.;:")
        key = norm(clean)
        if not key or len(key) < 2:
            return
        if key not in personajes_map:
            personajes_map[key] = {
                "name": clean,
                "slug": slugify(clean),
                "canonStatus": canon,
                "role": role,
                "coverage": coverage,
                "hasStatblock": bool(statblock_source or bestiary_id),
                "statblockSource": statblock_source,
                "bestiaryId": bestiary_id,
                "bestiarySection": bestiary_section,
                "sources": [],
                "mentionSources": [],
                "alreadyInWiki": slugify(clean) in existing_slugs,
                "notes": note,
            }
        rec = personajes_map[key]
        # Promover coverage si aparece una ficha más completa
        cov_rank = {"mencion": 0, "breve": 1, "completo": 2}
        if cov_rank.get(coverage, 0) > cov_rank.get(rec["coverage"], 0):
            rec["coverage"] = coverage
        if role and not rec["role"]:
            rec["role"] = role
        if statblock_source and not rec["statblockSource"]:
            rec["hasStatblock"] = True
            rec["statblockSource"] = statblock_source
        if bestiary_id and not rec["bestiaryId"]:
            rec["hasStatblock"] = True
            rec["bestiaryId"] = bestiary_id
            rec["bestiarySection"] = bestiary_section
        if book:
            src = {"book": book, "pages": page or "?"}
            if src not in rec["sources"]:
                rec["sources"].append(src)
        if note and note not in rec["notes"]:
            rec["notes"] = f"{rec['notes']} | {note}".strip(" |")
        # Si alguna fuente es oficial, prevalece canonStatus='oficial'
        if canon == "oficial":
            rec["canonStatus"] = "oficial"

    # 7a. Dramatis Personae Vol. 1 (OFICIAL — 11)
    for nm, role, pg in DP1_OFFICIAL:
        ensure_personaje(
            nm,
            canon="oficial",
            role=role,
            coverage="completo",
            book="Dramatis Personae",
            page=f"{pg}",
            statblock_source=f"Dramatis Personae, p. {pg}",
        )

    # 7b. Dramatis Personae Vol. 2 (OFICIAL — 10)
    for nm, role, pg in DP2_OFFICIAL:
        ensure_personaje(
            nm,
            canon="oficial",
            role=role,
            coverage="completo",
            book="Dramatis Personae Vol. II",
            page=f"{pg}",
            statblock_source=f"Dramatis Personae Vol. II, p. {pg}",
        )

    # 7c. Bestiario named bosses (OFICIAL — 6, cruzando con src/data/bestiary/)
    for nm, pg in BESTIARY_NAMED_NPCS:
        short_key = norm(nm.split(",")[0])
        hits = bestiary_by_norm.get(norm(nm)) or bestiary_by_norm.get(short_key) or []
        b_id = hits[0]["id"] if hits else None
        b_sec = hits[0]["seccion"] if hits else None
        ensure_personaje(
            nm,
            canon="oficial",
            role="Entidad / Jefe con ficha (Bestiario)",
            coverage="completo" if b_id else "breve",
            book="Bestiario",
            page=str(pg),
            statblock_source=f"src/data/bestiary/{b_sec}.json ({b_id})" if b_id else f"Bestiario, p. {pg}",
            bestiary_id=b_id,
            bestiary_section=b_sec,
        )

    # 7d. Entidades nombradas / Beryls / Shajads / Dragones / Señores en src/data/bestiary/
    for it in bestiary_entries:
        bname = it.get("nombre", "")
        sub = (it.get("subseccion") or "").lower()
        # Si ya contiene coma de nombre propio o pertenece a entidades únicas conocidas en LQC / Extra
        if any(w in bname.lower() for w in [
            "agni", "arias vayu", "chthon", "varuna", "arhiman", "dementia",
            "baal", "raziel", "omega", "nascal", "ergo mundus", "kappel", "druaga",
            "malekith", "azrael", "gaira", "c'iel", "humbaba", "ginnungaus", "etrien gnosos",
            "behemoth", "cath flidais",
        ]):
            ensure_personaje(
                bname,
                canon="oficial",
                role=f"{it.get('tipoCriatura', 'Entidad')} Nv {it.get('nivel', '?')} ({sub or it.get('fuente', '')})",
                coverage="breve",
                book=it.get("fuente", "Bestiario"),
                page=str(it.get("pagina", "?")),
                statblock_source=f"src/data/bestiary/{it['seccion']}.json ({it['id']})",
                bestiary_id=it["id"],
                bestiary_section=it["seccion"],
            )

    # 7e. Fan-Made Dramatis Personae Vol. II [Revisado FINAL] (14, escaneado)
    for nm, pg in DP2_FANMADE_SCANNED:
        ensure_personaje(
            nm,
            canon="fanmade",
            role="Personaje Fan-Made (Dramatis Personae Vol. II [Revisado FINAL])",
            coverage="completo",
            book="Dramatis Personae Vol. II (Fan-Made)",
            page=str(pg),
            statblock_source=f"Dramatis Personae Vol. II [Revisado FINAL].pdf, p. {pg} (ESCANEADO, sin texto)",
            note="Fuente marcada FAN MADE en p. 2 — no es canon oficial; revisar si incluir bajo namespace separado.",
        )

    # 7f. Fan-Made Dramatis Personae: Les Jaeger (7 nuevos + El Coronel overlap)
    for nm, pg, is_overlap in DP_JAEGER_FANMADE:
        if is_overlap:
            ensure_personaje(
                nm,
                canon="oficial",
                role="Señor de Les Jaeger",
                coverage="completo",
                book="Dramatis Personae: Les Jaeger (Fan-Made)",
                page=str(pg),
                note="Ficha base coincide con DP1 oficial; texto adicional proviene de suplemento FAN MADE.",
            )
        else:
            ensure_personaje(
                nm,
                canon="fanmade",
                role="Capitán de Les Jaeger (Fan-Made)",
                coverage="completo",
                book="Dramatis Personae: Les Jaeger (Fan-Made)",
                page=str(pg),
                statblock_source=f"Dramatis Personae. Les Jaeger.pdf, p. {pg} (FAN MADE)",
                note="Fuente marcada FAN MADE en p. 2 — no es canon oficial.",
            )

    # 7g. Todos los Beryls y Shajads de `src/data/elan.json` (100% oficiales)
    elan_path = ROOT / "src" / "data" / "elan.json"
    if elan_path.exists():
        elan_data = json.loads(elan_path.read_text(encoding="utf-8"))
        for d in elan_data.get("deidades", []):
            dname = (d.get("nombre") or "").strip()
            if dname and dname not in {"0", "Elan Personalizado"}:
                ensure_personaje(
                    dname,
                    canon="oficial",
                    role=f"Deidad / Elan ({d.get('tipo', 'Beryl/Shajad')})",
                    coverage="breve",
                    book="Core Exxet",
                    page="200–203",
                    note="Catálogo en vivo en src/data/elan.json.",
                )

    # 7h. Minería de personajes desde Glosarios de Gaïa I y II (filtrando los que ya son nación/org/lugar/reliquia)
    non_char_keys = seen_naciones | set(orgs_map.keys()) | set(lugares_map.keys()) | set(reliquias_map.keys()) | seen_hist
    # Palabras que indican lugar, criatura genérica, concepto o evento (NO personaje)
    not_person_prefix = (
        "academia", "agua", "aguas", "aguilas", "alianza", "almacen", "alto", "anio", "ano",
        "arbol", "archivo", "arena", "armadura", "armas", "ars", "arte", "artes",
        "bahia", "bandera", "banco", "bastion", "batalla", "biblioteca", "bloque", "bosque",
        "cabaña", "cadenas", "calendario", "calle", "camara", "camino", "campana", "campo",
        "canon", "capilla", "carcel", "casa ", "casta", "castillo", "catedral", "cadena",
        "ciudad", "clan ", "clero", "codigo", "cofradia", "colegio", "colina", "colonia",
        "comarca", "comercio", "compania", "conclave", "concilio", "consorcio", "corte",
        "costa", "cruzada", "cruzados", "cuarto", "cueva", "cuevas", "culto", "cumbre",
        "decreto", "degolladores", "desierto", "dia ", "dias ", "dinastia", "dioses",
        "distrito", "division", "edificio", "ejercito", "embajada", "era ", "escuela",
        "espada", "estado", "estados", "estepa", "festival", "festividad", "fiesta",
        "flota", "forja", "fortaleza", "fuerte", "garganta", "golfo", "gran ", "grandes ",
        "gremio", "guardia", "guerra", "guerras", "hermandad", "iglesia", "imperio",
        "impuesto", "inquisicion", "institucion", "isla", "islas", "jardin", "juego",
        "juegos", "lago", "laguna", "lengua", "ley ", "libro", "liga", "llanura", "logia",
        "loma", "mar ", "mercado", "mina", "minas", "mision", "monasterio", "montana",
        "montanas", "monte", "montes", "muralla", "muro", "nacion", "necropolis", "noche",
        "nueva ", "nuevo ", "oasis", "oceano", "oficio", "ojo ", "orden", "organizacion",
        "palacio", "pantano", "parque", "pasaje", "paso", "peninsula", "pico", "picos",
        "piramide", "planicie", "plano", "plaza", "poblado", "poderes", "pozo", "pradera",
        "prado", "primera ", "principado", "prision", "proceso", "provincia", "prueba",
        "pueblo", "puente", "puerta", "puertas", "puerto", "quebrada", "raza", "rebelion",
        "red ", "region", "reino", "reinos", "religion", "republica", "revolucion",
        "rio ", "rios ", "roca", "ruinas", "ruta", "salones", "santuario", "secta",
        "selva", "senado", "senda", "sendero", "sierra", "sociedad", "tabla", "templo",
        "tierra", "tierras", "torneo", "torre", "torres", "tratado", "tribunal", "tribu",
        "universidad", "valle", "vega", "via ", "villa", "volcan", "zona", "zonas",
    )
    generic_races = {
        "daimah", "devah", "devas", "duk zarist", "d anjayni", "ebudan", "jayan",
        "nephilim", "sylvain", "vetala", "turak", "djinn", "kitsune", "kelpies",
        "rakshas", "kotoamatsukami", "preta gati", "kuroku miko", "lampyridae",
        "eden", "samsara", "dagaz", "kenaz", "raido", "kitab", "proceso", "la fe",
        "la barrera", "despertados", "dioses primigenios", "primera casta",
    }

    glosario_pendiente: list[dict[str, Any]] = []
    char_candidates_from_glossary: list[dict[str, Any]] = []

    for ge in g1_glossary + g2_glossary:
        t = ge["term"]
        nt = ge["norm"]
        if nt in non_char_keys or nt in generic_races:
            continue
        if nt.startswith(not_person_prefix):
            glosario_pendiente.append(ge)
            continue
        # Heurística conservadora de nombre de persona/entidad:
        # 1) Tiene nombre+apellido / partícula nobiliaria / título de persona (Ul Del, Von, De, El/La ...)
        # 2) O 1–3 palabras con mayúsculas no genéricas
        words = t.split()
        is_likely_person = (
            any(tok in nt.split() for tok in ("ul", "del", "von", "van", "al", "el", "la", "lord", "lady", "san", "santa", "maestro", "principe", "princesa", "rey", "reina", "emperador", "emperatriz", "arconte", "cardenal", "beryl", "shajad", "don", "dona", "conde", "duque", "baron"))
            or (len(words) in (2, 3) and all(w[0].isupper() for w in words if w))
            or len(words) == 1
        )
        if is_likely_person:
            pages_str = ", ".join(ge["pages"][:10]) + ("…" if len(ge["pages"]) > 10 else "")
            if nt in personajes_map:
                ensure_personaje(t, canon="oficial", book=ge["book"], page=pages_str)
            else:
                # Añadir como candidato de personaje del glosario (puede ser personaje o entidad menor — lo marcamos claramente!)
                char_candidates_from_glossary.append({
                    "name": t,
                    "norm": nt,
                    "book": ge["book"],
                    "pages": ge["pages"],
                    "pageCount": len(ge["pages"]),
                })
        else:
            glosario_pendiente.append(ge)

    # Deduplicar char_candidates_from_glossary entre Gaïa I y II
    cand_map: dict[str, dict[str, Any]] = {}
    for c in char_candidates_from_glossary:
        k = c["norm"]
        if k not in cand_map:
            cand_map[k] = {
                "name": c["name"],
                "slug": slugify(c["name"]),
                "sources": [{"book": c["book"], "pages": ", ".join(c["pages"][:8])}],
                "totalRefs": c["pageCount"],
            }
        else:
            cand_map[k]["sources"].append({"book": c["book"], "pages": ", ".join(c["pages"][:8])})
            cand_map[k]["totalRefs"] += c["pageCount"]

    # 7i. Detectar menciones de TODOS los personajes semilla (DP1/DP2/Bestiario/Elan + títulos explícitos en Gaïa II)
    # También añadir personajes explícitos con nombre en los TOCs de Gaïa I/II (ej. "Lord Stravos Veritas", "Adam W. Lancerot", "Etheldrea, la Primera Bruja", "Dagoon")
    toc_named_people = [
        ("Lord Stravos Veritas", "Noble / Figura de Ygdramar", "Gaïa Vol. II", 66),
        ("Etheldrea, la Primera Bruja", "Figura histórica de Espheria", "Gaïa Vol. II", 82),
        ("Adam W. Lancerot", "Figura destacada de Espheria", "Gaïa Vol. II", 85),
        ("Ce Ácatl", "Leyenda de Itzi", "Gaïa Vol. II", 95),
        ("Dagoon, el que lo perdió todo", "Leyenda de Theresia", "Gaïa Vol. II", 146),
        ("El Regente de las Penas", "Gobernante / Figura de Elcia", "Gaïa Vol. II", 73),
        ("El Rey de los Hielos", "Entidad / Figura de Heinlein", "Gaïa Vol. II", 126),
        ("Eljared", "Entidad primordial / Conspirador", "Gaïa Vol. I", 284),
        ("Lazarus", "Figura mítica de Gaïa", "Gaïa Vol. I", 278),
        ("El Señor de los Cielos", "Leyenda de Gaïa", "Gaïa Vol. I", 277),
        ("El Último Emperador", "Último Emperador de Abel", "Gaïa Vol. I", 30),
        ("Rah Sith", "Mesías / Figura central de la Guerra de Dios", "Gaïa Vol. I", 25),
        ("Elisabetta Barbados", "Emperatriz del Sacro Santo Imperio de Abel", "Gaïa Vol. I", 41),
        ("Lucanor Giovanni", "Fundador de Wissenschaft", "Core Exxet", 264),
        ("Alaxa", "Líder de Selene", "Core Exxet", 265),
        ("Celia", "Desertora de Selene / Hermanastra de Kali", "Dramatis Personae", 7),
        ("Ambrose Magus", "Fundador de la Orden de Magus", "Gaïa Vol. I", 268),
        ("Magius Locci", "Dirigente de la Orden de Magus", "Gaïa Vol. I", 268),
        ("Alexei Magus", "Dirigente de la Orden de Magus", "Gaïa Vol. I", 268),
    ]
    for nm, role, book, pg in toc_named_people:
        # Unificar Elisabetta Barbados con Anna Never? Mantener nota clara en ambas o fusionar solo si exacto.
        ensure_personaje(nm, canon="oficial", role=role, coverage="breve", book=book, page=str(pg))

    # También añadir menciones en El Círculo de Bardos para todos los personajes de DP/Elan/TOC
    for rec in personajes_map.values():
        key = norm(rec["name"].split(",")[0].split("(")[0].strip())
        if len(key) < 4:
            continue
        found_in: list[str] = []
        if re.search(rf"\b{re.escape(key)}\b", bardos_norm):
            found_in.append("El Círculo de Bardos")
        for sslug, text in full_text_norm.items():
            if sslug in {"dramatis-personae-2-final"}:
                continue
            if re.search(rf"\b{re.escape(key)}\b", text):
                found_in.append(SOURCE_LABELS[sslug])
        rec["mentionSources"] = sorted(set(found_in))

    # Escaneo rápido adicional en Core/Gaïa/El Círculo de Bardos para detectar nombres con títulos explícitos
    title_pat = re.compile(
        r"\b(?:Lord|Lady|Emperador|Emperatriz|Príncipe|Princesa|Rey|Reina|Arconte|Cardenal|Inquisidor|Maestr[oa])\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+(?:Ul\s+Del|de|del|von|van|al)?\s*[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,2})"
    )
    extra_titled: dict[str, set[str]] = defaultdict(set)
    for src_key, text in [
        ("Gaïa Vol. I", "\n".join(r.get("text") or "" for r in all_pages_by_slug["gaia-vol-1"][:299])),
        ("Gaïa Vol. II", "\n".join(r.get("text") or "" for r in all_pages_by_slug["gaia-vol-2"][:200])),
        ("El Círculo de Bardos", bardos_text),
    ]:
        for m in title_pat.finditer(text):
            nm = m.group(0).strip()
            nt = norm(nm)
            # Evitar genéricos tipo "Rey de" o "Señor de"
            if len(m.group(1)) >= 4 and nt not in personajes_map and nt not in non_char_keys:
                extra_titled[nm].add(src_key)

    personajes_list = sorted(personajes_map.values(), key=lambda x: (0 if x["canonStatus"] == "oficial" else 1, -int(x["hasStatblock"]), x["name"].lower()))
    oficiales = [p for p in personajes_list if p["canonStatus"] == "oficial"]
    fanmade = [p for p in personajes_list if p["canonStatus"] == "fanmade"]

    # Estadísticas resumen
    summary = {
        "sourcesIndexed": len(SOURCE_LABELS) + 1,  # 16 PDFs + El Círculo de Bardos.md
        "bestiaryEntriesChecked": len(bestiary_entries),
        "naciones": len(naciones),
        "organizaciones": len(orgs_map),
        "reliquias": len(reliquias_map),
        "lugares": len(lugares_map),
        "historia": len(historia_list),
        "personajes_curados_oficiales": len(oficiales),
        "personajes_curados_oficiales_con_ficha": sum(1 for p in oficiales if p["hasStatblock"]),
        "personajes_fanmade": len(fanmade),
        "personajes_fanmade_con_ficha": sum(1 for p in fanmade if p["hasStatblock"]),
        "glosario_gaia1_raw": len(g1_glossary),
        "glosario_gaia2_raw": len(g2_glossary),
        "candidatos_personaje_o_termino_glosario": len(cand_map),
        "titulos_extra_detectados": len(extra_titled),
    }

    census = {
        "summary": summary,
        "notes": {
            "dramatisPersonaeVol2Comparison": (
                "Dramatis Personae Vol.II [Revisado FINAL].pdf (42 págs. escaneadas, 0 chars) NO es duplicado "
                "de DramatisPersonaeVolumen2.pdf (44 págs., 240.280 chars). El primero es un suplemento FAN MADE "
                "(Aophis y Blues, 14 personajes distintos), mientras que DramatisPersonaeVolumen2.pdf es el "
                "Volumen 2 OFICIAL de Anima Project Studio © 2005–2020 (10 personajes)."
            ),
            "lesJaegerStatus": (
                "Dramatis Personae. Les Jaeger.pdf (23 págs., 48.399 chars) lleva sello FAN MADE en p. 2 "
                "(Grifith, Sadrith, Raúl Rosell). Su ficha de El Coronel coincide con el DP1 oficial; los otros "
                "7 perfiles (Kristen, Kyler, Reinhold, Kerberos, Adolf Brunner, Frey y Freya, Eve) no son canon oficial."
            ),
        },
        "naciones": naciones,
        "organizaciones": sorted(orgs_map.values(), key=lambda x: x["name"].lower()),
        "reliquias": sorted(reliquias_map.values(), key=lambda x: x["name"].lower()),
        "lugares": sorted(lugares_map.values(), key=lambda x: x["name"].lower()),
        "historia": historia_list,
        "personajes_oficiales": oficiales,
        "personajes_fanmade": fanmade,
        "candidatos_glosario": sorted(cand_map.values(), key=lambda x: (-x["totalRefs"], x["name"].lower())),
        "titulos_extra": [
            {"name": k, "sources": sorted(v)}
            for k, v in sorted(extra_titled.items(), key=lambda kv: (-len(kv[1]), kv[0].lower()))[:200]
        ],
        "glosario_pendiente_muestra": glosario_pendiente[:150],
    }

    OUTPUT_PATH.write_text(json.dumps(census, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"\nEscrito en: {OUTPUT_PATH}")
    print("\n--- Naciones (muestra) ---")
    print([n["name"] for n in naciones])
    print("\n--- Organizaciones (muestra 40) ---")
    print([o["name"] for o in census["organizaciones"][:40]])
    print("\n--- Personajes oficiales con ficha ---")
    print([(p["name"], p["statblockSource"]) for p in oficiales if p["hasStatblock"]])
    print("\n--- Top 25 candidatos de glosario (por nº de menciones en Gaïa I/II) ---")
    print([(c["name"], c["totalRefs"], c["sources"][0]["book"]) for c in census["candidatos_glosario"][:25]])


if __name__ == "__main__":
    main()
