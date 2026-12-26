# -*- coding: utf-8 -*-
"""
Genera src/data/bestiary/seres_extra.json con las 43 criaturas adicionales
de Anima Beyond Fantasy - Bestiario.pdf (pp. 181-233) que no estaban en
Core Exxet Cap. 27, Los que Caminaron con Nosotros Cap. 1 ni Complemento Web Vol. 1.

Solo datos mecánicos (sin lore literario ni ilustraciones).
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "data" / "bestiary" / "seres_extra.json"


def slugify(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def sk(nombre: str, valor: int, nota: str = "", orig: str = "") -> dict[str, Any]:
    return {"nombre": nombre, "nombreOriginal": orig or nombre, "valor": valor, "nota": nota}


def make(
    nombre: str,
    pagina: int,
    nivel: int,
    categoria: str,
    tipo_criatura: str,
    gnosis: int,
    clase_texto: str,
    pv: int,
    pv_texto: str,
    stats: tuple[int | None, ...],  # (AGI, CON, DES, FUE, INT, PER, POD, VOL)
    res: tuple[int, int, int, int, int],  # (RF, RE, RV, RM, RP)
    turno: int | None,
    turno_texto: str,
    ha: int | None,
    ha_texto: str,
    hd: int | None,
    hd_tipo: str,
    hd_texto: str,
    dano_texto: str,
    ta_texto: str,
    esenciales: list[str],
    poderes: list[str],
    tamano: str,
    regen: str,
    mov: str,
    cansancio: str,
    secundarias: list[dict[str, Any]],
    *,
    subtitulo: str = "",
    especial: str = "",
    magia: dict[str, Any] | None = None,
    psiquicos: dict[str, Any] | None = None,
    ki: dict[str, Any] | None = None,
    nota_extra: str = "",
) -> dict[str, Any]:
    stat_keys = ["AGI", "CON", "DES", "FUE", "INT", "PER", "POD", "VOL"]
    stats_d = {k: v for k, v in zip(stat_keys, stats)}
    res_d = {"RF": res[0], "RE": res[1], "RV": res[2], "RM": res[3], "RP": res[4]}
    es_acum = bool(re.search(r"acumulaci[oó]n", f"{pv_texto} {hd_texto}", re.I))

    notas: list[str] = []
    missing = [k for k in stat_keys if stats_d[k] is None]
    if missing:
        notas.append(f"Sin atributo ({', '.join(missing)}: '-') en el bloque base; se exporta como 0.")
    if re.search(r"acumulaci[oó]n", pv_texto, re.I):
        notas.append(f"PV con Acumulación de daño ({pv_texto}).")
    if gnosis >= 20:
        notas.append(f"Gnosis {gnosis} (ser sobrenatural / Creación de Seres).")
    if nota_extra:
        notas.append(nota_extra)

    return {
        "id": f"ext-ser-{slugify(nombre)}",
        "nombre": nombre,
        "subtitulo": subtitulo,
        "seccion": "seres_extra",
        "subseccion": tipo_criatura,
        "fuente": "Bestiario",
        "pagina": pagina,
        "nivel": nivel,
        "categoria": categoria,
        "categoriaOriginal": categoria,
        "tipoCriatura": tipo_criatura,
        "gnosis": gnosis,
        "claseTexto": clase_texto,
        "pv": pv,
        "pvTexto": pv_texto,
        "acumulacionDano": es_acum,
        "stats": stats_d,
        "resistencias": res_d,
        "turno": turno,
        "turnoTexto": turno_texto,
        "ha": ha,
        "haTexto": ha_texto,
        "hd": hd,
        "hdTipo": hd_tipo,
        "hdTexto": hd_texto,
        "armasTexto": "",
        "danoTexto": dano_texto,
        "taTexto": ta_texto,
        "magia": magia,
        "psiquicos": psiquicos,
        "ki": ki,
        "habilidadesEsenciales": esenciales,
        "poderes": poderes,
        "especial": especial,
        "tamanoTexto": tamano,
        "regeneracionTexto": regen,
        "movimientoTexto": mov,
        "cansancioTexto": cansancio,
        "habilidadesSecundarias": secundarias,
        "notaMecanica": " ".join(notas),
        "formatoOrigen": "completo",
    }


def mag(act: int | None, zeon: int | None, pm: int | None, nv: str, pm_txt: str = "", conv: dict[str, int] | None = None, act_txt: str = "") -> dict[str, Any]:
    return {
        "act": act,
        "actTexto": act_txt or (str(act) if act is not None else ""),
        "zeon": zeon,
        "proyeccionMagica": pm,
        "proyeccionMagicaTexto": pm_txt or (str(pm) if pm is not None else ""),
        "nivelMagiaTexto": nv,
        "convocatoria": conv or {},
    }


def psi(pot: str, cv: str, disc: str, innatos: str, pp: int | None, pp_txt: str = "") -> dict[str, Any]:
    return {
        "potencialTexto": pot,
        "cvLibresTexto": cv,
        "disciplinasTexto": disc,
        "innatosTexto": innatos,
        "proyeccionPsiquica": pp,
        "proyeccionPsiquicaTexto": pp_txt or (str(pp) if pp is not None else ""),
    }


def ki_b(ki_t: str, acum_t: str = "", hab_t: str = "", tec_t: str = "") -> dict[str, Any]:
    return {"kiTexto": ki_t, "acumulacionesTexto": acum_t, "habilidadesTexto": hab_t, "tecnicasTexto": tec_t}


ENTRIES: list[dict[str, Any]] = [
    # 1. Marioneta de los Recuerdos (p.181)
    make(
        "Marioneta de los Recuerdos", 181, 3, "Guerrero", "Entre mundos", 15, "Entre Mundos, Creación 15",
        140, "140", (8, 7, 10, 7, 5, 7, 4, 5), (45, 45, 45, 40, 40),
        80, "80 Natural, 60 Espada Larga, 50 Arco Corto",
        110, "110 Espada Larga o Arco Corto", 110, "HP", "110 Espada Larga o Arco Corto",
        "55 Espada Larga (FIL), 40 Flecha Eléctrica (ELE)", "3 Natural",
        ["Exención Física", "Ambidiestría", "Inmunidad Psicológica", "Inmune al dolor"],
        ["Flecha Eléctrica", "Cuerpo de Metal", "Cuerpo Construido (Regeneración Cero)"],
        "13 Medio", "0", "8", "Incansable",
        [sk("Acrobacias", 40), sk("Trepar", 60), sk("Saltar", 50), sk("P. Fuerza", 70, "", "Proeza de Fuerza"),
         sk("Advertir", 40), sk("Buscar", 30), sk("Rastrear", 30), sk("T. Manos", 20, "", "Truco de Manos")],
        subtitulo="Marioneta",
    ),
    # 2. Marioneta de Fuego (p.182)
    make(
        "Marioneta de Fuego", 182, 2, "Guerrero Acróbata", "Entre mundos", 10, "Entre Mundos, Creación 10",
        425, "425 Acumulación", (10, 4, 5, 10, 4, 5, 4, 4), (55, 55, 55, 110, 60),
        75, "75 Natural / 45 Explosión",
        80, "80 Patadas, 220 Explosión", None, "Acumulación", "Acumulación",
        "25 Patadas (CON), 150 Explosión (CAL)", "7 Física, 3 Ene",
        ["Exención Física", "Inmune al Dolor"],
        ["Cuerpo Construido", "Explosión", "Velocidad Mejorada", "Armadura 4"],
        "14 Medio", "0", "11", "Incansable",
        [sk("Atletismo", 130), sk("Advertir", 60), sk("Buscar", 45)],
        subtitulo="Marioneta Explosiva",
    ),
    # 3. Guardián de los Recuerdos (p.183)
    make(
        "Guardián de los Recuerdos", 183, 5, "Guerrero", "Entre mundos", 15, "Entre Mundos, Creación 15",
        225, "225", (9, 11, 10, 11, 5, 7, 5, 5), (70, 70, 70, 50, 50),
        90, "90 Natural, 70 Espada Larga",
        140, "140 Espada Larga, 140 Rayo de Energía", 140, "HP", "140 Espada Larga, 140 Rayo de Energía",
        "70 Espada Larga (FIL), 60 Rayo de Energía (ELE)", "3 Natural",
        ["Exención Física", "Ambidiestría", "Inmunidad Psicológica", "Inmunidad al Dolor"],
        ["Rayo de Energía", "Cuerpo de Metal", "Cuerpo Construido (Regeneración Cero)"],
        "22 Medio", "0", "9", "Incansable",
        [sk("Acrobacias", 50), sk("Atletismo", 30), sk("Trepar", 40), sk("Saltar", 110),
         sk("P. Fuerza", 140, "", "Proeza de Fuerza"), sk("Advertir", 100), sk("Buscar", 80),
         sk("Rastrear", 30), sk("T. Manos", 30, "", "Truco de Manos"), sk("Liderazgo", 40)],
        subtitulo="Gólem Guardián",
    ),
    # 4. Sello Defensor (p.184)
    make(
        "Sello Defensor", 184, 2, "Explorador", "Entre mundos", 15, "Entre Mundos 15",
        555, "555 Acumulación", (5, 4, 8, 4, 3, 10, 8, 5), (30, 30, 30, 45, 35),
        55, "55 Natural",
        100, "100 Rayo de Energía", None, "Acumulación", "Acumulación",
        "40 Rayo de Energía (ENE)", "3 Natural",
        ["Exención Física"],
        ["Vigilantes", "Rayo de Energía", "Daña Energía"],
        "9 Medio", "1", "0", "Incansable",
        [sk("Advertir", 110), sk("Buscar", 110), sk("V. Mágica", 70, "", "Valoración Mágica")],
        subtitulo="Entidad Rúnica",
    ),
    # 5. Ophanim (p.186)
    make(
        "Ophanim", 186, 5, "Sombra", "Entre mundos", 0, "Entre Mundos EX",
        120, "120", (12, 7, 8, 8, 5, 9, None, None), (0, 0, 0, 0, 0),
        120, "120 Natural",
        170, "170 Garras, 160 Eco de Vacío, 190 Carga", 150, "HE", "150 Esquiva",
        "50 Garras (PEN), 60 Eco de Vacío (ENE), 60 Carga (PEN)", "Ninguna",
        ["Exención Física", "Inmunidad Psicológica"],
        ["Arma Natural", "Movimiento no Natural (Vuelo Místico 10)", "Carga Antinatural", "Eco de Vacío (50 m, Daño 60, 1 turno prep.)", "Forma Antinatural (Regeneración 0)"],
        "15 Medio", "0", "12/10", "Incansable",
        [sk("Advertir", 145), sk("Buscar", 125), sk("Sigilo", 145)],
        subtitulo="Noth Menor",
        nota_extra="Resistencias RF/RE/RV/RM/RP '-' (inmune/exento) en el bloque base; se exportan como 0.",
    ),
    # 6. Noth Principado (p.187)
    make(
        "Noth Principado", 187, 10, "Guerrero Acróbata", "Entre mundos", 0, "Entre Mundos EX",
        245, "245", (13, 12, 12, 12, 5, 7, None, None), (0, 0, 0, 0, 0),
        185, "185 Natural",
        260, "260 Desgarrar la Realidad", 260, "HP", "260 Desgarrar la Realidad",
        "100 Desgarrar la Realidad (FIL)", "Ninguna",
        ["Exención Física", "Inmunidad Psicológica"],
        ["Desgarrar la Realidad (Daño Existencial, +20 Rotura, -5 TA, +40 Daño)", "Visión Gnóstica", "Ver lo Sobrenatural", "Vórtice (250 m, 1 turno prep.)", "Recuperación Antinatural"],
        "22 Medio", "0", "13", "Incansable",
        [sk("Acrobacias", 180), sk("Trepar", 180), sk("Saltar", 185), sk("P. Fuerza", 120, "", "Proeza de Fuerza"),
         sk("Advertir", 115), sk("Buscar", 105)],
        subtitulo="Entidad Noth",
        nota_extra="Resistencias RF/RE/RV/RM/RP '-' en el bloque base; se exportan como 0.",
    ),
    # 7. Noth Potestas (p.187)
    make(
        "Noth Potestas", 187, 14, "Guerrero Acróbata", "Entre mundos", 0, "Entre Mundos, Especial",
        275, "275", (14, 14, 14, 14, 8, 11, None, None), (70, 70, 70, 50, 50),
        210, "210 Natural",
        310, "310 Ladrón de Existencia + 300", 310, "HE", "310 Esquiva",
        "100 Segador Existencial (FIL)", "Ninguna",
        ["Exención Física", "Inmunidad Psicológica"],
        ["Ladrón de Existencia", "Daño Existencial", "Distorsión Espacial", "Escudo Existencial"],
        "20 Medio", "3", "14", "Incansable",
        [sk("Acrobacias", 240), sk("Trepar", 180), sk("Saltar", 150), sk("P. Fuerza", 200, "", "Proeza de Fuerza"),
         sk("Advertir", 200), sk("Buscar", 150)],
        subtitulo="Exousia",
    ),
    # 8. Guardián del Nexo (p.189)
    make(
        "Guardián del Nexo", 189, 10, "Guerrero", "Entre mundos", 30, "Entre Mundos, Creación 30",
        270, "270", (6, 9, 9, 9, 7, 8, 10, 8), (85, 85, 85, 90, 85),
        105, "105 Natural, 60 Espada Larga y Escudo Medio",
        200, "200 Espada Larga y Escudo Medio +10, 190 Exterminador, 200 Explosión",
        200, "HP", "200 Espada Larga +10, 220 Escudo Medio +10",
        "75 Espada Larga (FIL), 50 Escudo Medio (CON), 80 Exterminador (CAL), 120 Explosión (CAL)", "5 Natural",
        ["Exención Física", "Inmunidad Psicológica"],
        ["Inmunidad", "Bendecir", "Doble", "Exterminador (80 Daño)", "Explosión (25 m, 120 Daño)", "Daño Destructivo", "Inmunidad a Convocatoria"],
        "17 Medio", "2", "6", "Incansable",
        [sk("Trepar", 110), sk("Saltar", 110), sk("P. Fuerza", 110, "", "Proeza de Fuerza"),
         sk("Advertir", 120), sk("Buscar", 110), sk("V. Mágica", 110, "", "Valoración Mágica"), sk("Forja", 110)],
        subtitulo="Custodio Sobrenatural",
    ),
    # 9. Hidra Reina (p.190)
    make(
        "Hidra Reina", 190, 7, "Guerrero", "Natural", 0, "Natural",
        3210, "3.210 Acumulación", (5, 13, 8, 15, 5, 8, 8, 6), (85, 85, 85, 70, 65),
        65, "65 Natural",
        150, "150 Mordisco / Aliento Explosivo + 100 Cabezas Menores (7 ataques)",
        None, "Acumulación", "Acumulación",
        "120 Mordisco (PEN), 120 Aliento (CAL)", "6 Natural",
        ["Características Físicas Sobrehumanas", "Resistencia al Cansancio"],
        ["Arma natural", "Aliento Explosivo", "Cabezas Múltiples", "Movimiento acuático", "Respiración acuática"],
        "25 Enorme", "6", "6", "15",
        [sk("P. Fuerza", 180, "", "Proeza de Fuerza"), sk("Res. Dolor", 100, "", "Resistir el Dolor"),
         sk("Advertir", 150), sk("Buscar", 140), sk("Historia", 20), sk("Intimidar", 130)],
        subtitulo="Reina de la Progenie",
    ),
    # 10. Caballero Dorado (p.190)
    make(
        "Caballero Dorado", 190, 6, "Maestro en Armas", "Ánima", 25, "Espíritu, Elemental de Luz 25",
        2100, "2.100 Acumulación", (8, 8, 12, 9, 8, 9, 9, 8), (55, 55, 55, 110, 60),
        100, "100 Natural, 50 Espada Bastarda",
        190, "190 Espada Bastarda, 200 Orbe de Luz", None, "Acumulación", "Acumulación",
        "80/90 Espada Bastarda, 60 Orbe de Luz", "6 (Armadura Ligera)",
        ["Características Físicas Sobrehumanas"],
        ["Armadura Viviente", "Armadura Ligera (AF 6, AM 6)", "Orbes de Luz", "Ver lo Sobrenatural", "Forma Espiritual", "Daña Energía"],
        "16 Medio", "2", "8", "8",
        [sk("Atletismo", 30), sk("Montar", 40), sk("Trepar", 25), sk("Frialdad", 75),
         sk("P. Fuerza", 65, "", "Proeza de Fuerza"), sk("Res. Dolor", 90, "", "Resistir el Dolor"),
         sk("Advertir", 100), sk("Buscar", 30), sk("Intimidar", 50), sk("Liderazgo", 110), sk("Persuasión", 80)],
        subtitulo="Aluhe'nal",
    ),
    # 11. Stribog (Elemental de Hielo) (p.192)
    make(
        "Stribog (Elemental de Hielo)", 192, 5, "Hechicero", "Entre mundos", 25, "Entre Mundos, Elemental 25",
        110, "110", (6, 6, 7, 6, 11, 8, 12, 8), (55, 55, 55, 110, 60),
        65, "65 Natural",
        None, "Ninguna", None, "", "Ninguna",
        "30 Escarcha Astillada (PEN)", "5 Física, 5 Energía",
        ["Características Anímicas Sobrehumanas", "Exención Física", "Don"],
        ["Cuerpo Helado (AF 4, AM 8, Barrera de Daño 100)", "Corazón Helado (+40 RM)", "Escarcha Astillada"],
        "12 Medio", "1", "6", "6",
        [sk("Advertir", 70), sk("Buscar", 15), sk("Historia", 65), sk("Medicina", 45), sk("Memorizar", 45),
         sk("Ocultismo", 55), sk("Tasación", 75), sk("V. Mágica", 110, "", "Valoración Mágica"),
         sk("Persuasión", 75), sk("Arte", 60), sk("Forja", 85), sk("T. Manos", 10, "", "Truco de Manos")],
        subtitulo="Elemental de Hielo",
        magia=mag(60, 1410, 150, "60 Agua"),
    ),
    # 12. Elemental Básico (p.193)
    make(
        "Elemental Básico", 193, 3, "Hechicero", "Entre mundos", 20, "Entre Mundos, Elemental Oscuridad/Luz 20",
        110, "110", (6, 7, 8, 5, 10, 8, 12, 7), (45, 45, 45, 60, 45),
        65, "65 Natural",
        None, "Ninguna", None, "", "Ninguna",
        "Ninguno", "3 Energía",
        ["Exención Física", "Inmunidad Natural", "Don"],
        ["Levitación (Vuelo Místico 4)", "Inmunidad Natural", "Forma Elemental"],
        "11 Medio", "1", "4", "Incansable",
        [sk("Advertir", 50), sk("Buscar", 50), sk("Ocultismo", 60),
         sk("V. Mágica", 100, "", "Valoración Mágica"), sk("Ocultarse", 60), sk("Sigilo", 60)],
        subtitulo="Elemental de Luz / Oscuridad",
        magia=mag(60, 710, 100, "40 Luz/Oscuridad"),
    ),
    # 13. Pesadilla Viviente (p.193)
    make(
        "Pesadilla Viviente", 193, 6, "Warlock", "Entre mundos", 25, "Entre Mundos, Entre 20 y 30",
        150, "150", (8, 6, 8, 6, 11, 6, 11, 6), (60, 60, 60, 75, 60),
        90, "90 Natural",
        150, "150 Cuchillas Sombrías", 150, "HP", "150 Cuchillas Sombrías",
        "50 Cuchillas Sombrías (FRI)", "Ninguna",
        ["Exención Física"],
        ["Cuchillas Sombrías (Arma Natural)", "Daña Energía", "Aura de Miedo", "Control Ambiental", "Forma Elemental"],
        "15 Medio", "1", "10", "Incansable",
        [sk("Advertir", 75), sk("Buscar", 75), sk("Ocultismo", 125), sk("V. Mágica", 160, "", "Valoración Mágica")],
        subtitulo="Espectro de la Vigilia",
        especial="Proyección Mágica como Ataque.",
        magia=mag(30, 495, 120, "60 Oscuridad, 60 Umbral", "120 Ofensiva"),
    ),
    # 14. Lúgubres (p.194)
    make(
        "Lúgubres", 194, 2, "Asesino", "Ánima", 15, "Ánima, Elemental Oscuro 15",
        155, "155", (10, None, 8, 4, 3, 8, 8, 5), (45, 45, 45, 45, 40),
        75, "75 Natural",
        110, "110 Sentencia de muerte", 100, "HE", "100 Esquiva",
        "Ninguno", "Ninguna",
        ["Tamaño no Natural"],
        ["Vuelo Místico 8", "Sentencia de muerte", "Visión Nocturna Completa"],
        "12 Medio", "3", "8", "Incansable",
        [sk("Advertir", 60), sk("Buscar", 60), sk("Intimidar", 40), sk("Ocultarse", 60), sk("Sigilo", 65)],
        subtitulo="Espectro de Oscuridad",
    ),
    # 15. Marioneta de Nascal (p.195)
    make(
        "Marioneta de Nascal", 195, 2, "Guerrero", "Entre mundos", 15, "Entre Mundos, Creación 15",
        1125, "1.125 Acumulación", (5, 7, 5, 5, 2, 6, 6, 5), (40, 40, 40, 35, 35),
        55, "55 Natural",
        80, "80 Extremidades de Madera", None, "Acumulación", "Acumulación",
        "30 Extremidades de Madera (CON)", "3 Natural",
        ["Exención Física", "Inmunidad al Dolor"],
        ["Extremidades de Madera (Arma Natural Limitada)", "Cuerpo Construido (Regeneración Cero)"],
        "12 Medio", "0", "5", "Incansable",
        [sk("Advertir", 60), sk("Buscar", 50), sk("Arte", 25), sk("Baile", 20), sk("Música", 25)],
        subtitulo="Marioneta Viviente",
    ),
    # 16. Marioneta de Ghestal (p.196)
    make(
        "Marioneta de Ghestal", 196, 4, "Guerrero", "Entre mundos", 15, "Entre Mundos, Creación 15",
        1720, "1.720 Acumulación", (5, 7, 5, 5, 5, 6, 6, 5), (40, 40, 40, 35, 35),
        55, "55 Natural",
        110, "110 Extremidades de Madera, 110 Lanzallamas", None, "Acumulación", "Acumulación",
        "30/40 Extremidades de Madera (CON/CAL), 40 Lanzallamas (CAL)", "3 Natural",
        ["Exención Física", "Inmune al Dolor"],
        ["Extremidades de Madera (Arma Natural Limitada)", "Lanzallamas", "Calor Infernal", "Inmune a un Elemento (Fuego)", "Cuerpo Construido (Regeneración Cero)"],
        "12 Medio", "0", "5", "Incansable",
        [sk("Advertir", 85), sk("Buscar", 75)],
        subtitulo="Títere de Fuego",
    ),
    # 17. Prototipo de Nascal (p.196 — detectado visualmente)
    make(
        "Prototipo de Nascal", 196, 7, "Guerrero Acróbata", "Entre mundos", 25, "Entre Mundos, Creación 25",
        110, "110", (9, 9, 12, 5, 5, 9, 10, 4), (55, 55, 55, 110, 60),
        140, "140 Natural",
        205, "205 Arco Voltaico", 195, "HE", "195 Esquiva, 220 Campo Magnético (Especial)",
        "80 Arco Voltaico (ELE)", "6 Física, 4 Energía",
        ["Características Físicas Sobrehumanas", "Exención Física"],
        ["Arco Voltaico (Arma Natural, Alcance Extendido, +40 Daño, Eléctrico, Daña Energía)", "Campo Magnético", "Levitación (Vuelo Místico 4)", "Cuerpo de Metal (AF 6, AM 4, Regeneración Cero)"],
        "14 Medio", "0", "9", "Incansable",
        [sk("Acrobacias", 100), sk("Trepar", 30), sk("Saltar", 150), sk("Advertir", 100), sk("Buscar", 90),
         sk("Ciencia", 80), sk("Memorizar", 80), sk("Navegación", 80), sk("Cerrajería", 50), sk("Forja", 100),
         sk("T. Manos", 130, "", "Truco de Manos")],
        subtitulo="Constructo Experimental",
    ),
    # 18. Tótem Guardián (p.198)
    make(
        "Tótem Guardián", 198, 5, "Explorador", "Entre mundos", 25, "Entre Mundos 25",
        1410, "1.410 Acumulación", (5, 12, 8, 12, 6, 10, 6, 5), (40, 40, 40, 35, 35),
        65, "65 Natural",
        160, "160 Rayo del Caos", None, "Acumulación", "Acumulación",
        "100 Rayo del Caos (ENE)", "4 Natural",
        ["Exención Física"],
        ["Rayo Físico (Buscador / Ráfaga / Explosión)", "Daña Energía", "Vuelo Místico 2"],
        "25 Grande", "5", "2", "Incansable",
        [sk("Advertir", 180), sk("Buscar", 180)],
        subtitulo="Espíritu Protector",
    ),
    # 19. Dron Menor (p.199)
    make(
        "Dron Menor", 199, 2, "Guerrero Acróbata", "Entre mundos", 15, "Entre Mundos, Creación 15",
        60, "60", (10, 3, 6, 3, 4, 6, 5, 5), (30, 30, 30, 45, 35),
        90, "90 Natural",
        90, "90 Armas Físicas", 90, "HE", "90 Esquiva",
        "30 Armas Físicas (PEN)", "Ninguna",
        ["Exención Física"],
        ["Arma Natural", "Movimiento Libre", "Cuerpo de Metal"],
        "6 Pequeño", "0", "6", "Incansable",
        [sk("Advertir", 75), sk("Buscar", 80), sk("V. Mágica", 20, "", "Valoración Mágica"),
         sk("Sigilo", 40), sk("Ocultarse", 30)],
        subtitulo="Dron de Combate",
    ),
    # 20. Dron Mayor (p.199)
    make(
        "Dron Mayor", 199, 4, "Guerrero Acróbata", "Entre mundos", 15, "Entre Mundos, Creación 15",
        150, "150", (11, 8, 8, 8, 6, 8, 6, 5), (30, 30, 30, 45, 35),
        110, "110 Natural",
        130, "130 Armas Físicas, 170 Sistema Láser", 120, "HE", "120 Esquiva",
        "50 Armas Físicas (PEN), 100 Sistema Láser (CAL)", "Exoesqueleto (6 Física, 4 Energía)",
        ["Exención Física"],
        ["Arma Natural", "Sistema Láser", "Sistema de Comando", "Exoesqueleto (AF 6, AM 4, Barrera de Daño 100)", "Cuerpo de Metal", "Punto Vulnerable"],
        "16 Medio", "0", "11", "Incansable",
        [sk("Advertir", 85), sk("Buscar", 80), sk("V. Mágica", 60, "", "Valoración Mágica"),
         sk("Sigilo", 40), sk("Ocultarse", 20), sk("Rastrear", 20), sk("Liderazgo", 50), sk("Trepar", 80)],
        subtitulo="Dron de Combate",
    ),
    # 21. Procasian Menor (p.200)
    make(
        "Procasian Menor", 200, 7, "Guerrero", "Entre mundos", 25, "Entre Mundos 25",
        2685, "2.685 Acumulación", (8, 11, 8, 13, 5, 6, 7, 5), (80, 80, 80, 65, 60),
        85, "85 Natural",
        195, "195 Garras, 195 Aliento", None, "Acumulación", "Acumulación",
        "85 Garras (FIL), 100 Aliento (Especial)", "6 Natural",
        ["Características Físicas Sobrehumanas", "Inmunidad Elemental Completa", "Vulnerabilidad Elemental (Doble Daño)"],
        ["Aliento", "Arma Natural", "Vulnerabilidad Extrema (Elemento Específico RM 140)"],
        "24 Grande", "4", "8", "15",
        [sk("Atletismo", 130), sk("Nadar", 90), sk("Trepar", 110), sk("Saltar", 85),
         sk("P. Fuerza", 95, "", "Proeza de Fuerza"), sk("Res. Dolor", 80, "", "Resistir el Dolor"),
         sk("Advertir", 85), sk("Buscar", 85), sk("Rastrear", 85), sk("Intimidar", 80)],
        subtitulo="Bestia de Legado",
    ),
    # 22. Procasian Mayor (Alfa) (p.200)
    make(
        "Procasian Mayor (Alfa)", 200, 9, "Guerrero", "Entre mundos", 25, "Entre Mundos 25",
        6220, "6.220 Acumulación", (8, 13, 8, 13, 5, 6, 9, 5), (95, 95, 95, 80, 70),
        85, "85 Natural",
        230, "230 Garras, 230 Aliento", None, "Acumulación", "Acumulación",
        "125 Garras (FIL), 150 Aliento (Especial)", "8 Natural",
        ["Características Físicas Sobrehumanas", "Inmunidad Elemental Completa", "Vulnerabilidad Elemental (Doble Daño)"],
        ["Aliento", "Arma Natural", "Vulnerabilidad Extrema (Elemento Específico RM 140)"],
        "26 Enorme", "6", "9", "17",
        [sk("Atletismo", 130), sk("Nadar", 110), sk("Trepar", 110), sk("Saltar", 105),
         sk("P. Fuerza", 115, "", "Proeza de Fuerza"), sk("Res. Dolor", 100, "", "Resistir el Dolor"),
         sk("Advertir", 105), sk("Buscar", 105), sk("Rastrear", 85), sk("Intimidar", 80)],
        subtitulo="Bestia de Legado",
    ),
    # 23. Dama Roja (p.201)
    make(
        "Dama Roja", 201, 9, "Hechicero", "Natural", 10, "Natural",
        140, "140", (8, 7, 9, 7, 12, 8, 13, 9), (75, 75, 75, 105, 80),
        105, "105 Natural",
        None, "Ninguna", None, "", "Ninguna",
        "Ninguno", "Gabardina Armada +10 (FIL 4 CON 4 PEN 4 CAL 5 ELE 2 FRI 3 ENE 2)",
        ["Don", "Recuperación Superior de Magia"],
        [],
        "14 Medio", "1", "8", "7",
        [sk("Montar", 80), sk("Nadar", 70), sk("Frialdad", 70), sk("Advertir", 105), sk("Buscar", 60),
         sk("Rastrear", 120), sk("Historia", 80), sk("Medicina", 30), sk("Memorizar", 50),
         sk("Navegación", 30), sk("Ocultismo", 225), sk("V. Mágica", 265, "", "Valoración Mágica"),
         sk("Estilo", 55), sk("Intimidar", 90), sk("Persuasión", 100)],
        subtitulo="Hechicera",
        magia=mag(90, 1925, 220, "Creación 40, Oscuridad 80", "220 (235 con amplificador)", act_txt="90 (100 con amplificador)"),
    ),
    # 24. Malekith, Señor de las Pesadillas (p.202)
    make(
        "Malekith, Señor de las Pesadillas", 202, 16, "Warlock", "Entre mundos", 30, "Entre Mundos 30 / 40 (en Graven)",
        350, "350", (9, 9, 13, 10, 15, 14, 15, 13), (115, 115, 115, 135, 130),
        155, "155 Natural",
        330, "330 Arma Natural / 350 Arma +20", 330, "HE", "330 Esquiva / Parada",
        "100 Arma Natural", "Ninguna (Variable con artefactos)",
        ["Características Anímicas Sobrenaturales", "Características Físicas Sobrenaturales", "Inhumanidad", "Exención Física"],
        ["Arma Natural", "Cambiaformas", "Barrera Existencial (150 daño/asalto)", "Señor del Miedo", "Inmunidad Espectral", "Aura de Terror (20 m, RM/RF 120)", "Vuelo Místico 8", "Señor de las Pesadillas"],
        "19 Medio (Var.)", "10", "11", "Incansable",
        [sk("Montar", 80), sk("Nadar", 40), sk("Estilo", 120), sk("Intimidar", 240), sk("Liderazgo", 280),
         sk("Persuasión", 200), sk("Advertir", 200), sk("Buscar", 160), sk("Historia", 200), sk("Ocultismo", 240),
         sk("V. Mágica", 240, "", "Valoración Mágica"), sk("Frialdad", 200),
         sk("P. Fuerza", 80, "", "Proeza de Fuerza"), sk("Res. Dolor", 100, "", "Resistir el Dolor")],
        subtitulo="Príncipe de los Cuervos",
        especial="Proyección Mágica como Ataque.",
        magia=mag(140, 2345, 280, "90 Oscuridad, 90 Umbral, 90 Destrucción, 90 Ilusión", "280 (300 con artefactos)", act_txt="140 (160 con artefactos)"),
    ),
    # 25. Druaga, El Caído (p.204)
    make(
        "Druaga, El Caído", 204, 14, "Maestro en Armas", "Entre mundos", 30, "Entre Mundos 30",
        480, "480", (11, 15, 13, 14, 7, 9, 12, 7), (120, 120, 120, 120, 110),
        145, "145 Natural",
        310, "310 Arma Natural", 315, "HP", "315 Arma Natural",
        "100 Arma Natural", "Natural 6",
        ["Características Físicas Divinas", "Características Anímicas Sobrenaturales", "Zen", "Exención Física"],
        ["Forma Espiritual", "Ataques Destructores", "Áreas Destructivas", "Resurrección", "Señor Elemental", "Tormenta Elemental", "Esfera Buscadora de Fuego"],
        "24 Grande", "5", "12", "15",
        [sk("Acrobacias", 145), sk("Atletismo", 175), sk("Nadar", 125), sk("Trepar", 175), sk("Saltar", 150),
         sk("P. Fuerza", 200, "", "Proeza de Fuerza"), sk("Res. Dolor", 150, "", "Resistir el Dolor"),
         sk("Advertir", 160), sk("Buscar", 40), sk("Intimidar", 225), sk("Liderazgo", 135)],
        subtitulo="El Caído",
    ),
    # 26. Kappel (p.205) — usa poderes reales del texto (la lista de la tabla repite los de Nascal por errata de maquetación)
    make(
        "Kappel", 205, 15, "Guerrero Conjurador", "Entre mundos", 35, "Entre Mundos 35",
        245, "245", (9, 7, 12, 5, 15, 13, 17, 11), (105, 105, 105, 135, 120),
        145, "145 Natural",
        270, "270 Orbes de Luz y Oscuridad", 260, "HE", "260 Esquiva",
        "75 Orbes de Luz y Oscuridad (ENE)", "Ninguna",
        ["Características Físicas Sobrehumanas", "Características Anímicas Divinas", "Orbes de Luz y Oscuridad (Arma Natural)", "Inhumanidad", "Don"],
        ["Afinidad Sobrenatural", "En todas partes (teletransporte)", "Inmunidad Elemental", "Amado por la Magia", "Conocimiento Gnóstico", "Puerta a la Fantasía", "Realidad y Fantasía"],
        "12 Medio", "1", "9", "7",
        [sk("Nadar", 105), sk("Advertir", 105), sk("Buscar", 105), sk("Historia", 105),
         sk("Ocultismo", 255), sk("V. Mágica", 180, "", "Valoración Mágica"), sk("Estilo", 105)],
        subtitulo="Rey de las Hadas",
        magia=mag(100, 1975, 220, "Luz 80, Oscuridad 80", conv={"convocar": 370, "dominar": 295, "atar": 310, "desconvocar": 110}),
    ),
    # 27. Nascal, Maestro Marionetista (p.206)
    make(
        "Nascal, Maestro Marionetista", 206, 13, "Novel", "Entre mundos", 25, "Entre Mundos, Creación 25",
        6250, "6.250", (9, 15, 13, 14, 13, 12, 13, 12), (120, 120, 120, 115, 110),
        110, "110 Natural",
        275, "275 Arma Natural", None, "Acumulación", "Acumulación",
        "145 Arma Natural", "8 Natural",
        ["Características Físicas Divinas", "Características Anímicas Sobrenaturales", "Zen", "Exención Física"],
        ["Arma Natural", "Cañón Ígneo (25 m, 12 usos)", "Alas de Espadas (-4 TA)", "Extremidades (área 5 m)", "Terminales", "Punto Vulnerable (Cabeza)"],
        "29 Gigantesco", "0", "11", "Incansable",
        [sk("Montar", 110), sk("Trepar", 110), sk("Saltar", 115), sk("Frialdad", 110),
         sk("P. Fuerza", 115, "", "Proeza de Fuerza"), sk("Advertir", 130), sk("Buscar", 110),
         sk("Ciencia", 285), sk("Herbolaria", 35), sk("Historia", 110), sk("Medicina", 175),
         sk("Memorizar", 110), sk("Ocultismo", 265), sk("Arte", 275), sk("Forja", 275)],
        subtitulo="Maestro Marionetista",
    ),
    # 28. El Sin Nombre (p.207)
    make(
        "El Sin Nombre", 207, 15, "Tecnicista", "Entre mundos", 35, "Entre Mundos 35",
        210, "210", (14, 10, 15, 11, 8, 11, 16, 11), (115, 115, 115, 135, 110),
        170, "170 Natural, 160 Necrom",
        330, "330 Necrom (Arma Única +10)", 320, "HP", "320 Necrom (Arma Única +10)",
        "105 Necrom", "Cota de Combate FIL 4 CON 2 PEN 4 CAL 4 FRI 5 ELE 5 ENE 2",
        ["Características Físicas Divinas", "Características Anímicas Sobrenaturales"],
        ["La Mano de la Muerte", "Inevitable", "Portal al Fin de Toda Vida", "Sin Muerte"],
        "21 Medio", "3", "14", "10",
        [sk("Acrobacias", 165), sk("Atletismo", 125), sk("Montar", 55), sk("Nadar", 35), sk("Trepar", 95),
         sk("Saltar", 130), sk("Frialdad", 200), sk("P. Fuerza", 120, "", "Proeza de Fuerza"),
         sk("Res. Dolor", 200, "", "Resistir el Dolor"), sk("Advertir", 150), sk("Buscar", 130),
         sk("Rastrear", 50), sk("Ocultismo", 120), sk("Estilo", 35), sk("Ocultarse", 100),
         sk("Sigilo", 135), sk("Venenos", 30), sk("T. Manos", 100, "", "Truco de Manos"),
         sk("Detección Ki", 440, "", "Detección de Ki"), sk("Ocultación Ki", 425, "", "Ocultación de Ki")],
        subtitulo="El Mensajero",
        ki=ki_b(
            "185",
            "Fue 5 Agi 5 Des 5 Con 3 Pod 3 Vol 3",
            "Uso de Némesis, Armadura de vacío, Noht, Cancelación de Ki/Mayor, Cancelación de Magia/Superior, Cancelación de Matrices/Superior, Cancelación Vinculante, Extrusión/Cuerpo/Movimiento/Forma/Esencia/Aura de Vacío, Sin Necesidades, Uno con la Nada, Indetectable, Inhumanidad, Zen, Uso/Control/Detección/Ocultación del Ki, Erudición, Uso de la Energía Necesaria, Aura de Combate.",
        ),
    ),
    # 29. Avatar de Baal (p.208)
    make(
        "Avatar de Baal", 208, 17, "Warlock", "Entre mundos", 40, "Entre Mundos 40",
        400, "400", (15, 17, 15, 15, 15, 15, 18, 18), (140, 140, 140, 150, 150),
        180, "180 Natural",
        350, "350 Armas Infernales", 340, "HP", "340 Defensa Existencial",
        "150 Armas Infernales", "Ninguna",
        ["Características Anímicas Divinas", "Características Físicas Sobrenaturales", "Zen", "Exención Física"],
        ["Armas Infernales", "Defensa Existencial", "Control del Destino", "Barrera Existencial (200 PV/asalto)", "Conocimiento Absoluto", "Regeneración Absoluta", "Corrupción", "Avatar"],
        "28 Medio", "Especial", "15", "Incansable",
        [],
        subtitulo="La Puerta del Infierno",
        especial="Proyección Mágica como Ataque. Conocimiento Absoluto: 200 en todas las habilidades secundarias.",
        magia=mag(200, 2250, 300, "Oscuridad 100, Destrucción 100, Ilusión 100, Pecado 100, Caos 100, Tiempo 100"),
    ),
    # 30. Ergo Mundus, El Monstruo Definitivo (p.209)
    make(
        "Ergo Mundus, El Monstruo Definitivo", 209, 17, "Warlock", "Entre mundos", 35, "Entre Mundos 35 / 40 (forma real)",
        350, "350", (16, 16, 16, 16, 13, 14, 18, 14), (140, 140, 140, 160, 140),
        195, "195 Natural",
        330, "330 Armas Naturales (Variable)", 320, "HE", "320 Esquiva",
        "80 Armas Naturales / Variable", "Natural 8, Energía 9",
        ["Características Anímicas Divinas", "Características Físicas Divinas", "Zen", "Tamaño no natural", "Ambidiestría"],
        ["Arma Natural", "Armadura Natural 8", "Magia Natural (hasta Nv 70)", "Absorción de Conceptos", "Barrera Existencial", "Borde Oscuro", "Inmortal", "Acumulación Absoluta"],
        "19 Medio", "6", "15", "13",
        [sk("Acrobacias", 240), sk("Atletismo", 240), sk("Nadar", 125), sk("Saltar", 125),
         sk("Frialdad", 240), sk("P. Fuerza", 180, "", "Proeza de Fuerza"), sk("Res. Dolor", 140, "", "Resistir el Dolor"),
         sk("Advertir", 240), sk("Buscar", 180), sk("Ocultismo", 200),
         sk("V. Mágica", 200, "", "Valoración Mágica"), sk("Estilo", 280), sk("Intimidar", 240)],
        subtitulo="El Monstruo Definitivo",
        especial="Proyección Mágica como Ataque.",
        magia=mag(150, 2240, 280, "Especial (hasta Nv 70 cualquier vía)"),
        ki=ki_b(
            "166",
            "Fue 4 Agi 5 Des 5 Con 4 Pod 5 Vol 3",
            "Uso del Ki, Control del Ki, Detección del Ki, Erudición, Extrusión de Presencia, Extensión del Aura al Arma, Uso de la Energía Necesaria, Armadura de Energía.",
        ),
    ),
    # ========================================================================
    # LA MÁQUINA — VARNA (pp. 212–232, 13 criaturas)
    # ========================================================================
    # 31. Araña de Tierra (p.212)
    make(
        "Araña de Tierra", 212, 2, "Guerrero Acróbata", "Entre mundos", 0, "Entre Mundos Especial",
        130, "130", (10, 8, 8, 8, 3, 6, 4, 8), (45, 45, 45, 0, 45),
        95, "95 Natural",
        100, "100 Sierras + 80 Sierras", 100, "HE", "100 Esquiva",
        "50 Sierras (FIL/PEN)", "Natural Fil 4 Con 4 Pen 4 Cal 4 Fri 4 Ele 4 Ene 0",
        ["Exención física", "Inmunidad psicológica", "Inmune al dolor"],
        ["Sierras (-2 TA, Ataque Adicional -20)", "Armadura Natural TA Física 4 Abierta", "Turno Incrementado +10", "Movimiento de Araña", "Restructuración", "Núcleo (Punto Vulnerable)", "Vulnerabilidad a la Magia"],
        "10 Medio", "2", "10 (12 Salto)", "Incansable",
        [sk("Acrobacias", 80), sk("Saltar", 70), sk("Advertir", 40), sk("Buscar", 30), sk("Sigilo", 40), sk("Ocultarse", 40)],
        subtitulo="La Máquina (Varna Menor)",
    ),
    # 32. Sabueso (p.213)
    make(
        "Sabueso", 213, 3, "Sombra", "Entre mundos", 0, "Entre Mundos Especial",
        110, "110", (10, 7, 9, 8, 5, 10, 4, 8), (45, 45, 45, 10, 50),
        95, "95 Natural",
        130, "130 Fauces y Garras + 100 Cola con Cuchillas", 120, "HE", "120 Esquiva",
        "60/80 Fauces y Garras (PEN/FIL), 80 Cola con Cuchillas (FIL)", "Natural Fil 4 Con 4 Pen 4 Cal 4 Fri 4 Ele 4 Ene 0",
        ["Exención Física", "Inmunidad Psicológica", "Inmune al Dolor"],
        ["Fauces y Garras (+10 Daño, -1 TA)", "Armadura Natural TA 4 Física", "Comunicación por Infrasonidos", "Adaptaciones", "Núcleo de Regeneración (Regen 14 cond.)", "Vulnerabilidad a la Magia"],
        "14 Medio", "0/14", "10", "Incansable",
        [sk("Acrobacias", 60), sk("Advertir", 105), sk("Buscar", 105), sk("Rastrear", 55), sk("Sigilo", 100), sk("Ocultarse", 100)],
        subtitulo="La Máquina (Varna Menor)",
    ),
    # 33. Sabueso Alfa (p.214)
    make(
        "Sabueso Alfa", 214, 6, "Sombra", "Entre mundos", 0, "Entre Mundos Especial",
        165, "165", (10, 10, 10, 8, 6, 10, 4, 10), (70, 70, 70, 10, 70),
        160, "160 Natural",
        200, "200 Fauces y Garras de Metal + 170 Cola", 150, "HE", "150 Esquiva",
        "120 Fauces y Garras (PEN/FIL), 80 Cola (FIL)", "Natural Fil 6 Con 6 Pen 6 Cal 6 Fri 6 Ele 6 Ene 2",
        ["Exención Física", "Inmunidad Psicológica", "Inmune al Dolor"],
        ["Fauces y Garras de Metal (+40 Daño, -4 TA)", "Cola con Cuchillas (Ataque Adicional -30)", "Velocidad Innatural (+30 Turno)", "Exoesqueleto (AF 6, AM 2)", "Reparación Continua Mejorada (Regen 16)", "Adaptaciones Termo-ópticas", "Comunicación por Infrasonidos", "Sistema de Ocultación", "Vulnerabilidad a la Magia"],
        "18 Medio", "16", "10", "Incansable",
        [sk("Acrobacias", 120), sk("Saltar", 80), sk("Advertir", 180), sk("Buscar", 160),
         sk("P. Fuerza", 40), sk("Sigilo", 160), sk("Ocultarse", 180),
         sk("Ocultación Ki", 195, "", "Ocultación del Ki")],
        subtitulo="La Máquina (Varna Intermedia)",
    ),
    # 34. Cangrejo (p.215)
    make(
        "Cangrejo", 215, 7, "Maestro en Armas", "Entre mundos", 0, "Entre Mundos Especial",
        315, "315", (6, 13, 10, 13, 6, 6, 4, 10), (85, 85, 85, 15, 75),
        75, "75 Natural",
        200, "200 Pinzas y 180 Tentáculos / 200 Descarga de Energía Psíquica",
        200, "HP", "200 Campo de Fuerza / 100 Pinzas",
        "125 Pinzas (FIL), 80 Tentáculos (CON), 100 Descarga Psíquica (CON)", "Natural Fil 6 Con 6 Pen 6 Cal 6 Fri 6 Ele 6 Ene 0",
        ["Características Físicas Sobrehumanas", "Exención Física", "Inmunidad Psicológica", "Inmune al Dolor", "Inhumanidad", "Cargas de Energía"],
        ["Pinzas (Daña Energía)", "Tentáculos (1d5 ataques -20, Presa Especial)", "Campo de Fuerza (Escudo Místico 1500 PV)", "Placas de Acero (AF 6)", "Descarga de Energía Psíquica (150 m, radio 10 m, Daño 100)", "Materia Prima", "Cuerpo Artificial (Regeneración 0)", "Vulnerabilidad a la Magia"],
        "26 Medio", "0", "7", "Incansable",
        [sk("Nadar", 80), sk("Advertir", 100), sk("Buscar", 100), sk("P. Fuerza", 120), sk("Ocultarse", 40)],
        subtitulo="La Máquina (Varna Intermedia)",
    ),
    # 35. Colosal (p.217)
    make(
        "Colosal", 217, 8, "Maestro en Armas", "Entre mundos", 0, "Entre Mundos Especial",
        6485, "6.485", (5, 14, 8, 15, 5, 10, 4, 8), (120, 120, 120, 25, 75),
        60, "60 Natural, 10 Cañón Impacto Psíquico, 30 Baterías, 50 Fuego Automático",
        210, "210 Extremidades / Cañón / Baterías / Artillería / Fuego Automático",
        None, "Acumulación", "Acumulación",
        "90/150 Extremidades (CON), 200 Cañón Psíquico (ELE), 120 Baterías (PEN), 200 Artillería (CAL), 80 Fuego Auto (PEN)",
        "Natural + Armazón Fil 12 Con 12 Pen 12 Cal 12 Fri 12 Ele 6 Ene 6",
        ["Características Físicas Sobrenaturales", "Exención física", "Inmunidad Psicológica", "Inmune al Dolor"],
        ["Extremidades (-1 TA)", "Armazón (AF 4, Barrera de Daño 160, RF +30)", "Visión Nocturna Completa", "Sistemas de Armas Colosales", "Cuerpo Artificial (Regeneración 0)", "Vulnerabilidad a la Magia"],
        "29 Gigantesco", "0", "7", "Incansable",
        [sk("Advertir", 140), sk("Buscar", 120), sk("Memorizar", 110), sk("P. Fuerza", 180)],
        subtitulo="La Máquina (Varna Mayor)",
    ),
    # 36. Fundidor (p.219)
    make(
        "Fundidor", 219, 5, "Guerrero Acróbata", "Entre mundos", 0, "Entre Mundos Especial",
        200, "200", (11, 11, 11, 11, 7, 6, 4, 10), (70, 70, 70, 15, 65),
        150, "150 Natural",
        180, "180 Cuchillas Candentes o Cañón Láser", 160, "HE", "160 Esquiva",
        "60 Cuchillas Candentes (FIL/CAL) o 140 Cañón Láser (CAL)", "Natural Fil 5 Con 5 Pen 5 Cal 5 Fri 5 Ele 5 Ene 0",
        ["Características Físicas Sobrehumanas", "Exención física", "Inmunidad psicológica", "Inmune al dolor", "Inhumanidad"],
        ["Cuchillas Candentes (Calor, -4 TA, Daña Energía)", "Velocidad innatural (+20 Turno)", "Armadura física 5 Abierta", "Movimiento libre", "Cañón Láser (Poder psíquico innato)", "Vulnerabilidad a la Magia"],
        "22 Medio", "4", "11", "Incansable",
        [sk("Acrobacias", 200), sk("Saltar", 200), sk("Advertir", 80), sk("Buscar", 80)],
        subtitulo="La Máquina (Varna Intermedia)",
    ),
    # 37. Cascarón (p.220)
    make(
        "Cascarón", 220, 3, "Novel", "Entre mundos", 0, "Entre Mundos Especial",
        570, "570 Acumulación", (5, 7, 5, 8, 4, 5, 3, 8), (45, 45, 45, 0, 50),
        55, "55 Natural",
        100, "100 Garras y Dientes", None, "Acumulación", "Acumulación",
        "50 Garras y Dientes (FIL)", "Natural Fil 3 Con 3 Pen 3 Cal 3 Fri 3 Ele 3 Ene 3",
        ["Exención física", "Inmunidad psicológica", "Inmune al dolor"],
        ["Armas Naturales: Garras y Dientes", "Cuerpo Animado", "Modelos Especiales", "Vulnerabilidad a la Magia"],
        "15 Medio", "Especial", "5", "Incansable",
        [sk("Atletismo", 100), sk("Trepar", 80), sk("Advertir", 80), sk("Buscar", 20)],
        subtitulo="La Máquina (Varna Menor)",
    ),
    # 38. Camaleón (p.223)
    make(
        "Camaleón", 223, 3, "Asesino", "Entre mundos", 0, "Entre Mundos Especial",
        100, "100", (8, 6, 8, 3, 6, 10, 4, 10), (45, 45, 45, 5, 55),
        100, "100 Natural",
        100, "100 Gancho Electrificado", 70, "HE", "70 Esquiva",
        "20 Gancho Electrificado (PEN)", "Natural Fil 2 Con 2 Pen 2 Cal 2 Fri 2 Ele 2 Ene 0",
        ["Sentido Agudizado (Vista)", "Tamaño no Natural -4", "Exención física", "Inmunidad psicológica", "Inmune al dolor", "Vulnerable a la magia"],
        ["Gancho Electrificado (Presa 10)", "Descarga Eléctrica (RF 140, Doble Daño)", "Cuerpo Metálico", "Mimetismo (Camuflaje Camaleónico)", "Movimiento Libre", "Ojos Independientes (Visión Radial, Nocturna Completa)", "Vulnerabilidad a la Magia"],
        "5 Pequeño", "1", "6", "Incansable",
        [sk("Advertir", 120), sk("Buscar", 120), sk("Ocultarse", 120), sk("Sigilo", 120)],
        subtitulo="La Máquina (Varna Menor)",
    ),
    # 39. Leviatán (p.224)
    make(
        "Leviatán", 224, 4, "Guerrero Acróbata", "Entre mundos", 0, "Entre Mundos Especial",
        175, "175", (8, 10, 8, 9, 5, 6, 4, 10), (60, 60, 60, 10, 60),
        100, "100 Natural",
        150, "150 Tentáculos y Cuchillas", 125, "HE", "125 Esquiva",
        "80 Tentáculos y Cuchillas (FIL/PEN)", "Natural Fil 6 Con 6 Pen 6 Cal 6 Fri 6 Ele 0 Ene 0",
        ["Exención física", "Inmunidad psicológica", "Inmune al dolor"],
        ["Tentáculos y Cuchillas (+30 Daño, -4/-5 TA)", "Movimiento Anfibio", "Cuerpo Metálico Abisal (AF 6 Limitada)", "Vulnerabilidad a la Magia"],
        "19 Medio", "3", "8", "Incansable",
        [sk("Atletismo", 180), sk("Advertir", 80), sk("Buscar", 80), sk("Rastrear", 60), sk("Ocultarse", 80)],
        subtitulo="La Máquina (Varna Intermedia)",
    ),
    # 40. Orbe (p.225)
    make(
        "Orbe", 225, 2, "Mentalista", "Entre mundos", 0, "Entre Mundos Especial",
        1500, "1.500 Acumulación", (5, 8, 10, 1, 1, 5, 4, 13), (45, 45, 45, 0, 60),
        65, "65 Natural",
        0, "0 Desarmado", None, "Acumulación", "Acumulación",
        "0 Desarmado (CON)", "Natural Fil 4 Con 4 Pen 4 Cal 4 Fri 4 Ele 4 Ene 0",
        ["Acceso a 1 disciplina psíquica", "Desequilibrio psíquico: Electromagnetismo", "Exención física", "Inmunidad psicológica", "Inmune al dolor", "Vulnerable a la magia"],
        ["Levitación (Vuelo místico 6)", "Cuerpo Metálico", "Desconectados", "Vulnerabilidad a la Magia"],
        "9 Medio", "0", "6", "Incansable",
        [sk("Advertir", 180), sk("Buscar", 120)],
        subtitulo="La Máquina (Varna Menor)",
        psiquicos=psi("100", "0", "Electromagnetismo: Manipulación Magnética, Arco Eléctrico (+30)", "0", 120),
    ),
    # 41. Portador Leviatán (p.226)
    make(
        "Portador Leviatán", 226, 9, "Guerrero Mentalista", "Entre mundos", 0, "Entre Mundos Especial",
        6000, "6.000 Acumulación", (9, 16, 8, 15, 8, 10, 3, 15), (105, 105, 105, 15, 100),
        75, "75 Natural",
        210, "210 + 210 Brazos Cuchillas", None, "Acumulación", "Acumulación",
        "150 Brazos Cuchillas (FIL)", "Natural 8",
        ["Exención física", "Zen", "Inmunidad psicológica", "Inmune al dolor", "Características físicas divinas", "Características anímicas sobrenaturales", "Acceso a disciplinas psíquicas", "Matrices potenciadas", "Extremidades atrofiadas"],
        ["Portador de Leviatanes (hasta 100)", "Brazos Cuchillas (Ataque adicional completo, -3 TA)", "Barrera de daño 100", "Vuelo místico 10", "Portador Marino", "Cuerpo artificial (Regen 0)", "Vulnerabilidad a la Magia"],
        "31 Gigantesco", "0 (Especial)", "0 / 10 / 6", "Incansable",
        [sk("Advertir", 120)],
        subtitulo="La Máquina (Varna Mayor)",
        psiquicos=psi("180 (+1 Grado adicional)", "0", "Energía (Descarga, Cúpula), Telepatía (Comunicación mental, Conexión psíquica, Área)", "1", 200),
    ),
    # 42. Portador Abisal (p.227)
    make(
        "Portador Abisal", 227, 8, "Guerrero Mentalista", "Entre mundos", 0, "Entre Mundos Especial",
        6500, "6.500 Acumulación", (10, 17, 11, 15, 8, 8, 4, 13), (100, 100, 100, 30, 90),
        85, "85 Natural",
        200, "200 Fauces Trituradoras / Embestida", None, "Acumulación", "Acumulación",
        "150 Fauces Trituradoras (FIL), 100 Embestida (CON)", "Natural Fil 10 Con 10 Pen 10 Cal 10 Fri 10 Ele 10 Ene 8",
        ["Exención física", "Zen", "Características físicas divinas", "Características anímicas sobrehumanas", "Inmunidad psicológica", "Inmune al dolor", "Acceso a una disciplina psíquica", "Mantenimiento añadido", "Ciego"],
        ["Portador", "Fauces trituradoras (-3 TA)", "Movimiento subterráneo superior", "Cuerpo artificial (Regen 0, Barrera 80, AF 4, Reducción -20 limitada)", "Vulnerabilidad a la Magia"],
        "32 Gigantesco", "0 (Especial)", "12", "Incansable",
        [sk("Advertir", 120)],
        subtitulo="La Máquina (Varna Mayor)",
        psiquicos=psi("120", "0", "Telepatía: Escaneo de zona (+20), Localización psíquica (+20), Área (+60)", "3", 20),
    ),
    # 43. Praefectus Claudia Dalca (p.232)
    make(
        "Praefectus Claudia Dalca", 232, 10, "Guerrero Mentalista", "Entre mundos", 0, "Entre Mundos Especial",
        275, "275", (12, 13, 13, 13, 12, 10, 4, 16), (100, 100, 100, 35, 110),
        135, "135 (200) Natural",
        250, "250 (255) Arma Viviente", 250, "HP", "250 (255) Arma Viviente",
        "140 (145) Arma Viviente (FIL/PEN)", "Natural Fil 6 Con 6 Pen 6 Cal 6 Fri 6 Ele 6 Ene 0",
        ["Características Físicas Sobrehumanas", "Características Anímicas Sobrenaturales", "Exención Física", "Tamaño Innatural", "Acceso a Disciplinas Psíquicas", "Zen", "Mantenimiento Añadido", "Consumición Psíquica", "Extenuación Psíquica"],
        ["Arma Viviente (+20 Daño, -5 TA, Variable)", "Mente Sistemática", "Vórtice", "Reestructuración", "Enjambre Abbadon", "Sistemas Comandante", "Nexo de Control (3 km, +20 At/Def)", "Consumición Psíquica", "Absorción", "Vulnerabilidad a la Magia"],
        "22 Medio", "Especial", "12", "Incansable",
        [sk("Advertir", 180), sk("Buscar", 80), sk("Rastrear", 40), sk("Ciencia", 200),
         sk("Tactica", 280, "", "Táctica"), sk("Memorizar", 280)],
        subtitulo="La Máquina (Varna Suprema)",
        especial="Tabla de Proyección Psíquica. Valores entre paréntesis con poderes psíquicos mantenidos (FUE 15, DES 15).",
        psiquicos=psi("140", "7", "Telepatía, Telequinesis, Incremento Físico (11 poderes)", "5", 200, "200 (205)"),
    ),
]


def main() -> None:
    # Verificaciones básicas
    assert len(ENTRIES) == 43, f"Esperado 43, encontrado {len(ENTRIES)}"
    ids = [e["id"] for e in ENTRIES]
    assert len(ids) == len(set(ids)), "IDs duplicados en seres_extra!"
    OUT.write_text(json.dumps(ENTRIES, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generado {OUT} con {len(ENTRIES)} criaturas.")


if __name__ == "__main__":
    main()
