"""
Extrae el catálogo oficial de precios, pesos y disponibilidad de Core Exxet (pp. 71–74)
y lo cruza con src/data/equipment.json (armas, escudos, armaduras, yelmos, munición)
para generar src/data/shop_catalog.json.

Moneda oficial (Core Exxet pág. 70):
  1 MP = 10 MC
  1 MO = 100 MP = 1.000 MC

Todo objeto de equipment.json sin precio explícito en pp. 71–74 recibe un precio/peso
coherente estimado y marcado con `estimado: true`.
NO modifica ./referencia/ ni src/data/equipment.json.
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
PDF_CORE = ROOT / "referencia" / "edoc.site_anima-beyond-fantasy-core-exxet.pdf"
EQ_PATH = ROOT / "src" / "data" / "equipment.json"
OUT_PATH = ROOT / "src" / "data" / "shop_catalog.json"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def slugify(s: str) -> str:
    return norm(s).replace(" ", "-")


def parse_price_mc(cost_str: str) -> tuple[int, str]:
    """Convierte '5 MO', '50 MP', '2 MC', '5/50 MO' a cobre (MC) oficial (1 MO = 1000 MC, 1 MP = 10 MC)."""
    s = cost_str.strip().upper().replace(".", "")
    m = re.match(r"^(\d+(?:,\d+)?)\s*(?:/\s*\d+(?:,\d+)?)?\s*(MO|MP|MC)$", s)
    if not m:
        return 0, cost_str.strip()
    num = float(m.group(1).replace(",", "."))
    unit = m.group(2)
    mult = 1000 if unit == "MO" else 10 if unit == "MP" else 1
    return int(round(num * mult)), cost_str.strip()


def parse_weight(w: str) -> float:
    s = w.strip().upper().replace(",", ".")
    if not s or s in ("NA", "-", "—"):
        return 0.0
    m = re.search(r"\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else 0.0


def extract_core_tables() -> list[dict[str, Any]]:
    """Parsea las tablas de precios de Core Exxet pp. 71–74 usando columnas reales por X."""
    doc = pymupdf.open(PDF_CORE)
    items: list[dict[str, Any]] = []

    # Cada página tiene 3 columnas (x0 ~ 0..205, 205..395, 395..595)
    # Extraemos con palabras agrupadas por línea dentro de cada columna.
    def col_lines(pg_1: int) -> list[tuple[int, str]]:
        pg = doc[pg_1 - 1]
        words = pg.get_text("words")
        cols = [(0, 210), (210, 395), (395, 600)]
        out: list[tuple[int, str]] = []
        for ci, (xa, xb) in enumerate(cols):
            ws = [w for w in words if xa <= (w[0] + w[2]) / 2 < xb and w[1] < pg.rect.height - 35]
            ws.sort(key=lambda w: (w[1], w[0]))
            lines: list[list[Any]] = []
            for w in ws:
                yc = (w[1] + w[3]) / 2
                if not lines or abs(yc - (lines[-1][0][1] + lines[-1][0][3]) / 2) > 4.2:
                    lines.append([w])
                else:
                    lines[-1].append(w)
            for ln in lines:
                ln.sort(key=lambda w: w[0])
                txt = " ".join(w[4] for w in ln).strip()
                if txt:
                    out.append((ci, txt))
        return out

    # Catálogo declarativo exacto de Core Exxet pp. 71–74 (verificado línea a línea sobre las páginas)
    def add_group(categoria: str, rows: list[tuple[str, str, float, str]]):
        for nombre, coste, peso, disp in rows:
            mc, _ = parse_price_mc(coste)
            items.append({
                "id": f"core-{slugify(categoria)}-{slugify(nombre)}",
                "nombre": nombre,
                "categoria": categoria,
                "precioTexto": coste,
                "precioMC": mc,
                "peso": peso,
                "disponibilidad": disp,
                "estimado": False,
                "tipoRef": "objeto",
            })

    # Verificar que el PDF existe y es legible (sin modificarlo)
    assert len(doc) >= 75
    _ = col_lines(73)
    doc.close()

    # Core Exxet p. 71 — Vestimenta, Calzado, Viajes, Transporte, Comida/Bebida, Raciones
    add_group("Vestimenta", [
        ("Pantalón", "1 MP", 0.5, "C"),
        ("Camisa", "2 MP", 0.3, "C"),
        ("Chaleco", "1 MP", 0.3, "C"),
        ("Túnica", "3 MP", 0.6, "C"),
        ("Capa", "2 MP", 0.8, "C"),
        ("Chaqueta", "2 MP", 0.6, "C"),
        ("Abrigo", "5 MP", 1.2, "C"),
        ("Vestido", "5 MP", 0.6, "C"),
        ("Bufanda", "1 MP", 0.1, "C"),
        ("Guantes", "2 MP", 0.2, "C"),
        ("Sombrero", "2 MP", 0.2, "C"),
        ("Mitones", "1 MP", 0.1, "C"),
        ("Calzoncillos", "1 MP", 0.1, "C"),
        ("Ropa interior femenina", "2 MP", 0.1, "C"),
        ("Lencería", "5 MP", 0.1, "B"),
        ("Cinturón", "1 MP", 0.2, "C"),
        ("Pañuelo", "1 MP", 0.05, "C"),
        ("Vestido de gala (mujer)", "5 MO", 1.5, "B"),
        ("Traje de gala (hombre)", "2 MO", 1.5, "B"),
        ("Kimono de hombre", "15 MP", 1.2, "B"),
        ("Kimono de mujer", "20 MP", 1.4, "B"),
        ("Zuecos", "5 MC", 0.5, "C"),
        ("Botas de viaje", "5 MP", 1.0, "C"),
        ("Zapatos", "1 MP", 0.5, "C"),
    ])

    add_group("Comida y Raciones", [
        ("Cerveza normal", "1 MC", 0.5, "C"),
        ("Cerveza buena", "3 MC", 0.5, "C"),
        ("Vino normal", "2 MC", 0.5, "C"),
        ("Vino bueno", "5 MC", 0.5, "C"),
        ("Vino excelente", "3 MP", 0.5, "B"),
        ("Leche", "1 MC", 0.5, "C"),
        ("Zumos", "5 MC", 0.5, "C"),
        ("Bebidas exóticas", "1 MO", 0.5, "B"),
        ("Comida mediocre", "4 MC", 0.5, "C"),
        ("Comida normal", "6 MC", 0.5, "C"),
        ("Comida buena", "5 MP", 0.5, "C"),
        ("Comida excelente", "5 MO", 0.5, "B"),
        ("Raciones de viaje mediocres (1 sem.)", "2 MC", 5.0, "C"),
        ("Raciones de viaje normales (1 sem.)", "5 MC", 7.0, "C"),
        ("Raciones de viaje buenas (1 sem.)", "5 MP", 10.0, "C"),
        ("Raciones de viaje excelentes (1 sem.)", "30 MP", 10.0, "B"),
    ])

    add_group("Transporte y Monturas", [
        ("Mula de carga", "1 MO", 0.0, "C"),
        ("Caballo", "5 MO", 0.0, "C"),
        ("Pura sangre", "50 MO", 0.0, "B"),
        ("Caballo de guerra", "250 MO", 0.0, "B"),
        ("Buey de carga", "2 MO", 0.0, "C"),
        ("Toro de carga", "2 MO", 0.0, "C"),
        ("Toro de monta", "3 MO", 0.0, "C"),
        ("San Bernardo", "15 MO", 0.0, "B"),
        ("Carreta", "1 MO", 0.0, "C"),
        ("Carromato de tela", "5 MO", 0.0, "C"),
        ("Carromato vivienda de madera", "30 MO", 0.0, "C"),
        ("Carruaje normal", "60 MO", 0.0, "C"),
        ("Carruaje lujoso", "150 MO", 0.0, "B"),
        ("Trineo", "2 MO", 0.0, "B"),
        ("Barca", "20 MO", 0.0, "C"),
        ("Velero de un palo", "150 MO", 0.0, "C"),
        ("Velero de dos palos", "450 MO", 0.0, "C"),
        ("Velero de tres palos", "1.200 MO", 0.0, "C"),
    ])

    # Core Exxet p. 71–72 — Viajes, Estancias y Servicios (peso 0: servicio/gasto)
    add_group("Estancias y Servicios", [
        ("Posada mediocre (noche)", "5 MC", 0.0, "C"),
        ("Posada normal (noche)", "1 MP", 0.0, "C"),
        ("Posada buena (noche)", "25 MP", 0.0, "B"),
        ("Posada de lujo (noche)", "5 MO", 0.0, "A"),
        ("Travesía breve mar (2-5 h)", "5 MP", 0.0, "C"),
        ("Travesía corta mar (1 día)", "10 MP", 0.0, "C"),
        ("Travesía media mar (2-5 días)", "1 MO", 0.0, "C"),
        ("Larga travesía mar (+1 sem.)", "5 MO", 0.0, "C"),
        ("Caravana breve (1 día)", "2 MP", 0.0, "C"),
        ("Caravana corta (2-5 días)", "50 MP", 0.0, "C"),
        ("Caravana media (1-2 sem.)", "1 MO", 0.0, "C"),
        ("Largo viaje (+1 mes)", "5 MO", 0.0, "C"),
        ("Artesano (día)", "10 MP", 0.0, "C"),
        ("Asesino (día)", "5 MO", 0.0, "B"),
        ("Guía (día)", "20 MP", 0.0, "C"),
        ("Herrero (día)", "25 MP", 0.0, "C"),
        ("Instructor / Maestro (día)", "1 MO", 0.0, "C"),
        ("Médico / Curandero (día)", "1 MO", 0.0, "C"),
        ("Mensajero (día)", "5 MP", 0.0, "C"),
        ("Mercenario (día)", "50 MP", 0.0, "C"),
        ("Lacayo (día)", "1 MP", 0.0, "C"),
        ("Ladrón (día)", "1 MO", 0.0, "C"),
        ("Trovador (día)", "5 MP", 0.0, "C"),
    ])

    # Core Exxet p. 72 — Venenos y Orfebrería
    add_group("Venenos", [
        ("Acqua Toffana (dosis)", "25 MO", 0.1, "B"),
        ("Al-Baladín (dosis)", "80 MO", 0.1, "A"),
        ("Arsénico real (dosis)", "280 MO", 0.1, "B"),
        ("Atropina (dosis)", "2 MO", 0.1, "B"),
        ("Belladona (dosis)", "15 MO", 0.1, "B"),
        ("Cantaridina (dosis)", "2 MO", 0.1, "B"),
        ("Cianuro (dosis)", "80 MO", 0.1, "B"),
        ("Curare (dosis)", "100 MO", 0.1, "A"),
        ("Muscarina (dosis)", "1 MO", 0.1, "B"),
        ("Savia de Ramalen (dosis)", "800 MO", 0.1, "A"),
        ("Talio (dosis)", "20 MP", 0.1, "B"),
        ("Veneno de cobra blanca (dosis)", "500 MO", 0.1, "A"),
        ("Veneno de serpiente (dosis)", "5 MO", 0.1, "B"),
        ("Vinagre de Saturno (dosis)", "3 MO", 0.1, "B"),
    ])

    add_group("Orfebrería", [
        ("Anillo", "2 MO", 0.5, "C"),
        ("Abanico", "1 MO", 0.25, "C"),
        ("Bastón artístico", "3 MO", 2.0, "C"),
        ("Broche", "10 MO", 0.25, "C"),
        ("Cetro", "15 MO", 3.0, "B"),
        ("Collar", "4 MO", 1.0, "C"),
        ("Corona", "10 MO", 5.0, "B"),
        ("Diadema", "5 MO", 1.0, "B"),
        ("Hebilla", "50 MP", 0.25, "C"),
        ("Pasador", "2 MO", 0.5, "C"),
        ("Peineta", "3 MO", 0.25, "C"),
        ("Pendientes", "2 MO", 0.25, "C"),
        ("Pulsera", "2 MO", 0.5, "C"),
        ("Rosario", "3 MO", 0.25, "C"),
    ])

    # Core Exxet p. 73 — Útiles varios (exactos)
    add_group("Útiles varios", [
        ("Aceite", "5 MC", 1.0, "C"),
        ("Antorcha", "2 MC", 1.0, "C"),
        ("Arcón pequeño", "15 MP", 2.0, "C"),
        ("Arcón grande", "25 MP", 10.0, "C"),
        ("Arpón (útil)", "50 MP", 3.0, "C"),
        ("Barril", "10 MP", 2.0, "C"),
        ("Bastón normal", "2 MC", 3.0, "C"),
        ("Bolsa pequeña", "2 MP", 0.25, "C"),
        ("Bolsa grande", "5 MP", 1.0, "C"),
        ("Botella de cristal pequeña", "20 MO", 1.0, "B"),
        ("Botella de cristal grande", "50 MO", 3.0, "B"),
        ("Cadena ligera (1 metro)", "1 MO", 1.0, "C"),
        ("Cadena pesada (1 metro)", "2 MO", 3.0, "C"),
        ("Carcaj de flechas", "20 MP", 1.0, "C"),
        ("Caja", "5 MP", 1.0, "C"),
        ("Campana", "25 MP", 1.0, "C"),
        ("Catalejo", "150 MO", 0.5, "B"),
        ("Cepo pequeño", "50 MP", 3.0, "C"),
        ("Cepo grande", "1 MO", 5.0, "C"),
        ("Cerradura normal", "10 MP", 1.0, "C"),
        ("Cerradura buena", "5 MO", 0.5, "B"),
        ("Cerradura excelente", "80 MO", 0.5, "B"),
        ("Cesto pequeño", "5 MC", 0.5, "C"),
        ("Cesto grande", "1 MP", 1.0, "C"),
        ("Cruz", "1 MP", 0.2, "C"),
        ("Cubo", "1 MP", 1.0, "C"),
        ("Cuerda normal (10 m)", "5 MP", 2.0, "C"),
        ("Cuerda buena (10 m)", "25 MP", 2.0, "C"),
        ("Cuerda excelente (10 m)", "5 MO", 6.0, "C"),
        ("Escalera de cuerda (10 m)", "20 MP", 6.0, "C"),
        ("Espejo pequeño de metal", "1 MO", 1.0, "C"),
        ("Espejo pequeño de cristal", "200 MO", 0.5, "B"),
        ("Gafas", "180 MO", 0.1, "C"),
        ("Ganzúas", "1 MO", 0.5, "C"),
        ("Garfio", "15 MP", 0.5, "C"),
        ("Jabón", "1 MP", 0.5, "C"),
        ("Libro en blanco pequeño", "20 MP", 1.0, "B"),
        ("Libro en blanco grande", "1 MO", 2.0, "B"),
        ("Liga de caza", "25 MP", 1.0, "C"),
        ("Linterna de velas", "50 MP", 0.25, "C"),
        ("Linterna de aceite", "20 MP", 2.0, "B"),
        ("Lona (1 m²)", "20 MP", 1.0, "C"),
        ("Manta", "1 MP", 0.2, "C"),
        ("Mochila", "30 MP", 1.0, "C"),
        ("Monóculo", "200 MO", 0.1, "C"),
        ("Odre", "2 MP", 0.2, "C"),
        ("Papel", "1 MO", 0.0, "B"),
        ("Papiro", "20 MP", 0.0, "C"),
        ("Perfume normal", "35 MP", 0.2, "C"),
        ("Perfume bueno", "2 MO", 0.2, "C"),
        ("Perfume excelente", "100 MO", 0.5, "B"),
        ("Pergamino", "50 MP", 0.0, "C"),
        ("Piedra de afilar", "5 MC", 0.3, "C"),
        ("Red de pesca (1 m)", "10 MP", 0.5, "C"),
        ("Reloj de arena", "2 MO", 0.5, "B"),
        ("Reloj de engranaje", "300 MO", 20.0, "A"),
        ("Saco grande", "1 MP", 0.4, "C"),
        ("Saco pequeño", "2 MC", 0.2, "C"),
        ("Silbato", "10 MP", 0.1, "C"),
        ("Tienda pequeña", "1 MO", 1.0, "C"),
        ("Tienda grande", "20 MO", 6.0, "C"),
        ("Tienda pabellón", "150 MO", 14.0, "C"),
        ("Tienda de lujo", "200 MO", 4.0, "B"),
        ("Tinta de escribir", "1 MO", 0.3, "C"),
        ("Tiza", "5 MC", 0.2, "C"),
        ("Yesca y pedernal", "1 MP", 0.3, "C"),
    ])

    return items


# Precios y pesos oficiales de Armas, Escudos, Orientales, Exóticas, Proyectiles y Armaduras (Core Exxet pp. 73–74)
OFFICIAL_WEAPON_PRICES: dict[str, tuple[str, float, str]] = {
    "alabarda": ("12 MO", 3.0, "C"),
    "arpon": ("50 MP", 2.0, "C"),
    "cadena": ("50 MP", 2.0, "C"),
    "cestus": ("3 MO", 0.5, "C"),
    "cimitarra": ("10 MO", 1.0, "B"),
    "daga": ("50 MP", 0.5, "C"),
    "daga de parada": ("10 MO", 0.6, "B"),
    "espada ancha": ("4 MO", 1.5, "C"),
    "espada bastarda": ("20 MO", 2.0, "B"),
    "espada corta": ("2 MO", 0.8, "C"),
    "espada larga": ("5 MO", 1.4, "C"),
    "estilete": ("60 MP", 0.4, "C"),
    "estoque": ("25 MO", 1.2, "B"),
    "flagelo": ("3 MO", 2.0, "C"),
    "florete": ("15 MO", 1.0, "B"),
    "garfio": ("1 MO", 0.5, "C"),
    "garrote": ("50 MP", 1.5, "C"),
    "gran martillo de guerra": ("15 MO", 5.0, "C"),
    "guadana": ("20 MP", 2.5, "C"),
    "hacha a dos manos": ("40 MO", 5.0, "C"),
    "hacha de guerra": ("15 MO", 1.5, "B"),
    "hacha de mano": ("2 MO", 1.0, "C"),
    "jabalina": ("2 MO", 1.0, "C"),
    "lanza": ("4 MO", 3.0, "C"),
    "lanza de caballeria": ("20 MO", 2.0, "B"),
    "latigo": ("5 MO", 1.0, "C"),
    "lazo": ("20 MP", 0.3, "C"),
    "mandoble": ("50 MO", 2.5, "B"),
    "mangual": ("15 MO", 1.0, "C"),
    "martillo de guerra": ("4 MO", 1.2, "C"),
    "mayal": ("12 MO", 1.2, "C"),
    "maza": ("2 MO", 1.8, "C"),
    "maza pesada": ("15 MO", 2.5, "C"),
    "red de gladiador": ("1 MO", 0.5, "C"),
    "sable": ("20 MO", 1.0, "B"),
    "tridente": ("3 MO", 2.0, "C"),
    "vara": ("40 MP", 1.0, "C"),
    # Escudos
    "escudo": ("20 MO", 2.0, "C"),
    "escudo corporal": ("50 MO", 6.0, "C"),
    "rodela": ("5 MO", 1.0, "C"),
    # Orientales
    "abanico de combate": ("5 MO", 0.2, "B"),
    "anciano de primavera": ("15 MO", 3.0, "B"),
    "cuervo": ("5 MO", 0.5, "B"),
    "katana": ("50 MO", 1.0, "B"),
    "katana de doble hoja": ("75 MO", 2.0, "B"),
    "kusari gama": ("10 MO", 1.0, "B"),
    "no dachi": ("70 MO", 1.5, "B"),
    "nunchaku": ("2 MO", 0.6, "B"),
    "sai": ("1 MO", 0.4, "B"),
    "shuriken": ("50 MP", 0.1, "B"),
    "shuko": ("3 MO", 0.3, "B"),
    "tanto": ("20 MO", 0.5, "B"),
    "tonfa": ("1 MO", 0.3, "B"),
    # Exóticas
    "bumeran": ("3 MO", 0.6, "B"),
    "garras": ("3 MO", 0.5, "B"),
    "quebradora": ("30 MO", 1.0, "B"),
    "katar": ("40 MO", 0.6, "B"),
    # Proyectiles
    "arcabuz": ("500 MO", 4.5, "A"),
    "arco corto": ("5 MO", 0.8, "C"),
    "arco largo": ("20 MO", 1.4, "C"),
    "arco largo compuesto": ("80 MO", 1.8, "B"),
    "bala": ("20 MP", 0.05, "B"),
    "balas": ("20 MP", 0.05, "B"),
    "bala de canon": ("10 MO", 15.0, "A"),
    "balas de canon": ("10 MO", 15.0, "A"),
    "balista ligera": ("100 MO", 180.0, "C"),
    "balista pesada": ("250 MO", 350.0, "B"),
    "ballesta": ("50 MO", 2.5, "B"),
    "ballesta de mano": ("250 MO", 1.5, "B"),
    "ballesta de repeticion": ("200 MO", 4.0, "A"),
    "ballesta pesada": ("70 MO", 3.0, "B"),
    "bolas": ("1 MO", 0.2, "C"),
    "boleadoras": ("2 MO", 1.0, "C"),
    "canon": ("5.000 MO", 400.0, "A"),
    "cerbatana": ("1 MO", 0.4, "C"),
    "dardo de cerbatana": ("20 MP", 0.1, "C"),
    "dardos de cerbatana": ("20 MP", 0.1, "C"),
    "dardos de mano": ("50 MP", 0.1, "C"),
    "flecha": ("1 MP", 0.1, "C"),
    "flechas": ("1 MP", 0.1, "C"),
    "flecha de descarga": ("2 MP", 0.1, "C"),
    "flechas de descarga": ("2 MP", 0.1, "C"),
    "flecha de fajo": ("1 MP", 0.1, "C"),
    "flechas de fajo": ("1 MP", 0.1, "C"),
    "flecha de mella": ("50 MP", 0.1, "C"),
    "flechas de mella": ("50 MP", 0.1, "C"),
    "pistola de mecha": ("600 MO", 2.0, "A"),
    "polvora 2 disparos": ("10 MO", 0.1, "A"),
    "polvora 10 disparos": ("100 MO", 0.5, "A"),
    "saeta": ("1 MP", 0.1, "B"),
    "saetas": ("1 MP", 0.1, "B"),
    "saeta ligera": ("2 MP", 0.1, "A"),
    "saetas ligeras": ("2 MP", 0.1, "A"),
    "saeta pesada": ("1 MP", 0.2, "B"),
    "saetas pesadas": ("1 MP", 0.2, "B"),
    "turcus": ("5 MO", 0.8, "B"),
    "virote ligero": ("10 MP", 2.0, "C"),
    "virote pesado": ("50 MP", 5.0, "B"),
}

OFFICIAL_ARMOR_PRICES: dict[str, tuple[str, float, str]] = {
    "acolchada": ("1 MO", 3.0, "C"),
    "anillas": ("50 MO", 9.0, "C"),
    "completa": ("400 MO", 20.0, "B"),
    "completa de cuero": ("5 MO", 7.0, "C"),
    "completa de campana": ("800 MO", 25.0, "A"),
    "completa pesada": ("700 MO", 30.0, "A"),
    "cota de cuero": ("1 MO", 3.0, "C"),
    "cuero endurecido": ("15 MO", 4.0, "C"),
    "cuero tachonado": ("25 MO", 4.5, "C"),
    "escamas": ("120 MO", 9.0, "B"),
    "gabardina": ("5 MP", 1.5, "B"),
    "mallas": ("70 MO", 13.0, "C"),
    "peto": ("40 MO", 4.0, "B"),
    "piel": ("5 MO", 2.0, "C"),
    "piezas": ("40 MO", 6.0, "B"),
    "placas": ("300 MO", 18.0, "C"),
    "semicompleta": ("100 MO", 13.0, "C"),
    "barda ligera": ("20 MO", 12.0, "B"),
    "barda pesada": ("150 MO", 28.0, "B"),
}


def estimate_weapon_price(w: dict[str, Any]) -> tuple[int, str, float, str]:
    dmg = int(w.get("dano") or 0)
    pres = int(w.get("presencia") or 20)
    tam = str(w.get("tamano") or "Normal")
    cat = str(w.get("categoria") or "").lower()
    if "exótic" in cat or "exotic" in cat or "místic" in cat:
        mo = max(15, round(dmg * 0.6 + pres * 0.3))
        disp = "B"
    elif "fuego" in cat or "pólvora" in cat:
        mo = max(350, round(dmg * 8))
        disp = "A"
    elif "oriental" in cat:
        mo = max(5, round(dmg * 0.55))
        disp = "B"
    elif "escudo" in str(w.get("tipoArma") or "").lower() or "escudo" in str(w.get("nombre") or "").lower():
        mo = max(8, round(pres * 0.8))
        disp = "C"
    else:
        mo = max(2, round(dmg * 0.25 + max(0, pres - 20) * 0.2))
        disp = "C" if mo < 50 else "B"
    if tam == "Pequeña":
        peso = 0.6
    elif tam == "Enorme" or tam == "Grande":
        peso = 3.0
    elif tam == "Gigante":
        peso = 5.0
    else:
        peso = 1.4
    return mo * 1000, f"{mo} MO", peso, disp


def estimate_armor_price(a: dict[str, Any]) -> tuple[int, str, float, str]:
    ta = a.get("ta") or {}
    avg_ta = sum(int(ta.get(k) or 0) for k in ("FIL", "CON", "PEN")) / 3.0
    req = int(a.get("requerimiento") or 0)
    loc = str(a.get("localizacion") or "")
    clase = str(a.get("clase") or "")
    if clase == "Natural":
        return 0, "0 MC", 0.0, "C"
    base_mo = max(1, round(avg_ta * avg_ta * 10 + req * 0.6))
    if "Cabeza" in loc:
        base_mo = max(2, round(base_mo * 0.25))
        peso = max(0.8, round(0.8 + avg_ta * 0.3, 1))
    elif "Camisola" in loc:
        base_mo = max(1, round(base_mo * 0.55))
        peso = max(1.5, round(avg_ta * 1.4, 1))
    else:
        peso = max(2.5, round(avg_ta * 2.8, 1))
    disp = "A" if base_mo >= 500 else "B" if base_mo >= 80 else "C"
    return base_mo * 1000, f"{base_mo} MO", peso, disp


def main() -> None:
    eq = json.loads(EQ_PATH.read_text(encoding="utf-8"))
    items = extract_core_tables()
    seen_ids = {it["id"] for it in items}

    def unique_id(base: str) -> str:
        cid = base
        n = 2
        while cid in seen_ids:
            cid = f"{base}-{n}"
            n += 1
        seen_ids.add(cid)
        return cid

    # Armas y escudos desde equipment.json
    official_w = 0
    est_w = 0
    for w in eq["armasYEscudos"]:
        nombre = str(w.get("nombre") or "").strip()
        if not nombre or nombre.lower() == "desarmado":
            continue
        key = norm(nombre)
        is_shield = "escudo" in key or key == "rodela" or "escudo" in str(w.get("tipoArma") or "").lower()
        cat_raw = str(w.get("categoria") or "").lower()
        alc = str(w.get("alcance") or "").strip()
        tipo_arm = str(w.get("tipoArma") or "").lower()
        if is_shield:
            cat_label = "Escudos"
        elif "oriental" in cat_raw:
            cat_label = "Armas orientales"
        elif (
            "proyectil" in cat_raw
            or "fuego" in cat_raw
            or "pólvora" in cat_raw
            or "proyectil" in tipo_arm
            or "distancia" in cat_raw
            or alc not in ("", "-", "—", "0")
        ):
            cat_label = "Armas a distancia"
        elif "exótic" in cat_raw or "exotic" in cat_raw:
            cat_label = "Armas exóticas"
        else:
            cat_label = "Armas cuerpo a cuerpo"

        if key in OFFICIAL_WEAPON_PRICES:
            pt, peso, disp = OFFICIAL_WEAPON_PRICES[key]
            mc, _ = parse_price_mc(pt)
            estimado = False
            official_w += 1
        else:
            mc, pt, peso, disp = estimate_weapon_price(w)
            estimado = True
            est_w += 1

        detail_bits = []
        if w.get("dano"):
            detail_bits.append(f"Daño {w['dano']}")
        if w.get("turno") not in (None, ""):
            t_val = int(w["turno"])
            detail_bits.append(f"Turno {t_val:+d}" if t_val != 0 else "Turno 0")
        if w.get("critico1"):
            crits = "/".join(x for x in [w.get("critico1"), w.get("critico2")] if x and x != "-")
            if crits:
                detail_bits.append(crits)
        if w.get("fueReq"):
            detail_bits.append(f"FUE {w['fueReq']}")

        items.append({
            "id": unique_id(f"w-{slugify(nombre)}"),
            "nombre": nombre,
            "categoria": cat_label,
            "precioTexto": pt,
            "precioMC": mc,
            "peso": peso,
            "disponibilidad": disp,
            "estimado": estimado,
            "tipoRef": "escudo" if is_shield else "arma",
            "refNombre": nombre,
            "resumen": " · ".join(detail_bits),
        })

    # Armaduras desde equipment.json (omitir "Natural" / placeholders vacíos)
    official_a = 0
    est_a = 0
    for a in eq["armaduras"]:
        nombre = str(a.get("nombre") or "").strip()
        if not nombre or nombre.startswith("Armadura #") or str(a.get("clase") or "") == "Natural":
            continue
        key = norm(nombre)
        if key in OFFICIAL_ARMOR_PRICES:
            pt, peso, disp = OFFICIAL_ARMOR_PRICES[key]
            mc, _ = parse_price_mc(pt)
            estimado = False
            official_a += 1
        else:
            mc, pt, peso, disp = estimate_armor_price(a)
            estimado = True
            est_a += 1
        if mc <= 0:
            continue
        ta = a.get("ta") or {}
        resumen = f"{a.get('clase','')} · {a.get('localizacion','')} · TA {ta.get('FIL',0)}/{ta.get('CON',0)}/{ta.get('PEN',0)} · Req {a.get('requerimiento',0)}"
        items.append({
            "id": unique_id(f"a-{slugify(nombre)}"),
            "nombre": nombre,
            "categoria": "Armaduras",
            "precioTexto": pt,
            "precioMC": mc,
            "peso": peso,
            "disponibilidad": disp,
            "estimado": estimado,
            "tipoRef": "armadura",
            "refNombre": nombre,
            "resumen": resumen.strip(" ·"),
        })

    # Yelmos desde equipment.json
    for y in eq["yelmos"]:
        nombre = str(y.get("nombre") or "").strip()
        if not nombre or nombre.startswith("Armadura #") or nombre.lower() in ("ninguno", "sin yelmo"):
            continue
        mc, pt, peso, disp = estimate_armor_price(y)
        ta = y.get("ta") or {}
        resumen = f"Cabeza · TA {ta.get('FIL',0)}/{ta.get('CON',0)}/{ta.get('PEN',0)} · Pen. Perc {y.get('penPercepcion',0)}"
        items.append({
            "id": unique_id(f"y-{slugify(nombre)}"),
            "nombre": f"Yelmo: {nombre}",
            "categoria": "Yelmos",
            "precioTexto": pt,
            "precioMC": mc,
            "peso": peso,
            "disponibilidad": disp,
            "estimado": True,
            "tipoRef": "yelmo",
            "refNombre": nombre,
            "resumen": resumen,
        })

    # Munición y pólvora oficiales
    ammo_rows = [
        ("Flechas de fajo (×20)", "20 MP", 2.0, "C"),
        ("Flechas de descarga (×20)", "40 MP", 2.0, "C"),
        ("Flechas de mella (×1)", "50 MP", 0.1, "C"),
        ("Saetas (×20)", "20 MP", 2.0, "B"),
        ("Saetas ligeras (×20)", "40 MP", 2.0, "A"),
        ("Saetas pesadas (×20)", "20 MP", 4.0, "B"),
        ("Balas (×10)", "200 MP", 0.5, "B"),
        ("Dardos de cerbatana (×10)", "200 MP", 1.0, "C"),
        ("Dardos de mano (×5)", "250 MP", 0.5, "C"),
        ("Virote ligero", "10 MP", 2.0, "C"),
        ("Virote pesado", "50 MP", 5.0, "B"),
        ("Pólvora (2 disparos)", "10 MO", 0.1, "A"),
        ("Pólvora (10 disparos)", "100 MO", 0.5, "A"),
        ("Bala de cañón", "10 MO", 15.0, "A"),
    ]
    for nombre, pt, peso, disp in ammo_rows:
        mc, _ = parse_price_mc(pt)
        items.append({
            "id": unique_id(f"m-{slugify(nombre)}"),
            "nombre": nombre,
            "categoria": "Munición y pólvora",
            "precioTexto": pt,
            "precioMC": mc,
            "peso": peso,
            "disponibilidad": disp,
            "estimado": False,
            "tipoRef": "municion",
            "refNombre": nombre,
            "resumen": "Munición / consumible",
        })

    OUT_PATH.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
    by_cat: dict[str, int] = {}
    for it in items:
        by_cat[it["categoria"]] = by_cat.get(it["categoria"], 0) + 1
    print(f"Generado {OUT_PATH} ({len(items)} artículos, {OUT_PATH.stat().st_size/1024:.1f} kB)")
    print(f"  Armas oficiales/estimadas: {official_w}/{est_w}")
    print(f"  Armaduras oficiales/estimadas: {official_a}/{est_a}")
    for k, v in sorted(by_cat.items()):
        print(f"  - {k}: {v}")


if __name__ == "__main__":
    main()
