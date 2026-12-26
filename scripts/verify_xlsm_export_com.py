"""
Verificación forense round-trip del exportador `.xlsm` usando Microsoft Excel REAL vía COM.

Ejecuta automáticamente:
1. `npx tsx scripts/export_via_engine.ts` -> genera `tmp_export_audit/*_exported.xlsm` y `manifest.json`.
2. Abre en Excel COM real (sin macros, DisplayAlerts=False, CorruptLoad=0):
   - La plantilla limpia (`Ficha Anima v8.7.0.xlsm`) como baseline de errores inherentes.
   - Copias temporales de las 4 fichas reales originales (recalculadas).
   - Los 4 archivos exportados de fichas reales.
   - Los 4 archivos exportados de arquetipos creados 100 % en la web.
3. Compara:
   - Integridad estructural (23 hojas exactas, hash SHA-256 de `xl/vbaProject.bin`, conteo de ActiveX/ctrlProps).
   - 0 errores NUEVOS de fórmula respecto a la plantilla en las 23 hojas.
   - Paridad numérica de TODAS las salidas calculadas vs Excel original vs motor web `computeCharacter()`.
   - Idempotencia profunda web `Importar -> Exportar -> Re-importar`.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import warnings
import zipfile

import openpyxl
import win32com.client as win32

warnings.filterwarnings("ignore", category=UserWarning, module="openpyxl")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "tmp_export_audit")
ERR_TOKENS = {"#REF!", "#NAME?", "#VALUE!", "#N/A", "#DIV/0!", "#NUM!"}

STAT_KEYS = ["AGI", "CON", "DES", "FUE", "INT", "PER", "POD", "VOL"]
with open(os.path.join(ROOT, "src", "data", "secondary_skills.json"), encoding="utf-8") as _sf:
    SEC_ROWS = [(x["nombre"], x["filaPDs"]) for x in json.load(_sf)]
PRIMARY_ROWS = [
    ("HA", 25), ("HP", 26), ("HE", 27), ("LlevarArmadura", 28),
    ("KiAGI", 30), ("KiCON", 31), ("KiDES", 32), ("KiFUE", 33), ("KiPOD", 34), ("KiVOL", 35),
    ("AcumAGI", 36), ("AcumCON", 37), ("AcumDES", 38), ("AcumFUE", 39), ("AcumPOD", 40), ("AcumVOL", 41),
    ("CM", 42),
    ("Zeon", 93), ("ACT", 94), ("MultReg", 95), ("ProyMag", 96), ("NivelMagia", 97),
    ("Convocar", 98), ("Controlar", 99), ("Atar", 100), ("Desconvocar", 101),
    ("CV", 111), ("ProyPsi", 112),
]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def zip_structure(path: str):
    with zipfile.ZipFile(path, "r") as z:
        names = set(z.namelist())
        vba_hash = sha256_bytes(z.read("xl/vbaProject.bin")) if "xl/vbaProject.bin" in names else None
        activex = sum(1 for n in names if n.startswith("xl/activeX/"))
        ctrl = sum(1 for n in names if n.startswith("xl/ctrlProps/"))
        draw = sum(1 for n in names if n.startswith("xl/drawings/"))
        return {"vba_hash": vba_hash, "activex": activex, "ctrlProps": ctrl, "drawings": draw}


def num_or_none(v):
    if v is None or v == "" or v == "-":
        return None
    if isinstance(v, bool):
        return 1 if v else 0
    if isinstance(v, (int, float)):
        return v
    try:
        return float(str(v).replace(",", "."))
    except Exception:
        return None


def read_excel_metrics(xlsx_path: str):
    wb = openpyxl.load_workbook(xlsx_path, data_only=True, read_only=True)
    sheet_names = list(wb.sheetnames)
    errors = set()
    err_details = []

    def scan_sheet_errors(sn):
        ws = wb[sn]
        for r_i, row in enumerate(ws.iter_rows(values_only=True), 1):
            for c_i, val in enumerate(row, 1):
                if isinstance(val, str) and val in ERR_TOKENS:
                    key = (sn, r_i, c_i, val)
                    errors.add(key)
                    if len(err_details) < 50:
                        err_details.append({"sheet": sn, "row": r_i, "col": c_i, "val": val})

    for sn in sheet_names:
        scan_sheet_errors(sn)

    wb.close()

    # Re-open non-read_only to pluck exact cells quickly? Better: use openpyxl normal mode only on small sheets!
    wb2 = openpyxl.load_workbook(xlsx_path, data_only=True)

    def g(sn, addr):
        return wb2[sn][addr].value

    stats = {}
    for i, st in enumerate(STAT_KEYS):
        r = 11 + i
        stats[st] = {
            "base": num_or_none(g("Principal", f"E{r}")),
            "mod": num_or_none(g("Principal", f"F{r}")),
            "final": num_or_none(g("Principal", f"G{r}")),
            "bonus": num_or_none(g("Principal", f"H{r}")),
        }

    primarias = {}
    for k, r in PRIMARY_ROWS:
        primarias[k] = {
            "comprado": num_or_none(g("PDs", f"V{r}")),
            "total": num_or_none(g("PDs", f"AA{r}")),
        }

    secundarias = []
    for _i, (nm, r) in enumerate(SEC_ROWS):
        secundarias.append({"nombre": nm, "total": num_or_none(g("PDs", f"AA{r}"))})

    metrics = {
        "sheets": sheet_names,
        "nivelTotal": num_or_none(g("PDs", "R17")),
        "pdTotales": num_or_none(g("PDs", "T17")),
        "pvFinal": num_or_none(g("Principal", "N11")),
        "regeneracionFinal": num_or_none(g("Principal", "J11")),
        "cansancio": num_or_none(g("Principal", "N16")),
        "tamano": num_or_none(g("Principal", "K6")),
        "tipoMovimiento": num_or_none(g("Principal", "J16")),
        "numAcciones": num_or_none(g("Principal", "J32")),
        "presenciaFinal": num_or_none(g("Principal", "J57")),
        "turnoNatFinal": num_or_none(g("Principal", "D31")),
        "stats": stats,
        "resistencias": {
            "RF": num_or_none(g("Principal", "J58")),
            "RE": num_or_none(g("Principal", "J59")),
            "RV": num_or_none(g("Principal", "J60")),
            "RM": num_or_none(g("Principal", "J61")),
            "RP": num_or_none(g("Principal", "J62")),
        },
        "primarias": primarias,
        "secundarias": secundarias,
        "taCuerpo": [num_or_none(g("Combate", f"{c}16")) or 0 for c in ["I", "J", "K", "L", "M", "N", "O"]],
        "taCabeza": [num_or_none(g("Combate", f"{c}15")) or 0 for c in ["I", "J", "K", "L", "M", "N", "O"]],
        "armaduraReqTotal": num_or_none(g("Combate", "H16")) or 0,
        "ki": {
            "cmTotal": num_or_none(g("Ki", "C29")) or 0,
            "cmUsado": num_or_none(g("Ki", "E29")) or 0,
            "kiTotal": num_or_none(g("Ki", "F24")) or 0,
            "acumTotal": num_or_none(g("Ki", "D24")) or 0,
        },
        "misticos": {
            "zeonMax": num_or_none(g("Místicos", "K18")) or 0,
            "regZeonFinal": num_or_none(g("Místicos", "J12")) or 0,
            "actFinal": num_or_none(g("Místicos", "L12")) or 0,
            "nivelMagiaMax": num_or_none(g("Místicos", "C12")) or 0,
            "nivelMagiaUsado": num_or_none(g("Místicos", "E12")) or 0,
            "proyMagOf": num_or_none(g("Místicos", "P12")) or 0,
            "proyMagDef": num_or_none(g("Místicos", "Q12")) or 0,
        },
        "psiquicos": {
            "cvFinal": num_or_none(g("Psíquicos", "C12")) or 0,
            "cvGastados": num_or_none(g("Psíquicos", "E12")) or 0,
            "potencialPsi": num_or_none(g("Psíquicos", "H11")) or 0,
            "proyPsiOf": num_or_none(g("Psíquicos", "P12")) or 0,
            "proyPsiDef": num_or_none(g("Psíquicos", "Q12")) or 0,
        },
        "sheele": {
            "vinculada": str(g("Sheele", "O5") or "No"),
            "zeonMax": num_or_none(g("Sheele", "J9")) or 0,
            "pv": num_or_none(g("Sheele", "J36")) or 0,
            "presencia": num_or_none(g("Sheele", "L27")) or 0,
            "regeneracion": num_or_none(g("Sheele", "J14")) or 0,
            "movimiento": num_or_none(g("Sheele", "J19")) or 0,
        },
        "errors": errors,
        "err_details": err_details,
    }
    wb2.close()
    return metrics


def compare_metrics(label: str, excel_m: dict, eng_m: dict, allow_ki_cm_bug: bool = False):
    diffs = []

    def chk(field, ev, wv, allow_skip=False):
        if allow_skip:
            return
        if ev is None and (wv == 0 or wv is None):
            return
        if ev is None or wv is None:
            diffs.append(f"{field}: Excel={ev} vs Web={wv}")
            return
        if abs(float(ev) - float(wv)) > 1e-6:
            diffs.append(f"{field}: Excel={ev} vs Web={wv}")

    for k in ["nivelTotal", "pdTotales", "pvFinal", "regeneracionFinal", "cansancio", "tamano", "tipoMovimiento", "presenciaFinal", "turnoNatFinal"]:
        chk(k, excel_m[k], eng_m[k])
    for st in STAT_KEYS:
        chk(f"stats.{st}.final", excel_m["stats"][st]["final"], eng_m["stats"][st]["final"])
        chk(f"stats.{st}.bonus", excel_m["stats"][st]["bonus"], eng_m["stats"][st]["bonus"])
    for rk in ["RF", "RE", "RV", "RM", "RP"]:
        chk(f"res.{rk}", excel_m["resistencias"][rk], eng_m["resistencias"][rk])
    for pk, _r in PRIMARY_ROWS:
        chk(f"prim.{pk}.comprado", excel_m["primarias"][pk]["comprado"], eng_m["primarias"][pk]["comprado"])
        chk(f"prim.{pk}.total", excel_m["primarias"][pk]["total"], eng_m["primarias"][pk]["total"])
    for idx, sk in enumerate(eng_m["secundarias"]):
        ev = excel_m["secundarias"][idx]["total"]
        # En el Excel oficial, las secundarias restringidas sin entrenar muestran "-" (None)
        if ev is None:
            continue
        chk(f"sec.{sk['nombre']}", ev, sk["total"])
    for i, dt in enumerate(["FIL", "CON", "PEN", "CAL", "ELE", "FRI", "ENE"]):
        chk(f"taCuerpo.{dt}", excel_m["taCuerpo"][i], eng_m["taCuerpo"][i])
        chk(f"taCabeza.{dt}", excel_m["taCabeza"][i], eng_m["taCabeza"][i])

    chk("ki.cmTotal", excel_m["ki"]["cmTotal"], eng_m["ki"]["cmTotal"])
    chk("ki.cmUsado", excel_m["ki"]["cmUsado"], eng_m["ki"]["cmUsado"], allow_skip=allow_ki_cm_bug)
    chk("ki.kiTotal", excel_m["ki"]["kiTotal"], eng_m["ki"]["kiTotal"])
    chk("ki.acumTotal", excel_m["ki"]["acumTotal"], eng_m["ki"]["acumTotal"])

    chk("misticos.zeonMax", excel_m["misticos"]["zeonMax"], eng_m["misticos"]["zeonMax"])
    chk("misticos.regZeonFinal", excel_m["misticos"]["regZeonFinal"], eng_m["misticos"]["regZeonFinal"])
    chk("misticos.actFinal", excel_m["misticos"]["actFinal"], eng_m["misticos"]["actFinal"])
    chk("misticos.nivelMagiaMax", excel_m["misticos"]["nivelMagiaMax"], eng_m["misticos"]["nivelMagiaMax"])
    chk("misticos.nivelMagiaUsado", excel_m["misticos"]["nivelMagiaUsado"], eng_m["misticos"]["nivelMagiaUsado"])
    chk("misticos.proyMagOf", excel_m["misticos"]["proyMagOf"], eng_m["misticos"]["proyMagOf"])
    chk("misticos.proyMagDef", excel_m["misticos"]["proyMagDef"], eng_m["misticos"]["proyMagDef"])

    chk("psiquicos.cvFinal", excel_m["psiquicos"]["cvFinal"], eng_m["psiquicos"]["cvFinal"])
    chk("psiquicos.cvGastados", excel_m["psiquicos"]["cvGastados"], eng_m["psiquicos"]["cvGastados"])
    chk("psiquicos.potencialPsi", excel_m["psiquicos"]["potencialPsi"], eng_m["psiquicos"]["potencialPsi"])
    chk("psiquicos.proyPsiOf", excel_m["psiquicos"]["proyPsiOf"], eng_m["psiquicos"]["proyPsiOf"])
    chk("psiquicos.proyPsiDef", excel_m["psiquicos"]["proyPsiDef"], eng_m["psiquicos"]["proyPsiDef"])

    if eng_m["sheele"]["vinculada"] != "No":
        chk("sheele.zeonMax", excel_m["sheele"]["zeonMax"], eng_m["sheele"]["zeonMax"])
        chk("sheele.pv", excel_m["sheele"]["pv"], eng_m["sheele"]["pv"])
        chk("sheele.presencia", excel_m["sheele"]["presencia"], eng_m["sheele"]["presencia"])
        chk("sheele.regeneracion", excel_m["sheele"]["regeneracion"], eng_m["sheele"]["regeneracion"])
        chk("sheele.movimiento", excel_m["sheele"]["movimiento"], eng_m["sheele"]["movimiento"])

    return diffs


def recalc_with_excel(excel, src_path: str, dst_path: str):
    shutil.copy2(src_path, dst_path)
    abs_dst = os.path.abspath(dst_path)
    wb = excel.Workbooks.Open(abs_dst, UpdateLinks=0, ReadOnly=False, CorruptLoad=0)
    try:
        excel.CalculateFullRebuild()
        wb.Save()
    finally:
        wb.Close(SaveChanges=False)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print("1) Ejecutando export_via_engine.ts...")
    proc = subprocess.run(
        ["npx.cmd" if os.name == "nt" else "npx", "tsx", "scripts/export_via_engine.ts"],
        cwd=ROOT,
        check=False,
    )
    if proc.returncode != 0:
        sys.exit(proc.returncode)

    with open(os.path.join(OUT_DIR, "manifest.json"), encoding="utf-8") as f:
        manifest = json.load(f)

    template_path = manifest["templatePath"]
    tpl_struct = zip_structure(template_path)

    print("\n2) Abriendo Microsoft Excel COM real para recalcular todas las fichas...")
    excel = win32.DispatchEx("Excel.Application")
    excel.Visible = False
    excel.DisplayAlerts = False
    excel.AutomationSecurity = 3  # desactivar macros durante verificación automática

    report = {"template_struct": tpl_struct, "reals": [], "archetypes": [], "failures": 0}
    try:
        blank_recalc = os.path.join(OUT_DIR, "blank_recalc.xlsm")
        recalc_with_excel(excel, template_path, blank_recalc)
        blank_metrics = read_excel_metrics(blank_recalc)
        blank_sheets = blank_metrics["sheets"]

        novel_base_src = os.path.join(OUT_DIR, "novel_baseline.xlsm")
        novel_recalc = os.path.join(OUT_DIR, "novel_recalc.xlsm")
        recalc_with_excel(excel, novel_base_src, novel_recalc)
        novel_metrics = read_excel_metrics(novel_recalc)

        # Baseline = errores inherentes de la plantilla vacía + plantilla con Categoría_1='Novel' (Tablas!AN850 / PDs!AE46)
        blank_errors = blank_metrics["errors"] | novel_metrics["errors"]
        print(f"  Plantilla limpia: {len(blank_sheets)} hojas, {len(blank_metrics['errors'])} errores plantilla vacía, {len(blank_errors)} con Categoría_1='Novel'.")

        # --- PRUEBA 1 & 2: Fichas reales ---
        print("\n=== PRUEBA 1 & 2: FICHAS REALES (ROUND-TRIP + EXCEL COM + IDEMPOTENCIA) ===")
        for item in manifest["reals"]:
            slug = item["slug"]
            orig_recalc = os.path.join(OUT_DIR, f"{slug}_orig_recalc.xlsm")
            exp_recalc = os.path.join(OUT_DIR, f"{slug}_exp_recalc.xlsm")

            exp_struct = zip_structure(item["exportedFile"])
            struct_ok = (
                exp_struct["vba_hash"] == tpl_struct["vba_hash"]
                and exp_struct["activex"] == tpl_struct["activex"]
                and exp_struct["ctrlProps"] == tpl_struct["ctrlProps"]
                and exp_struct["drawings"] == tpl_struct["drawings"]
            )

            recalc_with_excel(excel, item["sourceFile"], orig_recalc)
            recalc_with_excel(excel, item["exportedFile"], exp_recalc)

            orig_m = read_excel_metrics(orig_recalc)
            exp_m = read_excel_metrics(exp_recalc)

            sheets_ok = exp_m["sheets"] == blank_sheets
            new_errors = exp_m["errors"] - blank_errors - orig_m["errors"]
            # Also track errors that are only new vs blank (ignoring Grimorio de Vía when J6 selected)
            diffs_vs_web = compare_metrics(slug, exp_m, item["engine"], allow_ki_cm_bug=item["allowKiCmBug"])
            diffs_vs_orig = compare_metrics(slug + "_orig", exp_m, orig_m, allow_ki_cm_bug=item["allowKiCmBug"])
            idemp_diffs = item["idempotenceDiffs"]

            # La idempotencia final se verifica sobre el .xlsm recalculado por Excel COM (ver paso 3)
            ok = struct_ok and sheets_ok and len(new_errors) == 0 and len(diffs_vs_web) == 0 and len(diffs_vs_orig) == 0
            if not ok:
                report["failures"] += 1

            print(
                f"  [{'PASS' if ok else 'FAIL'}] {slug}: sheets={len(exp_m['sheets'])} vba_ok={exp_struct['vba_hash'] == tpl_struct['vba_hash']} "
                f"new_err={len(new_errors)} diff_web={len(diffs_vs_web)} diff_orig={len(diffs_vs_orig)} pre_recalc_idemp={len(idemp_diffs)}"
            )
            if not struct_ok:
                print(f"    STRUCT: tpl={tpl_struct} exp={exp_struct}")
            if new_errors:
                print(f"    NEW ERRORS (sample): {sorted(list(new_errors))[:15]}")
            if diffs_vs_web:
                print(f"    DIFF VS WEB: {diffs_vs_web[:20]}")
            if diffs_vs_orig:
                print(f"    DIFF VS ORIG: {diffs_vs_orig[:20]}")
            if idemp_diffs:
                print(f"    IDEMPOTENCE DIFFS: {idemp_diffs[:20]}")

            report["reals"].append({
                "slug": slug,
                "sourceFile": os.path.basename(item["sourceFile"]),
                "ok": ok,
                "struct_ok": struct_ok,
                "sheets_count": len(exp_m["sheets"]),
                "vba_intact": exp_struct["vba_hash"] == tpl_struct["vba_hash"],
                "new_errors": sorted([f"{s}!R{r}C{c}={v}" for (s, r, c, v) in new_errors])[:30],
                "diffs_vs_web": diffs_vs_web,
                "diffs_vs_orig": diffs_vs_orig,
                "idemp_diffs": idemp_diffs,
                "exportStats": item["exportStats"],
                "summary": {
                    "nivel": [orig_m["nivelTotal"], exp_m["nivelTotal"], item["engine"]["nivelTotal"]],
                    "pdTotales": [orig_m["pdTotales"], exp_m["pdTotales"], item["engine"]["pdTotales"]],
                    "pv": [orig_m["pvFinal"], exp_m["pvFinal"], item["engine"]["pvFinal"]],
                    "turno": [orig_m["turnoNatFinal"], exp_m["turnoNatFinal"], item["engine"]["turnoNatFinal"]],
                    "ha": [orig_m["primarias"]["HA"]["total"], exp_m["primarias"]["HA"]["total"], item["engine"]["primarias"]["HA"]["total"]],
                    "kiCmUsado": [orig_m["ki"]["cmUsado"], exp_m["ki"]["cmUsado"], item["engine"]["ki"]["cmUsado"]],
                    "zeonMax": [orig_m["misticos"]["zeonMax"], exp_m["misticos"]["zeonMax"], item["engine"]["misticos"]["zeonMax"]],
                    "nmUsado": [orig_m["misticos"]["nivelMagiaUsado"], exp_m["misticos"]["nivelMagiaUsado"], item["engine"]["misticos"]["nivelMagiaUsado"]],
                },
            })

        # --- PRUEBA 3: Arquetipos creados 100 % en la web ---
        print("\n=== PRUEBA 3: ARQUETIPOS CREADOS 100 % EN LA WEB (EXCEL COM VS MOTOR WEB) ===")
        for item in manifest["archetypes"]:
            slug = item["slug"]
            exp_recalc = os.path.join(OUT_DIR, f"{slug}_exp_recalc.xlsm")
            exp_struct = zip_structure(item["exportedFile"])
            struct_ok = (
                exp_struct["vba_hash"] == tpl_struct["vba_hash"]
                and exp_struct["activex"] == tpl_struct["activex"]
                and exp_struct["ctrlProps"] == tpl_struct["ctrlProps"]
                and exp_struct["drawings"] == tpl_struct["drawings"]
            )
            recalc_with_excel(excel, item["exportedFile"], exp_recalc)
            exp_m = read_excel_metrics(exp_recalc)

            sheets_ok = exp_m["sheets"] == blank_sheets
            new_errors = exp_m["errors"] - blank_errors
            # Bugs conocidos de la plantilla oficial v8.7.0 (no modificamos fórmulas <f> del Excel):
            # - DEC-022: Tablas!AB2013 evalúa W2013-AF2013 ('-'-(-pen)) si Baile sin entrenar + penNatural < 0.
            # - PDs!T114:T119 evalúa VLOOKUP(M114, Tablas!$D$1210:$R$1225, ...) usando el coste numérico M en vez del nombre E.
            known_upstream = {("Tablas", 2013, 28, "#VALUE!")} | {
                ("PDs", r, 20, "#N/A") for r in range(114, 120)
            }
            upstream_hits = sorted(list(new_errors & known_upstream))
            new_errors = new_errors - known_upstream
            diffs_vs_web = compare_metrics(slug, exp_m, item["engine"])

            ok = struct_ok and sheets_ok and len(new_errors) == 0 and len(diffs_vs_web) == 0
            if not ok:
                report["failures"] += 1

            print(
                f"  [{'PASS' if ok else 'FAIL'}] {slug}: sheets={len(exp_m['sheets'])} vba_ok={exp_struct['vba_hash'] == tpl_struct['vba_hash']} "
                f"new_err={len(new_errors)} upstream_quirk={len(upstream_hits)} diff_web={len(diffs_vs_web)}"
            )
            if upstream_hits:
                print(f"    UPSTREAM TEMPLATE QUIRK (DEC-022): {upstream_hits}")
            if new_errors:
                print(f"    NEW ERRORS (sample): {sorted(list(new_errors))[:15]}")
            if diffs_vs_web:
                print(f"    DIFF VS WEB: {diffs_vs_web[:25]}")

            report["archetypes"].append({
                "slug": slug,
                "label": item["label"],
                "ok": ok,
                "struct_ok": struct_ok,
                "sheets_count": len(exp_m["sheets"]),
                "vba_intact": exp_struct["vba_hash"] == tpl_struct["vba_hash"],
                "new_errors": sorted([f"{s}!R{r}C{c}={v}" for (s, r, c, v) in new_errors])[:30],
                "diffs_vs_web": diffs_vs_web,
                "exportStats": item["exportStats"],
                "summary": {
                    "nivel": [exp_m["nivelTotal"], item["engine"]["nivelTotal"]],
                    "pdTotales": [exp_m["pdTotales"], item["engine"]["pdTotales"]],
                    "pv": [exp_m["pvFinal"], item["engine"]["pvFinal"]],
                    "turno": [exp_m["turnoNatFinal"], item["engine"]["turnoNatFinal"]],
                    "ha": [exp_m["primarias"]["HA"]["total"], item["engine"]["primarias"]["HA"]["total"]],
                    "kiCmUsado": [exp_m["ki"]["cmUsado"], item["engine"]["ki"]["cmUsado"]],
                    "zeonMax": [exp_m["misticos"]["zeonMax"], item["engine"]["misticos"]["zeonMax"]],
                    "cvFinal": [exp_m["psiquicos"]["cvFinal"], item["engine"]["psiquicos"]["cvFinal"]],
                    "potPsi": [exp_m["psiquicos"]["potencialPsi"], item["engine"]["psiquicos"]["potencialPsi"]],
                    "sheeleZeon": [exp_m["sheele"]["zeonMax"], item["engine"]["sheele"]["zeonMax"]],
                },
            })
    finally:
        excel.Quit()

    print("\n3) Verificando idempotencia profunda post-Excel COM (Importar -> Exportar -> Excel COM -> Re-importar)...")
    reimp_proc = subprocess.run(
        ["npx.cmd" if os.name == "nt" else "npx", "tsx", "scripts/export_via_engine.ts", "--check-reimport"],
        cwd=ROOT,
        check=False,
    )
    reimp_path = os.path.join(OUT_DIR, "reimport_post_excel.json")
    reimp_data = {}
    if os.path.exists(reimp_path):
        with open(reimp_path, encoding="utf-8") as rf:
            reimp_data = json.load(rf)
    report["reimport_post_excel"] = reimp_data
    if reimp_proc.returncode != 0:
        report["failures"] += 1

    out_json = os.path.join(OUT_DIR, "audit_report.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)

    print(f"\nReporte guardado en {out_json}")
    fails = report["failures"]
    print(f"RESULTADO FINAL: {'PASS 100 %' if fails == 0 else f'FAIL ({fails} casos con diferencias)'}")
    sys.exit(0 if report["failures"] == 0 else 1)


if __name__ == "__main__":
    main()
