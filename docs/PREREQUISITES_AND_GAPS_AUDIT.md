# docs/PREREQUISITES_AND_GAPS_AUDIT.md — Auditoría Exhaustiva de Prerrequisitos y Funciones (3 Pasadas)

Informe ejecutivo de la auditoría XML OOXML bruta en 3 pasadas independientes sobre `./referencia/Ficha Anima v8.7.0.xlsm` y los 10 libros PDF oficiales, demostrando la recuperación completa de prerrequisitos, incompatibilidades, reglas condicionales y controles perdidos.

## 1. Hallazgos Cuantitativos del Excel Original (OOXML Bruto)

| Capa OOXML / Regla | Cantidad extraída | Archivo de respaldo |
|---|---:|---|
| Hojas del libro auditadas (23/23) | **23** (17 visibles, 6 ocultas) | `analysis/01_sheets_inventory.json` |
| Reglas de Formato Condicional (estándar + `x14`) | **2.532** (2.507 + 25 `x14`) | `analysis/deep_audit/01_conditional_formatting.json` |
| Validaciones de Datos y desplegables dinámicos | **223** (197 + 26 `x14`) | `analysis/deep_audit/02_validations_and_dropdowns.json` |
| Controles de Formulario, `ctrlProps` y ActiveX | **52** (26 VML + 8 `ctrlProps` + 18 ActiveX) | `analysis/deep_audit/03_controls_and_widgets.json` |
| Comentarios/notas de celda | **7** | `analysis/deep_audit/04_comments_and_formula_alerts.json` |
| Fórmulas de alerta / texto condicional / guardas `IF` | **2.134 alertas** + **6.662 guardas `IF`** | `analysis/deep_audit/04_comments_and_formula_alerts.json` |
| Artes Marciales con prerrequisitos exactos | **88 / 88** | `src/data/prerequisites_rules.json` |
| Ars Magnus con prerrequisitos exactos | **42 / 42** | `src/data/prerequisites_rules.json` |
| Nodos de Ki y Némesis con árbol jerárquico | **54 Ki** + **21 Némesis** | `src/data/prerequisites_rules.json` |
| Esferas de Metamagia (*Arcana Shephirah*) | **68 / 68** (corregidos 23 costes/niveles) | `src/data/metamagic.json`, `src/engine/rules/metamagicGraph.ts` |
| Reglas exactas de Creación de Técnicas de Ki | **11 / 11** (`AM33:AM43`) | `src/engine/rules/prerequisites.ts` |
| Subvías mágicas con vías padre prohibidas | **14 / 14** (`Tablas!1119:1132`) | `src/data/prerequisites_rules.json` |
| Pares verificados de incompatibilidades de ventajas | **10 pares** oficiales | `src/data/prerequisites_rules.json` |

## 2. Brechas Detectadas y Resueltas (Pasada 1 + Pasada 2 = 48 brechas, 0 pendientes)

- **Pasada 1 (`docs/GAPS_PASS1.md`, `GAP-001`–`GAP-036`):** 36 brechas críticas/altas/medias/bajas cerradas en su totalidad:
  - Listas dinámicas y bloqueos (`Don`, `Acceso libre a dis. psiquicas` / `Acceso a 1 disciplina psiquica`, `Criatura` Gnosis < 30, `Arma exclusiva` vs lanzadores puros, límite de 3 desventajas, rangos duplicados e incompatibilidades mutuas).
  - Topes de PD (`50 %` Combate, `25 %` solo ataque/defensa, `|HA − HD| ≤ 50`, `CM ≤ 10 %`, `ProyMag×2`, `ProyPsi×2`, bonos naturales `W`, `X` e `Y` con UI añadida en `PDsUnifiedView`).
  - Combate (`FUE min`, `Tamaño excesivo`, `> 1` capa `Dura`, `Armas naturales`, bloqueo de calidad en armas naturales, `Equipo AM` sin AM, tablas de estilo duplicadas, tope `(HA+HD)/40` en Artes Marciales y prerrequisitos completos de 88 AM + 42 Ars Magnus).
  - Ki y Némesis (árboles jerárquicos completos, excepción `D'Anjayni` en `Ocultación del Ki`, `Sello Mayor` exige `Sello Menor`, y las **11 reglas exactas de Creación de Técnicas `AM33:AM43`** con toggles `Primario`, `Mantenida`, `Sostenimiento`, `Combinable`, `Atadura elemental`, `Red. CM` y `Red. Ki`).
  - Magia, Metamagia y Sheele (exige `Don`, `Shamanica` prohíbe `Nigromancia`, selector de **Subvía** con 14 restricciones, Grimorio con `Nivel de Vía ≥ conjuro` y cupo LA, **grafo conexo de 68 esferas de Metamagia** con `Ocultar Nv Inferiores`, Invocaciones y alertas de Sheele).
  - Psíquicos y Elan (acceso psíquico, disciplina requerida, `cvBonus ≤ 5`, innatos aprendidos/tope, Patrones Mentales opuestos con excepción `Cancelación:`, y umbral/exceso de Elan).
  - Controles de `Personalización` / `Resumen` (`Nivel sobrenatural`, `Criatura con PCs`, `Sin ajuste por Artefactos/PDs`, `Apto`/`Aprendizaje innato`, `Vista compacta / Lite`), **Panel Global de Validación en cabecera** con navegación 1-clic, y **Override explícito de Director de Juego** (`permitirOmitirRequisitos`, desactivado por defecto y trazable).
  - **`GAP-034`:** Bonos temporales (`stats.mod`, `modATA`, `modFisico`) excluidos de la evaluación de prerrequisitos.
- **Pasada 2 (`docs/GAPS_PASS2.md`, `GAP2-001`–`GAP2-012`):** 12 brechas adicionales detectadas en el barrido independiente hoja por hoja sobre las 23 hojas y resueltas por completo:
  - `Invocador` bloqueado para convocar criaturas y nota `Elementalismo` (`Místicos!N27`).
  - `Tuan Dalyr` añadido a `canUseNaturalWeapons()` (`Combate!F33`).
  - Selector y validador de **Tablas de Armas de Artes Marciales** (`PDs!V78:V80`).
  - Detección explícita de `ARTE MARCIAL REPETIDA` (`PDs!V59`).
  - Notas automáticas de tipo de criatura y `Desequilibrio elemental` (`Principal!AD24`, `AT32:AT33`).
  - Nota `Ki!G24` sobre no unificación de acumulaciones y `TA defensor: -calidad/5` en armas (`Combate!J32/J39`).
  - Topes exactos de `Nivel Sobrenatural` sobre `cmUsado` (`Ki!C31`) y `nivelMagiaUsado` (`Místicos!C29`).
  - Aviso de ventajas `Apto` / `Apr. innato` sin habilidad asignada (`Personalización!I16`).
  - Límite individual de PDs por categoría (`PDs!T194`) y PX necesarios para siguiente nivel (`General!AA12`, vía `getNextLevelExpRequired` en el motor).

## 3. Bugs Reales Encontrados Durante las 3 Pasadas

1. **`src/data/metamagic.json` (23/68 nodos desplazados):** Corregido directamente desde `Metamagia!T37` (p. ej., `Doble daño`, `Alta Magia`, `Mantenimiento añadido` y `Zeón ilimitado` pasan de `10` a `20` NM; `Maximización de conjuros` y `Erudición ofensiva` de `5` a `10` NM).
2. **Nombres oficiales en `hasPsychicAccess()` y `advantageIncompatibilities`:** La suite adversarial detectó que `Tabla_Ventajas` emplea `Acceso libre a dis. psiquicas`, `Acceso a 1 disciplina psiquica` y `Salud enfermiza` (actualizados 1:1 en `prerequisites_rules.json` y `prerequisites.ts`).
3. **Doble montaje de `<ValidationPanel />` en `App.tsx`:** Unificado a una sola instancia accesible en escritorio y móvil, eliminando duplicación de `<dialog>` e ID de accesibilidad.

## 4. Puertas de Verificación (Pasada 3)

- `npm run verify:phase3`: **PASS (`exit 0`)** — Zod 100 % válido, conteos exactos (640 conjuros, 125 poderes psíquicos, 173 armas, 48 armaduras, 292 ventajas/desventajas, 88 AM, 57 Ars Magnus, 560 efectos Ki).
- `npm run typecheck`: **PASS (`exit 0`)** — 0 errores en modo estricto.
- `npm run test`: **PASS (`exit 0`)** — **51/51 tests verdes** (11/11 Golden Masters Excel COM, 3/3 round-trip `.xlsm`, 7/7 fuzzing, 6/6 subsistemas, 5/5 mecánicas, **19/19 tests negativos/prerrequisitos**).
- `npm run build`: **PASS (`exit 0`)**.
- `npm run test:e2e`: **3/3 specs en Chromium sobre `dist/`** (incluyendo `prerequisites_audit.spec.ts`, `full_audit.spec.ts` y `app.spec.ts` validando bloqueo real de `Difícil de matar` + `Endeble`).
- `scripts/verify_parity_complete.py`: **PASS (`157/157 ítems [x] verificados`, 0 pendientes)**.
- **Integridad de `./referencia/Ficha Anima v8.7.0.xlsm` (SHA-256):** `D786F7A248BE01998B81D57F70A87BD6906700D0194F555A3446D102930B8117` (sin modificar).

## 5. Casos Extremos Pendientes

**0 pendientes** respecto a las 23 hojas, los 62 controles analizados, los prerrequisitos y las alertas del Excel original.
