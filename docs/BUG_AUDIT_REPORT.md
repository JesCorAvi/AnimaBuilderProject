# Reporte Ejecutivo de Auditoría — Importador `.xlsm`, Caza de Bugs y Ventajas/Desventajas

Lectura estimada: **2 minutos**.

## 1. Resumen de Estado

- **Tests unitarios y diferenciales (`vitest run`):** **32/32 aprobados** (5 suites: `mechanics`, `subsystems`, `golden_masters` [11/11], `xlsm_roundtrip` [3/3 fichas reales] y `stress_and_edge_cases` [7/7]).
- **Pruebas E2E en navegador real (`playwright test` sobre `dist/`):** **2/2 aprobadas** (`app.spec.ts` + `full_audit.spec.ts`) con **0 errores de consola**, **0 `pageerror`**, **0 peticiones fallidas**, **0 cadenas rotas** (`NaN`, `Infinity`, `undefined`, `[object Object]`, `null`) y **0 overflow horizontal** en escritorio (`1440×900`) y móvil (`390×844`).
- **Compilación y tipado:** `npm run typecheck` (`strict: true`), `npm run build` y `npm run verify:phase3` con salida `0`.
- **Contrato de paridad:** `verify_parity_complete.py` → **157/157 ítems `[x]` verificados**.
- **Integridad de `./referencia/`:** Solo lectura; SHA-256 intacto en `Ficha Anima v8.7.0.xlsm` (`D786F7A248BE01998B81D57F70A87BD6906700D0194F555A3446D102930B8117`).

## 2. Importador Nativo `.xlsm` / `.xlsx` (100 % en navegador)

Implementado en [xlsmImporter.ts](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/importers/xlsmImporter.ts) con `fflate` (sin servidor ni dependencias de DOM) y conectado a **Mis Personajes** ([DashboardView.tsx](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/ui/components/DashboardView.tsx)) mediante botón **«Importar Excel (.xlsm)»**, soporte de **arrastrar y soltar** y modal de resumen previo ([XlsmImportDialog.tsx](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/ui/components/XlsmImportDialog.tsx)).

Importa `General` (incl. monedas e inventario), `Principal` (stats, bonos por nivel, ventajas, desventajas, legados, idiomas), `Personalización!E12` (Raíces Culturales), `PDs` (multiclase, primarias, secundarias con `W`/`X`/`Y`/`Z`/`AD`, tablas de estilos, artes marciales y Ars Magnus), `Combate` (armaduras estándar y personalizadas, yelmo, armas cuerpo a cuerpo y distancia), `Ki` / Némesis, `Místicos`, `Sheele`, `Psíquicos`, `Elan`, retrato personalizado (excluyendo logos de plantilla) y notas.

| Ficha real (`./referencia/`) | Checks base | TA Cuerpo/Cabeza (14) | Primarias / Magia / Psi | Secundarias (`PDs!AA`) | Advertencias transparentes mostradas al usuario |
|---|---:|---:|---:|---:|---|
| **Drago 2.xlsm** | **24/24 (100 %)** | **14/14** | Exactas | **54/56** | `Tactica` (`Tablas!O303/X303`), `Mitos de Moth` (`PDs!H180`), `Ki!Q27='10'` (texto ignorado por Excel en `SUM`), 2 técnicas en `Creación de Técnicas`. |
| **Ficha Emma 6 - tecnicista.xlsm** | **24/24 (100 %)** | **14/14** | Exactas | **55/56** | Monedas `Y59="35 + (20)"`, `Ocultismo` (`Tablas!X307`), armadura personalizada `"Tecnica"` auto-importada como `Natural` `6/6/6/6/6/6/6`, 3 técnicas en `Creación de Técnicas`. |
| **Ficha Ryden 5.xlsm** | **24/24 (100 %)** | **14/14** | Exactas (`CM 30/30`) | **56/56** | Ninguna (paridad perfecta en todas las ramas). |

## 3. Rediseño de «Ventajas y Desventajas» (Asistente y Ficha)

Nuevo componente reutilizable [AdvantageBrowserPanel.tsx](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/ui/components/AdvantageBrowserPanel.tsx) integrado tanto en el Paso 3 del Asistente guiado ([CharacterWizardDialog.tsx](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/ui/components/CharacterWizardDialog.tsx)) como en el selector de la hoja ([PrincipalView.tsx](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/src/ui/components/PrincipalView.tsx)) dentro de un modal amplio (`.modal-dialog-wide`):

- Sub-pestañas explícitas **`Ventajas (N)`** y **`Desventajas (M / 3)`** con balance de PC en tiempo real (`Base + Desv. − Vent. = PC libres`).
- Búsqueda instantánea (sin contaminar por etiqueta interna de tipo), filtro por categoría oficial (`Todas`, `Comunes`, `Místicas / Con Don`, `Psíquicas`, `Trasfondo`), filtro por coste (`1`/`2`/`3+ PC`) y toggle **`Solo asequibles`**.
- Layout maestro-detalle: rasgos con rangos/variantes agrupados (`(1)/(2)/(3)` y `: AGI/CON/...`), selector limpio de variante, resumen de selección con borrado rápido e inspector con libro/página del PDF y descripción oficial.

## 4. Bugs Reales Encontrados y Corregidos

1. **Motor — Coste de habilidades secundarias (`src/engine/secondarySkills.ts`):** `getSkillCost()` daba prioridad absoluta a `Coste<Habilidad>` aunque fuese mayor (`3`) que `Coste<Grupo>` (`2` o `1`), encareciendo erróneamente `Frialdad`, `Res. Dolor`, `P. Fuerza`, `Persuasión`, etc. Corregido a la fórmula exacta de `PDs!AN129:AN184`: `MIN(Coste<Habilidad>, Coste<Grupo>)`.
2. **Motor — Bonos `W`, `X`, `Y` y especialidad en Secundarias (`secondarySkills.ts`, `types.ts`, `presets.ts`):** Se separó `bonoNatSecundarias` (`PDs!W`, multiplica bono de característica), `habNatSecundarias` (`PDs!X`, `+10` cada una dentro del tope `100`), `bonoNovelSecundarias` (`PDs!Y`, `+10` en `bonoCat`) y el bono `+40` de especialización (`PDs!I`).
3. **Importador `.xlsm` (`xlsmImporter.ts`):**
   - No leía `Personalización!E12` (Raíces Culturales), `PDs!W/Y/AD`, `PDs!E49:E85` (Tablas de Estilos, Artes Marciales y Ars Magnus), ni `Uso del Némesis` (`Ki!I43`).
   - No extraía armaduras personalizadas añadidas en la ficha (`"Tecnica"` de Emma 6) hacia `combate.armadurasPersonalizadas`.
   - `tryExtractPortrait()` elegía el logo/banner `"ANIMA"` de plantilla en vez del retrato real; ahora excluye los 4 tamaños fijos de plantilla (`53248, 52930, 22061, 19417` bytes) y selecciona el retrato personalizado de mayor resolución.
4. **PDFs — Calidad de extracción (`scripts/extract_data/enrich_from_pdfs.py`):** La extracción previa mezclaba columnas/listados de conjuros (`41` casos de cabecera/bleed y `28` colisiones en `magic.json`). La v2 con ordenación por columnas de `PyMuPDF`, coincidencia estricta de título y rechazo de índices/tablas dejó **`bleed=0`, `short=0`, `trunc=0`** en los **414** ítems enriquecidos (`psychic.json`: `0` duplicados; `ki_techniques.json`: `0`; `races.json`: `0`; `magic.json`: solo `Vuelo (Aire)` / `Vuelo (Libre Acceso)`).
5. **UI (`AdvantageBrowserPanel.tsx`, `index.css`):** Ajustado `.modal-dialog-wide` en CSS nativo de `<dialog>` (antes Tailwind `max-w-5xl` quedaba sobrescrito por especificidad), renombrado chip a `Místicas / Con Don` y excluida la clave interna `tipo` del texto buscable para que buscar `"Don"` encuentre la ventaja **`Don`** directamente.
6. **Tests (`stress_and_edge_cases.test.ts`):** Corregido el caso límite de `Jayán` (`FUE 10, POD 10` para superar tamaño 22 → `Grande`).

## 5. Erratas / Peculiaridades Detectadas en los Excel vs. PDFs Oficiales

La auditoría cruzada [rules_vs_pdfs_audit.json](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/analysis/rules_vs_pdfs_audit.json) no encontró discrepancias numéricas en `Tabla_BonoStats` ni en los costes CM clave del Ki frente a *Core Exxet* y *Dominus Exxet*. Las peculiaridades del propio Excel se conservan documentadas en [DECISIONS.md](file:///c:/Users/jesus/Desktop/ANIMA%20WEB/docs/DECISIONS.md):

- **`Principal!D31` (`DEC-005`):** Tope de Turno Natural `200` desactivado explícitamente con `AND(FALSE,...)`.
- **`PDs!AA98:AA101` (`DEC-006`):** Asimetría de `Nephilim Devah` (+10 en `Convocar`/`Desconvocar`, omitido en `Controlar`/`Atar`).
- **`Combate!R20` (`DEC-007`):** Sin penalizador al defender con mano torpe por comentario del propio autor del Excel.
- **`Combate!AY10` (`DEC-010`):** El yelmo solo combina con capas `Natural`.
- **`Drago 2.xlsm` (`Ki!Q27`):** El coste de *Eliminación de peso* está guardado como cadena de texto `"10"`, por lo que Excel lo ignora en `SUM(Q10:Q64)` (`130` vs `140` reales con *Decreto carmesí*). Nuestro importador contabiliza su CM real y emite una advertencia explícita.
