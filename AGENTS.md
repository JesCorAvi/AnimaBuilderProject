# AGENTS.md — Manual Maestro de Contexto (Anima: Beyond Fantasy Web Sheet)

> Fuente única de contexto operativo del repositorio. Al iniciar una sesión, leer este archivo (cargado automáticamente) y `PROGRESS.md` solo si hace falta histórico; abrir los documentos de `docs/` únicamente bajo demanda según la sección 9.

**Estado actual:** Paridad completa con `Ficha Anima v8.7.0.xlsm` (157/157 ítems), importador `.xlsm`/`.xlsx` client-side, motor de prerrequisitos en 3 pasadas, emulación visual de las 17 hojas visibles con árboles SVG interactivos, 127 técnicas oficiales de Ki con coste por característica (`AGI..VOL` + `M:X`), `PDs` en orden exacto del Excel y grimorios con scroll real hasta nivel 100. Último commit base antes de esta actualización: `202b078`.

---

## 1. Propósito y reglas innegociables

1. **Fuente única de verdad matemática:** `./referencia/Ficha Anima v8.7.0.xlsm`. Prohibido inventar o aproximar fórmulas de memoria; toda fórmula en `src/engine/` debe citar hoja, celda(s) o macro VBA de `./analysis/`.
2. **`./referencia/` es estrictamente solo lectura** (14 archivos excluidos de Git: 4 `.xlsm` y 10 PDFs oficiales). Nunca modificar, renombrar ni sobrescribir nada dentro. Cualquier prueba o recálculo con Excel/LibreOffice se hace sobre copias temporales fuera de `./referencia/`.
   - **SHA-256 verificado de `referencia/Ficha Anima v8.7.0.xlsm`:**
     `D786F7A248BE01998B81D57F70A87BD6906700D0194F555A3446D102930B8117`
   - Fichas reales de validación round-trip: `Drago 2.xlsm`, `Ficha Emma 6 - tecnicista.xlsm`, `Ficha Ryden 5.xlsm`.
3. **Desacoplamiento absoluto del motor:** prohibido poner lógica de cálculo o reglas en componentes React (`src/ui/`). Todo cálculo y validación reside en `src/engine/` (TypeScript puro + Zod, determinista, sin DOM ni React) y expone `breakdown` transparente.
4. **Idioma oficial:** toda la UI, datos, esquemas legibles y mensajes de validación van en **español oficial de *Anima: Beyond Fantasy***.
5. **PDFs solo para texto/descripciones:** los 10 PDFs oficiales de `./referencia/` (*Core Exxet*, *Arcana Exxet*, *Dominus Exxet*, *Prometheus Exxet*, *Los que Caminaron con Nosotros*, *Gaia Vol. I–II*, *Complementos Web Vol. 1–3*) enriquecen descripciones y técnicas oficiales de dominio, nunca sobrescriben valores numéricos extraídos del Excel.
6. **Calidad estricta:** `strict: true` en TypeScript (sin `any` injustificados), tests verdes antes de cerrar cualquier hito y fidelidad exacta al Excel salvo decisión documentada en `docs/DECISIONS.md`.

---

## 2. Stack y arquitectura (mapa real del repositorio)

- **Frontend:** React 19 + Vite 8 + TypeScript 7 (`strict`) + Tailwind CSS v4 (`@tailwindcss/vite`) + primitivos Radix/shadcn-style (`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`) + Zustand 5 + Dexie.js 4 (`IndexedDB`) + Zod 4 + `fflate` (importación `.xlsm` offline).
- **QA y tooling:** Vitest 5 (unitarios + 11 Golden Masters + round-trip `.xlsm` + fuzzing + tests negativos) + Playwright (E2E Chromium) + Python 3 en `.venv/` (`openpyxl`, `pymupdf`, `pywin32`/COM, `oletools`).

### Carpetas y archivos clave

| Ruta | Responsabilidad y archivos principales |
|---|---|
| `src/engine/` | Motor de cálculo puro y determinista: `types.ts` (`CharacterSheetSchema`, `KiTechniqueSchema`), `helpers.ts`, `characteristics.ts`, `development.ts`, `secondarySkills.ts`, `combat.ts`, `ki.ts`, `magic.ts`, `psychic.ts`, `sheeleAndElan.ts`, `presets.ts`, `computeCharacter.ts`, `index.ts`. |
| `src/engine/rules/` | Prerrequisitos y validaciones desacopladas de `computeCharacter`: `prerequisites.ts` (15 evaluadores + `AM33:AM43` + `validateCharacterRules`), `metamagicGraph.ts` (grafo no dirigido exacto de 68 esferas *Arcana Shephirah*), `index.ts`. |
| `src/data/` | Catálogos JSON validados por Zod en `index.ts` y `schemas.ts`: `core_tables.json` (44 tablas), `races.json` (21), `categories.json` (22), `secondary_skills.json` (56: 51 oficiales + 5 extra), `cultural_roots.json` (102 raíces / 51 hab.), `advantages.json` (292 ventajas/desv., 22 legados), `equipment.json` (173 armas/escudos, 48 armaduras, 9 yelmos, 24 municiones), `combat_arts.json` (88 AM, 29 tablas armas AM, 22 estilos, 57 Ars Magnus), `ki_techniques.json` (560 opciones/70 defs efectos, 75 opciones/28 defs desv., 52 hab. Ki, 19 hab. Némesis), `preset_ki_techniques.json` (**127 técnicas oficiales en 22 escuelas** de *Core* y *Dominus Exxet* con `kiPorStat`/`kiMantPorStat`), `magic.json` (11 vías, 14 subvías, 640 conjuros, 171 invocaciones), `metamagic.json` (68 nodos), `sheele.json` (8 tipos, 95 mejoras), `psychic.json` (13 disciplinas, 16 patrones, 125 poderes), `creatures.json` (198 esenciales, 494 poderes), `elan.json` (15 deidades, 14 bloques mod.), `prerequisites_rules.json` (reglas estructuradas OOXML/PDF). |
| `src/importers/` | `xlsmImporter.ts`: lectura `.xlsm`/`.xlsx` 100 % en navegador con `fflate` + parser OOXML (`importAnimaXlsm`), extracción de entradas, retrato y valores cacheados para verificación. |
| `src/db/` | `charactersDb.ts`: IndexedDB (`AnimaBeyondFantasyWebDB` con Dexie) — CRUD multi-personaje (`listCharacters`, `saveCharacter`, `deleteCharacterById`, `getCharacterById`). |
| `src/store/` | `useCharacterStore.ts`: estado Zustand, autoguardado, pestañas (`ActiveTab`), tirador `d100` abierto (`DiceRollEntry`), exportación/importación JSON, subida de nivel y caché de `computeCharacter`. |
| `src/ui/` | Vistas (`components/`): `DashboardView`, `PrincipalView`, `PDsUnifiedView`, `CombateView`, `KiView`, `MagiaView`, `PsiquicosView`, `VentajasElanView`, `ResumenGeneralView`, `ModoPartidaView`, `PrintSheetView`, `AdvantageBrowserPanel`, `CharacterWizardDialog`, `XlsmImportDialog`, `ValidationPanel`, `InventarioView`, `DisclaimerDialog`. Árboles (`components/trees/`): `KiTreeSvg`, `MetamagiaTreeSvg`. Helpers (`lib/`): `secondaryGroups.ts`, `theme.ts`. Primitivos (`primitives/`): `ui.tsx`, `Layout.tsx`, `Dialog.tsx`, `BreakdownTip.tsx`, `RequirementBadges.tsx`, `InteractiveTreeCanvas.tsx`. |
| `src/App.tsx`, `src/index.css` | Shell con cabecera sticky (56px), sidebar fiel al Excel (220px en escritorio, drawer móvil), tokens CSS modo claro/oscuro (`light-dark()`), estilos `@media print`. |
| `scripts/` | `verify_phase3.ts` (Zod + conteos), `verify_parity_complete.py` (157/157 ítems), `update_parity_matrix.py`, `reverse_engineer/` (auditoría inicial + `generate_golden_masters.py`), `extract_data/` (`extract_all_tables.py`, `enrich_from_pdfs.py`, `extract_preset_ki_techniques.py`), `audit_pdfs/`, `deep_audit/` (auditoría OOXML en 2 pasadas + `fix_metamagic_json.py`), `visual_audit/` (`render_all_excel_sheets.py`, `capture_web_renders.mjs`). |
| `analysis/` | Volcados forenses del `.xlsm`: `01_sheets_inventory.json`, `02_vba_macros/`, `03*`, `04*`, `05*`, `specs/` (13 hojas `.md`), `deep_audit/` (formato condicional, validaciones, controles, comentarios, prerrequisitos), `visual_audit/sheets_layout_geometry.json`, auditorías PDF. |
| `tests/` | Vitest: `engine/golden_masters.test.ts` (11), `engine/subsystems.test.ts` (6), `engine/mechanics.test.ts` (5), `prerequisites_and_rules.test.ts` (19 negativos), `xlsm_roundtrip.test.ts` (3 reales), `stress_and_edge_cases.test.ts` (7 fuzzing) = **51 tests**. `golden/` (11 JSON Excel COM). E2E Playwright (`e2e/`): `app.spec.ts`, `full_audit.spec.ts`, `prerequisites_audit.spec.ts`, `visual_trees.spec.ts` = **4 specs**. |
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
| Tests unitarios / Golden / Round-trip / Prerreq. | `npm run test` *(51/51)* |
| Compilar producción (`dist/`) | `npm run build` |
| Previsualizar producción | `npm run preview` |
| E2E Playwright (contra `dist/`) | `npm run test:e2e` *(4/4)* |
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
  - 100 % client-side (`fflate` + OOXML), extrae entradas, valores cacheados y retrato (ignorando los 4 tamaños de imagen de plantilla: `53248, 52930, 22061, 19417` bytes) y auto-crea armaduras personalizadas no catalogadas.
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

---

## 5. Directrices de diseño UI/UX y fidelidad visual

- **Estética editorial de hoja de rol (`DESIGN.md`):** cero aspecto SaaS azul-pizarra ni cajas `rounded-xl` flotantes.
  - **Modo claro (protagonista, papel cálido):** lienzo `#F3EFE6`, superficie `#FBF9F4`, secundaria `#EAE4D7`, filetes `#D8D0C0`, tinta `#1A1816`, secundaria `#5E584F`, acento carmesí `#8A2432`.
  - **Modo oscuro (grafito/tinta cálida, cero tinte azul):** lienzo `#121110`, superficie `#1A1816`, elevación `#22201D`, bordes `#2E2B27`/`#423E38`, texto marfil `#ECE7DF`, secundario `#9A9287`, acento carmesí `#C95A52`/`#A83F38` (texto AA `#DE7B72`) y bronce `#C8A060` solo para detalles puntuales.
  - **Tipografía autoalojada (`public/fonts/*.woff2`, offline):** `Newsreader` (serif editorial en encabezados y nombres de personaje), `IBM Plex Sans` (cuerpo y tablas con `tabular-nums`) y `JetBrains Mono` (abreviaturas de característica, referencias Excel y dados).
  - **Geometría y densidad:** radios arquitectónicos `2px–4px` (`rounded-[2px]`/`rounded-[3px]`), filetes `1px`, contenedor `max-w-[1440px] px-4 lg:px-6`, cabecera fija `48px`, sidebar `204px`, `BreakdownTip` disparado directamente por el propio valor numérico (subrayado punteado sutil, sin columna de iconos `(i)`).
- **Navegación lateral fiel al Excel:** `Principal`, `PDs`, `Combate`, `Ki`, `Místicos` (incl. `Metamagia`, `Sheele`, `Grimorio`), `Psíquicos`, `Elan`, `Resumen` (incl. Equipo y Notas), más `Modo Partida` y `PDF / Impresión`.
- **Estructura vigente de cada hoja clave:**
  - **`Principal`:** banda superior unificada (nombre serif, metadatos separados por `·`, `Gnosis/Presencia/PC libres`, `Editar datos`, `Subir +1 nivel` — sin cabecera redundante ni banner ámbar duplicado), spread 7/5 sin scroll en `1440×900`/`1920×1080` (`Características` compactas `py-1.5` sin mini-cajas en `AGI..VOL`, banda unificada `Vitales + HA/HP/HE/Ll. Arm.` y matriz `Resistencias` en 5 columnas junto a `Habilidades Secundarias` alineadas al ras), más `Ventajas/Desventajas/Legados`, `Personalización` (drawer) y criaturas.
  - **`PDs` (orden exacto del Excel tras `bd4df24`):**
    1. `Categorías y Cambio de categoría` (`PDs!O4:AA21`).
    2. **`1. Habilidades Primarias`** (todas abiertas por defecto): `Habilidades de Combate` (`Base`, `Puntos de KI`, `Acumulación de KI`, `CM`, resumen `Tablas de Armas`/`Estilos`/`Artes Marciales`/`Ars Magnus`, pie límite) → `Místicas` (`Base` incl. `Múltiplo de regeneración`, `Conv.`, `Tablas Sobrenatural 1/2`, pie límite) → `Psíquicas` (`Base`, `Tabla Psíquica`, resumen `Patrones Mentales`, pie límite).
    3. **`2. Habilidades Secundarias y Múltiplos de Vida`** **al final** (`PDs!R128–R194`): los 8 apartados exactos (`Atléticas`, `Sociales`, `Perceptivas`, `Intelectuales`, `Vigor`, `Subterfugio`, `Creativas`, `Extra`), contadores `W/X/Y` y fila editable **`PVs · Múltiplos de Vida`** al pie.
  - **`Combate`:** tarjetas de arma en 2 columnas (`Turno | At. | Def. | Daño` + `Ent/Rot/Pres/FUE min/TA def`), matriz de armaduras de 7 daños (`FIL..ENE`) + `Cabeza` + `TOTAL` junto a la calculadora porcentual de daño, `Desarmado`, Artes Marciales, Ars Magnus y tablas.
  - **`Ki`:** matriz `Puntos de Ki / Acumulaciones`, árboles SVG interactivos (`InteractiveTreeCanvas`, `fitMode="width"`, rueda vertical, *Ajustar*, inspector, toggle *Árbol/Lista* móvil), `Sellos del Dragón`, **selector de 127 técnicas oficiales** y tarjetas (incl. creador con matriz `Activar`/`Mant.` `AGI..VOL`, `Ki libre`/`Mant. libre`, `<optgroup>` de 10 categorías y checklist `AM33:AM43`) mostrando siempre las **6 columnas `AGI..VOL` con `M:X`**.
  - **`Místicos` / `Metamagia` / `Sheele` / `Grimorio`:** 4 KPIs superiores + `Vías/Convocatoria` + ref. `Dificultades`; árbol SVG `Metamagia` en 11 columnas exactas (`C10:AG60`, `min-h-[240px] sm:min-h-[420px]`, caja central `NIVEL DE MAGIA`, `Ocultar Nv Inferiores`); `Sheele` en 3 columnas con poderes base filtrados por tipo; `Grimorio` con **`md:h-[min(70vh,42rem)] md:overflow-hidden`** y `min-h-0 h-full overflow-y-auto` (scroll real hasta Nv 100), tabla de 4 grados con `Mant.`, `Diario`, `Vías cerradas`, filtros completos y texto limpio `efecto` (sin `descripcionPdf` crudo).
  - **`Psíquicos`:** spread 6/6 con tabla CVs, potencial, proyección, disciplinas, patrones, referencias `Concentración`/`Umbrales`, poderes e innatos; `Grimorio Psíquico` con el mismo fix de scroll real `md:h-[min(70vh,42rem)]` y tira `20..440`.
  - **`Elan`:** paneles duales con `Elan < 50`, `Elan > 50`, `Penalizadores` (sin placeholders `'0'`) + tabla inferior `Poderes de Elan adquiridos`.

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
