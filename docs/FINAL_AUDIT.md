# docs/FINAL_AUDIT.md — Auditoría Final de Paridad y QA

## 1. Resumen Ejecutivo

La aplicación web **Anima: Beyond Fantasy — Ficha Web v8.7.0** replica de forma **100 % local, determinista y desacoplada** las mecánicas, fórmulas, datos y capacidades de `Ficha Anima v8.7.0.xlsm`, con interfaz moderna en español oficial, soporte claro/oscuro, persistencia multi-personaje en `IndexedDB` (`Dexie.js`), exportación/importación `.json`, vista de impresión/PDF y **Modo Partida** en vivo.

### Arranque en un solo comando
```bash
npm run dev
```

Para compilar y ejecutar las verificaciones completas:
```bash
npm run typecheck
npm run test
npm run build
npm run test:e2e
.\.venv\Scripts\python.exe scripts\verify_parity_complete.py
```

---

## 2. Integridad de `./referencia/`

- `./referencia/Ficha Anima v8.7.0.xlsm` **nunca ha sido modificado**.
- **SHA-256 verificado antes y después:** `D786F7A248BE01998B81D57F70A87BD6906700D0194F555A3446D102930B8117`.
- Todas las pruebas de recálculo COM se realizaron exclusivamente sobre copias temporales en `%TEMP%\anima_oracle_*`.

---

## 3. Cobertura y Verificaciones Ejecutadas

| Puerta de calidad | Resultado |
|---|---|
| Fase 1 — Auditoría Forense (`verify_phase1.py`) | **EXIT 0** — 23 hojas (17 visibles, 6 ocultas), 35,424 fórmulas, 34 módulos VBA (36 procedimientos), 661 rangos con nombre |
| Fase 2 — Matriz de Paridad (`docs/PARITY_MATRIX.md`) | **157 IDs** únicos (`23 MOD`, `36 VBA`, `65 TBL`, `33 CALC`) |
| Fase 3 — Extracción y Zod (`npm run verify:phase3`) | **EXIT 0** — 15 JSON en `src/data/` validados con Zod + enriquecimiento textual desde los 10 PDFs oficiales (1,462 páginas indexadas sin alterar ningún número) |
| Fase 4 — Motor Puro + Oráculo Excel COM (`npm run test`) | **EXIT 0 — 22/22 tests verdes**, incluidos **11/11 Golden Masters** (8 perfiles sintéticos extremos + 3 fichas reales: *Drago 2*, *Emma 6*, *Ryden 5*) y las 56 habilidades secundarias por perfil sintético (**0 discrepancias**) |
| Fase 5 — Compilación TypeScript estricta (`npm run typecheck` y `npm run build`) | **EXIT 0** — `strict: true`, 0 errores, bundle construido en `dist/` (`904 ms`) |
| Fase 6 — E2E Playwright (`npm run test:e2e`) | **EXIT 0 — 1/1 verde (2.5 s)**, flujo completo: asistente, desglose popover, combate, creador de Técnicas de Ki, grimorio de 640 conjuros, grimorio psíquico de 125 poderes, d100 abierto, vista PDF, recarga con persistencia IndexedDB, exportación/reimportación JSON y **0 errores de consola/página** |
| Fase 6 — Auditoría final de paridad (`verify_parity_complete.py`) | **EXIT 0 — 157/157 ítems `[x]`** sin pendientes ni enlaces rotos |

---

## 4. Módulos Entregados

- **Motor de reglas puro (`src/engine/`):** `types.ts`, `helpers.ts`, `characteristics.ts`, `development.ts`, `secondarySkills.ts`, `combat.ts`, `ki.ts`, `magic.ts`, `psychic.ts`, `sheeleAndElan.ts`, `computeCharacter.ts`, `presets.ts`, con desglose transparente (`breakdown`) en cada estadística y citas exactas a hojas/celdas de Excel.
- **Datos tipados (`src/data/`):** 15 archivos JSON validados con Zod (`core_tables`, `races`, `categories`, `secondary_skills`, `cultural_roots`, `advantages`, `equipment`, `combat_arts`, `ki_techniques`, `magic`, `metamagic`, `sheele`, `psychic`, `creatures`, `elan`).
- **Persistencia y estado (`src/db/`, `src/store/`):** `Dexie.js` (IndexedDB local con autoguardado debounced a 120 ms y sembrado de presets iniciales) + `Zustand` (cero cálculos en React).
- **Interfaz Web (`src/ui/`):** 13 módulos completos en español oficial de Anima (`Personajes`, `Resumen`, `Atributos`, `PDs`, `Combate`, `Secundarias`, `Ki` + Creador de Técnicas, `Magia` + Metamagia + Sheele + Grimorio 640 conjuros, `Psíquica` + 125 poderes, `Ventajas/Elan/Criaturas`, `Equipo`, `Modo Partida` con d100 abierto y fatiga en vivo, y `PDF / Impresión` con ahorro de tinta y modo Grimorio).

---

## 5. Peculiaridades y Bugs Reales Detectados en `Ficha Anima v8.7.0.xlsm`

Documentados en detalle en `docs/DECISIONS.md` (`DEC-005` a `DEC-010`) y replicados fielmente para garantizar **0 discrepancias** contra el oráculo COM de Microsoft Excel:

1. **`DEC-005` (`Principal!D31`) — Tope de Turno Natural 200 desactivado:** la fórmula contiene `AND(FALSE, $E$25+$E$26>200)`, por lo que Excel no recorta la iniciativa en 200.
2. **`DEC-006` (`PDs!AA98:AA101`) — Asimetría racial de `Nephilim Devah` en Convocación:** `Convocar` y `Desconvocar` aplican `+10` a `Devah` y `Nephilim Devah`, mientras que `Controlar` y `Atar` solo comprueban `Raza="Devah"`.
3. **`DEC-007` (`Combate!R20`) — Penalizador de mano torpe omitido en defensa:** comentario explícito del autor indicando que solo penaliza `HA`, no `HP`/`HE`.
4. **`DEC-008` (`Tablas!D638:Y840`) — 20 filas vacías separadoras en `Tabla_ArmasyEscudos`:** el rango tiene 203 filas físicas y 183 filas con datos/encabezados.
5. **`DEC-009` (`PDs!AA111` y `PDs!AA95`) — CV innatos y Múltiplo de regeneración:** el primer CV innato se obtiene a nivel 1 (`TRUNC(1 + (Nv - 1) / NvCV)`), y `MultReg` cuesta la mitad que `ACT` tomando `ACT_final` como base.
6. **`DEC-010` (`Combate!AY10`, `Místicos!I12`, `Principal!AO21`, `PDs!AA129:AA184`):**
   - El yelmo en `TA Cabeza` solo combina con capas `"Natural"`, nunca con armaduras duras/blandas de cuerpo.
   - `PDs!Z94`/`Z95` son los bonos *especiales* de ACT/MultReg, de modo que `Rec. superior de magia (1/2/3)` multiplica el ACT comprado con PDs.
   - `Principal!AO21` (`Tamaño`) ignora los bonos por nivel (`H50:J53`) y solo suma la ventaja `+1 a característica`.
   - En Habilidades Secundarias, el penalizador `-30` por no entrenar aplica cuando `baseConRC < 5` salvo `Con. de todas las materias` (`Tablas!G310`); `Mod_Fisico` aplica solo a 7 habilidades físicas (`Acrobacias`, `Atletismo`, `Montar`, `Nadar`, `Trepar`, `Saltar`, `Pilotar`); el bono `U` (característica + natural) tiene tope `100`; y `Ki!F35:F36` leen `PDs!AA` (con `modATA`/`modFisico`, sin `Principal!O`).

---

## 6. Nota sobre Macros VBA Exclusivas de Microsoft Excel

Las 36 rutinas VBA fueron auditadas íntegramente en `analysis/02_vba_macros/`. Como en Excel toda la matemática reside en las 35,424 fórmulas de celda, las macros cumplían funciones de interfaz/exportación:
- **Replicadas funcionalmente:** `BtnKi/Magia/Psiquica/Poderes`, `ExportPDF`/`FillPDF*`/`ThinBorders`/`ExportPDFGrimorio`, `Fit_Image_1/2`, `GenerateLight` (reemplazada por JSON ligero + IndexedDB), y los 13 `Combo*_LostFocus` (reemplazados por `<select>` y buscadores instantáneos React).
- **Supersedidas por naturaleza de la web:** `Mode_Edition`, `Mode_Presentation`, `SelectUnlockedCells`, `deletePDF`, `Progress`, `Módulo1/2` (`ExportNamedRanges`, ya documentado en `analysis/03_named_ranges_and_validations.json`).
