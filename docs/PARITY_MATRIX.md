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
| MOD-01 | [ ] Pendiente | `DISCLAIMER` | `visible` | 1 | 1 | — | — |
| MOD-02 | [ ] Pendiente | `Resumen` | `visible` | 101 | 101 | — | — |
| MOD-03 | [ ] Pendiente | `General` | `visible` | 19 | 19 | — | — |
| MOD-04 | [ ] Pendiente | `NamedRangesList` | `hidden` | 1,330 | 653 | — | — |
| MOD-05 | [ ] Pendiente | `Principal` | `visible` | 637 | 553 | — | — |
| MOD-06 | [ ] Pendiente | `PDs` | `visible` | 2,380 | 1,707 | — | — |
| MOD-07 | [ ] Pendiente | `Combate` | `visible` | 844 | 688 | — | — |
| MOD-08 | [ ] Pendiente | `Ki` | `visible` | 290 | 264 | — | — |
| MOD-09 | [ ] Pendiente | `Creación de Técnicas` | `visible` | 2,423 | 1,754 | — | — |
| MOD-10 | [ ] Pendiente | `Místicos` | `visible` | 827 | 669 | — | — |
| MOD-11 | [ ] Pendiente | `Metamagia` | `visible` | 122 | 55 | — | — |
| MOD-12 | [ ] Pendiente | `Sheele` | `visible` | 321 | 294 | — | — |
| MOD-13 | [ ] Pendiente | `Psíquicos` | `visible` | 296 | 269 | — | — |
| MOD-14 | [ ] Pendiente | `Elan` | `visible` | 180 | 180 | — | — |
| MOD-15 | [ ] Pendiente | `Personalización` | `visible` | 388 | 322 | — | — |
| MOD-16 | [ ] Pendiente | `Tablas` | `hidden` | 18,576 | 13,250 | — | — |
| MOD-17 | [ ] Pendiente | `Tablas Técnicas` | `hidden` | 1,644 | 578 | — | — |
| MOD-18 | [ ] Pendiente | `Tablas Magia` | `hidden` | 782 | 2 | — | — |
| MOD-19 | [ ] Pendiente | `Tablas Sheele` | `hidden` | 410 | 95 | — | — |
| MOD-20 | [ ] Pendiente | `Tablas psiquica` | `hidden` | 1,128 | 636 | — | — |
| MOD-21 | [ ] Pendiente | `Grimorio Magia` | `visible` | 452 | 447 | — | — |
| MOD-22 | [ ] Pendiente | `Grimorio de Vía` | `visible` | 1,297 | 1,186 | — | — |
| MOD-23 | [ ] Pendiente | `Grimorio Psíquica` | `visible` | 976 | 911 | — | — |

---

## 2. Macros y Procedimientos VBA (`VBA-XX`)

| ID | Estado | Módulo | Procedimiento | Tipo | Líneas | Trigger UI / Acción | Implementación / Equivalente | Test |
|---|---|---|---|---|---:|---|---|---|
| VBA-01 | [ ] Pendiente | `Sheet2.cls` | `ComboPrincipal_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-02 | [ ] Pendiente | `Sheet10.cls` | `BtnKi_Click` | `Sub` | 19 | Evento | — | — |
| VBA-03 | [ ] Pendiente | `Sheet10.cls` | `BtnMagia_Click` | `Sub` | 24 | Evento | — | — |
| VBA-04 | [ ] Pendiente | `Sheet10.cls` | `BtnPsiquica_Click` | `Sub` | 18 | Evento | — | — |
| VBA-05 | [ ] Pendiente | `Sheet10.cls` | `BtnPoderes_Click` | `Sub` | 13 | Evento | — | — |
| VBA-06 | [ ] Pendiente | `Sheet1.cls` | `ComboGeneral_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-07 | [ ] Pendiente | `Sheet3.cls` | `ComboPDs_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-08 | [ ] Pendiente | `Sheet4.cls` | `ComboCombate_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-09 | [ ] Pendiente | `Sheet6.cls` | `ComboMisticos_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-10 | [ ] Pendiente | `Hoja2.cls` | `ComboSheele_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-11 | [ ] Pendiente | `Sheet8.cls` | `ComboPsiquicos_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-12 | [ ] Pendiente | `Sheet5.cls` | `ComboKi_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-13 | [ ] Pendiente | `Hoja11.cls` | `ComboGrimorioPsiquica_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-14 | [ ] Pendiente | `Hoja12.cls` | `ComboCreaciondeTecnicas_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-15 | [ ] Pendiente | `Sheet9.cls` | `ComboElanyPersonalizacion_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-16 | [ ] Pendiente | `Hoja7.cls` | `ComboGrimorioMagia_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-17 | [ ] Pendiente | `Fit_Image_2.bas` | `Fit_Image_2` | `Sub` | 55 | General:Ajustar | — | — |
| VBA-18 | [ ] Pendiente | `Mode_Presentation.bas` | `Mode_Presentation` | `Sub` | 49 | Macro interna | — | — |
| VBA-19 | [ ] Pendiente | `Hoja10.cls` | `ComboGrimorioMagia_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-20 | [ ] Pendiente | `Mode_Edition.bas` | `Mode_Edition` | `Sub` | 36 | Macro interna | — | — |
| VBA-21 | [ ] Pendiente | `ExportPDF.bas` | `ExportPDF` | `Sub` | 138 | Resumen:Guardar     PDF | — | — |
| VBA-22 | [ ] Pendiente | `ExportPDF.bas` | `deletePDF` | `Sub` | 8 | Macro interna | — | — |
| VBA-23 | [ ] Pendiente | `ExportPDF.bas` | `FillPDFResumen` | `Sub` | 100 | Macro interna | — | — |
| VBA-24 | [ ] Pendiente | `ExportPDF.bas` | `MoveImageToSummary` | `Sub` | 63 | Macro interna | — | — |
| VBA-25 | [ ] Pendiente | `ExportPDF.bas` | `FillPDFSheele` | `Sub` | 92 | Macro interna | — | — |
| VBA-26 | [ ] Pendiente | `ExportPDF.bas` | `FillPDFEquipo` | `Sub` | 92 | Macro interna | — | — |
| VBA-27 | [ ] Pendiente | `ExportPDF.bas` | `FillPDFNotes` | `Sub` | 138 | Macro interna | — | — |
| VBA-28 | [ ] Pendiente | `ExportPDF.bas` | `ThinBorders` | `Sub` | 11 | Macro interna | — | — |
| VBA-29 | [ ] Pendiente | `ExportPDF.bas` | `Progress` | `Sub` | 14 | Macro interna | — | — |
| VBA-30 | [ ] Pendiente | `Sheet12.cls` | `ComboElanyPersonalizacion_LostFocus` | `Sub` | 11 | Macro interna | — | — |
| VBA-31 | [ ] Pendiente | `SelectUnlockedCells.bas` | `SelectUnlockedCells` | `Sub` | 21 | Macro interna | — | — |
| VBA-32 | [ ] Pendiente | `ExportPDFGrimorio.bas` | `ExportPDFGrimorio` | `Sub` | 62 | Grimorio Magia:Guardar     PDF, Grimorio de Vía:Guardar     PDF, Grimorio Psíquica:Guardar     PDF, Creación de Técnicas:Guardar     PDF | — | — |
| VBA-33 | [ ] Pendiente | `Fit_Image_1.bas` | `Fit_Image_1` | `Sub` | 55 | General:Ajustar | — | — |
| VBA-34 | [ ] Pendiente | `GenerateLight.bas` | `GenerateLight` | `Sub` | 55 | Resumen:Generar     Lite | — | — |
| VBA-35 | [ ] Pendiente | `Módulo1.bas` | `ExportNamedRanges` | `Sub` | 26 | Macro interna | — | — |
| VBA-36 | [ ] Pendiente | `Módulo2.bas` | `ExportNamedRanges` | `Sub` | 26 | Macro interna | — | — |

---

## 3. Tablas y Catálogos Internos (`TBL-XX`)

Cada tabla extraída a `src/data/` debe coincidir exactamente con el origen y conteo de filas de `./analysis/05_data_tables_inventory.json`.

| ID | Estado | Catálogo / Tabla | Origen en Excel (Rango / Filas) | Archivo `src/data/` | Test |
|---|---|---|---|---|---|
| TBL-01 | [ ] Pendiente | Tabla de Bonos de Características | `Tablas!C14:E33 (20 filas, 3 cols)` | — | — |
| TBL-02 | [ ] Pendiente | Tabla de Fuerza (carga/daño) | `Tablas!G14:J33 (20 filas, 4 cols)` | — | — |
| TBL-03 | [ ] Pendiente | Tabla de Alcance por Fuerza | `Tablas!L14:N33 (20 filas, 3 cols)` | — | — |
| TBL-04 | [ ] Pendiente | Tabla de Acumulaciones de Ki | `Tablas!P14:Q33 (20 filas, 2 cols)` | — | — |
| TBL-05 | [ ] Pendiente | Tabla de Regeneración | `Tablas!C38:H65 (28 filas, 6 cols)` | — | — |
| TBL-06 | [ ] Pendiente | Tabla de Tipo de Movimiento | `Tablas!J38:K57 (20 filas, 2 cols)` | — | — |
| TBL-07 | [ ] Pendiente | Tabla de Valores Base | `Tablas!M37:O56 (20 filas, 3 cols)` | — | — |
| TBL-08 | [ ] Pendiente | Tabla de Número de Acciones | `Tablas!Q38:R45 (8 filas, 2 cols)` | — | — |
| TBL-09 | [ ] Pendiente | Tabla de Límites de Secundarias | `Tablas!T42:U45 (4 filas, 2 cols)` | — | — |
| TBL-10 | [ ] Pendiente | Tabla de Dificultades | `Tablas!T26:U38 (13 filas, 2 cols)` | — | — |
| TBL-11 | [ ] Pendiente | Tabla de Gnosis | `Tablas!W27:Y37 (11 filas, 3 cols)` | — | — |
| TBL-12 | [ ] Pendiente | Tabla de Cordura | `Tablas!AA27:AC36 (10 filas, 3 cols)` | — | — |
| TBL-13 | [ ] Pendiente | Tabla de Fama | `Tablas!AE27:AG34 (8 filas, 3 cols)` | — | — |
| TBL-14 | [ ] Pendiente | Tabla de Idiomas | `Tablas!AI27:AJ46 (20 filas, 2 cols)` | — | — |
| TBL-15 | [ ] Pendiente | Tabla de Creación de Seres | `Tablas!W47:AF54 (8 filas, 10 cols)` | — | — |
| TBL-16 | [ ] Pendiente | Tabla de Experiencia Total (Niveles 0-20+) | `Tablas!C69:N99 (31 filas, 12 cols)` | — | — |
| TBL-17 | [ ] Pendiente | Tabla de Experiencia Necesaria | `Tablas!P69:AA99 (31 filas, 12 cols)` | — | — |
| TBL-18 | [ ] Pendiente | Géneros, Etnias, Clases Sociales, Regiones, Lenguas | `Tablas!C138:C194 (57 filas, 1 cols)` | — | — |
| TBL-19 | [ ] Pendiente | Razas y Nephilims | `Tablas!J109:BL129 (21 filas, 55 cols)` | — | — |
| TBL-20 | [ ] Pendiente | Raíces Culturales | `Tablas!G141:DF196 (56 filas, 104 cols)` | — | — |
| TBL-21 | [ ] Pendiente | Categorías y Costes/Bonos Base | `Tablas!D202:CI223 (22 filas, 84 cols)` | — | — |
| TBL-22 | [ ] Pendiente | Bonos Base por Categoría | `Tablas!E224:CE225 (2 filas, 79 cols)` | — | — |
| TBL-23 | [ ] Pendiente | Bonos Base por Raza | `Tablas!K130:AB131 (2 filas, 18 cols)` | — | — |
| TBL-24 | [ ] Pendiente | Habilidades Secundarias (Oficiales + Extra) | `Tablas!M281:M336 (56 filas, 1 cols)` | — | — |
| TBL-25 | [ ] Pendiente | Legados de Sangre | `Tablas!N235:S257 (23 filas, 6 cols)` | — | — |
| TBL-26 | [ ] Pendiente | Ventajas y Desventajas (Comunes, Don, Psi, Trasfondo, Desv.) | `Tablas!E256:J569 (314 filas, 6 cols)` | — | — |
| TBL-27 | [ ] Pendiente | Armaduras | `Tablas!D580:R632 (53 filas, 15 cols)` | — | — |
| TBL-28 | [ ] Pendiente | Yelmos | `Tablas!V619:AI628 (10 filas, 14 cols)` | — | — |
| TBL-29 | [ ] Pendiente | Armas y Escudos | `Tablas!D638:Y840 (203 filas, 22 cols)` | — | — |
| TBL-30 | [ ] Pendiente | Municiones | `Tablas!AC801:AV824 (24 filas, 20 cols)` | — | — |
| TBL-31 | [ ] Pendiente | Penalizador Arma Distinta | `Tablas!T578:U581 (4 filas, 2 cols)` | — | — |
| TBL-32 | [ ] Pendiente | Tablas de Armas y Arquetipos | `Tablas!X586:AA601 (16 filas, 4 cols)` | — | — |
| TBL-33 | [ ] Pendiente | Tipologías de Armas | `Tablas!X603:AA614 (12 filas, 4 cols)` | — | — |
| TBL-34 | [ ] Pendiente | Armas Enormes y Calidades | `Tablas!AE598:AK600 (3 filas, 7 cols)` | — | — |
| TBL-35 | [ ] Pendiente | Cualidades y Características Géminis | `Tablas!AH579:AK586 (8 filas, 4 cols)` | — | — |
| TBL-36 | [ ] Pendiente | Equipo de Artes Marciales | `Tablas!AC590:AF594 (5 filas, 4 cols)` | — | — |
| TBL-37 | [ ] Pendiente | Artes Marciales (Básicas/Avanzadas/Bonos) | `Tablas!D850:AC939 (90 filas, 26 cols)` | — | — |
| TBL-38 | [ ] Pendiente | Tablas de Armas de Artes Marciales | `Tablas!E947:N977 (31 filas, 10 cols)` | — | — |
| TBL-39 | [ ] Pendiente | Tablas de Estilo de Combate | `Tablas!R947:AB968 (22 filas, 11 cols)` | — | — |
| TBL-40 | [ ] Pendiente | Ars Magnus | `Tablas!E985:R1046 (62 filas, 14 cols)` | — | — |
| TBL-41 | [ ] Pendiente | Tablas Sobrenaturales (Místicas/Psíquicas) | `Tablas!E1051:L1053 (3 filas, 8 cols)` | — | — |
| TBL-42 | [ ] Pendiente | Catálogo Completo de Conjuros (`Tablas Magia`) | `Tablas Magia!D6:Z680 (675 filas, 23 cols)` | — | — |
| TBL-43 | [ ] Pendiente | Vías de Magia y Opuestas | `Tablas!E1089:K1099 (11 filas, 7 cols)` | — | — |
| TBL-44 | [ ] Pendiente | Subvías: Vías Permitidas / Prohibidas | `Tablas!M1120:W1133 (14 filas, 11 cols)` | — | — |
| TBL-45 | [ ] Pendiente | Nivel de Magia y Límites | `Tablas!P1065:Q1084 (20 filas, 2 cols)` | — | — |
| TBL-46 | [ ] Pendiente | Número de Conjuros Libre Acceso | `Tablas!S1065:U1084 (20 filas, 3 cols)` | — | — |
| TBL-47 | [ ] Pendiente | Magia Innata, Coste Conjuros, Desequilibrio Elemental | `Tablas!E1104:F1113 (10 filas, 2 cols)` | — | — |
| TBL-48 | [ ] Pendiente | Teoremas de Magia y Magia Natural | `Tablas!G1078:H1082 (5 filas, 2 cols)` | — | — |
| TBL-49 | [ ] Pendiente | Especializaciones de Conjurador e Invocaciones | `Tablas!Z1065:Z1239 (175 filas, 1 cols)` | — | — |
| TBL-50 | [ ] Pendiente | Disciplinas Psíquicas | `Tablas!D1190:N1202 (13 filas, 11 cols)` | — | — |
| TBL-51 | [ ] Pendiente | Poderes Psíquicos (`Tablas psiquica`) | `Tablas psiquica!D7:T145 (139 filas, 17 cols)` | — | — |
| TBL-52 | [ ] Pendiente | Potencial Psíquico y Potencial por CV | `Tablas!W1064:X1083 (20 filas, 2 cols)` | — | — |
| TBL-53 | [ ] Pendiente | Patrones Mentales | `Tablas!D1210:W1225 (16 filas, 20 cols)` | — | — |
| TBL-54 | [ ] Pendiente | Habilidades Esenciales (Criaturas) | `Tablas!E1249:J1455 (207 filas, 6 cols)` | — | — |
| TBL-55 | [ ] Pendiente | Poderes de Criatura y Listas | `Tablas!O1249:S1755 (507 filas, 5 cols)` | — | — |
| TBL-56 | [ ] Pendiente | Elan (14 Deidades + Personalizado) | `Tablas!E1764:R1963 (200 filas, 14 cols)` | — | — |
| TBL-57 | [ ] Pendiente | Modificadores de Elan | `Tablas!T1764:Y1884 (98 filas, 6 cols)` | — | — |
| TBL-58 | [ ] Pendiente | Efectos de Técnicas de Ki (`Tablas Técnicas` C8:L643) | `Tablas Técnicas!C8:L643` | — | — |
| TBL-59 | [ ] Pendiente | Lista y Clases de Efectos Técnicas (`Tablas Técnicas` O8:X88) | `Tablas Técnicas!O8:X88` | — | — |
| TBL-60 | [ ] Pendiente | Desventajas de Técnicas de Ki (`Tablas Técnicas` O198:S301) | `Tablas Técnicas!O198:S301` | — | — |
| TBL-61 | [ ] Pendiente | Reducción de CM/Ki y Elementos/Legado (`Tablas Técnicas` O91:P105) | `Tablas Técnicas!O91:P105` | — | — |
| TBL-62 | [ ] Pendiente | Tipos y Mejoras de Sheele (`Tablas Sheele` C4:G12, C89:L198) | `Tablas Sheele!C89:L198` | — | — |
| TBL-63 | [ ] Pendiente | Escala Zeón / Controlar de Sheele (`Tablas Sheele` I4:J13, C17:N25) | `Tablas Sheele!I4:J13` | — | — |
| TBL-64 | [ ] Pendiente | Elementos y Críticos Ki | `Tablas!O1110:P1115 (6 filas, 2 cols)` | — | — |
| TBL-65 | [ ] Pendiente | Opciones de Aplicación de Raíces Culturales / Cercanía Dragón | `Tablas!F112:F117 (6 filas, 1 cols)` | — | — |

---

## 4. Motores y Mecánicas de Cálculo (`CALC-XX`)

| ID | Estado | Mecánica / Cálculo | Hojas / Referencias Excel | Módulo `src/engine/` | Test |
|---|---|---|---|---|---|
| CALC-01 | [ ] Pendiente | Características base, raza, edad, bonos, penalizadores y modificadores temporales | Principal, Personalización | — | — |
| CALC-02 | [ ] Pendiente | Cálculo de Bono de Característica (`Tabla_BonoStats`) y Presencia | Principal, Tablas | — | — |
| CALC-03 | [ ] Pendiente | Cálculo de PV (Vida), Regeneración, Cansancio, Tipo de Movimiento y Carga/Fuerza | Principal, Tablas | — | — |
| CALC-04 | [ ] Pendiente | Resistencias (RF, RE, RV, RM, RP) con base, característica, raza, ventajas y especiales | Principal, Personalización | — | — |
| CALC-05 | [ ] Pendiente | Turno Natural y Ajuste de Nivel (Raza / Nephilim / Ventajas / Poderes) | Principal, General | — | — |
| CALC-06 | [ ] Pendiente | Progresión de Nivel (0-20+), XP total/necesaria y cálculo de PD totales | PDs, Tablas | — | — |
| CALC-07 | [ ] Pendiente | Límites de PD (Primarias Combinadas/Individual/Más Conveniente/Máximo, Sobrenatural, Psíquico, Secundarias) | PDs, Tablas | — | — |
| CALC-08 | [ ] Pendiente | Multiclase (cambio de categoría entre niveles: Categorías 1..5 y costes dinámicos) | PDs, Tablas | — | — |
| CALC-09 | [ ] Pendiente | Compra de Primarias de Combate (HA, HD, HP, HE, Llevar Armadura) y Bonos Naturales/Categoría | PDs, Combate | — | — |
| CALC-10 | [ ] Pendiente | Habilidades Secundarias (51 oficiales + extras, bonos naturales, especializaciones, ventajas, pen. armadura) | PDs, Tablas, Personalización | — | — |
| CALC-11 | [ ] Pendiente | Ventajas, Desventajas, Puntos de Creación (PC) y Legados de Sangre + validaciones de requisitos | Principal, PDs | — | — |
| CALC-12 | [ ] Pendiente | Habilidades Esenciales y Poderes de Criatura (puntos de destino, niveles, costes, efectos) | Principal, Tablas | — | — |
| CALC-13 | [ ] Pendiente | Tablas de Armas, Armas Similares/Mixtas/Distintas, Tablas de Estilo, Artes Marciales y Ars Magnus | PDs, Combate, Tablas | — | — |
| CALC-14 | [ ] Pendiente | Armaduras combinadas (regla dura + 2 blandas/naturales), Yelmos, TA por tipo de daño y penalizadores | Combate, Tablas | — | — |
| CALC-15 | [ ] Pendiente | Estadísticas de Armas (equipadas/personalizadas), 1M/2M, calidad, enorme, mano torpe, alcance, rotura, entereza, presencia, críticos | Combate, Personalización, Tablas | — | — |
| CALC-16 | [ ] Pendiente | Combate Sin Armas / Artes Marciales (Turno, HA, HD, HP, HE, Daño) | Combate, PDs, Tablas | — | — |
| CALC-17 | [ ] Pendiente | Puntos de Ki, Acumulaciones por característica, CM usado/final y Detección/Ocultación de Ki | Ki, PDs | — | — |
| CALC-18 | [ ] Pendiente | Habilidades del Ki y Némesis (requisitos, costes en CM, cadena de dependencias) | Ki | — | — |
| CALC-19 | [ ] Pendiente | Sellos del Dragón (Madera, Metal, Aire, Agua, Fuego — menores y mayores) | Ki | — | — |
| CALC-20 | [ ] Pendiente | Creador completo de Técnicas de Ki (efectos, opciones, costes Ki/CM, ventajas/desventajas, mantenimiento, niveles, validación) | Creación de Técnicas, Tablas Técnicas | — | — |
| CALC-21 | [ ] Pendiente | Economía Mística: Zeón, Regeneración/ACT, Múltiplo de Regeneración, Proyección Mágica Of./Def., Nivel de Magia | PDs, Místicos | — | — |
| CALC-22 | [ ] Pendiente | Vías de Magia, Vías Opuestas, Subvías, Teoremas, Magia Natural, Especialidad de Conjurador | Místicos, Tablas | — | — |
| CALC-23 | [ ] Pendiente | Conjuros (de vía y libre acceso), límites por nivel de vía, conjuros especializados y Grimorios | Místicos, Grimorio Magia, Grimorio de Vía | — | — |
| CALC-24 | [ ] Pendiente | Convocación / Invocación (Convocar, Controlar, Atar, Desconvocar) y Mantenimientos | PDs, Místicos | — | — |
| CALC-25 | [ ] Pendiente | Metamagia (selección, costes de nivel/zeón, árbol de dependencias) | Metamagia, Místicos | — | — |
| CALC-26 | [ ] Pendiente | Sheele (tipo, mejoras generales y elementales, stats, zeón máximo, vuelo, costes y requisitos) | Sheele, Tablas Sheele | — | — |
| CALC-27 | [ ] Pendiente | Economía Psíquica: CV libres/gastados, Potencial Psíquico (con incremento), Proyección Psíquica, Innatos | PDs, Psíquicos | — | — |
| CALC-28 | [ ] Pendiente | Disciplinas Psíquicas, Poderes Psíquicos (filtros disponibles/requisitos), Patrones Mentales y Grimorio Psíquico | Psíquicos, Grimorio Psíquica, Tablas psiquica | — | — |
| CALC-29 | [ ] Pendiente | Elan (14 deidades + Elan personalizado), dones/poderes, costes, requisitos y prohibiciones | Elan, Personalización, Tablas | — | — |
| CALC-30 | [ ] Pendiente | Personalización avanzada (Raíces culturales, armas/armaduras/técnicas/Elan personalizados, transformaciones Tuan Dalyr/Vetala, Sue Aman, Cercanía Dragón, Familiar/Marioneta) | Personalización, Tablas | — | — |
| CALC-31 | [ ] Pendiente | Idiomas (base + extras) y Notas multi-hoja consolidadas para Resumen/PDF | Principal, General, Resumen | — | — |
| CALC-32 | [ ] Pendiente | Exportación PDF / Vista de impresión (Resumen, Sheele, Equipo, Notas, modo ahorro de tinta) y exportación Grimorios | Resumen, General, Sheele, Grimorios | — | — |
| CALC-33 | [ ] Pendiente | Importación/Exportación JSON, autoguardado multi-personaje IndexedDB (Dexie.js) y Modo Partida en vivo | App Web | — | — |
