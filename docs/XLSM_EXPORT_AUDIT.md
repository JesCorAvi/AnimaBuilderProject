# Auditoría Forense del Exportador `.xlsm` (`Ficha Anima v8.7.0.xlsm`)

> Verificación automatizada ejecutada con **Microsoft Excel real vía COM** (`AutomationSecurity = 3`, `DisplayAlerts = False`, `CorruptLoad = 0`, `CalculateFullRebuild()`).
> Reproducible con: `.\.venv\Scripts\python.exe scripts\verify_xlsm_export_com.py`

## 1. Arquitectura y Garantías Estructurales

- **Motor de exportación:** `src/exporters/xlsmExporter.ts` (TypeScript puro `strict: true`, 100 % client-side con `fflate`, sin servidor ni DOM).
- **Integridad de plantilla verificada en los 8/8 libros exportados:**
  - **Hojas:** `23/23` exactas en nombre y orden.
  - **`xl/vbaProject.bin` (macros VBA):** SHA-256 idéntico byte a byte a la plantilla (`1a50dcff31f7e29a408e6afe582c34cfd903ac96ec50586671d273b706a61cc7`).
  - **Controles y gráficos:** `54` archivos `xl/activeX/*`, `8` `xl/ctrlProps/*` y `62` `xl/drawings/*` preservados intactos.
  - **Fórmulas (`<f>`):** **`0` celdas con fórmula sobrescritas** en los 8 libros (`skippedFormulaCells = 0`).
  - **Recálculo limpio:** `xl/calcChain.xml` eliminado (junto a sus referencias en `[Content_Types].xml` y `xl/_rels/workbook.xml.rels`) y `fullCalcOnLoad="1"` activado en `xl/workbook.xml`. Excel COM abre los 8 archivos sin avisos de reparación.

## 2. Prueba 1 y Prueba 2 — Round-Trip de Fichas Reales + Idempotencia Post-Excel COM

Flujo completo: `Ficha real (.xlsm)` → `importAnimaXlsm()` → `exportAnimaXlsm()` → **Microsoft Excel COM (`CalculateFullRebuild`)** → comparación vs. Excel original recalculado y vs. `computeCharacter()` → re-importación `importAnimaXlsm()`.

| Ficha real | Celdas escritas / limpiadas | Hojas / VBA | Errores nuevos | Diff vs. Excel original | Diff vs. `computeCharacter()` | Idempotencia post-Excel (`sheetA` vs `sheetB`) |
|---|---:|:---:|---:|---:|---:|---:|
| `Corvis Ul Del Saeros - Hechicero LV 3.xlsm` | 158 / 1730 | 23 / OK | **0** | **0** | **0** | **0 diffs** |
| `Drago 2.xlsm` | 192 / 1962 | 23 / OK | **0** | **0** | **0** | **0 diffs** |
| `Ficha Emma 6 - tecnicista.xlsm` | 271 / 2019 | 23 / OK | **0** | **0** | **0** | **0 diffs** |
| `Ficha Ryden 5.xlsm` | 142 / 1744 | 23 / OK | **0** | **0** | **0** | **0 diffs** |

### Comparativa numérica (Original Excel COM / Exportado Excel COM / Motor Web)

| Ficha | Nivel | PD Totales | PV | Turno | HA | Ki CM usado | Zeón máx. | NM usado |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Corvis | 3 / 3 / 3 | 800 / 800 / 800 | 110 / 110 / 110 | 65 / 65 / 65 | 10 / 10 / 10 | 40 / 40 / 40 | 1010 / 1010 / 1010 | 114 / 114 / 114 |
| Drago 2 | 3 / 3 / 3 | 800 / 800 / 800 | 240 / 240 / 240 | 75 / 75 / 75 | 135 / 135 / 135 | 130\* / 140 / 140 | 70 / 70 / 70 | 0 / 0 / 0 |
| Emma 6 | 6 / 6 / 6 | 1100 / 1100 / 1100 | 140 / 140 / 140 | 100 / 100 / 100 | 160 / 160 / 160 | 340 / 340 / 340 | 435 / 435 / 435 | 74 / 74 / 74 |
| Ryden 5 | 5 / 5 / 5 | 1000 / 1000 / 1000 | 270 / 270 / 270 | 90 / 90 / 90 | 170 / 170 / 170 | 30 / 30 / 30 | 110 / 110 / 110 | 0 / 0 / 0 |

*\*En `Drago 2.xlsm` original, `Ki!Q27` contiene el texto `"10"` (ignorado por `SUM()` en Excel → 130). El exportador escribe el número real `10`, por lo que Excel COM recalcula `140` — idéntico al motor web y a las reglas oficiales.*

## 3. Prueba 3 — 4 Arquetipos Creados 100 % desde la Web

| Arquetipo | Celdas escritas / limpiadas | Hojas / VBA | Errores nuevos | Diff vs. `computeCharacter()` | Nivel | PD Totales | PV | Turno | HA | Ki CM | Zeón | CV | Pot. Psi | Sheele Zeón |
|---|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Guerrero / Tao (multiclase + equipo + AM + RC + mult. PV) | 99 / 1785 | 23 / OK | **0\*\*** | **0** | 4/4 | 900/900 | 188/188 | 50/50 | 175/175 | 0/0 | 85/85 | 2/2 | 30/30 | 90/90 |
| Hechicero / Invocador + Metamagia + Sheele | 83 / 1801 | 23 / OK | **0** | **0** | 3/3 | 800/800 | 100/100 | 65/65 | 5/5 | 0/0 | 1020/1020 | 1/1 | 50/50 | 80/80 |
| Maestro de Ki / Némesis + Sello + Técnica | 98 / 1920 | 23 / OK | **0** | **0** | 4/4 | 900/900 | 140/140 | 80/80 | 140/140 | 240/240 | 110/110 | 2/2 | 50/50 | 90/90 |
| Mentalista / Patrones + Innatos + Elan | 73 / 1811 | 23 / OK | **0** | **0** | 3/3 | 800/800 | 100/100 | 70/70 | 10/10 | 0/0 | 110/110 | 15/15 | 70/70 | 80/80 |

*\*\*`Tablas!AB2013` devuelve `#VALUE!` en la propia plantilla oficial `Ficha Anima v8.7.0.xlsm` cuando un personaje lleva armadura con penalizador natural (`AF2013 = -35 < 0`) y no ha entrenado `Baile` (`W2013 = "-"`), al evaluar `"-"` menos `-35`. Documentado como `DEC-022`.*

## 4. Hallazgos y Correcciones Detectadas por Excel COM Real (`DEC-022`)

1. **`PDs!K188:S188` (Múltiplos de vida):** Excel almacena **PD invertidos** (`TRUNC(K188/J188,0)`), no el número de múltiplos. El exportador ahora multiplica `cnt * CosteMultiploPV`.
2. **`PDs!AD143:AD144` (`Sentidos agudos`):** La ventaja oficial suma `+50` a `Advertir` y `Buscar` (`+80` para `Tuan Dalyr`). Se añadió en `src/engine/secondarySkills.ts` con cita exacta a `PDs!AD143:AD144`.
3. **`Resumen` filas ocultas (ToggleButtons ActiveX):** El exportador sincroniza `hidden="1"` en las bandas `34:45` (Ki), `47:57` (Magia), `59:70` (Psíquica) y `83:90` (Poderes).
4. **Calidad residual de yelmo (`Combate!H15`):** Preservada cuando `yelmoCalidad !== 0` aunque no haya yelmo equipado (`Emma 6`).
5. **Campos exclusivos web sin celda en la plantilla:** `general.jugador`, `general.campana`, `general.retratoDataUrl`, `general.imagenAdicionalDataUrl` y `permitirOmitirRequisitos` (informados en el diálogo de exportación).
6. **Bug upstream documentado (`Tablas!AB2013`):** `#VALUE!` cuando `Baile` no está entrenada y hay penalizador natural de armadura.
7. **Baseline de plantilla vacía:** `Ficha Anima v8.7.0.xlsm` contiene `2633` errores inherentes (hojas auxiliares `NamedRangesList` / `VLOOKUP` vacíos) y `2748` al poblar `Categoría_1`/`Categoría_2` con `'Novel'` (`Tablas!AN850:AU869`, `PDs!AE46`). Cero errores nuevos fuera de ese baseline en los 8/8 libros.

## 5. Suites de Pruebas Permanentes

- **Vitest (`tests/xlsm_export_roundtrip.test.ts`):** `5/5 PASS` (verifica `vbaProject.bin`, fórmulas intactas en las hojas clave, eliminación de `calcChain.xml`, `fullCalcOnLoad="1"`, round-trip de las 4 fichas reales y exportación de los 4 arquetipos web).
- **Playwright E2E (`tests/e2e/xlsm_export.spec.ts`):** `PASS` (verifica que el botón «Exportar .xlsm» descarga un `.xlsm` válido con `xl/workbook.xml` y `xl/vbaProject.bin` y sin `calcChain.xml`).
