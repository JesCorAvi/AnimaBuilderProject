# PROGRESS.md — Estado de Ejecución Autónoma

- **Fase actual:** COMPLETADO (Rediseño integral *Anima: Beyond Fantasy* 1:1 al Excel + paleta muestreada de PDFs oficiales *Core/Arcana/Dominus Exxet*)
- **Último hito completado:** Emulación artística exacta de las 3 referencias reales del manual en `./referencia/` (*Tabla 2*, *Dominar la Vida*, *La Vía de Meizo* / *Ryukanzan* / *Shoryuzan*): paleta muestreada siena/teja quemado `#8C2D10`/`#993112` + pergamino cálido `#F4E8D2` con textura SVG `feTurbulence` offline + cebreado beige-oliva `#DDD5B6`, `Grimorio Nocturno` cálido en oscuro, aligeramiento de barras en `Principal` (solo 3 bandas sólidas + filetes finos `rule`/`italic`), consistencia cromática de cifras (`--fg`), `.tab-strip` sin flechas verticales `▲▼`, `.anima-table` en `@layer components` (alineación exacta de cabeceras), maquetación editorial calcada para Conjuros (*Dominar la Vida*), nueva sub-pestaña **`Escuelas y Técnicas`** (*La Vía de Meizo*) en `KiView`, y misma gramática en `Psíquicos`, `Ventajas`, `Elan`, `CatalogPickerModal` e inspectores SVG.
- **Siguiente paso exacto:** Ejecutar `npm run dev` para usar la aplicación.

## Checklist de Fases

- [x] Fase 0: Constitución y Base del Proyecto (`AGENTS.md`, `PROGRESS.md`, `docs/DECISIONS.md`, stack web + `.venv`)
- [x] Fase 1: Auditoría Forense Completa del `.xlsm` (`./analysis/` + `verify_phase1.py`)
- [x] Fase 2: Contrato de Paridad Automatizado (`docs/PARITY_MATRIX.md`)
- [x] Fase 3: Extracción Total de Datos + Enriquecimiento con PDFs (`src/data/` + Zod + `verify_phase3`)
- [x] Fase 4: Motor de Reglas Puro + Oráculo Automático (`tests/golden/*.json` + `src/engine/` + `vitest run`)
- [x] Fase 5: Interfaz Web Moderna, Rápida e Intuitiva (`src/ui/`)
- [x] Fase 6: Auditoría Final Automatizada y QA E2E (`typecheck`, `test`, `build`, Playwright, `verify_parity_complete.py`, `docs/FINAL_AUDIT.md`)
- [x] Rediseño UI/UX Nivel20 + Pathbuilder fiel a `Ficha Anima v8.7.0.xlsm` + auditoría visual (`1440×900` y `390×844`, claro y oscuro)
- [x] Fases A–F: Importador `.xlsm`, Round-Trip real (*Drago 2*, *Emma 6*, *Ryden 5*), Fuzzing/Edge cases, Auditoría PDFs v2, Rediseño Ventajas/Desventajas, QA Playwright integral y `docs/BUG_AUDIT_REPORT.md`
- [x] Pasada 1: Auditoría OOXML bruta (`analysis/deep_audit/*`, `docs/GAPS_PASS1.md`) + `src/engine/rules/` + integración completa en UI (`ValidationPanel`, `RequirementBadges`, grafo Metamagia 68 nodos, 11 reglas Técnicas Ki, controles `Personalización`/`Resumen`)
- [x] Pasada 2: Auditoría cruzada independiente de las 23 hojas (`docs/GAPS_PASS2.md`, 12 brechas adicionales cerradas)
- [x] Pasada 3: Suite adversarial negativa (`tests/prerequisites_and_rules.test.ts`), E2E (`tests/e2e/prerequisites_audit.spec.ts`), `157/157` paridad, SHA-256 intacto y `docs/PREREQUISITES_AND_GAPS_AUDIT.md`
- [x] Emulación visual y estructural completa de las 17 hojas (`docs/EXCEL_VISUAL_BLUEPRINT.md`, árboles SVG `Ki`/`Némesis`/`Metamagia`, auditoría visual iterativa Playwright, `tests/e2e/visual_trees.spec.ts` y `docs/VISUAL_PARITY_REPORT.md`)
- [x] 127 técnicas oficiales de Ki con desglose por característica (`AGI..VOL` + `M:X`), orden exacto de `PDs` (`bd4df24`), scroll real de Grimorios hasta Nv 100 (`202b078`) y consolidación de contexto `AGENTS.md` + `GEMINI.md` + `.agent/rules/project-context.md` (`0fbe01c`)
- [x] Integración de 7 skills (`AGENTS.md` + `DESIGN.md`), pulido anti-IA/interacción (`emil-design-eng` + `impeccable`) y optimización cliente (`vercel-react-best-practices`: selectores Zustand, `useDeferredValue`, `content-visibility`, `React.lazy`, `codeSplitting` Vite 8)
- [x] Emulación artística exacta desde las 3 capturas del manual (`Tabla 2`, `Dominar la Vida`, `La Vía de Meizo` / `Ryukanzan` / `Shoryuzan`), calibración cromática siena/pergamino/oliva + textura `feTurbulence` offline, aligeramiento de bandas en `Principal`, sub-pestaña `Escuelas y Técnicas` en `Ki`, alineación de tablas en `@layer components`, eliminación de flechas en `.tab-strip` y auditoría visual comparativa (`1440×900` claro/oscuro, `1920×1080`, `390×844`)
- [x] Pestaña dedicada `Personalización` espejo 1:1 de la hoja Excel `Personalización` (`C..Q` y `V..AJ`: Ventajas y creación, Secundarias, Raíces culturales, Lenguas/Ventajas/Esenciales/Poderes pers., Turak/Vetala/Tuan Dalyr/Ebudan, Técnicas de Ki pers., Erebus/Elan pers., Notas, Mod. especiales armas 1–10, Armas/Armaduras/Tablas pers., Invocaciones, Conjuros esp., Familiar Demonio, Patrones mentales pers., Legados/Ars Magnus/Sagittarius/Cáncer y Géminis Marionetas 1–3)
