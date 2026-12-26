"""
Fase 4 — Oráculo Automático (Golden Master Generator) usando COM de Microsoft Excel.
- NUNCA modifica ./referencia/.
- Copia Ficha Anima v8.7.0.xlsm (y las 3 fichas reales) a tmp/golden_oracle/.
- Rellena 8 perfiles sintéticos complejos y diversos + lee las 3 fichas reales.
- Fuerza recálculo real con Excel.CalculateFullRebuild().
- Extrae entradas y salidas completas a tests/golden/*.json.
"""
from __future__ import annotations

import json
import shutil
import tempfile
import traceback
from pathlib import Path
from typing import Any

import win32com.client

ROOT = Path(__file__).resolve().parents[2]
REF_DIR = ROOT / "referencia"
TEMPLATE_XLSM = REF_DIR / "Ficha Anima v8.7.0.xlsm"
OUT_DIR = ROOT / "tests" / "golden"


def ser(v: Any) -> Any:
    if v is None or isinstance(v, (bool, int, float, str)):
        if isinstance(v, float) and v.is_integer():
            return int(v)
        return v
    return str(v)


def rv(wb: Any, sheet: str, addr: str) -> Any:
    try:
        return ser(wb.Worksheets(sheet).Range(addr).Value)
    except Exception as e:
        return f"#ERR:{e}"


def snapshot_workbook(wb: Any, profile_id: str, description: str, is_real: bool = False) -> dict[str, Any]:
    """Extrae un snapshot estructurado y exhaustivo de entradas y salidas calculadas."""
    ws_p = wb.Worksheets("Principal")
    ws_pds = wb.Worksheets("PDs")
    ws_c = wb.Worksheets("Combate")
    ws_ki = wb.Worksheets("Ki")
    ws_m = wb.Worksheets("Místicos")
    ws_psi = wb.Worksheets("Psíquicos")
    ws_sh = wb.Worksheets("Sheele")
    ws_el = wb.Worksheets("Elan")
    ws_g = wb.Worksheets("General")
    ws_r = wb.Worksheets("Resumen")

    stats = {}
    stat_names = ["AGI", "CON", "DES", "FUE", "INT", "PER", "POD", "VOL"]
    for i, st in enumerate(stat_names, start=11):
        stats[st] = {
            "base": ser(ws_p.Range(f"E{i}").Value),
            "mod": ser(ws_p.Range(f"F{i}").Value),
            "preCap": ser(ws_p.Range(f"AQ{i}").Value),
            "final": ser(ws_p.Range(f"G{i}").Value),
            "bonus": ser(ws_p.Range(f"H{i}").Value),
        }

    cats = []
    for row in (7, 9, 11, 13, 15):
        c_name = ser(ws_pds.Range(f"O{row}").Value)
        c_lvl = ser(ws_pds.Range(f"S{row}").Value)
        if c_name or c_lvl:
            cats.append({
                "nombre": c_name or "",
                "nivel": c_lvl or 0,
                "pdNivel": ser(ws_pds.Range(f"T{row}").Value),
                "costeCambio": ser(ws_pds.Range(f"Y{row}").Value) if row <= 13 else 0,
            })

    # Primary combat & supernatural PDs totals
    primarias = {}
    primary_rows = {
        "HA": 25, "HP": 26, "HE": 27, "LlevarArmadura": 28,
        "KiAGI": 30, "KiCON": 31, "KiDES": 32, "KiFUE": 33, "KiPOD": 34, "KiVOL": 35,
        "AcumAGI": 36, "AcumCON": 37, "AcumDES": 38, "AcumFUE": 39, "AcumPOD": 40, "AcumVOL": 41,
        "CM": 42,
        "Zeon": 93, "ACT": 94, "MultReg": 95, "ProyMag": 96, "NivelMagia": 97,
        "Convocar": 98, "Controlar": 99, "Atar": 100, "Desconvocar": 101,
        "CV": 111, "ProyPsi": 112,
    }
    cols_pd_prim = ["M", "O", "Q", "S", "U"]
    for key, r in primary_rows.items():
        invested = [ser(ws_pds.Range(f"{c}{r}").Value) or 0 for c in cols_pd_prim]
        primarias[key] = {
            "pdPorCat": invested,
            "comprado": ser(ws_pds.Range(f"V{r}").Value),
            "bonoCarac": ser(ws_pds.Range(f"W{r}").Value),
            "bonoCat": ser(ws_pds.Range(f"X{r}").Value),
            "bonoEsp": ser(ws_pds.Range(f"Z{r}").Value),
            "total": ser(ws_pds.Range(f"AA{r}").Value),
        }

    # Secondary skills rows 129..184 (51 official + 5 extra)
    cols_pd_sec = ["K", "M", "O", "Q", "S"]
    secundarias = []
    for r in range(129, 180):
        name = ser(ws_pds.Range(f"E{r}").Value)
        if not name:
            continue
        secundarias.append({
            "row": r,
            "nombre": name,
            "pdPorCat": [ser(ws_pds.Range(f"{c}{r}").Value) or 0 for c in cols_pd_sec],
            "bonoNaturalNivel": ser(ws_pds.Range(f"X{r}").Value) or 0,
            "especial": ser(ws_pds.Range(f"Z{r}").Value) or 0,
            "base": ser(ws_pds.Range(f"T{r}").Value),
            "bonoCarac": ser(ws_pds.Range(f"U{r}").Value),
            "bonoCat": ser(ws_pds.Range(f"V{r}").Value),
            "bonoNat": ser(ws_pds.Range(f"W{r}").Value),
            "total": ser(ws_pds.Range(f"AA{r}").Value),
        })

    # Advantages, legacies, disadvantages & level-up stat bonuses (Principal!C35:F49, H50:H53, J50:J53)
    ventajas = [ser(ws_p.Range(f"C{r}").Value) for r in range(35, 50) if ser(ws_p.Range(f"C{r}").Value)]
    legados = [ser(ws_p.Range(f"G{r}").Value) for r in range(41, 46) if ser(ws_p.Range(f"G{r}").Value)]
    desventajas = [ser(ws_p.Range(f"C{r}").Value) for r in range(51, 56) if ser(ws_p.Range(f"C{r}").Value)]
    bonos_nivel = {
        "AGI": ser(ws_p.Range("H50").Value) or 0,
        "CON": ser(ws_p.Range("H51").Value) or 0,
        "DES": ser(ws_p.Range("H52").Value) or 0,
        "FUE": ser(ws_p.Range("H53").Value) or 0,
        "INT": ser(ws_p.Range("J50").Value) or 0,
        "PER": ser(ws_p.Range("J51").Value) or 0,
        "POD": ser(ws_p.Range("J52").Value) or 0,
        "VOL": ser(ws_p.Range("J53").Value) or 0,
    }

    # Combat armors & TA
    armaduras = []
    for r in (12, 13, 14):
        an = ser(ws_c.Range(f"C{r}").Value)
        if an:
            armaduras.append({
                "nombre": an,
                "calidad": ser(ws_c.Range(f"H{r}").Value) or 0,
                "clase": ser(ws_c.Range(f"AX{r+6}").Value),
                "req": ser(ws_c.Range(f"BF{r+6}").Value),
                "penNat": ser(ws_c.Range(f"BG{r+6}").Value),
                "entereza": ser(ws_c.Range(f"P{r}").Value),
                "presencia": ser(ws_c.Range(f"Q{r}").Value),
                "ta": [ser(ws_c.Range(f"{c}{r}").Value) for c in ("I", "J", "K", "L", "M", "N", "O")],
            })

    # Magic paths
    vias = []
    for r in range(15, 26):
        vn = ser(ws_m.Range(f"C{r}").Value)
        if vn:
            vias.append({
                "via": vn,
                "subvia": ser(ws_m.Range(f"E{r}").Value) or "",
                "zeonInvertido": ser(ws_m.Range(f"G{r}").Value) or 0,
                "nivelVia": ser(ws_m.Range(f"H{r}").Value),
                "conjurosLA": ser(ws_m.Range(f"I{r}").Value),
            })

    # Psychic disciplines & powers
    disciplinas = [ser(ws_psi.Range(f"C{r}").Value) for r in (25, 27, 29, 31, 33, 35) if ser(ws_psi.Range(f"C{r}").Value)]
    poderes_psi = []
    for r in range(11, 64, 2):
        pn = ser(ws_psi.Range(f"V{r}").Value)
        if pn:
            poderes_psi.append({
                "nombre": pn,
                "cvBonus": ser(ws_psi.Range(f"AA{r}").Value) or 0,
                "bonusFinal": ser(ws_psi.Range(f"AB{r}").Value),
            })

    # Ki abilities & Nemesis
    ki_habs = [r for r in range(10, 65) if ser(ws_ki.Range(f"R{r}").Value) is True]
    nemesis_habs = [r for r in range(45, 65) if ser(ws_ki.Range(f"B{r}").Value) is True]

    return {
        "profileId": profile_id,
        "description": description,
        "isRealCharacter": is_real,
        "inputs": {
            "nombre": ser(ws_g.Range("F22").Value) or "",
            "raza": ser(ws_g.Range("F23").Value) or "",
            "nephilim": ser(ws_g.Range("J23").Value) or "",
            "sexo": ser(ws_g.Range("F24").Value) or "",
            "etnia": ser(ws_g.Range("Q23").Value) or "",
            "region": ser(ws_g.Range("I26").Value) or "",
            "claseSocial": ser(ws_g.Range("N26").Value) or "",
            "tipoCriatura": ser(ws_p.Range("Y11").Value) or "Natural",
            "armaDesarrollada": ser(ws_p.Range("F31").Value) or "",
            "ventajas": ventajas,
            "legados": legados,
            "desventajas": desventajas,
            "bonosCaractNivel": bonos_nivel,
            "categorias": [{"nombre": c["nombre"], "nivel": c["nivel"]} for c in cats],
            "unificacionKi": ser(ws_ki.Range("I10").Value) or "Sí",
            "kiFilasActivas": ki_habs,
            "nemesisFilasActivas": nemesis_habs,
            "sheeleTipo": ser(ws_sh.Range("M5").Value) or "",
            "sheeleVinculada": ser(ws_sh.Range("O5").Value) or "No",
            "psiDisciplinas": disciplinas,
            "psiCVPotencial": ser(ws_psi.Range("M10").Value) or 0,
            "psiCVInnatos": ser(ws_psi.Range("M13").Value) or 0,
            "psiPoderes": poderes_psi,
            "elanDeidad1": ser(ws_el.Range("C11").Value) or "",
            "elanValor1": ser(ws_el.Range("G11").Value) or 0,
            "yelmo": ser(ws_c.Range("C15").Value) or "",
            "yelmoCalidad": ser(ws_c.Range("H15").Value) or 0,
            "armadurasInput": [{"nombre": a["nombre"], "calidad": a["calidad"]} for a in armaduras],
            "arma1": ser(ws_c.Range("E28").Value) or "",
            "arma1Manos": ser(ws_c.Range("C28").Value) or "A una mano",
            "arma1Calidad": ser(ws_c.Range("J31").Value) or 0,
            "arma1Tamano": ser(ws_c.Range("F29").Value) or "Normal",
            "modATA": ser(ws_c.Range("AD14").Value) or 0,
            "modFisico": ser(ws_c.Range("AF14").Value) or 0,
        },
        "expected": {
            "stats": stats,
            "nivelTotal": ser(ws_pds.Range("R17").Value),
            "ajusteNivel": ser(ws_p.Range("AA27").Value),
            "pdTotales": ser(ws_pds.Range("T17").Value),
            "pdTotalesRef": ser(ws_pds.Range("Z194").Value),
            "categoriasCalc": cats,
            "pvFinal": ser(ws_p.Range("N11").Value),
            "regeneracionFinal": ser(ws_p.Range("J11").Value),
            "regeneracionTexto": ser(ws_p.Range("K11").Value),
            "regeneracionPen": ser(ws_p.Range("K12").Value),
            "cansancio": ser(ws_p.Range("N16").Value),
            "tamano": ser(ws_p.Range("K6").Value),
            "tamanoCategoria": ser(ws_p.Range("L6").Value),
            "tipoMovimiento": ser(ws_p.Range("J16").Value),
            "movimientoTexto": ser(ws_p.Range("K17").Value),
            "numAcciones": ser(ws_p.Range("J32").Value),
            "presenciaFinal": ser(ws_p.Range("J57").Value),
            "resistencias": {
                "RF": ser(ws_p.Range("J58").Value),
                "RE": ser(ws_p.Range("J59").Value),
                "RV": ser(ws_p.Range("J60").Value),
                "RM": ser(ws_p.Range("J61").Value),
                "RP": ser(ws_p.Range("J62").Value),
            },
            "turnoBase": ser(ws_p.Range("D24").Value),
            "turnoStats": ser(ws_p.Range("D25").Value),
            "turnoCat": ser(ws_p.Range("D26").Value),
            "turnoEquipo": ser(ws_p.Range("D28").Value),
            "turnoNatFinal": ser(ws_p.Range("D31").Value),
            "maxHA": ser(ws_p.Range("H24").Value),
            "maxHD": ser(ws_p.Range("H26").Value),
            "pcBase": ser(ws_p.Range("J34").Value),
            "pcGastados": ser(ws_p.Range("J49").Value),
            "primarias": primarias,
            "secundarias": secundarias,
            "combate": {
                "armaduraReqTotal": ser(ws_c.Range("H16").Value),
                "armaduraPenNatTotal": ser(ws_c.Range("H17").Value),
                "restMovimientoFinal": ser(ws_c.Range("E16").Value),
                "penArmaduraFisico": ser(ws_c.Range("S16").Value),
                "penNaturalTotal": ser(ws_c.Range("S17").Value),
                "modATA": ser(ws_c.Range("AD15").Value),
                "modFisico": ser(ws_c.Range("AF15").Value),
                "taCuerpo": [ser(ws_c.Range(f"{c}16").Value) for c in ("I", "J", "K", "L", "M", "N", "O")],
                "taCabeza": [ser(ws_c.Range(f"{c}15").Value) for c in ("I", "J", "K", "L", "M", "N", "O")],
                "armaduras": armaduras,
                "sinArmasTurno": ser(ws_c.Range("H21").Value),
                "sinArmasHA": ser(ws_c.Range("I21").Value),
                "sinArmasHD": ser(ws_c.Range("J21").Value),
                "sinArmasTipoDef": ser(ws_c.Range("K21").Value),
                "sinArmasDano": ser(ws_c.Range("L21").Value),
                "arma1Entereza": ser(ws_c.Range("E31").Value),
                "arma1Rotura": ser(ws_c.Range("F31").Value),
                "arma1Presencia": ser(ws_c.Range("G31").Value),
            },
            "ki": {
                "cmTotal": ser(ws_ki.Range("C29").Value),
                "cmUsado": ser(ws_ki.Range("E29").Value),
                "kiFinal": ser(ws_ki.Range("F24").Value),
                "acumTotal": ser(ws_ki.Range("D24").Value),
                "acumAGI": ser(ws_ki.Range("D12").Value),
                "acumCON": ser(ws_ki.Range("D14").Value),
                "acumDES": ser(ws_ki.Range("D16").Value),
                "acumFUE": ser(ws_ki.Range("D18").Value),
                "acumPOD": ser(ws_ki.Range("D20").Value),
                "acumVOL": ser(ws_ki.Range("D22").Value),
                "deteccionKi": ser(ws_ki.Range("F35").Value),
                "ocultacionKi": ser(ws_ki.Range("F36").Value),
            },
            "misticos": {
                "nivelMagiaMax": ser(ws_m.Range("C12").Value),
                "nivelMagiaUsado": ser(ws_m.Range("E12").Value),
                "zeonMax": ser(ws_m.Range("K18").Value),
                "regZeonFinal": ser(ws_m.Range("J12").Value),
                "regZeonBase": ser(ws_m.Range("I12").Value),
                "actFinal": ser(ws_m.Range("L12").Value),
                "magiaInnata": ser(ws_m.Range("L14").Value),
                "proyMagOf": ser(ws_m.Range("P12").Value),
                "proyMagDef": ser(ws_m.Range("Q12").Value),
                "convocar": ser(ws_m.Range("M26").Value),
                "controlar": ser(ws_m.Range("M27").Value),
                "atar": ser(ws_m.Range("M28").Value),
                "desconvocar": ser(ws_m.Range("M29").Value),
                "vias": vias,
            },
            "psiquicos": {
                "cvFinal": ser(ws_psi.Range("C12").Value),
                "cvGastados": ser(ws_psi.Range("E12").Value),
                "cvLibres": ser(ws_psi.Range("F20").Value),
                "potencialPsi": ser(ws_psi.Range("H11").Value),
                "proyPsiOf": ser(ws_psi.Range("P12").Value),
                "proyPsiDef": ser(ws_psi.Range("Q12").Value),
            },
            "sheele": {
                "zeonMax": ser(ws_sh.Range("J9").Value),
                "regeneracion": ser(ws_sh.Range("J14").Value),
                "movimiento": ser(ws_sh.Range("J19").Value),
                "vuelo": ser(ws_sh.Range("J21").Value),
                "presencia": ser(ws_sh.Range("L27").Value),
            },
            "resumen": {
                "nombre": ser(ws_r.Range("M3").Value),
                "nivel": ser(ws_r.Range("F11").Value),
                "pv": ser(ws_r.Range("E12").Value),
                "presencia": ser(ws_r.Range("H15").Value),
                "armaduras": ser(ws_r.Range("H31").Value),
            },
        },
    }


def set_base_stats(wb: Any, agi: int, con: int, des: int, fue: int, int_: int, per: int, pod: int, vol: int) -> None:
    ws = wb.Worksheets("Principal")
    vals = [agi, con, des, fue, int_, per, pod, vol]
    for i, v in enumerate(vals, start=11):
        ws.Range(f"E{i}").Value = v


def build_profiles() -> list[tuple[str, str, Any]]:
    def p01(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Aldo Novel"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Hombre"
        set_base_stats(wb, 6, 6, 6, 6, 6, 6, 5, 5)
        wb.Worksheets("PDs").Range("O7").Value = "Novel"
        wb.Worksheets("PDs").Range("S7").Value = 0
        wb.Worksheets("PDs").Range("M25").Value = 40
        wb.Worksheets("PDs").Range("M26").Value = 40
        wb.Worksheets("PDs").Range("K130").Value = 20

    def p02(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Valkor Acero"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Hombre"
        set_base_stats(wb, 8, 9, 9, 10, 5, 6, 5, 6)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Uso de armadura (2)"
        p.Range("C36").Value = "Maestro marcial (1)"
        p.Range("C37").Value = "Reflejos rápidos (1)"
        p.Range("F31").Value = "Espada larga"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Guerrero"
        pds.Range("S7").Value = 8
        pds.Range("M25").Value = 300
        pds.Range("M26").Value = 260
        pds.Range("M28").Value = 120
        pds.Range("K130").Value = 40
        pds.Range("X130").Value = 3
        pds.Range("K159").Value = 30
        c = wb.Worksheets("Combate")
        c.Range("C12").Value = "Completa"
        c.Range("H12").Value = 10
        c.Range("C13").Value = "Cota de cuero"
        c.Range("H13").Value = 5
        c.Range("C14").Value = "Acolchada"
        c.Range("H14").Value = 0
        c.Range("C15").Value = "Anilla"
        c.Range("H15").Value = 5
        c.Range("C28").Value = "A una mano"
        c.Range("E28").Value = "Espada larga"
        c.Range("J31").Value = 10

    def p03(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Kenshin Tao"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Hombre"
        set_base_stats(wb, 9, 8, 9, 8, 6, 7, 7, 8)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Acumulación plena"
        p.Range("C36").Value = "Percepción del Ki"
        p.Range("C37").Value = "Límite dual"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Tao"
        pds.Range("S7").Value = 6
        pds.Range("M25").Value = 220
        pds.Range("M27").Value = 200
        pds.Range("M30").Value = 20
        pds.Range("M31").Value = 20
        pds.Range("M36").Value = 20
        pds.Range("M37").Value = 20
        pds.Range("M38").Value = 20
        pds.Range("M42").Value = 40
        ki = wb.Worksheets("Ki")
        ki.Range("I10").Value = "No"
        ki.Range("Q10").Value = 40
        ki.Range("Q12").Value = 30
        ki.Range("Q13").Value = 20
        ki.Range("Q16").Value = 10
        ki.Range("Q32").Value = 10
        ki.Range("Q33").Value = 10
        ki.Range("Q36").Value = 10

    def p04(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Lyra Arcana"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Mujer"
        set_base_stats(wb, 5, 6, 6, 4, 10, 7, 10, 8)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Don"
        p.Range("C36").Value = "Rec. superior de magia (2)"
        p.Range("C51").Value = "Endeble"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Hechicero"
        pds.Range("S7").Value = 7
        pds.Range("M93").Value = 240
        pds.Range("M94").Value = 120
        pds.Range("M96").Value = 160
        pds.Range("M97").Value = 80
        m = wb.Worksheets("Místicos")
        m.Range("C15").Value = "Fuego"
        m.Range("G15").Value = 60
        m.Range("C16").Value = "Luz"
        m.Range("G16").Value = 40
        m.Range("P26").Value = ""

    def p05(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Soren Conjurador"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Hombre"
        set_base_stats(wb, 6, 6, 6, 5, 9, 8, 9, 9)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Don"
        p.Range("C36").Value = "Convocador de masas (1)"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Conjurador"
        pds.Range("S7").Value = 5
        pds.Range("M93").Value = 120
        pds.Range("M94").Value = 60
        pds.Range("M98").Value = 100
        pds.Range("M99").Value = 120
        pds.Range("M100").Value = 60
        pds.Range("M101").Value = 40
        m = wb.Worksheets("Místicos")
        m.Range("P26").Value = "Invocador"
        sh = wb.Worksheets("Sheele")
        sh.Range("O5").Value = "Sí (Familiar)"
        sh.Range("M5").Value = "Aire"

    def p06(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Zara Mentalista"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("F24").Value = "Mujer"
        set_base_stats(wb, 6, 5, 6, 4, 8, 9, 7, 10)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Acc. psíquico natural (2)"
        p.Range("C36").Value = "Concentración extrema"
        p.Range("C37").Value = "Calibre"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Mentalista"
        pds.Range("S7").Value = 6
        pds.Range("M111").Value = 120
        pds.Range("M112").Value = 200
        psi = wb.Worksheets("Psíquicos")
        psi.Range("C25").Value = "Telepatía"
        psi.Range("C27").Value = "Telequinesis"
        psi.Range("M10").Value = 3
        psi.Range("M13").Value = 1
        psi.Range("V11").Value = "Escudo psíquico"
        psi.Range("AA11").Value = 2

    def p07(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Kaelen Multiclase"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("J23").Value = "Nephilim Sylvain"
        wb.Worksheets("General").Range("F24").Value = "Hombre"
        set_base_stats(wb, 9, 7, 8, 7, 8, 7, 8, 7)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Don"
        p.Range("C36").Value = "Versátil"
        p.Range("C37").Value = "Infatigable (2)"
        p.Range("C51").Value = "Reacción lenta (1)"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Sombra"
        pds.Range("S7").Value = 3
        pds.Range("O9").Value = "Guerrero Acróbata"
        pds.Range("S9").Value = 2
        pds.Range("O11").Value = "Hechicero"
        pds.Range("S11").Value = 3
        pds.Range("M25").Value = 100
        pds.Range("M27").Value = 100
        pds.Range("O25").Value = 80
        pds.Range("O27").Value = 80
        pds.Range("Q93").Value = 100
        pds.Range("Q94").Value = 70
        pds.Range("Q96").Value = 90
        pds.Range("Q97").Value = 60
        pds.Range("K130").Value = 20
        pds.Range("M130").Value = 20
        pds.Range("X130").Value = 2

    def p08(wb: Any) -> None:
        wb.Worksheets("General").Range("F22").Value = "Nyx Extremo"
        wb.Worksheets("General").Range("F23").Value = "Humano"
        wb.Worksheets("General").Range("J23").Value = "Nephilim D'Anjayni"
        wb.Worksheets("General").Range("F24").Value = "Mujer"
        set_base_stats(wb, 8, 6, 9, 7, 8, 8, 9, 9)
        p = wb.Worksheets("Principal")
        p.Range("C35").Value = "Regeneración (2) avanzada"
        p.Range("C36").Value = "Ki imperceptible"
        p.Range("C51").Value = "Exhausto"
        p.Range("C52").Value = "Vulnerable al dolor"
        pds = wb.Worksheets("PDs")
        pds.Range("O7").Value = "Asesino"
        pds.Range("S7").Value = 7
        pds.Range("M25").Value = 240
        pds.Range("M27").Value = 200
        pds.Range("M42").Value = 120
        pds.Range("K163").Value = 60
        pds.Range("X163").Value = 4
        ki = wb.Worksheets("Ki")
        ki.Range("I43").Value = 70
        ki.Range("I45").Value = 20
        ki.Range("I57").Value = 10
        ki.Range("Q50").Value = 10
        el = wb.Worksheets("Elan")
        el.Range("C11").Value = "Mikael"
        el.Range("G11").Value = 50
        c = wb.Worksheets("Combate")
        c.Range("C12").Value = "Gabardina"
        c.Range("AD14").Value = -20
        c.Range("AF14").Value = -10

    return [
        ("01_nivel0_basico", "Personaje Nivel 0 Novel básico", p01),
        ("02_guerrero_armas_armaduras", "Guerrero nivel alto con armaduras combinadas y yelmo", p02),
        ("03_artista_marcial_ki", "Tao con Ki, acumulaciones y habilidades del Ki", p03),
        ("04_hechicero_magia", "Hechicero con vías de magia, Zeón, ACT y ventajas/desventajas", p04),
        ("05_conjurador_invocador", "Conjurador/Invocador con convocación y Sheele familiar", p05),
        ("06_mentalista_psiquico", "Mentalista con disciplinas, CV, potencial psíquico y poderes", p06),
        ("07_multiclase_nephilim_ventajas", "Multiclase Sombra/Guerrero Acróbata/Hechicero Nephilim Sylvain", p07),
        ("08_extremo_nemesis_elan_equipo", "Asesino Nephilim D'Anjayni con Némesis, Elan y modificadores situacionales", p08),
    ]


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="anima_oracle_"))
    print(f"Temp oracle dir: {tmp_dir}")
    excel = None
    try:
        excel = win32com.client.DispatchEx("Excel.Application")
        excel.Visible = False
        excel.DisplayAlerts = False
        excel.ScreenUpdating = False
        excel.EnableEvents = False
        try:
            excel.AutomationSecurity = 3  # msoAutomationSecurityForceDisable (avoid modal macro prompts)
        except Exception:
            pass

        # 1. Generate 8 synthetic golden masters
        for pid, desc, mutator in build_profiles():
            copy_path = tmp_dir / f"{pid}.xlsm"
            shutil.copy2(TEMPLATE_XLSM, copy_path)
            wb = excel.Workbooks.Open(str(copy_path), UpdateLinks=0, ReadOnly=False)
            try:
                mutator(wb)
                wb.Application.CalculateFullRebuild()
                snap = snapshot_workbook(wb, pid, desc, is_real=False)
                out_path = OUT_DIR / f"{pid}.json"
                out_path.write_text(json.dumps(snap, ensure_ascii=False, indent=2), encoding="utf-8")
                print(
                    f"  [OK] {pid}: Nv={snap['expected']['nivelTotal']} "
                    f"PD={snap['expected']['pdTotales']} PV={snap['expected']['pvFinal']} "
                    f"HA={snap['expected']['primarias']['HA']['total']} "
                    f"Zeon={snap['expected']['misticos']['zeonMax']} "
                    f"PotPsi={snap['expected']['psiquicos']['potencialPsi']}"
                )
            finally:
                wb.Close(SaveChanges=False)

        # 2. Also snapshot the 3 real reference character sheets (from temp copies!)
        reals = [
            ("09_real_drago2", "Drago 2.xlsm", "Ficha real de referencia: Drago Zekros (Guerrero Nv 3)"),
            ("10_real_emma6", "Ficha Emma 6 - tecnicista.xlsm", "Ficha real de referencia: Emma Fiore (Tecnicista Nv 6, Némesis + Nigromancia)"),
            ("11_real_ryden5", "Ficha Ryden 5.xlsm", "Ficha real de referencia: Ryden (Maestro en Armas Nv 5)"),
        ]
        for pid, fname, desc in reals:
            src = REF_DIR / fname
            if not src.exists():
                continue
            copy_path = tmp_dir / f"{pid}.xlsm"
            shutil.copy2(src, copy_path)
            wb = excel.Workbooks.Open(str(copy_path), UpdateLinks=0, ReadOnly=True)
            try:
                wb.Application.CalculateFullRebuild()
                snap = snapshot_workbook(wb, pid, desc, is_real=True)
                out_path = OUT_DIR / f"{pid}.json"
                out_path.write_text(json.dumps(snap, ensure_ascii=False, indent=2), encoding="utf-8")
                print(
                    f"  [OK] {pid} (REAL): {snap['inputs']['nombre']} Nv={snap['expected']['nivelTotal']} "
                    f"PD={snap['expected']['pdTotales']} PV={snap['expected']['pvFinal']} "
                    f"HA={snap['expected']['primarias']['HA']['total']}"
                )
            finally:
                wb.Close(SaveChanges=False)

        print(f"\nGenerated all golden masters in {OUT_DIR.relative_to(ROOT)}!")
    except Exception:
        traceback.print_exc()
        raise
    finally:
        if excel is not None:
            try:
                excel.Quit()
            except Exception:
                pass
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
