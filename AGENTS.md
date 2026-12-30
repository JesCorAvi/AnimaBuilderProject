# AGENTS.md — Manual Maestro de Contexto (Anima: Beyond Fantasy Web Sheet)

> Fuente única de contexto operativo del repositorio. Al iniciar una sesión, leer este archivo (cargado automáticamente) y `PROGRESS.md` solo si hace falta histórico; abrir los documentos de `docs/` únicamente bajo demanda según la sección 9.

**Estado actual:** Arquitectura completa en **Cloudflare Workers (Static Assets) + D1 relacional pragmático + Google OAuth 2.0 + enlaces compartidos solo lectura + retratos solo por URL externa (`https://`)**, **Wiki enciclopédica v2 offline** (1.374 artículos, 62 personajes con ficha/anexo, Opción A fan-made con evaluación del autor, `WikiCatalogsExplorer` vivo y buscador `Ctrl+K` "Modo Partida"), paridad exacta con `Ficha Anima v8.7.0.xlsm` (157/157 ítems), modo invitado 100 % local en IndexedDB (`Dexie`), exportador/importador `.xlsm` client-side, 119/119 tests Vitest (13 suites) y 8 specs E2E Playwright. Rama de respaldo congelada previa a la migración: `backup/pre-cloudflare-d1` (`76b97104cd1baad816925a4b69d98ca517a31bab`).

---

## Alcance de la Wiki y ahorro de tokens

- **Si la tarea NO trata sobre contenido de la Wiki:** NO listar, recorrer ni hacer `grep` en `src/content/wiki/`, `src/data/wiki/generated/`, `.wiki-staging/` ni `referencia/`. Acotar búsquedas a `src/engine/`, `src/ui/`, `src/store/`, `src/wiki/`, `src/db/`, `src/importers/`, `src/exporters/`, `src/lib/`, `src/services/`, `worker/`, `tests/` y `scripts/`. No ejecutar `npm run build:wiki` ni `tests/wiki.test.ts` salvo que se hayan tocado archivos de la Wiki o se pida verificación global.
- **Prohibido leer archivos JSON masivos completos** (`src/data/wiki/generated/*.json`, `src/data/bestiary/seres_lore.json`); consultarlos únicamente mediante scripts filtrados o `npm run wiki:find`.
- **Si la tarea SÍ trata sobre artículos o fichas de la Wiki:** ejecutar primero `npm run wiki:find -- <término>` (admite `--cat <categoria>`, `--statblock`, `--limit <N>` y `--slug <exacto>`) para obtener las rutas exactas y abrir únicamente los `.md` / `statblocks/*.json` afectados (nunca listar ni recorrer los 1.374 artículos).

---

## 1. Propósito y reglas innegociables

1. **Fuente única de verdad matemática:** `./referencia/Ficha Anima v8.7.0.xlsm`. Prohibido inventar o aproximar fórmulas de memoria; toda fórmula en `src/engine/` debe citar hoja, celda(s) o macro VBA de `./analysis/`.
2. **`./referencia/` es estrictamente solo lectura** (14 archivos excluidos de Git: 4 `.xlsm` y 10 PDFs oficiales). Nunca modificar, renombrar ni sobrescribir nada dentro. Cualquier prueba o recálculo con Excel/LibreOffice se hace sobre copias temporales fuera de `./referencia/`.
   - **SHA-256 verificado de `referencia/Ficha Anima v8.7.0.xlsm`:**
     `D786F7A248BE01998B81D57F70A87BD6906700D0194F555A3446D102930B8117`
   - Fichas reales de validación round-trip: `Corvis Ul Del Saeros - Hechicero LV 3.xlsm`, `Drago 2.xlsm`, `Ficha Emma 6 - tecnicista.xlsm`, `Ficha Ryden 5.xlsm`.
3. **Desacoplamiento absoluto del motor:** prohibido poner lógica de cálculo o reglas en componentes React (`src/ui/`). Todo cálculo y validación reside en `src/engine/` (TypeScript puro + Zod, determinista, sin DOM ni React) y expone `breakdown` transparente.
4. **Idioma oficial:** toda la UI, datos, esquemas legibles y mensajes de validación van en **español oficial de *Anima: Beyond Fantasy***.
5. **PDFs solo para texto/descripciones:** los 10 PDFs oficiales de `./referencia/` (*Core Exxet*, *Arcana Exxet*, *Dominus Exxet*, *Prometheus Exxet*, *Los que Caminaron con Nosotros*, *Gaia Vol. I–II*, *Complementos Web Vol. 1–3*) enriquecen descripciones y técnicas oficiales de dominio, nunca sobrescriben valores numéricos extraídos del Excel.
6. **Calidad estricta:** `strict: true` en TypeScript (sin `any` injustificados), tests verdes antes de cerrar cualquier hito y fidelidad exacta al Excel salvo decisión documentada en `docs/DECISIONS.md`.

---

## 2. Stack y arquitectura (mapa real del repositorio)

- **Frontend:** React 19 + Vite 8 + TypeScript 7 (`strict`) + Tailwind CSS v4 (`@tailwindcss/vite`) + primitivos Radix/shadcn-style (`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`) + Zustand 5 + Dexie.js 4 (`IndexedDB`) + Zod 4 + `fflate` (importación/exportación `.xlsm` offline).
- **Cloudflare Backend (opcional / producción):** Cloudflare Workers (Static Assets, `worker/index.ts`) + Cloudflare D1 SQLite relacional pragmático (`migrations/0001_initial_schema.sql`) + Google OAuth 2.0 exclusivo (PKCE S256 + sesiones SHA-256 en D1). Sin iniciar sesión funciona 100 % local en IndexedDB.
- **QA y tooling:** Vitest 5 (unitarios + 11 Golden Masters + round-trip `.xlsm` + mapper D1 + fuzzing + tests negativos) + Playwright (E2E Chromium) + Wrangler local D1 E2E (`scripts/test_cloudflare_d1_e2e.mjs`) + Python 3 en `.venv/` (`openpyxl`, `pymupdf`, `pywin32`/COM, `oletools`).

### Carpetas y archivos clave

| Ruta | Responsabilidad y archivos principales |
|---|---|
| `src/engine/` | Motor de cálculo puro y determinista: `types.ts` (`CharacterSheetSchema`, `KiTechniqueSchema`), `helpers.ts`, `characteristics.ts`, `development.ts`, `secondarySkills.ts`, `combat.ts`, `ki.ts`, `magic.ts`, `psychic.ts`, `sheeleAndElan.ts`, `presets.ts`, `computeCharacter.ts`, `index.ts`. |
| `src/engine/rules/` | Prerrequisitos y validaciones desacopladas de `computeCharacter`: `prerequisites.ts` (15 evaluadores + `AM33:AM43` + `validateCharacterRules`), `metamagicGraph.ts` (grafo no dirigido exacto de 68 esferas *Arcana Shephirah*), `index.ts`. |
| `src/data/` | Catálogos JSON validados por Zod en `index.ts` y `schemas.ts`: `core_tables.json` (44 tablas), `races.json` (21), `categories.json` (22), `secondary_skills.json` (56: 51 oficiales + 5 extra), `cultural_roots.json` (102 raíces / 51 hab.), `advantages.json` (292 ventajas/desv., 27 legados), `equipment.json` (173 armas/escudos, 48 armaduras, 9 yelmos, 24 municiones), `combat_arts.json` (88 AM, 29 tablas armas AM, 22 estilos, 57 Ars Magnus), `ki_techniques.json` (560 opciones/70 defs efectos, 75 opciones/28 defs desv., 52 hab. Ki, 19 hab. Némesis), `preset_ki_techniques.json` (**127 técnicas oficiales en 22 escuelas** de *Core* y *Dominus Exxet* con `kiPorStat`/`kiMantPorStat`), `magic.json` (11 vías, 14 subvías, 640 conjuros, 171 invocaciones), `metamagic.json` (68 nodos), `sheele.json` (8 tipos, 95 mejoras), `psychic.json` (13 disciplinas, 16 patrones, 125 poderes), `creatures.json` (198 esenciales, 494 poderes), `elan.json` (15 deidades, 14 bloques mod.), `prerequisites_rules.json` (reglas estructuradas OOXML/PDF). |
| `src/importers/` | `xlsmImporter.ts`: lectura `.xlsm`/`.xlsx` 100 % en navegador con `fflate` + parser OOXML (`importAnimaXlsm`), cobertura integral de las 23 hojas (identidad, inventario real, artefactos, fama, textos, imágenes ancladas `drawing.xml`, `Resumen`/ToggleButtons, idiomas `D68:D75`, tablas de armas, 8 slots de armas/escudos/munición, `Creación de Técnicas` bloques 1–5, conjuros de Libre Acceso `AE12:AK50`, `Personalización!L11:P15`/`C30:G33`/`W31:AC38`, Sheele/Psíquicos/Elan y valores cacheados). |
| `src/exporters/` | `xlsmExporter.ts` + `templateStore.ts` + `index.ts`: exportación `.xlsm` quirúrgica OOXML 100 % client-side (`fflate`), conserva byte a byte `xl/vbaProject.bin`, controles ActiveX/VML, estilos y todas las fórmulas `<f>`, elimina `xl/calcChain.xml` y activa `fullCalcOnLoad="1"`. Plantilla local copiada con `scripts/setup_template.mjs` a `public/templates/*.xlsm` (excluida en `.gitignore`) + fallback en IndexedDB. |
| `src/db/` | `charactersDb.ts`: IndexedDB (`AnimaBeyondFantasyWebDB` con Dexie) — CRUD multi-personaje (`listCharacters`, `saveCharacter`, `deleteCharacterById`, `getCharacterById`). |
| `src/store/` | `useCharacterStore.ts` (estado Zustand, autoguardado, pestañas `ActiveTab`, tirador `d100`, URL sync preservando `?view=wiki&article=<slug>`), `useWikiStore.ts` (pestañas abiertas, máx. 5 pines, favoritos e historial Dexie). |
| `src/wiki/` + `src/content/wiki/` | **Wiki enciclopédica v2 (100 % offline, 1.374 artículos: `reglas: 192` en 10 categorías, `lore: 1.182`, `campana: 0`):** esquemas Zod (`schemas.ts`, `statblocks.ts` con Opción A `statblockOrigin: 'oficial' \| 'fanmade'` + `.superRefine` prohibiendo `lore` fan-made y exigiendo `authorReview`), motor MiniSearch (`search.ts` con `storeFields: []`, alias bidireccionales `aliases.ts`, fallback `fuzzy: 0.34`, ranking `reglas > lore`), `wikilinks.ts` y `catalogEmbeds.ts`. **62 fichas/anexos** (`39` JSON en `statblocks/`: `21` oficiales + `18` fan-made + `23` enlaces vivos al Bestiario). Compilado con `npm run build:wiki` (`scripts/build_wiki.ts`) a `src/data/wiki/generated/` (gitignored; enganchado en `predev`/`pretypecheck`/`pretest`) con chunks lazy: sub-chunking 6 vías en `personajes`/`lugares` (`a-d..u-z`), 3 bloques `wiki-statblocks-*`, `quick-tables.json` y `backlinks.json` diferidos. |
| `src/ui/` | Vistas (`components/`): `DashboardView`, `PrincipalView`, `PDsUnifiedView`, `CombateView`, `KiView`, `MagiaView`, `PsiquicosView`, `VentajasElanView`, `PersonalizacionView`, `ResumenGeneralView`, `ModoPartidaView`, `PrintSheetView`, `BestiarioView`, `GlobalSearchDialog` (`Ctrl+K`), `wiki/` (`WikiView`, `WikiArticleRenderer`, `WikiNpcStatblock` reutilizando `BestiaryStatCard`, `WikiCatalogsExplorer` vivo sin `seres_lore.json`, `WikiPinBar` colapsable en `ModoPartidaView`, `WikiLinkPopover`, `WikiInfobox`, `WikiAuthorFaqCallout`, `WikiCatalogEmbed`, `WikiBadge`), `AdvantageBrowserPanel`, `CharacterWizardDialog`, `XlsmImportDialog`, `ValidationPanel`, `InventarioView`, `DisclaimerDialog`. Árboles (`components/trees/`): `KiTreeSvg`, `MetamagiaTreeSvg`. Helpers (`lib/`): `secondaryGroups.ts`, `theme.ts`. Primitivos (`primitives/`): `ui.tsx`, `Layout.tsx`, `Dialog.tsx`, `BreakdownTip.tsx`, `RequirementBadges.tsx`, `InteractiveTreeCanvas.tsx`. |
| `src/App.tsx`, `src/index.css` | Shell con cabecera sticky (56px), sidebar fiel al Excel (220px en escritorio, drawer móvil), tokens CSS modo claro/oscuro (`light-dark()`), estilos `@media print`. |
| `scripts/` | `build_wiki.ts` (compilador Wiki → chunks/índices lazy), `wiki_stage_index.py` (`.wiki-staging/` gitignored, 17 fuentes de `referencia/`), `wiki_census.py`, `verify_phase3.ts` (Zod + conteos), `verify_parity_complete.py` (157/157 ítems), `update_parity_matrix.py`, `reverse_engineer/`, `extract_data/`, `audit_pdfs/`, `deep_audit/`, `visual_audit/`. |
| `analysis/` | Volcados forenses del `.xlsm`: `01_sheets_inventory.json`, `02_vba_macros/`, `03*`, `04*`, `05*`, `specs/` (13 hojas `.md`), `deep_audit/` (formato condicional, validaciones, controles, comentarios, prerrequisitos), `visual_audit/sheets_layout_geometry.json`, auditorías PDF. |
| `tests/` | Vitest (**13 archivos / 119 tests**): incluye `engine/*`, `prerequisites_and_rules.test.ts`, `blood_legacies.test.ts`, `xlsm_roundtrip.test.ts`, `xlsm_export_roundtrip.test.ts`, `stress_and_edge_cases.test.ts`, `wiki.test.ts`, etc. `golden/` (11 JSON Excel COM). E2E Playwright (`tests/e2e/`): `app.spec.ts`, `bestiario.spec.ts`, `full_audit.spec.ts`, `new_features.spec.ts`, `prerequisites_audit.spec.ts`, `visual_trees.spec.ts`, `wiki.spec.ts`, `xlsm_export.spec.ts` = **8 specs**. |
| `docs/` | Ver índice de lectura bajo demanda en sección 9. |

---

## 3. Comandos exactos y definición de «terminado»

- **Shell:** Windows PowerShell 5.1 (no usar `&&` ni `||`; encadenar con `;` y revisar `$LASTEXITCODE`).
- **Python del entorno:** `.\.venv\Scripts\python.exe`

| Acción | Comando |
|---|---|
| Arrancar desarrollo | `npm run dev` |
| Validar datos Zod y conteos | `npm run verify:phase3` |
| Comprobar tipos (`strict`) | `npm run typecheck` |
| Compilar índice/chunks de la Wiki | `npm run build:wiki` |
| Tests unitarios / Golden / Round-trip / Wiki | `npm run test` *(13 suites / 119 tests)* |
| Cobertura celda a celda importador `.xlsm` | `npx tsx scripts/verify_xlsm_coverage.ts` *(571/571)* |
| Verificación round-trip exportador Excel COM | `.\.venv\Scripts\python.exe scripts\verify_xlsm_export_com.py` *(8/8 libros)* |
| Compilar producción (`dist/`) | `npm run build` |
| Previsualizar producción | `npm run preview` |
| E2E Playwright (contra `dist/`) | `npm run test:e2e` *(8 specs)* |
| Auditoría de paridad completa | `.\.venv\Scripts\python.exe scripts\verify_parity_complete.py` *(157/157)* |
| Hash de integridad Excel | `(Get-FileHash "referencia\Ficha Anima v8.7.0.xlsm" -Algorithm SHA256).Hash` |

**Definición de «terminado» antes de cerrar un turno con cambios:**
- Si se tocó `src/ui/` o `src/engine/`: `npm run typecheck`, `npm run test`, `npm run build` y (si afecta UI/flujos) `npm run test:e2e` con salida `0`.
- Si se tocó `src/data/`: además `npm run verify:phase3` con salida `0`.
- Si se tocó matriz o paridad: además `verify_parity_complete.py` (`157/157`).
- Verificar que `./referencia/` no fue alterado (SHA-256 intacto) y sin carpetas `tmp_*` pendientes antes de hacer commit.

---

## 4. Motor de reglas, prerrequisitos y peculiaridades operativas

- **Prerrequisitos (`src/engine/rules/prerequisites.ts`):**
  - Evalúa siempre atributos y habilidades **permanentes** (`getPermanentStat`, `getPermanentSkill`: excluye `stats.mod`, `modATA`, `modFisico`, conforme a `Personalización!C44` e `I49`).
  - Exporta `validateCharacterRules` + 15 evaluadores (`checkAdvantageEligibility`, `checkMartialArtEligibility`, `checkArsMagnusEligibility`, `checkKiAbilityEligibility`, `checkNemesisAbilityEligibility`, `checkDragonSealEligibility`, `checkMagicPathEligibility`, `checkSpellEligibility`, `checkMetamagicNodeEligibility`, `checkPsychicDisciplineEligibility`, `checkPsychicPowerEligibility`, `checkMentalPatternEligibility`, `checkMartialArtWeaponTableEligibility`, `checkWeaponEligibility`, `checkElanGiftEligibility`).
  - `checkSpellEligibility` admite tanto `v.via` como **`v.subvia`** para las 14 subvías (`Caos`, `Guerra`, `Nobleza`, etc.).
  - **Regla de Director de Juego:** `sheet.permitirOmitirRequisitos` (off por defecto) permite omitir bloqueos de selección desde `ValidationPanel` o `PrincipalView`, manteniendo visibles las alertas de forma trazable.
- **Creación de Técnicas de Ki (`AM33:AM43` + presets):**
  - `checkKiTechniqueRules` valida las 11 reglas oficiales de `Creación de Técnicas!AM33:AM43`.
  - Las 127 técnicas oficiales (`preset_ki_techniques.json`) usan los campos opcionales `escuela`, `cmFijo`, `kiFijo`, `kiDistribuido` y `kiMantDistribuido` en `KiTechniqueSchema`; en `evaluateKiTechnique` devuelven su CM/Ki/mantenimiento exactos del PDF y `AM43` valida contra `kiFijo` (no contra `0` cuando `efectos` está vacío).
- **Árboles conectados:**
  - `METAMAGIC_GRAPH` (`metamagicGraph.ts`): 68 nodos (`"fila_col"`) con aristas no dirigidas verificadas sobre *Arcana Exxet* pág. 21; exige esfera inicial sin nivel, conectividad adyacente, nivel mínimo y NM disponible.
  - `KiTreeSvg.tsx`: `Uso del Ki` (52 nodos exactos) y `Uso del Némesis` (19 nodos + nodos de estado `Inhumanidad`/`Zen`).
- **Importador `.xlsm` (`src/importers/xlsmImporter.ts`):**
  - 100 % client-side (`fflate` + OOXML), cubre las 23 hojas reales (`Corvis`, `Drago 2`, `Emma 6`, `Ryden 5`: `571/571` celdas en `scripts/verify_xlsm_coverage.ts`, `56/56` secundarias exactas en todas), extrae imágenes respetando anclajes de `drawing.xml` (ignorando los 4 tamaños de plantilla `53248, 52930, 22061, 19417` bytes), lee técnicas de `Creación de Técnicas` con flag `equipada` vinculado a `Ki!V26:AD66`, conjuros LA (`Místicos!AE12:AK50`), `Resumen`/ToggleButtons, idiomas `D68:D75`, inventario real (`AF11:AF30`, `X16:X24`, `X26:X33`), artefactos (`X35:AA43`) y `Personalización!L11:P15`/`C30:G33`/`W31:AC38`.
- **Datos conocidos con particularidad:**
  - `src/data/magic.json` conserva 110 `id` repetidos en `Libre acceso` (`Libre acceso2/12/.../92`) procedentes de la extracción; en UI (`MagiaView.tsx`) se usa siempre la clave compuesta `via::fila::nombre`.
  - `src/data/secondary_skills.json` trae `grupo: "Perc."` solo para *Advertir*; `src/ui/lib/secondaryGroups.ts` normaliza a `Perceptivas` en toda la UI y en impresión.
  - `src/data/elan.json` contiene placeholders `'0'`/`'Elan Personalizado'` en `Meseguis`; `VentajasElanView.tsx` los filtra al renderizar.

### Decisiones y bugs reales del Excel replicados (`docs/DECISIONS.md`)

| ID | Resumen operativo |
|---|---|
| `DEC-001` | Oráculo principal con Excel COM (`win32com.client`) sobre copias temporales; fallback LibreOffice. |
| `DEC-002` | Las 3 fichas reales de `./referencia/` se usan solo lectura para round-trip (`09..11_real_*.json`). |
| `DEC-003` | Stack UI: React 19, Vite, Tailwind v4, primitivos Radix/shadcn-style, Zustand, Dexie, Zod. |
| `DEC-004` | `referencia/` y `.venv/` excluidos en `.gitignore`. |
| `DEC-005` | Tope de Turno Natural `200` desactivado en Excel (`Principal!D31`, `AND(FALSE,...)`) → replicado sin recorte. |
| `DEC-006` | Asimetría racial `Nephilim Devah` (`PDs!AA98:AA101`): `+10` en `Convocar`/`Desconvocar`, no en `Controlar`/`Atar`. |
| `DEC-007` | Penalizador de mano torpe omitido en defensa (`Combate!R20`) → solo afecta a ataque (`HA`). |
| `DEC-008` | `Tabla_ArmasyEscudos` tiene 203 filas físicas y 183 útiles (20 separadores vacíos omitidos). |
| `DEC-009` | Primer CV innato en nivel 1 (`PDs!AA111`); `MultReg` usa `ACT_final` (`PDs!AA94`) y cuesta `CosteACT/2`. |
| `DEC-010` | `TA Cabeza` solo apila `Natural` (`Combate!AY10`); `Rec. superior` multiplica ACT comprado (`Místicos!I12`); `Tamaño` excluye bonos de nivel (`Principal!AO21`); penalizador `-30` no entrenado si `baseConRC < 5`, `Mod_Fisico` solo en 7 hab. físicas, tope bono `U = 100`. |
| `DEC-011` | Importador `.xlsm` client-side con `fflate` (sin servidor ni DOM). |
| `DEC-012` | Coste de secundarias = `MIN(CosteHabilidad, CosteGrupo)` (`PDs!AN129:AN184`) y separación `PDs!W/X/Y/I`. |
| `DEC-013` | Re-extracción PDF v2 por columnas (`PyMuPDF`, `bleed=0`, `short=0`, `trunc=0` en 414 textos). |
| `DEC-014` | `AdvantageBrowserPanel` compartido (Asistente Paso 3 y `Principal`), maestro-detalle `Ventajas`/`Desventajas`. |
| `DEC-015` | Corrección de 23 nodos de `metamagic.json` desde `Metamagia!T37` + aristas de *Arcana Exxet* pág. 21. |
| `DEC-016` | Motor `src/engine/rules/` desacoplado de `computeCharacter()` + override de DJ off por defecto. |
| `DEC-017` | Nombres oficiales exactos de `advantages.json` en incompatibilidades y acceso psíquico (`Acceso libre a dis. psiquicas`, `Salud enfermiza`, etc.). |
| `DEC-018` | Daño desarmado `atFisico` (`Combate!L21` col. 7) + fórmulas reales de Artes Marciales (`Tablas!E851:F939`, fallback `E=0`) + efectos de Metamagia (`PDs!W95`, `Místicos!M67:M73`, `Personalización!AE55:AE61`, 41 descripciones *Arcana Exxet*). |
| `DEC-019` | Auditoría exhaustiva e importación 100 % `.xlsm` sobre las 4 fichas reales (`571/571` celdas), `Apto/Apr. innato` y atributo extra en `secondarySkills.ts`, `ventajasPers` en `pcResumen`, `CT!U12` + `equipada` en `ki.ts` y 5 legados oficiales faltantes (`Tablas!N258:R262`, total 27). |
| `DEC-020` | Legados de Sangre completos (27) + `Sangre Antigua` (*Dominus Exxet* págs. 074–081, *Gaia Vol. I* pág. 284): pestaña dedicada en `AdvantageBrowserPanel` (`Principal` y Asistente), efectos reales del Excel (`Toa` +1 Regen `AQ19`, `Esencia Venenosa` +20 RV `J60`, `Principal!Y24` `+1 Nv` vs `+1 PC c/u` salvo `Armas Naturales 2` `O257=1`, recordatorio `AT34`), requisitos exactos Ars Magnus (`Haima`→*Sangre Eterna*, `Eliodón`→*Grandes Bestias*, `Sellos del Dragón`→*Sangre de El Dragón*) y aviso *Legado de Sólomon*→*Sangre Antigua*. |
| `DEC-022` | Exportador `.xlsm` quirúrgico OOXML (`src/exporters/xlsmExporter.ts`), `PDs!K188:S188` como PD (`cnt * CosteMultiploPV`), bono `Sentidos agudos` (`PDs!AD143:AD144`) en `secondarySkills.ts`, filas ocultas de `Resumen`, plantilla local en `.gitignore` + fallback IndexedDB y bug upstream `Tablas!AB2013` (`Baile` sin entrenar + `penNatural < 0`). Verificado en Excel COM real (`docs/XLSM_EXPORT_AUDIT.md`). |

---

## 5. Directrices de diseño UI/UX y fidelidad visual

- **Estética *Anima: Beyond Fantasy* (`DESIGN.md` — muestreada de las 3 capturas reales y PDFs de `./referencia/`):** sin barra lateral SaaS. Navegación superior tipo **libro Excel** (`44px` cabecera + `36px` tira horizontal `.tab-strip` sin barra/flechas verticales `▲▼`, hasta `max-w-[1600px]`).
  - **Modo claro (protagonista, *Pergamino Oficial*):** mesa `#E5D4B7`, lámina `#F4E8D2` con textura orgánica `feTurbulence` offline (`~4,2 %`), cebra beige-oliva de *Tabla 2* `#DDD5B6`, filetes `#C6B593`/`#8D7554`, tinta `#211B16`, siena/teja quemado `#8C2D10`/`#993112`, pizarra técnicas `#526168`, oro viejo `#947132`.
  - **Modo oscuro (*Grimorio Nocturno*):** mesa `#110E0B`, lámina `#1A1511`, cebra `#221D16`, filetes `#3A3025`/`#63513B`, marfil `#F2E9D8`, siena cobre `#5E2412`/`#E68F6B`, bronce `#C69F58`.
  - **Bandas por libro Exxet (`data-book`):** `core` siena (`#8C2D10`/`#5E2412`), `dominus` bronce-siena (`#7A3513`/`#522914`), `arcana` índigo tinta (`#2C3255`/`#232842`), `psychic` verde pizarra (`#1E4D49`/`#183533`), `elan` oro ceremonial (`#63481B`/`#423115`).
  - **Tipografía y primitivos:** `Cinzel` / `Newsreader` (incl. cursiva y versalitas `small-caps`) / `IBM Plex Sans` / `JetBrains Mono` autoalojadas; [AnimaOrnament.tsx](src/ui/primitives/AnimaOrnament.tsx) (`AnimaPlate` con `headerVariant="band" | "rule" | "italic"`, `AnimaRuleHeader`, `AnimaBand`, `AnimaSheetHeader`, `AnimaDiamondRule`); `.anima-table` dentro de `@layer components` para respetar `text-right`/`text-center`.
  - **Regla de color y densidad:** cifras normales en tinta oscura (`--fg`); siena/alerta reservado a títulos, etiquetas, penalizadores y errores/excesos reales.
- **Layout ~1:1 del Excel y manual por hoja:**
  - **`Principal` (`drago_Principal.png`):** cabecera `ANIMA` + retrato + 3 columnas exactas; solo 3 barras sólidas siena (`Características`, `Puntos de Creación` espejo 1:1 de `Principal!C34:J53` con `Comunes`/`Don y Psíquicas`/`Desventajas` a la izq., `Trasfondo`/`Legados de Sangre`/`Bonos a Características` (`J48`), `PCs liberalizados` (`J49`) y `AGI..VOL` a la dcha., y un único `+ Añadir`, `Habilidades Secundarias`) y encabezados finos `1px` (`rule`/`italic`) para `Turno`, `Resistencias`, `Lenguas`, 4 vitales, `Habilidades de Combate` y `Notas Principal` + pág. 2 `Capacidades Innatas y Criaturas`.
  - **`PDs` (orden exacto del Excel tras `bd4df24`):**
    1. `Categorías y Cambio de categoría` (`PDs!O4:AA21`).
    2. **`1. Habilidades Primarias`** (todas abiertas por defecto): `Habilidades de Combate` → `Místicas` → `Psíquicas`.
    3. **`2. Habilidades Secundarias y Múltiplos de Vida`** **al final** (`PDs!R128–R194`): los 8 apartados exactos, contadores `W/X/Y` y fila editable **`PVs · Múltiplos de Vida`** al pie.
  - **`Combate`:** tarjetas de arma en 2 columnas (`Turno | At. | Def. | Daño` en tinta `--fg` + `Ent/Rot/Pres/FUE min/TA def`), matriz de armaduras `Tabla 2` de 7 daños (`FIL..ENE`) + `Cabeza` + `TOTAL` junto a calculadora porcentual, Artes Marciales, Ars Magnus y tablas.
  - **`Ki`:** matriz `Puntos de Ki / Acumulaciones`, árboles SVG interactivos (`InteractiveTreeCanvas`, `fitMode="width"`, inspector editorial `.anima-entry-title`), `Sellos del Dragón`, **sub-pestaña `Escuelas y Técnicas` (calco exacto de *La Vía de Meizo* / *Ryukanzan* / *Shoryuzan*)** y tarjetas adquiridas (con tira compacta `AGI..VOL` + `M:X` y creador `AM33:AM43`).
  - **`Místicos` / `Metamagia` / `Sheele` / `Grimorio`:** 4 KPIs + `Vías/Convocatoria`; árbol SVG `Metamagia` 11 columnas con inspector editorial; `Sheele` en 3 columnas; `Grimorio` con scroll real hasta Nv 100 (`md:h-[min(70vh,42rem)]`) y ficha calcada de *Dominar la Vida* (título siena + filete, 3 columnas `Nivel/Acción/Tipo`, prosa `Efecto:`, `.anima-book-table` `Grado/Zeon/Int. R.`, líneas `Base..Arcano` y `Mantenimiento:` *`Diario`*).
  - **`Psíquicos`:** spread 6/6; `Grimorio Psíquico` con scroll real, ficha editorial + tabla de dificultades `Tabla 2` (`20..440`).
  - **`Elan`, `Ventajas/Desventajas` y `CatalogPickerModal`:** misma gramática editorial de título con filete fino y prosa limpia sobre pergamino.

---

## 6. Skills del proyecto (`.agents/skills/`)

Reglas de uso y límites para mantener la coherencia con `Ficha Anima v8.7.0.xlsm` y [DESIGN.md](DESIGN.md):

| Skill | Cuándo usarla y límites |
|---|---|
| `impeccable` + `emil-design-eng` | En cualquier cambio, pulido o auditoría de UI/UX. Obedecer siempre `DESIGN.md` (modo `Operate`/`Read`) y la topología de hojas del Excel; si algún binario auxiliar falla en Windows, usar el fallback directo leyendo `AGENTS.md` + `DESIGN.md`. |
| `vercel-react-best-practices` | Aplicar **solo** reglas de rendimiento cliente para esta SPA Vite + React + Zustand (selectores granulares, memoización de catálogos/árboles SVG, `React.lazy`/chunks en Vite, `content-visibility`). **Ignorar** reglas de Next.js, SSR, `RSC` o Server Actions. |
| `grill-with-docs` | Obligatorio antes de añadir o cambiar reglas, catálogos o prerrequisitos, contrastando siempre contra `./referencia/` y `analysis/`. |
| `agent-browser` | Herramienta preferente para inspeccionar vistas reales, scroll, responsive y capturas en navegador (si el CLI no está instalado, usar Playwright vía `.mjs` limpio contra `dist/`). |
| `systematic-debugging` | Obligatorio ante fallos de tests, discrepancias de renderizado o bugs de UI: investigar la causa raíz con evidencia antes de parchear (prohibido iterar a ciegas). |
| `verification-before-completion` | Obligatorio antes de afirmar que algo funciona o cerrar una tarea: re-ejecutar las comprobaciones completas tras el último cambio y confirmar salida y código `0`. |

---

## 7. Higiene técnica en Windows

- **PowerShell 5.1:** no usar `&&`, `||` ni utilidades POSIX (`grep`, `head`, `tail`, `rm -rf`). Encadenar con `;` y comprobar `$LASTEXITCODE`.
- **Scripts temporales de Node / Playwright:** evitar `node -e "..."` multilínea largos combinados con `taskkill /T /F /PID` (Windows Defender puede bloquear `node.exe` por falso positivo y PowerShell rompe el escapado). Preferir escribir un archivo temporal `.mjs`, arrancar `node node_modules/vite/bin/vite.js preview ...` y cerrar limpiamente con `child.kill()` / `browser.close()`.
- **Python inline:** evitar barras invertidas dentro de f-strings en `python -c`; para scripts de más de 2 líneas usar un `.py` temporal o un script en `scripts/`.
- **Limpieza obligatoria:** borrar siempre carpetas temporales (`tmp_*`) y scripts desechables antes de hacer commit. En `vite preview` / `playwright`, no dejar procesos huérfanos en puertos `4173–4199`.

---

## 8. Protocolo de automantenimiento

Al concluir **cualquier** nueva funcionalidad, corrección de reglas/datos, cambio de layout o nueva decisión técnica:
1. Actualizar las secciones afectadas de **`AGENTS.md`** (rutas, conteos, layout real, comandos o tabla `DEC-*`) manteniendo el archivo compacto (`< 24 KB`, ideal 200–350 líneas).
2. Actualizar **`PROGRESS.md`** con el nuevo hito completado y el siguiente paso.
3. Si se descubre o resuelve una discrepancia/bug del Excel o regla ambigua, añadir la siguiente entrada **`DEC-0XX`** en **`docs/DECISIONS.md`** y reflejarla resumida en la tabla de la sección 4.
4. No duplicar el contenido de `AGENTS.md` en `GEMINI.md` ni en `.agent/rules/project-context.md` (ambos deben seguir siendo punteros mínimos).

---

## 9. Documentación extendida (leer solo bajo demanda)

| Archivo | Cuándo abrirlo |
|---|---|
| `PROGRESS.md` | Ver histórico de hitos completados o confirmar punto de reanudación. |
| `docs/DECISIONS.md` | Consultar justificación completa de `DEC-001`–`DEC-017` o añadir una nueva decisión. |
| `docs/PARITY_MATRIX.md` | Verificar o actualizar los 157 IDs (`MOD-*`, `VBA-*`, `TBL-*`, `CALC-*`) en auditorías de paridad. |
| `docs/FINAL_AUDIT.md` | Histórico del cierre inicial (Fases 0–6). |
| `docs/BUG_AUDIT_REPORT.md` | Resultados del importador `.xlsm`, round-trip real, fuzzing y auditoría PDF v2. |
| `docs/PREREQUISITES_AND_GAPS_AUDIT.md` | Resumen de las 3 pasadas de prerrequisitos (`GAP-001`–`036` + `GAP2-001`–`012`). |
| `docs/GAPS_PASS1.md`, `docs/GAPS_PASS2.md` | Detalle celda a celda de las brechas OOXML cerradas. |
| `docs/EXCEL_VISUAL_BLUEPRINT.md` | Mapa geométrico de las 17 hojas visibles del Excel. |
| `docs/VISUAL_PARITY_REPORT.md` | Comparativa apartado por apartado de la reconstrucción visual y sus correcciones. |
| `analysis/specs/*.md` | Especificación exacta extraída de una hoja concreta del `.xlsm` antes de depurar una fórmula. |
