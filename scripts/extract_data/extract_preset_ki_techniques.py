"""
Extractor determinista de Técnicas de Dominio oficiales desde:
- Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf (pp. 112-133)
- edoc.site_anima-beyond-fantasy-core-exxet.pdf (p. 115: Ignis)

Usa bloques ordenados por columna (PyMuPDF) para evitar mezclas de doble columna.
Solo lectura sobre ./referencia/. Escribe en src/data/preset_ki_techniques.json.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
DOMINUS_PDF = ROOT / "referencia" / "Anima Beyond Fantasy - Dominus Exxet - Los dominios del ki.pdf"
CORE_PDF = ROOT / "referencia" / "edoc.site_anima-beyond-fantasy-core-exxet.pdf"
OUT_PATH = ROOT / "src" / "data" / "preset_ki_techniques.json"


def page_text_columns(page: pymupdf.Page) -> list[str]:
    """Extract lines ordered cleanly by column (left column first, then right column)."""
    w = page.rect.width
    mid = w / 2.0
    blocks = page.get_text("blocks")
    left_blocks = []
    right_blocks = []
    full_blocks = []
    for b in blocks:
        x0, y0, x1, y1, text, *_ = b
        if not text or not text.strip():
            continue
        bw = x1 - x0
        if y0 < 55 or y0 > page.rect.height - 40:
            # Skip running headers / page numbers
            if re.fullmatch(r"[\s\d\t|•a-zA-ZíóúáéñÍÓÚÁÉÑ,-]{1,35}", text.strip()):
                continue
        if bw > w * 0.62:
            full_blocks.append((y0, x0, text))
        elif (x0 + x1) / 2.0 < mid:
            left_blocks.append((y0, x0, text))
        else:
            right_blocks.append((y0, x0, text))

    left_blocks.sort(key=lambda t: (t[0], t[1]))
    right_blocks.sort(key=lambda t: (t[0], t[1]))
    full_blocks.sort(key=lambda t: (t[0], t[1]))

    lines: list[str] = []
    for _, _, txt in full_blocks + left_blocks + right_blocks:
        for ln in txt.splitlines():
            s = re.sub(r"\s+", " ", ln).strip()
            if s:
                lines.append(s)
    return lines


def parse_lines(lines: list[tuple[int, str]], fuente: str) -> list[dict]:
    """
    Parse schools & techniques from ordered (page_num, line) pairs.
    """
    techs: list[dict] = []
    current_school = "Técnicas oficiales"
    pending_name = ""

    # Known noisy lines to ignore as titles
    noise_re = re.compile(
        r"^(ilustrado por|cap[íi]tulo\s*\d|n[ºo°]\s*de\s*t[ée]cnicas|cm\s*total|tipo:|requisitos:|efectos?:|desventajas?:|coste\s*en\s*ki|mantenimiento:|sostenimiento|notas?:|\d+\s*$)",
        re.I,
    )

    i = 0
    while i < len(lines):
        pg, ln = lines[i]

        # Detect school header: next 1-2 lines contain "Nº de Técnicas:"
        if i + 1 < len(lines) and re.match(r"^N[ºo°]\s*de\s*T[ée]cnicas\s*:", lines[i + 1][1], re.I):
            if not noise_re.match(ln) and len(ln) <= 60:
                current_school = re.sub(r"\s+", " ", ln).strip(" .,:")
            i += 2
            continue
        if re.match(r"^N[ºo°]\s*de\s*T[ée]cnicas\s*:", ln, re.I):
            if i > 0 and not noise_re.match(lines[i - 1][1]) and len(lines[i - 1][1]) <= 60:
                current_school = re.sub(r"\s+", " ", lines[i - 1][1]).strip(" .,:")
            i += 1
            continue

        # Detect technique block: "Nivel: X" followed within 1-2 lines by "CM: Y"
        m_lvl = re.match(r"^Nivel\s*:\s*([123])\b(.*)$", ln, re.I)
        if m_lvl:
            nivel = int(m_lvl.group(1))
            cm_val = None
            j = i
            m_cm_inline = re.search(r"CM\s*:\s*(\d+)", m_lvl.group(2), re.I)
            if m_cm_inline:
                cm_val = int(m_cm_inline.group(1))
                j = i + 1
            elif i + 1 < len(lines):
                m_cm_next = re.match(r"^CM\s*:\s*(\d+)\b", lines[i + 1][1], re.I)
                if m_cm_next:
                    cm_val = int(m_cm_next.group(1))
                    j = i + 2

            if cm_val is not None:
                # Look backwards 1-2 lines for technique name
                name = ""
                if i > 0:
                    prev = lines[i - 1][1].strip()
                    if (
                        not noise_re.match(prev)
                        and not prev.endswith(".")
                        and 2 <= len(prev) <= 75
                        and "Nivel:" not in prev
                    ):
                        name = prev
                    elif i > 1:
                        prev2 = lines[i - 2][1].strip()
                        if (
                            not noise_re.match(prev2)
                            and not prev2.endswith(".")
                            and 2 <= len(prev2) <= 75
                        ):
                            name = f"{prev2} {prev}".strip() if len(prev) < 28 and not prev.endswith(".") else prev2
                if not name:
                    name = pending_name or f"Técnica {len(techs)+1}"

                # Collect body until next technique / school
                body_lines: list[str] = []
                tipo = ""
                ki_info = ""
                efectos = ""
                desventajas = ""
                k = j
                while k < len(lines):
                    _, bl = lines[k]
                    if re.match(r"^Nivel\s*:\s*[123]\b", bl, re.I):
                        # Remove trailing name of next technique from body_lines
                        if body_lines and not body_lines[-1].endswith(".") and len(body_lines[-1]) <= 70:
                            if not re.match(r"^(Tipo:|Efectos?:|Desventajas?:|Coste|Requisitos)", body_lines[-1], re.I):
                                pending_name = body_lines.pop()
                        break
                    if re.match(r"^N[ºo°]\s*de\s*T[ée]cnicas\s*:", bl, re.I):
                        if body_lines and len(body_lines[-1]) <= 60 and not body_lines[-1].endswith("."):
                            body_lines.pop()
                        break
                    if re.match(r"^CM\s*total\s*:", bl, re.I):
                        break
                    if re.match(r"^A continuación hay un listado de nuevas armas", bl, re.I):
                        break
                    if re.match(r"^Capítulo\s+\d", bl, re.I):
                        break
                    body_lines.append(bl)
                    k += 1

                full_body = " ".join(body_lines)
                full_body = re.sub(r"-\s+", "", full_body)
                full_body = re.sub(r"\s+", " ", full_body).strip()

                # Split out structured fields if present
                m_tipo = re.search(r"Tipo\s*:\s*([^.]+?)\.(?:\s|$)", full_body, re.I)
                if m_tipo:
                    tipo = m_tipo.group(1).strip()
                m_ki = re.search(r"Efectos?\s*:\s*(.*?)(?:Desventajas?\s*:|Requisitos?\s*:|$)", full_body, re.I)
                if m_ki:
                    efectos = m_ki.group(1).strip()
                    m_cost = re.search(r"Coste\s*en\s*Ki\s*:\s*([^.;]+)", efectos, re.I)
                    if m_cost:
                        ki_info = m_cost.group(1).strip()
                m_des = re.search(r"Desventajas?\s*:\s*(.*?)(?:Requisitos?\s*:|Tipo\s*:|$)", full_body, re.I)
                if m_des:
                    desventajas = m_des.group(1).strip()

                # Clean flavor description (before "Efectos:" or "Tipo:")
                desc_part = re.split(r"\b(?:Efectos?\s*:|Desventajas?\s*:|Tipo\s*:)", full_body, maxsplit=1)[0].strip()
                if not desc_part:
                    desc_part = full_body[:400]

                # Estimate numeric Ki cost from text if possible (fallback = 0 for UI display)
                ki_num = None
                m_kn = re.search(r"(?:AGI|CON|DES|FUE|POD|VOL)\s*(\d+)", full_body)
                if not ki_num:
                    m_tot_ki = re.findall(r"(?:AGI|CON|DES|FUE|POD|VOL)\s*:?\s*(\d+)", full_body)
                    if m_tot_ki:
                        ki_num = sum(int(x) for x in m_tot_ki)
                if not ki_num:
                    m_ck = re.search(r"(\d+)\s*(?:puntos?\s*de\s*)?Ki\b", full_body, re.I)
                    if m_ck:
                        ki_num = int(m_ck.group(1))

                clean_name = name.strip(" .,:•")
                if clean_name and not re.match(r"^(Ilustrado por|Tipo:|CM)", clean_name, re.I):
                    tech_id = re.sub(r"[^a-z0-9]+", "_", f"{current_school}_{clean_name}".lower()).strip("_")
                    techs.append(
                        {
                            "id": f"{tech_id}_{pg}_{len(techs)}",
                            "escuela": current_school,
                            "nombre": clean_name,
                            "nivel": nivel,
                            "cm": cm_val,
                            "kiEstimado": ki_num,
                            "tipo": tipo,
                            "descripcion": desc_part,
                            "efectosTexto": efectos,
                            "desventajasTexto": desventajas,
                            "kiTexto": ki_info,
                            "fuentePdf": fuente,
                            "paginaPdf": pg,
                        }
                    )
                pending_name = ""
                i = k
                continue

        i += 1
    return techs


def main() -> None:
    dom_lines: list[tuple[int, str]] = []
    doc = pymupdf.open(DOMINUS_PDF)
    for p_idx in range(111, 133):  # pp. 112..133
        for ln in page_text_columns(doc[p_idx]):
            dom_lines.append((p_idx + 1, ln))
    doc.close()

    core_lines: list[tuple[int, str]] = []
    doc2 = pymupdf.open(CORE_PDF)
    for p_idx in range(114, 116):  # pp. 115..116 (Ignis)
        for ln in page_text_columns(doc2[p_idx]):
            core_lines.append((p_idx + 1, ln))
    doc2.close()

    dom_techs = parse_lines(dom_lines, DOMINUS_PDF.name)
    core_techs = parse_lines(core_lines, CORE_PDF.name)
    all_techs = core_techs + dom_techs

    # Fix school names verified directly against Dominus Exxet pp. 120-132
    SCHOOL_FIX_BY_NAME = {
        "Onibi, Fuego Fantasmal": "Clanes Karasuma (Onibi)",
        "Kawarimi, Intercambio": "Clanes Karasuma (Onibi)",
        "Genmai, Danza de las Ilusiones": "Clanes Karasuma (Onibi)",
        "Maboroshi, El Sueño": "Clanes Karasuma (Onibi)",
        "Mundo de las Ilusiones": "Clanes Karasuma (Onibi)",
        "Gunslinger": "Gunhell",
        "Barrel Shot": "Gunhell",
        "Bounce Shot": "Gunhell",
        "Bullet Time": "Gunhell",
        "Perfect Shot": "Gunhell",
        "Sniper Shot": "Gunhell",
        "Storm Waltz": "Gunhell",
        "Bhakti": "Chakras (Bhakti)",
        "Ajna": "Chakras (Bhakti)",
        "Anahata": "Chakras (Bhakti)",
        "Manipura": "Chakras (Bhakti)",
        "Muladhara": "Chakras (Bhakti)",
        "Nirvana": "Chakras (Bhakti)",
        "Ryukanzan": "La Vía de Meizo",
        "Shoryuzan": "La Vía de Meizo",
        "Fukuryuzan": "La Vía de Meizo",
        "Gozuryuzan": "La Vía de Meizo",
        "Douryuzan": "La Vía de Meizo",
        "Kouryuu": "La Vía de Meizo",
        "Tornado": "Maestro de Catástrofes",
        "Seísmo": "Maestro de Catástrofes",
        "Tsunami": "Maestro de Catástrofes",
        "Maelstrom": "Maestro de Catástrofes",
        "Erupción Volcánica": "Maestro de Catástrofes",
        "Impacto Astronómico": "Maestro de Catástrofes",
        "Sirius, Luz Negra": "Thanathos",
        "Jocasta, Filo de Sombras": "Thanathos",
        "Selune, Sombra de la Luna": "Thanathos",
        "Lycorys, Sumir en la Oscuridad": "Thanathos",
        "Lycorys Korene, Sumir en la Oscuridad": "Thanathos",
        "Fénix Oscuro": "Thanathos",
        "Protocolo Defensivo DT-01: Pantalla": "Protocolos de Sólomon",
        "Protocolo Reactivo AC-01: Exaltación": "Protocolos de Sólomon",
        "Protocolo Ofensivo AT-01: Filo de Sólomon": "Protocolos de Sólomon",
        "Pantalla Existencial Mayor": "Protocolos de Sólomon",
        "Ojos de Sólomon": "Protocolos de Sólomon",
        "Protocolo Ofensivo AT-02: Mecanus": "Protocolos de Sólomon",
        "Protocolo Ofensivo RX-02: Pandora": "Protocolos de Sólomon",
        "Protocolo Defensivo Final DT-03: Guardián": "Protocolos de Sólomon",
        "Protocolo Ofensivo Final AT-03: Apocalipsis": "Protocolos de Sólomon",
        "Frostlinder": "Frostkolier",
        "Frostvalar": "Frostkolier",
        "Kolinger": "Frostkolier",
        "Arnbjorg": "Frostkolier",
        "Gunnhildur": "Frostkolier",
    }
    for t in all_techs:
        if t["nombre"] in SCHOOL_FIX_BY_NAME:
            t["escuela"] = SCHOOL_FIX_BY_NAME[t["nombre"]]

    # Core Exxet p. 115: Ignis & El Dragón (verbatim from PDF dump)
    core_presets = [
        {"id": "ignis_feuer", "escuela": "Ignis (Core Exxet)", "nombre": "Feuer", "nivel": 1, "cm": 20, "kiEstimado": 9, "tipo": "Acción (Mantenida)", "descripcion": "Rodea el arma con un aura de fuego: +25 al daño base y ataca en la TA de Calor como crítico primario. Mantenida (1 VOL, 1 POD/asalto).", "efectosTexto": "+25 al daño, Ataque elemental: Calor, Técnica mantenida.", "desventajasTexto": "Atadura elemental (Fuego).", "kiTexto": "VOL 5 (Mant 1), POD 1, FUE 3 (Mant 1)", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "ignis_le_feu", "escuela": "Ignis (Core Exxet)", "nombre": "Le Feu", "nivel": 1, "cm": 20, "kiEstimado": 12, "tipo": "Acción (Ataque)", "descripcion": "Desencadena una bola de fuego hasta 20 m. Daño base: doble de presencia + bono de Poder.", "efectosTexto": "+40 al ataque, Ataque a distancia: 20 metros.", "desventajasTexto": "Atadura elemental (Fuego).", "kiTexto": "VOL 5, DES 3, POD 3, FUE 1", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "ignis_horecka", "escuela": "Ignis (Core Exxet)", "nombre": "Horecka", "nivel": 2, "cm": 40, "kiEstimado": 24, "tipo": "Acción (Ataque)", "descripcion": "Explosión de fuego en área de 50 m que dobla el daño base del arma. Requiere mantener activo Feuer.", "efectosTexto": "x2 al daño, Ataque en área: 50 metros de radio.", "desventajasTexto": "Requiere mantener activo Feuer. Atadura elemental (Fuego).", "kiTexto": "VOL 10, DES 6, POD 6, FUE 2", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "ignis_vatra", "escuela": "Ignis (Core Exxet)", "nombre": "Vatra", "nivel": 2, "cm": 40, "kiEstimado": 27, "tipo": "Acción (Ataque)", "descripcion": "Embestida envuelta en llamas que incrementa daño, habilidad y crítico. Requiere mantener activo Feuer.", "efectosTexto": "+75 al ataque, +75 al daño, +40 al crítico.", "desventajasTexto": "Requiere mantener activo Feuer. Atadura elemental (Fuego).", "kiTexto": "VOL 11, DES 6, POD 6, FUE 1, CON 3", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "ignis_eld", "escuela": "Ignis (Core Exxet)", "nombre": "Eld", "nivel": 3, "cm": 60, "kiEstimado": 39, "tipo": "Acción (Ataque)", "descripcion": "Sacrifica energía vital para añadir el doble de los PV gastados al daño base. Requiere mantener activo Feuer.", "efectosTexto": "+150 al ataque, Sacrificio vital doble.", "desventajasTexto": "Requiere mantener activo Feuer. Atadura elemental (Fuego).", "kiTexto": "VOL 19, DES 10, FUE 10", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "dragon_escamas", "escuela": "El Dragón (Core Exxet)", "nombre": "Las escamas", "nivel": 1, "cm": 20, "kiEstimado": 7, "tipo": "Asalto (Defensa)", "descripcion": "Permite defenderse de hasta siete ataques sin penalizador por defensas adicionales.", "efectosTexto": "+6 defensas adicionales.", "desventajasTexto": "", "kiTexto": "DES 3, CON 3, AGI 1", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "dragon_garras", "escuela": "El Dragón (Core Exxet)", "nombre": "Las garras", "nivel": 1, "cm": 30, "kiEstimado": 14, "tipo": "Acción (Ataque)", "descripcion": "Realiza dos ataques con +40 al daño base en ambos.", "efectosTexto": "+1 ataque adicional, +40 al daño.", "desventajasTexto": "", "kiTexto": "DES 4, CON 4, AGI 4, FUE 2", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "dragon_colmillo", "escuela": "El Dragón (Core Exxet)", "nombre": "El colmillo", "nivel": 2, "cm": 45, "kiEstimado": 22, "tipo": "Acción (Ataque)", "descripcion": "Disminuye en 6 puntos la TA defensora, aumenta el ataque y reduce penalizadores a golpes apuntados.", "efectosTexto": "-6 a la TA defensora, -50 a los golpes apuntados, +50 a la habilidad de ataque.", "desventajasTexto": "", "kiTexto": "DES 5, CON 8, AGI 6, FUE 3", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "dragon_cola", "escuela": "El Dragón (Core Exxet)", "nombre": "La cola", "nivel": 2, "cm": 55, "kiEstimado": 22, "tipo": "Acción (Ataque)", "descripcion": "Potente ataque en área de 25 m de radio con Proyección de Fuerza 16.", "efectosTexto": "+40 a la habilidad de ataque, Ataque en área: 25 metros de radio, Proyección de Fuerza 16.", "desventajasTexto": "", "kiTexto": "DES 6, CON 8, AGI 6, FUE 2", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
        {"id": "dragon_aliento", "escuela": "El Dragón (Core Exxet)", "nombre": "El aliento del Dragón", "nivel": 3, "cm": 80, "kiEstimado": 51, "tipo": "Acción (Ataque)", "descripcion": "Descarga de pura energía hasta 1 km que estalla en 100 m de radio. Daño base: (2×Presencia + bono POD)×2.", "efectosTexto": "Ataque a distancia: un kilómetro, Ataque en área: 100 metros de radio, Capaz de dañar energía, x2 al daño.", "desventajasTexto": "Predeterminación.", "kiTexto": "DES 10, CON 10, AGI 10, POD 6, FUE 15", "fuentePdf": CORE_PDF.name, "paginaPdf": 115},
    ]
    all_techs = core_presets + all_techs

    # Extract structured per-characteristic Ki costs (AGI/CON/DES/FUE/POD/VOL + Mant./Sost.)
    stat_re = re.compile(
        r"\b(AGI|CON|DES|FUE|POD|VOL)\s*:?\s*(\d+)(?:\s*\(\s*(?:Mant|Sost)\.?\s*(\d+)\s*\))?",
        re.I,
    )
    tail_block_re = re.compile(
        r"(?:\s*\b(?:AGI|CON|DES|FUE|POD|VOL)\s*:?\s*\d+(?:\s*\(\s*(?:Mant|Sost)\.?\s*\d+\s*\))?[,;\s]*)+\s*$",
        re.I,
    )
    STATS_ORDER = ["AGI", "CON", "DES", "FUE", "POD", "VOL"]
    for t in all_techs:
        source_str = t.get("kiTexto") or ""
        if not source_str:
            m_tail = tail_block_re.search(t.get("descripcion") or "")
            if m_tail:
                source_str = m_tail.group(0).strip()
                t["descripcion"] = (t["descripcion"][: m_tail.start()]).strip()
            else:
                source_str = t.get("descripcion") or ""
        ki_map: dict[str, int] = {}
        mant_map: dict[str, int] = {}
        for stat, val_s, mant_s in stat_re.findall(source_str):
            sk = stat.upper()
            ki_map[sk] = int(val_s)
            if mant_s:
                mant_map[sk] = int(mant_s)
        t["kiPorStat"] = {k: ki_map[k] for k in STATS_ORDER if k in ki_map}
        t["kiMantPorStat"] = {k: mant_map[k] for k in STATS_ORDER if k in mant_map}
        if t["kiPorStat"]:
            t["kiEstimado"] = sum(t["kiPorStat"].values())
            parts = []
            for k in STATS_ORDER:
                if k in t["kiPorStat"]:
                    m_part = f" (Mant. {t['kiMantPorStat'][k]})" if k in t["kiMantPorStat"] else ""
                    parts.append(f"{k} {t['kiPorStat'][k]}{m_part}")
            t["kiTexto"] = ", ".join(parts)

    payload = {
        "total": len(all_techs),
        "escuelas": sorted(set(t["escuela"] for t in all_techs)),
        "tecnicas": all_techs,
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    with_stats = sum(1 for t in all_techs if t.get("kiPorStat"))
    with_mant = sum(1 for t in all_techs if t.get("kiMantPorStat"))
    print(f"EXTRACTED {len(all_techs)} techniques | kiPorStat={with_stats}/{len(all_techs)} | kiMantPorStat={with_mant}")
    for t in all_techs[:3] + all_techs[10:18]:
        print(f"  [{t['escuela']}] {t['nombre']} (Nv {t['nivel']}, {t['cm']} CM) -> {t['kiTexto']} (Total={t['kiEstimado']})")


if __name__ == "__main__":
    main()
