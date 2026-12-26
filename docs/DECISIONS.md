# docs/DECISIONS.md — Registro de Decisiones Técnicas y de Reglas

Este archivo documenta las decisiones de arquitectura, ambigüedades resueltas y cualquier anomalía detectada dentro de `./referencia/Ficha Anima v8.7.0.xlsm`.

## Decisiones de Entorno y Stack (Fase 0)

### DEC-001: Estrategia de Oráculo de Recálculo (COM de Excel + Fallback LibreOffice)
- **Contexto:** Se detectó tanto Microsoft Excel (`C:\Program Files (x86)\Microsoft Office\Root\Office16\EXCEL.EXE`) como LibreOffice (`C:\Program Files\LibreOffice\program\soffice.exe`) en el sistema.
- **Decisión:** Usar automatización COM de Microsoft Excel (`win32com.client`) como motor principal del oráculo para `tests/golden/*.json`, ya que ejecuta fielmente las fórmulas nativas de Excel y las macros VBA de `Ficha Anima v8.7.0.xlsm`. Mantener fallback documentado a LibreOffice si fuera necesario. Nunca tocar `./referencia/`; operar siempre sobre copias en un directorio temporal.

### DEC-002: Uso de fichas reales adicionales en `./referencia/`
- **Contexto:** Además de `Ficha Anima v8.7.0.xlsm` y los 10 PDFs oficiales, `./referencia/` contiene tres fichas pobladas (`Drago 2.xlsm`, `Ficha Emma 6 - tecnicista.xlsm`, `Ficha Ryden 5.xlsm`).
- **Decisión:** Tratarlas igualmente como solo lectura y, una vez verificada su versión/estructura respecto a `v8.7.0`, emplearlas como casos de validación extra opcionales junto con los 8+ perfiles sintéticos exigidos para cubrir todas las ramas del Excel.

### DEC-003: Stack de UI (React 19 / Vite / Tailwind v4 / Radix/shadcn-style UI / Dexie / Zustand)
- **Contexto:** Se solicita Vite + React + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + Zustand + Dexie.js + Zod + Vitest + Playwright.
- **Decisión:** Configurar componentes UI con la arquitectura exacta de `shadcn/ui` (`components.json`, `src/lib/utils.ts` con `clsx` + `tailwind-merge`, `class-variance-authority`, primitivos Radix UI y `lucide-react`) y Tailwind CSS v4 (`@tailwindcss/vite`) o v3 estable según compatibilidad limpia sin prompts interactivos.

### DEC-004: Exclusión de `./referencia/` en Git
- **Contexto:** `./referencia/` pesa más de 260 MB en PDFs y libros `.xlsm` de solo lectura.
- **Decisión:** Incluir `referencia/` y `.venv/` en `.gitignore` para mantener el historial Git ágil y evitar duplicar archivos fuente de solo lectura.

## Bugs / Peculiaridades Internas Detectadas en `Ficha Anima v8.7.0.xlsm` (Fase 4)

### DEC-005: Tope de Turno Natural 200 desactivado en Excel (`Principal!D31`)
- **Hallazgo:** La fórmula `Principal!D31` contiene `IF(AND(FALSE,$E$25+$E$26>200),...,$E$26)` — el autor desactivó deliberadamente el recorte de iniciativa.
- **Decisión:** Replicar exactamente el comportamiento efectivo del Excel (sin recorte a 200) para mantener 0 discrepancias con el oráculo.

### DEC-006: Asimetría en bono racial `Nephilim Devah` para Convocación (`PDs!AA98:AA101`)
- **Hallazgo:** `Convocar` (`AA98`) y `Desconvocar` (`AA101`) suman `+10` tanto para `Devah` como para `Nephilim Devah`, mientras que `Controlar` (`AA99`) y `Atar` (`AA100`) solo comprueban `Raza="Devah"`.
- **Decisión:** Preservar fidelidad exacta con `Ficha Anima v8.7.0.xlsm` y documentar la peculiaridad aquí y en `docs/FINAL_AUDIT.md`.

### DEC-007: Penalizador por defender con mano torpe omitido (`Combate!R20`)
- **Hallazgo:** Comentario explícito del autor en `Combate!R20`: *"No estamos aplicando penalizador por defender con la mano torpe. No hay consenso al respecto."*
- **Decisión:** Replicar exactamente: aplicar penalizador de mano torpe al ataque (`HA`), no a la defensa (`HP`/`HE`), salvo override manual del usuario.

### DEC-008: Filas en blanco en `Tabla_ArmasyEscudos` (`Tablas!D638:Y840`)
- **Hallazgo:** El rango con nombre tiene 203 filas físicas, de las cuales 183 contienen datos/encabezados y 20 son separadores en blanco.
- **Decisión:** Excluir filas vacías al extraer `src/data/equipment.json` y documentarlo explícitamente en `scripts/verify_phase3.ts`.

### DEC-009: `PDs!AA111` (CV innatos) y `PDs!AA95` (Múltiplo de regeneración)
- **Hallazgo:** Confirmado contra recálculo real de Excel COM que el primer CV innato se obtiene a nivel 1 (`1 + (Nv - 1) / NvCV` truncado), y que `MultReg` toma `ACT_final` (`PDs!AA94`) como base y cuesta la mitad de `CosteACT`.
- **Decisión:** Replicado 1:1 en `src/engine/development.ts`.

### DEC-010: Peculiaridades exactas verificadas en Fase 4 (`Combate!AY10`, `Místicos!I12`, `Principal!AO21`, `PDs!AA129:AA184`)
- **Hallazgo:**
  1. `Combate!AY10` (`TA Cabeza`): el yelmo solo combina con capas `"Natural"`, no con armaduras duras/blandas de cuerpo.
  2. `Místicos!I12` (`Reg. Zeón`): `PDs!Z94` y `PDs!Z95` son los bonos *especiales* de ACT y Múltiplo de regeneración (no `V94:V95` comprados); por tanto `Rec. superior de magia (1/2/3)` multiplica el ACT comprado con PDs.
  3. `Principal!AO21` (`Tamaño`): suma `E12+AP12+E14+AP14` (solo la ventaja `+1 a característica`, no los bonos por nivel `H50:J53`).
  4. `PDs!AA129:AA184` (`Habilidades secundarias`): el penalizador `-30` por no entrenar aplica cuando `baseConRC < 5` (aunque haya bono de categoría) salvo `Con. de todas las materias` (`Tablas!G310`); `Mod_Fisico` aplica solo a las 7 habilidades físicas (`Acrobacias`, `Atletismo`, `Montar`, `Nadar`, `Trepar`, `Saltar`, `Pilotar`); el bono `U` (característica + natural) tiene tope `100`; y `Ki!F35:F36` leen `PDs!AA` (que incluye `modATA`/`modFisico`, no `Principal!O`).
- **Decisión:** Replicado 1:1 en `combat.ts`, `magic.ts`, `characteristics.ts`, `secondarySkills.ts` y `computeCharacter.ts`. Validado al 100 % contra los 11 Golden Masters de Excel COM (incluidas las 3 fichas reales y las 56 habilidades secundarias por perfil sintético).

## Auditoría Profunda, Importador `.xlsm` y PDFs v2 (Fases A–F)

### DEC-011: Importador nativo `.xlsm`/`.xlsx` 100 % client-side (`fflate` + OOXML)
- **Decisión:** Usar `fflate` en memoria (sin servidor ni DOM) para parsear `workbook.xml`, `sharedStrings.xml`, hojas y `xl/media/*` desde el navegador y desde Vitest (`src/importers/xlsmImporter.ts`), excluyendo los 4 tamaños fijos de imágenes de plantilla (`53248, 52930, 22061, 19417` bytes) al extraer el retrato personalizado. Auto-importar armaduras personalizadas no catalogadas hacia `combate.armadurasPersonalizadas` cuando existen en la hoja `Combate`.

### DEC-012: Corrección exacta de `getSkillCost` y separación `PDs!W/X/Y/I`
- **Hallazgo:** Al probar las 3 fichas reales (`Drago 2`, `Emma 6`, `Ryden 5`) contra `Ficha Anima v8.7.0.xlsm`, se detectó que `PDs!AN129:AN184` usa `MIN(Coste<Habilidad>, Coste<Grupo>)` (no sustitución directa), y que `PDs!U129`/`V129`/`AA129` separan `W` (Bono Natural multiplicador), `X` (`+10` Hab. Natural), `Y` (`+10` Bono Novel) e `I` (`+40` Especialidad).
- **Decisión:** Corregido en `src/engine/secondarySkills.ts`, añadiendo `habNatSecundarias` y `bonoNovelSecundarias` con `.default({})` en `CharacterSheetSchema` para compatibilidad total con JSON previos y Golden Masters (`11/11` intactos).

### DEC-013: Re-enriquecimiento textual de PDFs por columnas (`enrich_from_pdfs.py` v2)
- **Hallazgo:** La v1 generaba `41` cabeceras/mezclas de columna (`bleed`) y falsos positivos en listados de conjuros/poderes psíquicos.
- **Decisión:** Ordenar bloques por columna con `PyMuPDF`, recortar márgenes de cabecera/pie, exigir coincidencia estricta de título y palabras clave estructurales (`Nivel:`/`Efecto:` en conjuros y poderes) y rechazar índices/tablas, manteniendo intactos los números del Excel (`bleed=0`, `short=0`, `trunc=0` en los 414 ítems enriquecidos).

### DEC-014: Rediseño maestro-detalle de Ventajas y Desventajas (`AdvantageBrowserPanel`)
- **Decisión:** Separar explícitamente `Ventajas` y `Desventajas` (`X/3`), agrupar rangos/variantes (`(1)/(2)/(3)` y `: AGI/...`), añadir búsqueda limpia (sin coincidir por clave interna `tipo: 'Don'`), renombrar el chip `Don` a `Místicas / Con Don` y compartir el componente entre el Paso 3 del Asistente guiado y la hoja `Principal` dentro de `.modal-dialog-wide`.

## Auditoría Exhaustiva de Prerrequisitos y Funciones Perdidas (3 Pasadas)

### DEC-015: Corrección de 23 nodos de `src/data/metamagic.json` y Grafo exacto de 68 esferas (*Arcana Shephirah*)
- **Hallazgo:** Al inspeccionar directamente las 68 celdas referenciadas por `Metamagia!T37` en `Ficha Anima v8.7.0.xlsm`, 23 nodos en `src/data/metamagic.json` presentaban costes o niveles de arquetipo desplazados (p. ej., `Doble daño`, `Alta Magia`, `Mantenimiento añadido` y `Zeón ilimitado` tenían `costeNivel: 10` en lugar de `20`; `Maximización de conjuros` y `Erudición ofensiva` tenían `5` en lugar de `10`). Además, `drawing9.xml` no contenía las líneas visuales del árbol, por lo que las aristas no dirigidas se verificaron directamente sobre la ilustración oficial de *Arcana Exxet* pág. 21 (PDF p. 23).
- **Decisión:** Regenerar `src/data/metamagic.json` desde `Metamagia!T37` (`scripts/deep_audit/fix_metamagic_json.py`, 68 nodos exactos), codificar las aristas verificadas en `src/engine/rules/metamagicGraph.ts` y soportar tanto IDs posicionales (`"fila_col"`) como nombres legados en `computeMagic()`.

### DEC-016: Motor de Prerrequisitos Desacoplado (`src/engine/rules/`) y Override de Director de Juego
- **Decisión:** Mantener intacta la aritmética validada de `computeCharacter()` (11/11 Golden Masters sin cambios) e implementar el motor puro de elegibilidad y validación global en `src/engine/rules/prerequisites.ts` (`validateCharacterRules`, 15 evaluadores por ítem, 11 reglas exactas de Creación de Técnicas `AM33:AM43` y `getNextLevelExpRequired`). Usar siempre características y habilidades **permanentes** (excluyendo `stats.mod`, `modATA` y `modFisico`, conforme a los comentarios `Personalización!C44` y `I49`). Exponer el toggle `permitirOmitirRequisitos` (desactivado por defecto) en `ValidationPanel` y `PrincipalView`, manteniendo visibles todas las alertas de forma trazable.

### DEC-017: Normalización de nombres oficiales de `advantages.json` en reglas de incompatibilidad y acceso psíquico
- **Hallazgo:** La suite adversarial (`tests/prerequisites_and_rules.test.ts`) detectó que en `Tabla_Ventajas` del Excel los nombres oficiales exactos son `Acceso libre a dis. psiquicas`, `Acceso a 1 disciplina psiquica`, `Salud enfermiza`, `Don incompleto`, `Buena suerte` / `Mala suerte` y `Espada a dos manos` (no aproximaciones de memoria).
- **Decisión:** Reemplazar `advantageIncompatibilities` en `src/data/prerequisites_rules.json` únicamente con pares verificados contra `src/data/advantages.json` (10 pares oficiales) y actualizar `hasPsychicAccess()` y `checkAdvantageEligibility()` para reconocer los nombres oficiales exactos del Excel.

### DEC-018: Daño Desarmado / Artes Marciales (`Combate!L21`, `Tablas!E851:F939`) y Efectos de Metamagia (`PDs!W95`, `Místicos!M67:M73`, `Personalización!AE55:AE61`)
- **Hallazgos:**
  1. En `src/engine/combat.ts`, sin Artes Marciales se usaba `sizeRow.armaNatural` (`40` para Medio, col. 8 de `Tabla_CreaciónSeres`) en lugar de `sizeRow.atFisico` (`10`, col. 7 citada por `Combate!L21`). Con Artes Marciales no se sumaba `Bono_Fue`/`Bono_Pod`, ni los multiplicadores de *Boxeo* (`2×FUE`), *Moai Thai* (`2/3/4×FUE`), *Tai Chi* (`1/2×POD` + `POD` en Supremo), *Exelion* (`2×Pres + POD`), ni `Suyanta (Arcano)` (`+POD`). Además, las 26 Artes Marciales avanzadas con `E=0` (p. ej. *Emp*, *Godhand*, *Mushin*) dejaban `sinArmas.dano = 0`.
  2. En `src/engine/development.ts` y `src/engine/magic.ts`, las esferas de Metamagia solo sumaban su coste de NM sin aplicar `PDs!W95` (`+10/+20/+30` a `MultReg` por *Regeneración zeónica avanzada*), ni exponer *Proyección mágica determinada* (`Místicos!M67:M73`) ni *Conjuro especializado Nv 30..80* (`Personalización!AE55:AE61`), y el inspector carecía de descripciones de *Arcana Exxet*.
- **Decisión:** Corregir `sinArmasDano` y modificadores `Personalización!Y7:Y10` en `src/engine/combat.ts` con fallback a daño desarmado base (`atFisico + Bono_Fue`) cuando las únicas Artes Marciales activas tienen `E=0`; añadir `getMetamagicEffects(sheet)` en `magic.ts`, sumar `metaRegBonus` en `MultReg` (`development.ts`), mostrar los desbloqueos en `MagiaView` y `PersonalizacionView`, y añadir las 41 descripciones breves de *Arcana Exxet* págs. 22–29 en `src/ui/lib/metamagicDescriptions.ts`.

## DEC-019 — Auditoría exhaustiva del importador `.xlsm` y rango truncado `Tabla_LegadosSangre`
- **Fecha:** 2026-12-23
- **Contexto:** Al auditar las 23 hojas de los 4 `.xlsm` reales de `./referencia/` (*Corvis Ul Del Saeros*, *Drago 2*, *Emma 6*, *Ryden 5*) frente a la plantilla `Ficha Anima v8.7.0.xlsm`, se detectaron brechas graves en el importador (idiomas leídos en `O65:O75` en vez de `D68:D75`, inventario leyendo `X4:X54` con cabeceras basura y omitiendo `AF11:AF30`, técnicas de `Creación de Técnicas` no importadas, conjuros de Libre Acceso `Místicos!AE12:AK50` ignorados, slots de armas derechos `P28..P49` y munición `E50/P50` omitidos, `Personalización!L11:P15` y `C30:G33` y `W31:AC38` ignorados, imágenes elegidas por tamaño bruto sin anclajes `drawing.xml`). Además, el rango nombrado `Tabla_LegadosSangre` en el Excel v8.7.0 (`Tablas!$N$235:$S$257`) se corta antes de los 5 legados oficiales de las filas `258..262` (*Sangre de los Muertos*, *Sangre de Kami: Genus Loci*, *Sangre Kami: Sr. de la Guerra*, *Sangre de El Dragón*, *Sangre Latente*), que `Principal!G41:G45` sí permite elegir y contabiliza (p. ej. `Drago` `Principal!J34 = -3`).
- **Decisión:** Ampliar `CharacterSheetSchema` de forma retrocompatible, corregir el 100 % del importador (`src/importers/xlsmImporter.ts`), añadir `Apto/Apr. innato` y atributo personalizado en `secondarySkills.ts`, sumar `ventajasPers` en `computeAdvantagePCs`, alinear `evaluateKiTechnique` con `CT!U12` (más flag `equipada`), e incorporar los 5 legados oficiales `Tablas!N258:R262` en `src/data/advantages.json` (total 27). Verificado con `scripts/verify_xlsm_coverage.ts` (**571/571 celdas**).

## DEC-020 — Legados de Sangre completos (27), `Sangre Antigua`, efectos Excel y requisitos de Ars Magnus
- **Fecha:** 2026-12-23
- **Contexto:** Al revisar la interfaz de Ventajas y Desventajas, los 27 Legados de Sangre no aparecían en `AdvantageBrowserPanel` (solo existía un botón `+ Legado` aparte con el texto crudo de `Tablas!R236:R262`, con coma inicial y `Armas Naturales (2)` vacío), `Sangre Antigua` carecía de descripción PDF, y faltaban reglas exactas del Excel: `Principal!AQ19` (`+1` Regen por `Tablas!P241` *Toa*), `Principal!J60` (`+20` RV por `Tablas!P255` *Esencia Venenosa*), `Principal!Y24` (`+1` Ajuste de Nivel vs `+1 PC` por legado salvo `Armas Naturales (2)` en `Tablas!O257=1`), `Principal!AT34` (`+20 Resistencias afines: Legado`), y tres etiquetas/evaluaciones erróneas en `prerequisites.ts` para `Haima: Sombra de Sangre` (`$P$252` = *Sangre Eterna*), `Transformación: Eliodón` (`$P$248:$P$250` = *Sangre de Grandes Bestias*) y `Transformación: Los Sellos del Dragón` (`$P$261` = *Sangre de El Dragón*).
- **Decisión:** Extender `BloodLegacySchema` de forma retrocompatible (`poderes`, `resumenEfectos`, `notaCoste`, `sinRecargoPC`, `tablaOpciones`), enriquecer los 27 legados desde *Dominus Exxet* págs. 074–081 (manteniendo fielmente *Niflheim*/*Rudraksha*/*Toa* sin Empatía y *Ran* sin Afinidad, y documentando con transparencia que `Armas Naturales (2)` es una segunda fila fija de 1 PC añadida en el Excel v8.7.0) y `Sangre Antigua` desde *Gaia Vol. I* pág. 284 + *Los que Caminaron con Nosotros* + *Dominus Exxet* págs. 128–129. Añadir pestaña `Legados de Sangre` a `AdvantageBrowserPanel` (reutilizada en `Principal` y Asistente), mostrar resúmenes/tablas/recordatorios en `Principal`, `Resumen`, `Modo Partida` e Impresión, añadir `ajusteLegadosComoNivel` (`Principal!Y24`) y leer `Y24`/`L7` en `xlsmImporter.ts`, y corregir los requisitos de Ars Magnus y `Legado de Sólomon`. Validado con `tests/blood_legacies.test.ts` (**61/61 tests**), `verify:phase3`, `typecheck`, `build`, `verify_xlsm_coverage.ts` (**571/571**) y E2E Playwright.

## DEC-021 — `Versatilidad metamágica`, aristas superiores de *Arcana Shephirah*, avisos iniciales y ocultado por ficha
- **Fecha:** 2026-12-23
- **Contexto:** Al importar o usar `Versatilidad metamágica`, `Erudición defensiva` (`15_9`) se marcaba como desconectada por dos causas: (a) `getDisconnectedMetamagicNodes` solo iniciaba BFS desde `starts[0]` ignorando `Versatilidad metamágica` (*Arcana Exxet* pág. 11: permite un segundo punto de inicio independiente), y (b) faltaban en `RAW_UNDIRECTED_EDGES` las aristas `['11_6','15_9']` y `['11_12','15_9']` presentes en *Arcana Exxet* pág. 021 (PDF pág. 23). Además, los avisos de límite inicial (`Principal!D10` > 60 pts, `Ki!C31` CM inicial, `Tablas!S9:X12` vía inicial, `Místicos!C29` NMag inicial) resultaban ruidosos para fichas de nivel > 2.
- **Decisión:** Corregir `metamagicGraph.ts` (componentes conexas con hasta `maxEntryRoots = 1 + countAdv('Versatilidad metamágica')` + aristas `['11_6','15_9']`/`['11_12','15_9']`), enriquecer `descripcionPdf` de `Versatilidad metamágica` (`fila: 447`), eliminar los 4 avisos de tope inicial en `prerequisites.ts`, añadir `avisosOcultos: string[]` por personaje con modal de confirmación y restauración en `ValidationPanel.tsx`. Además, habilitar edición *inline* compacta (sin flechas nativas) de bonos `Nat. (W)`/`Hab. (X)`/`Nov. (Y)` en `PDsUnifiedView.tsx`, edición *inline* de cada efecto/desventaja en `KiView.tsx`, y corregir el bug de `PDs!AA186` (antes multiplicaba `totalHabNatUsed * 5` y mostraba `"75 / 15 PD equivalentes"` en lugar de contar **asignaciones**: `5` por nivel = `15/15` legal a nivel 3, máx. `1` por habilidad y nivel).

## DEC-022 — Exportador `.xlsm` quirúrgico OOXML (`xlsmExporter.ts`), `PDs!K188:S188`, `Sentidos agudos` y bug upstream `Tablas!AB2013`
- **Contexto:** Al construir el exportador inverso `src/exporters/xlsmExporter.ts` (parcheo OOXML puro con `fflate`, preservando byte a byte `xl/vbaProject.bin`, controles ActiveX/VML, estilos y todas las fórmulas `<f>`) y verificarlo contra **Microsoft Excel real vía COM** (`scripts/verify_xlsm_export_com.py`), surgieron tres hallazgos exactos:
  1. `PDs!T188` evalúa `TRUNC(K188/J188,0)+TRUNC(M188/L188,0)+...`: las celdas `K188:S188` almacenan **PD invertidos** (`multiplos * CosteMultiploPV`), no el número de múltiplos.
  2. `PDs!AD143` (`Advertir`) y `PDs!AD144` (`Buscar`) suman `IF(Raza="Tuan Dalyr",80,50)*Tablas!G279` (`Sentidos agudos`), bono que faltaba en `src/engine/secondarySkills.ts`.
  3. Bug upstream del Excel oficial `Ficha Anima v8.7.0.xlsm`: `Tablas!AB2013` devuelve `#VALUE!` cuando el personaje lleva armadura con penalizador natural (`AF2013 < 0`) y no ha entrenado `Baile` (`W2013 = "-"`), al evaluar `"-" - (-pen)`.
  4. En la plantilla vacía existen `2633` errores inherentes (hojas auxiliares `NamedRangesList` / `VLOOKUP` vacíos) y `2748` al poblar `Categoría_1`/`Categoría_2` con `'Novel'` (`Tablas!AN850:AU869`, `PDs!AE46`).
- **Decisión:** Multiplicar `multiplosVidaComprados[i] * CosteMultiploPV` al escribir `PDs!K188:S188`, sincronizar filas ocultas de `Resumen` (`34:45`, `47:57`, `59:70`, `83:90`) y preservar `Combate!H15` residual en `xlsmExporter.ts`; añadir el bono exacto `PDs!AD143:AD144` (`Sentidos agudos`) en `src/engine/secondarySkills.ts`; excluir `public/templates/*.xlsm` y `tmp_export_audit/` en `.gitignore` (`DEC-004`) con fallback en IndexedDB (`src/exporters/templateStore.ts`); y documentar la auditoría completa en `docs/XLSM_EXPORT_AUDIT.md`.

## DEC-023 — Auditoría integral con 5.ª ficha real (`mentalista`) y matriz legal de 18 arquetipos en Excel COM
- **Fecha:** 2026-12-26
- **Contexto:** Tras añadir `referencia/Ficha Anima v8.7.0 - mentalista.xlsm`, corregir la opción de `Tabla de Proyección Psíquica` (`100 PD`, *Ataque y Defensa*) y construir una matriz legal de 18 arquetipos cubriendo las 22/22 categorías, 21/21 razas/Nephilim y los 4 modos de límite multiclase, el recálculo en Microsoft Excel COM real destapó discrepancias exactas en motor, reglas, importador y exportador.
- **Decisión:**
  1. **Psíquicos y Magia:** En `src/engine/development.ts` se descuentan `75 PD` por tabla mágica única (`tablaSobrenatural1/2`), `100 PD` por `Tabla de Proyección Psíquica` (`PDs!E113`), los costes de `Patrones Mentales` (`PDs!M114:M119`), `pdCriaturaTotal` (`PDs!W20` / `Principal!AJ10 + AJ40`) y se añaden los límites `limit-cm-10`, `limit-magic-level-10`, `limit-proy-mag-50`, `limit-proy-psi-50` y `limit-cat-budget-{i}` (`PDs!T194`). En `src/engine/psychic.ts` y `src/engine/rules/prerequisites.ts` se alinea *Fortalecer Poder* (`+10/CV`, máx. `10 CV` / `+100` en `Psíquicos!AB11` / *Core Exxet* pág. 214) y `cristalPsi` (`Psíquicos!J13` / `K11`). En `src/engine/magic.ts` se conectan `contenedorZeon` (`Místicos!L20`), `amplificadorZeon` (`Místicos!L21`) y el mantenimiento de Sheele (`Místicos!J12` post-mantenimiento, corrigiendo también `generate_golden_masters.py`, `05_conjurador_invocador.json` y `scripts/verify_xlsm_export_com.py`). En `src/engine/sheeleAndElan.ts` se usan los nombres exactos `Aguante Mejorado` / `Aguante`.
  2. **Características, Secundarias, Combate y Ki:** En `src/engine/characteristics.ts` se corrigen `Res. mágica/psi. excepcional (1)/(2)`, el don `Resistente` de `Noah`, `Incansable` (`Tablas!AA58` → `Principal!N16 = 0` para los 6 tipos de criatura sin fatiga, `Incansable`/`Exención física` y `Cuerpo perfecto`), `pcBase +3` con `criaturaConPCs` (`Principal!J34`/`AN39`) y la paridad exacta de `Nephilim Turak` (`Principal!D24` solo evalúa `Raza="Nephilim Turak"`). En `src/engine/secondarySkills.ts` se añade `'Perc.'` (`Advertir`), `Inmunidad psíquica`, `Habilidoso` y los 12 bonos de Elan (`PDs!AD136:AD174`). En `src/engine/combat.ts` se aplica descuento `0,5×` en `Ars Magnus` (`Maestro en Armas` / `Tao` + `Kiai`) y `excelTrunc` (`ROUNDDOWN`) en `penSigilo` (`Principal!O58`). En `src/engine/ki.ts` el 1.er Límite de Ki suma `20 CM` (`Ki!I40`).
  3. **Importador y exportador `.xlsm`:** Se añade `PDs!E113`, `PDs!E114:E119`, `Psíquicos!AD17:AD61`/`J13`, `Sheele!C24:C35`/`F24:F35`, `Principal!AB13` (`gnosis`) y se auto-antepone `Armas Naturales (1)` al importar `(2)` solo (`xlsmImporter.ts`). En `xlsmExporter.ts` se exportan `PDs!M102/M103/M113/M114:M119/M81:M85`, `AA7:AA13` (cambio multiclase), `Psíquicos!J13`, `Principal!AB13`, `Personalización!F9 = "Sí (No oficial)"`, se deja `Ki!Q50` vacío para `D'Anjayni`, se omite `Armas Naturales (1)` si está `(2)` (`Tablas!P256` ya suma `+P257`) y se ordenan `Patrones Mentales` (`Cancelación: X` → `X` → resto) para evitar falsos positivos en `PDs!AF115:AF119`.
  4. **Quirks upstream documentados (sin alterar fórmulas `<f>` de la plantilla):** `Tablas!AB2013` (`Baile` sin entrenar + `penNatural < 0`), `Tablas!R850:868` cols `AS..BJ` (mismo `#N/A` que `AN850:AP868` en categorías 2–5) y `PDs!T114:T119` (`VLOOKUP` usando el coste numérico `M` en vez del nombre `E`).
  5. **Fichas legales locales:** Guardadas en `fichas_generadas/` (excluida en `.gitignore`). Verificadas: **18/18 `[PASS]`** (`total_diffs=0`, `total_new_errors=0`, `total_banner_issues=0`), **8/8** en `verify_xlsm_export_com.py` (`PASS 100 %`), **667/667** celdas en las 5 fichas reales y **91/91** tests Vitest.
