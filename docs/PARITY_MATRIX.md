# PARITY_MATRIX.md — Contrato de Paridad con `Ficha Anima v8.7.0.xlsm`

Generado automáticamente desde `./analysis/` (no editar IDs manualmente).
Verificado programáticamente en Fase 6 por `scripts/verify_parity_complete.py`.

- **Fuente:** `referencia\Ficha Anima v8.7.0.xlsm` (SHA-256: `d786f7a248be0199...`)
- **Hojas:** 23 (17 visibles, 6 ocultas)
- **Fórmulas totales:** 35,424 (24,385 patrones R1C1 únicos)
- **Módulos VBA:** 34 (36 procedimientos, 2995 líneas)
- **Bloques de tablas detectados:** 821 | **Rangos con nombre:** 662

---

## 1. Hojas y Módulos del Libro (`MOD-XX`)

| ID | Estado | Hoja | Visibilidad | Fórmulas | Patrones | Implementación / Equivalente | Test |
|---|---|---|---|---:|---:|---|---|
| MOD-01 | [x] Completado | `DISCLAIMER` | `visible` | 1 | 1 | `src/ui/components/DisclaimerDialog.tsx` | `tests/e2e/app.spec.ts` |
| MOD-02 | [x] Completado | `Resumen` | `visible` | 101 | 101 | `src/ui/components/ResumenGeneralView.tsx` | `tests/e2e/app.spec.ts` |
| MOD-03 | [x] Completado | `General` | `visible` | 19 | 19 | `src/ui/components/ResumenGeneralView.tsx`, `src/ui/components/InventarioView.tsx` | `tests/e2e/app.spec.ts` |
| MOD-04 | [x] Completado | `NamedRangesList` | `hidden` | 1,330 | 653 | Equiv. web: esquemas Zod `src/data/schemas.ts`, `src/engine/types.ts` | `scripts/verify_phase3.ts` |
| MOD-05 | [x] Completado | `Principal` | `visible` | 637 | 553 | `src/engine/characteristics.ts`, `src/ui/components/CaracteristicasView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-06 | [x] Completado | `PDs` | `visible` | 2,380 | 1,707 | `src/engine/development.ts`, `src/engine/secondarySkills.ts`, `src/ui/components/DesarrolloView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-07 | [x] Completado | `Combate` | `visible` | 844 | 688 | `src/engine/combat.ts`, `src/ui/components/CombateView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-08 | [x] Completado | `Ki` | `visible` | 290 | 264 | `src/engine/ki.ts`, `src/ui/components/KiView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-09 | [x] Completado | `Creación de Técnicas` | `visible` | 2,423 | 1,754 | `src/engine/ki.ts`, `src/ui/components/KiView.tsx` | `tests/engine/mechanics.test.ts`, `tests/e2e/app.spec.ts` |
| MOD-10 | [x] Completado | `Místicos` | `visible` | 827 | 669 | `src/engine/magic.ts`, `src/ui/components/MagiaView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-11 | [x] Completado | `Metamagia` | `visible` | 122 | 55 | `src/engine/magic.ts`, `src/ui/components/MagiaView.tsx` | `tests/engine/subsystems.test.ts` |
| MOD-12 | [x] Completado | `Sheele` | `visible` | 321 | 294 | `src/engine/sheeleAndElan.ts`, `src/ui/components/MagiaView.tsx` | `tests/engine/golden_masters.test.ts`, `tests/engine/subsystems.test.ts` |
| MOD-13 | [x] Completado | `Psíquicos` | `visible` | 296 | 269 | `src/engine/psychic.ts`, `src/ui/components/PsiquicosView.tsx` | `tests/engine/golden_masters.test.ts` |
| MOD-14 | [x] Completado | `Elan` | `visible` | 180 | 180 | `src/engine/sheeleAndElan.ts`, `src/ui/components/VentajasElanView.tsx` | `tests/engine/subsystems.test.ts` |
| MOD-15 | [x] Completado | `Personalización` | `visible` | 388 | 322 | `src/ui/components/CombateView.tsx`, `src/ui/components/CaracteristicasView.tsx` | `tests/engine/subsystems.test.ts` |
| MOD-16 | [x] Completado | `Tablas` | `hidden` | 18,576 | 13,250 | `src/data/core_tables.json`, `src/data/races.json`, `src/data/categories.json`, `src/data/equipment.json` | `scripts/verify_phase3.ts` |
| MOD-17 | [x] Completado | `Tablas Técnicas` | `hidden` | 1,644 | 578 | `src/data/ki_techniques.json` | `scripts/verify_phase3.ts` |
| MOD-18 | [x] Completado | `Tablas Magia` | `hidden` | 782 | 2 | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| MOD-19 | [x] Completado | `Tablas Sheele` | `hidden` | 410 | 95 | `src/data/sheele.json` | `scripts/verify_phase3.ts` |
| MOD-20 | [x] Completado | `Tablas psiquica` | `hidden` | 1,128 | 636 | `src/data/psychic.json` | `scripts/verify_phase3.ts` |
| MOD-21 | [x] Completado | `Grimorio Magia` | `visible` | 452 | 447 | `src/ui/components/MagiaView.tsx`, `src/ui/components/PrintSheetView.tsx` | `tests/e2e/app.spec.ts` |
| MOD-22 | [x] Completado | `Grimorio de Vía` | `visible` | 1,297 | 1,186 | `src/ui/components/MagiaView.tsx` | `tests/e2e/app.spec.ts` |
| MOD-23 | [x] Completado | `Grimorio Psíquica` | `visible` | 976 | 911 | `src/ui/components/PsiquicosView.tsx` | `tests/e2e/app.spec.ts` |

---

## 2. Macros y Procedimientos VBA (`VBA-XX`)

| ID | Estado | Módulo | Procedimiento | Tipo | Líneas | Trigger UI / Acción | Implementación / Equivalente | Test |
|---|---|---|---|---|---:|---|---|---|
| VBA-01 | [x] Equivalente | `Sheet2.cls` | `ComboPrincipal_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-02 | [x] Equivalente | `Sheet10.cls` | `BtnKi_Click` | `Sub` | 19 | Evento | `src/ui/components/ResumenGeneralView.tsx` (`mostrarKi`) | `tests/e2e/app.spec.ts` |
| VBA-03 | [x] Equivalente | `Sheet10.cls` | `BtnMagia_Click` | `Sub` | 24 | Evento | `src/ui/components/ResumenGeneralView.tsx` (`mostrarMagia`) | `tests/e2e/app.spec.ts` |
| VBA-04 | [x] Equivalente | `Sheet10.cls` | `BtnPsiquica_Click` | `Sub` | 18 | Evento | `src/ui/components/ResumenGeneralView.tsx` (`mostrarPsiquica`) | `tests/e2e/app.spec.ts` |
| VBA-05 | [x] Equivalente | `Sheet10.cls` | `BtnPoderes_Click` | `Sub` | 13 | Evento | `src/ui/components/ResumenGeneralView.tsx` (`mostrarPoderes`) | `tests/e2e/app.spec.ts` |
| VBA-06 | [x] Equivalente | `Sheet1.cls` | `ComboGeneral_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-07 | [x] Equivalente | `Sheet3.cls` | `ComboPDs_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-08 | [x] Equivalente | `Sheet4.cls` | `ComboCombate_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-09 | [x] Equivalente | `Sheet6.cls` | `ComboMisticos_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-10 | [x] Equivalente | `Hoja2.cls` | `ComboSheele_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-11 | [x] Equivalente | `Sheet8.cls` | `ComboPsiquicos_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-12 | [x] Equivalente | `Sheet5.cls` | `ComboKi_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-13 | [x] Equivalente | `Hoja11.cls` | `ComboGrimorioPsiquica_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-14 | [x] Equivalente | `Hoja12.cls` | `ComboCreaciondeTecnicas_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-15 | [x] Equivalente | `Sheet9.cls` | `ComboElanyPersonalizacion_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-16 | [x] Equivalente | `Hoja7.cls` | `ComboGrimorioMagia_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-17 | [x] Equivalente | `Fit_Image_2.bas` | `Fit_Image_2` | `Sub` | 55 | General:Ajustar | `src/ui/components/ResumenGeneralView.tsx` (`object-contain`) | `tests/e2e/app.spec.ts` |
| VBA-18 | [x] Equivalente | `Mode_Presentation.bas` | `Mode_Presentation` | `Sub` | 49 | Macro interna | Supersedida en web: la UI ya es siempre de presentación (`src/App.tsx`) | `tests/e2e/app.spec.ts` |
| VBA-19 | [x] Equivalente | `Hoja10.cls` | `ComboGrimorioMagia_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-20 | [x] Equivalente | `Mode_Edition.bas` | `Mode_Edition` | `Sub` | 36 | Macro interna | Supersedida en web: edición libre sin bloqueo Excel (`src/App.tsx`) | `tests/e2e/app.spec.ts` |
| VBA-21 | [x] Equivalente | `ExportPDF.bas` | `ExportPDF` | `Sub` | 138 | Resumen:Guardar     PDF | `src/ui/components/PrintSheetView.tsx` (`window.print()`) | `tests/e2e/app.spec.ts` |
| VBA-22 | [x] Equivalente | `ExportPDF.bas` | `deletePDF` | `Sub` | 8 | Macro interna | Supersedida en web: impresión nativa navegador (`src/ui/components/PrintSheetView.tsx`) | `tests/e2e/app.spec.ts` |
| VBA-23 | [x] Equivalente | `ExportPDF.bas` | `FillPDFResumen` | `Sub` | 100 | Macro interna | `src/ui/components/PrintSheetView.tsx` (sección Resumen) | `tests/e2e/app.spec.ts` |
| VBA-24 | [x] Equivalente | `ExportPDF.bas` | `MoveImageToSummary` | `Sub` | 63 | Macro interna | `src/ui/components/PrintSheetView.tsx` (retrato en cabecera) | `tests/e2e/app.spec.ts` |
| VBA-25 | [x] Equivalente | `ExportPDF.bas` | `FillPDFSheele` | `Sub` | 92 | Macro interna | `src/ui/components/PrintSheetView.tsx` (`pdfMostrarSheele`) | `tests/e2e/app.spec.ts` |
| VBA-26 | [x] Equivalente | `ExportPDF.bas` | `FillPDFEquipo` | `Sub` | 92 | Macro interna | `src/ui/components/PrintSheetView.tsx` (`pdfMostrarEquipo`) | `tests/e2e/app.spec.ts` |
| VBA-27 | [x] Equivalente | `ExportPDF.bas` | `FillPDFNotes` | `Sub` | 138 | Macro interna | `src/ui/components/PrintSheetView.tsx` (`pdfMostrarNotas`) | `tests/e2e/app.spec.ts` |
| VBA-28 | [x] Equivalente | `ExportPDF.bas` | `ThinBorders` | `Sub` | 11 | Macro interna | `src/index.css` (`@media print` bordes finos) | `tests/e2e/app.spec.ts` |
| VBA-29 | [x] Equivalente | `ExportPDF.bas` | `Progress` | `Sub` | 14 | Macro interna | Supersedida en web: render síncrono instantáneo (`src/ui/components/PrintSheetView.tsx`) | `tests/e2e/app.spec.ts` |
| VBA-30 | [x] Equivalente | `Sheet12.cls` | `ComboElanyPersonalizacion_LostFocus` | `Sub` | 11 | Macro interna | Equiv. web: `<select>`/buscadores React en `src/ui/components/` | `tests/e2e/app.spec.ts` |
| VBA-31 | [x] Equivalente | `SelectUnlockedCells.bas` | `SelectUnlockedCells` | `Sub` | 21 | Macro interna | Supersedida en web: campos editables nativos sin protección de hoja | `tests/e2e/app.spec.ts` |
| VBA-32 | [x] Equivalente | `ExportPDFGrimorio.bas` | `ExportPDFGrimorio` | `Sub` | 62 | Grimorio Magia:Guardar     PDF, Grimorio de Vía:Guardar     PDF, Grimorio Psíquica:Guardar     PDF, Creación de Técnicas:Guardar     PDF | `src/ui/components/PrintSheetView.tsx` (modo Grimorio / Técnicas) | `tests/e2e/app.spec.ts` |
| VBA-33 | [x] Equivalente | `Fit_Image_1.bas` | `Fit_Image_1` | `Sub` | 55 | General:Ajustar | `src/ui/components/ResumenGeneralView.tsx` (`object-contain`) | `tests/e2e/app.spec.ts` |
| VBA-34 | [x] Equivalente | `GenerateLight.bas` | `GenerateLight` | `Sub` | 55 | Resumen:Generar     Lite | Equiv. web: JSON ligero + IndexedDB (`src/engine/presets.ts`, `src/db/charactersDb.ts`) | `tests/engine/mechanics.test.ts` |
| VBA-35 | [x] Equivalente | `Módulo1.bas` | `ExportNamedRanges` | `Sub` | 26 | Macro interna | Supersedida por auditoría: `analysis/03_named_ranges_and_validations.json` | `scripts/reverse_engineer/verify_phase1.py` |
| VBA-36 | [x] Equivalente | `Módulo2.bas` | `ExportNamedRanges` | `Sub` | 26 | Macro interna | Supersedida por auditoría: `analysis/03_named_ranges_and_validations.json` | `scripts/reverse_engineer/verify_phase1.py` |

---

## 3. Tablas y Catálogos Internos (`TBL-XX`)

Cada tabla extraída a `src/data/` debe coincidir exactamente con el origen y conteo de filas de `./analysis/05_data_tables_inventory.json`.

| ID | Estado | Catálogo / Tabla | Origen en Excel (Rango / Filas) | Archivo `src/data/` | Test |
|---|---|---|---|---|---|
| TBL-01 | [x] Completado | Tabla de Bonos de Características | `Tablas!C14:E33 (20 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-02 | [x] Completado | Tabla de Fuerza (carga/daño) | `Tablas!G14:J33 (20 filas, 4 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-03 | [x] Completado | Tabla de Alcance por Fuerza | `Tablas!L14:N33 (20 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-04 | [x] Completado | Tabla de Acumulaciones de Ki | `Tablas!P14:Q33 (20 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-05 | [x] Completado | Tabla de Regeneración | `Tablas!C38:H65 (28 filas, 6 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-06 | [x] Completado | Tabla de Tipo de Movimiento | `Tablas!J38:K57 (20 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-07 | [x] Completado | Tabla de Valores Base | `Tablas!M37:O56 (20 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-08 | [x] Completado | Tabla de Número de Acciones | `Tablas!Q38:R45 (8 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-09 | [x] Completado | Tabla de Límites de Secundarias | `Tablas!T42:U45 (4 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-10 | [x] Completado | Tabla de Dificultades | `Tablas!T26:U38 (13 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-11 | [x] Completado | Tabla de Gnosis | `Tablas!W27:Y37 (11 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-12 | [x] Completado | Tabla de Cordura | `Tablas!AA27:AC36 (10 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-13 | [x] Completado | Tabla de Fama | `Tablas!AE27:AG34 (8 filas, 3 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-14 | [x] Completado | Tabla de Idiomas | `Tablas!AI27:AJ46 (20 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-15 | [x] Completado | Tabla de Creación de Seres | `Tablas!W47:AF54 (8 filas, 10 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-16 | [x] Completado | Tabla de Experiencia Total (Niveles 0-20+) | `Tablas!C69:N99 (31 filas, 12 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-17 | [x] Completado | Tabla de Experiencia Necesaria | `Tablas!P69:AA99 (31 filas, 12 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-18 | [x] Completado | Géneros, Etnias, Clases Sociales, Regiones, Lenguas | `Tablas!C138:C194 (57 filas, 1 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-19 | [x] Completado | Razas y Nephilims | `Tablas!J109:BL129 (21 filas, 55 cols)` | `src/data/races.json` | `scripts/verify_phase3.ts` |
| TBL-20 | [x] Completado | Raíces Culturales | `Tablas!G141:DF196 (56 filas, 104 cols)` | `src/data/cultural_roots.json` | `scripts/verify_phase3.ts` |
| TBL-21 | [x] Completado | Categorías y Costes/Bonos Base | `Tablas!D202:CI223 (22 filas, 84 cols)` | `src/data/categories.json` | `scripts/verify_phase3.ts` |
| TBL-22 | [x] Completado | Bonos Base por Categoría | `Tablas!E224:CE225 (2 filas, 79 cols)` | `src/data/categories.json` | `scripts/verify_phase3.ts` |
| TBL-23 | [x] Completado | Bonos Base por Raza | `Tablas!K130:AB131 (2 filas, 18 cols)` | `src/data/races.json` | `scripts/verify_phase3.ts` |
| TBL-24 | [x] Completado | Habilidades Secundarias (Oficiales + Extra) | `Tablas!M281:M336 (56 filas, 1 cols)` | `src/data/secondary_skills.json` | `scripts/verify_phase3.ts` |
| TBL-25 | [x] Completado | Legados de Sangre | `Tablas!N235:S257 (23 filas, 6 cols)` | `src/data/advantages.json` | `scripts/verify_phase3.ts` |
| TBL-26 | [x] Completado | Ventajas y Desventajas (Comunes, Don, Psi, Trasfondo, Desv.) | `Tablas!E256:J569 (314 filas, 6 cols)` | `src/data/advantages.json` | `scripts/verify_phase3.ts` |
| TBL-27 | [x] Completado | Armaduras | `Tablas!D580:R632 (53 filas, 15 cols)` | `src/data/equipment.json` | `scripts/verify_phase3.ts` |
| TBL-28 | [x] Completado | Yelmos | `Tablas!V619:AI628 (10 filas, 14 cols)` | `src/data/equipment.json` | `scripts/verify_phase3.ts` |
| TBL-29 | [x] Completado | Armas y Escudos | `Tablas!D638:Y840 (203 filas, 22 cols)` | `src/data/equipment.json` | `scripts/verify_phase3.ts` |
| TBL-30 | [x] Completado | Municiones | `Tablas!AC801:AV824 (24 filas, 20 cols)` | `src/data/equipment.json` | `scripts/verify_phase3.ts` |
| TBL-31 | [x] Completado | Penalizador Arma Distinta | `Tablas!T578:U581 (4 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-32 | [x] Completado | Tablas de Armas y Arquetipos | `Tablas!X586:AA601 (16 filas, 4 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-33 | [x] Completado | Tipologías de Armas | `Tablas!X603:AA614 (12 filas, 4 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-34 | [x] Completado | Armas Enormes y Calidades | `Tablas!AE598:AK600 (3 filas, 7 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-35 | [x] Completado | Cualidades y Características Géminis | `Tablas!AH579:AK586 (8 filas, 4 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-36 | [x] Completado | Equipo de Artes Marciales | `Tablas!AC590:AF594 (5 filas, 4 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-37 | [x] Completado | Artes Marciales (Básicas/Avanzadas/Bonos) | `Tablas!D850:AC939 (90 filas, 26 cols)` | `src/data/combat_arts.json` | `scripts/verify_phase3.ts` |
| TBL-38 | [x] Completado | Tablas de Armas de Artes Marciales | `Tablas!E947:N977 (31 filas, 10 cols)` | `src/data/combat_arts.json` | `scripts/verify_phase3.ts` |
| TBL-39 | [x] Completado | Tablas de Estilo de Combate | `Tablas!R947:AB968 (22 filas, 11 cols)` | `src/data/combat_arts.json` | `scripts/verify_phase3.ts` |
| TBL-40 | [x] Completado | Ars Magnus | `Tablas!E985:R1046 (62 filas, 14 cols)` | `src/data/combat_arts.json` | `scripts/verify_phase3.ts` |
| TBL-41 | [x] Completado | Tablas Sobrenaturales (Místicas/Psíquicas) | `Tablas!E1051:L1053 (3 filas, 8 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-42 | [x] Completado | Catálogo Completo de Conjuros (`Tablas Magia`) | `Tablas Magia!D6:Z680 (675 filas, 23 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-43 | [x] Completado | Vías de Magia y Opuestas | `Tablas!E1089:K1099 (11 filas, 7 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-44 | [x] Completado | Subvías: Vías Permitidas / Prohibidas | `Tablas!M1120:W1133 (14 filas, 11 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-45 | [x] Completado | Nivel de Magia y Límites | `Tablas!P1065:Q1084 (20 filas, 2 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-46 | [x] Completado | Número de Conjuros Libre Acceso | `Tablas!S1065:U1084 (20 filas, 3 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-47 | [x] Completado | Magia Innata, Coste Conjuros, Desequilibrio Elemental | `Tablas!E1104:F1113 (10 filas, 2 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-48 | [x] Completado | Teoremas de Magia y Magia Natural | `Tablas!G1078:H1082 (5 filas, 2 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-49 | [x] Completado | Especializaciones de Conjurador e Invocaciones | `Tablas!Z1065:Z1239 (175 filas, 1 cols)` | `src/data/magic.json` | `scripts/verify_phase3.ts` |
| TBL-50 | [x] Completado | Disciplinas Psíquicas | `Tablas!D1190:N1202 (13 filas, 11 cols)` | `src/data/psychic.json` | `scripts/verify_phase3.ts` |
| TBL-51 | [x] Completado | Poderes Psíquicos (`Tablas psiquica`) | `Tablas psiquica!D7:T145 (139 filas, 17 cols)` | `src/data/psychic.json` | `scripts/verify_phase3.ts` |
| TBL-52 | [x] Completado | Potencial Psíquico y Potencial por CV | `Tablas!W1064:X1083 (20 filas, 2 cols)` | `src/data/psychic.json` | `scripts/verify_phase3.ts` |
| TBL-53 | [x] Completado | Patrones Mentales | `Tablas!D1210:W1225 (16 filas, 20 cols)` | `src/data/psychic.json` | `scripts/verify_phase3.ts` |
| TBL-54 | [x] Completado | Habilidades Esenciales (Criaturas) | `Tablas!E1249:J1455 (207 filas, 6 cols)` | `src/data/creatures.json` | `scripts/verify_phase3.ts` |
| TBL-55 | [x] Completado | Poderes de Criatura y Listas | `Tablas!O1249:S1755 (507 filas, 5 cols)` | `src/data/creatures.json` | `scripts/verify_phase3.ts` |
| TBL-56 | [x] Completado | Elan (14 Deidades + Personalizado) | `Tablas!E1764:R1963 (200 filas, 14 cols)` | `src/data/elan.json` | `scripts/verify_phase3.ts` |
| TBL-57 | [x] Completado | Modificadores de Elan | `Tablas!T1764:Y1884 (98 filas, 6 cols)` | `src/data/elan.json` | `scripts/verify_phase3.ts` |
| TBL-58 | [x] Completado | Efectos de Técnicas de Ki (`Tablas Técnicas` C8:L643) | `Tablas Técnicas!C8:L643` | `src/data/ki_techniques.json` | `scripts/verify_phase3.ts` |
| TBL-59 | [x] Completado | Lista y Clases de Efectos Técnicas (`Tablas Técnicas` O8:X88) | `Tablas Técnicas!O8:X88` | `src/data/ki_techniques.json` | `scripts/verify_phase3.ts` |
| TBL-60 | [x] Completado | Desventajas de Técnicas de Ki (`Tablas Técnicas` O198:S301) | `Tablas Técnicas!O198:S301` | `src/data/ki_techniques.json` | `scripts/verify_phase3.ts` |
| TBL-61 | [x] Completado | Reducción de CM/Ki y Elementos/Legado (`Tablas Técnicas` O91:P105) | `Tablas Técnicas!O91:P105` | `src/data/ki_techniques.json` | `scripts/verify_phase3.ts` |
| TBL-62 | [x] Completado | Tipos y Mejoras de Sheele (`Tablas Sheele` C4:G12, C89:L198) | `Tablas Sheele!C89:L198` | `src/data/sheele.json` | `scripts/verify_phase3.ts` |
| TBL-63 | [x] Completado | Escala Zeón / Controlar de Sheele (`Tablas Sheele` I4:J13, C17:N25) | `Tablas Sheele!I4:J13` | `src/data/sheele.json` | `scripts/verify_phase3.ts` |
| TBL-64 | [x] Completado | Elementos y Críticos Ki | `Tablas!O1110:P1115 (6 filas, 2 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |
| TBL-65 | [x] Completado | Opciones de Aplicación de Raíces Culturales / Cercanía Dragón | `Tablas!F112:F117 (6 filas, 1 cols)` | `src/data/core_tables.json` | `scripts/verify_phase3.ts` |

---

## 4. Motores y Mecánicas de Cálculo (`CALC-XX`)

| ID | Estado | Mecánica / Cálculo | Hojas / Referencias Excel | Módulo `src/engine/` | Test |
|---|---|---|---|---|---|
| CALC-01 | [x] Completado | Características base, raza, edad, bonos, penalizadores y modificadores temporales | Principal, Personalización | `src/engine/characteristics.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-02 | [x] Completado | Cálculo de Bono de Característica (`Tabla_BonoStats`) y Presencia | Principal, Tablas | `src/engine/characteristics.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-03 | [x] Completado | Cálculo de PV (Vida), Regeneración, Cansancio, Tipo de Movimiento y Carga/Fuerza | Principal, Tablas | `src/engine/characteristics.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-04 | [x] Completado | Resistencias (RF, RE, RV, RM, RP) con base, característica, raza, ventajas y especiales | Principal, Personalización | `src/engine/characteristics.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-05 | [x] Completado | Turno Natural y Ajuste de Nivel (Raza / Nephilim / Ventajas / Poderes) | Principal, General | `src/engine/characteristics.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-06 | [x] Completado | Progresión de Nivel (0-20+), XP total/necesaria y cálculo de PD totales | PDs, Tablas | `src/engine/development.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-07 | [x] Completado | Límites de PD (Primarias Combinadas/Individual/Más Conveniente/Máximo, Sobrenatural, Psíquico, Secundarias) | PDs, Tablas | `src/engine/development.ts` | `tests/engine/mechanics.test.ts` |
| CALC-08 | [x] Completado | Multiclase (cambio de categoría entre niveles: Categorías 1..5 y costes dinámicos) | PDs, Tablas | `src/engine/development.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-09 | [x] Completado | Compra de Primarias de Combate (HA, HD, HP, HE, Llevar Armadura) y Bonos Naturales/Categoría | PDs, Combate | `src/engine/development.ts`, `src/engine/combat.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-10 | [x] Completado | Habilidades Secundarias (51 oficiales + extras, bonos naturales, especializaciones, ventajas, pen. armadura) | PDs, Tablas, Personalización | `src/engine/secondarySkills.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-11 | [x] Completado | Ventajas, Desventajas, Puntos de Creación (PC) y Legados de Sangre + validaciones de requisitos | Principal, PDs | `src/engine/computeCharacter.ts`, `src/ui/components/VentajasElanView.tsx` | `tests/engine/golden_masters.test.ts` |
| CALC-12 | [x] Completado | Habilidades Esenciales y Poderes de Criatura (puntos de destino, niveles, costes, efectos) | Principal, Tablas | `src/engine/sheeleAndElan.ts` | `tests/engine/subsystems.test.ts` |
| CALC-13 | [x] Completado | Tablas de Armas, Armas Similares/Mixtas/Distintas, Tablas de Estilo, Artes Marciales y Ars Magnus | PDs, Combate, Tablas | `src/engine/combat.ts` | `tests/engine/mechanics.test.ts` |
| CALC-14 | [x] Completado | Armaduras combinadas (regla dura + 2 blandas/naturales), Yelmos, TA por tipo de daño y penalizadores | Combate, Tablas | `src/engine/combat.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-15 | [x] Completado | Estadísticas de Armas (equipadas/personalizadas), 1M/2M, calidad, enorme, mano torpe, alcance, rotura, entereza, presencia, críticos | Combate, Personalización, Tablas | `src/engine/combat.ts` | `tests/engine/subsystems.test.ts` |
| CALC-16 | [x] Completado | Combate Sin Armas / Artes Marciales (Turno, HA, HD, HP, HE, Daño) | Combate, PDs, Tablas | `src/engine/combat.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-17 | [x] Completado | Puntos de Ki, Acumulaciones por característica, CM usado/final y Detección/Ocultación de Ki | Ki, PDs | `src/engine/ki.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-18 | [x] Completado | Habilidades del Ki y Némesis (requisitos, costes en CM, cadena de dependencias) | Ki | `src/engine/ki.ts`, `src/ui/components/KiView.tsx` | `tests/engine/golden_masters.test.ts` |
| CALC-19 | [x] Completado | Sellos del Dragón (Madera, Metal, Aire, Agua, Fuego — menores y mayores) | Ki | `src/engine/ki.ts`, `src/ui/components/KiView.tsx` | `tests/engine/golden_masters.test.ts` |
| CALC-20 | [x] Completado | Creador completo de Técnicas de Ki (efectos, opciones, costes Ki/CM, ventajas/desventajas, mantenimiento, niveles, validación) | Creación de Técnicas, Tablas Técnicas | `src/engine/ki.ts`, `src/ui/components/KiView.tsx` | `tests/engine/mechanics.test.ts`, `tests/engine/subsystems.test.ts` |
| CALC-21 | [x] Completado | Economía Mística: Zeón, Regeneración/ACT, Múltiplo de Regeneración, Proyección Mágica Of./Def., Nivel de Magia | PDs, Místicos | `src/engine/magic.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-22 | [x] Completado | Vías de Magia, Vías Opuestas, Subvías, Teoremas, Magia Natural, Especialidad de Conjurador | Místicos, Tablas | `src/engine/magic.ts` | `tests/engine/subsystems.test.ts` |
| CALC-23 | [x] Completado | Conjuros (de vía y libre acceso), límites por nivel de vía, conjuros especializados y Grimorios | Místicos, Grimorio Magia, Grimorio de Vía | `src/engine/magic.ts`, `src/ui/components/MagiaView.tsx` | `tests/e2e/app.spec.ts` |
| CALC-24 | [x] Completado | Convocación / Invocación (Convocar, Controlar, Atar, Desconvocar) y Mantenimientos | PDs, Místicos | `src/engine/magic.ts`, `src/engine/development.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-25 | [x] Completado | Metamagia (selección, costes de nivel/zeón, árbol de dependencias) | Metamagia, Místicos | `src/engine/magic.ts`, `src/ui/components/MagiaView.tsx` | `tests/engine/subsystems.test.ts` |
| CALC-26 | [x] Completado | Sheele (tipo, mejoras generales y elementales, stats, zeón máximo, vuelo, costes y requisitos) | Sheele, Tablas Sheele | `src/engine/sheeleAndElan.ts`, `src/ui/components/MagiaView.tsx` | `tests/engine/golden_masters.test.ts`, `tests/engine/subsystems.test.ts` |
| CALC-27 | [x] Completado | Economía Psíquica: CV libres/gastados, Potencial Psíquico (con incremento), Proyección Psíquica, Innatos | PDs, Psíquicos | `src/engine/psychic.ts` | `tests/engine/golden_masters.test.ts` |
| CALC-28 | [x] Completado | Disciplinas Psíquicas, Poderes Psíquicos (filtros disponibles/requisitos), Patrones Mentales y Grimorio Psíquico | Psíquicos, Grimorio Psíquica, Tablas psiquica | `src/engine/psychic.ts`, `src/ui/components/PsiquicosView.tsx` | `tests/engine/golden_masters.test.ts`, `tests/e2e/app.spec.ts` |
| CALC-29 | [x] Completado | Elan (14 deidades + Elan personalizado), dones/poderes, costes, requisitos y prohibiciones | Elan, Personalización, Tablas | `src/engine/sheeleAndElan.ts`, `src/ui/components/VentajasElanView.tsx` | `tests/engine/subsystems.test.ts` |
| CALC-30 | [x] Completado | Personalización avanzada (Raíces culturales, armas/armaduras/técnicas/Elan personalizados, transformaciones Tuan Dalyr/Vetala, Sue Aman, Cercanía Dragón, Familiar/Marioneta) | Personalización, Tablas | `src/engine/characteristics.ts`, `src/ui/components/CombateView.tsx` | `tests/engine/golden_masters.test.ts` |
| CALC-31 | [x] Completado | Idiomas (base + extras) y Notas multi-hoja consolidadas para Resumen/PDF | Principal, General, Resumen | `src/ui/components/ResumenGeneralView.tsx`, `src/ui/components/PrintSheetView.tsx` | `tests/e2e/app.spec.ts` |
| CALC-32 | [x] Completado | Exportación PDF / Vista de impresión (Resumen, Sheele, Equipo, Notas, modo ahorro de tinta) y exportación Grimorios | Resumen, General, Sheele, Grimorios | `src/ui/components/PrintSheetView.tsx`, `src/index.css` | `tests/e2e/app.spec.ts` |
| CALC-33 | [x] Completado | Importación/Exportación JSON, autoguardado multi-personaje IndexedDB (Dexie.js) y Modo Partida en vivo | App Web | `src/db/charactersDb.ts`, `src/store/useCharacterStore.ts`, `src/ui/components/ModoPartidaView.tsx` | `tests/engine/mechanics.test.ts`, `tests/e2e/app.spec.ts` |
