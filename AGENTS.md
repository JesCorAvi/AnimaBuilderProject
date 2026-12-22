# AGENTS.md — Constitución del Proyecto (Anima: Beyond Fantasy Web Sheet)

Este documento establece las reglas permanentes e inquebrantables de este repositorio.

## Reglas Innegociables

1. **Solo lectura sobre `./referencia/`**: Está terminantemente prohibido modificar, renombrar o sobrescribir cualquier archivo dentro de `./referencia/`. Cualquier prueba o recálculo con Excel/LibreOffice debe hacerse sobre copias temporales fuera de `./referencia/`.
2. **Fuente única de verdad matemática (`Ficha Anima v8.7.0.xlsm`)**:
   - Está **prohibido inventar o aproximar fórmulas de memoria**.
   - Toda fórmula implementada en `src/engine/` debe citar en comentarios o metadatos la hoja, celda(s) y/o macro VBA exacta de `./referencia/Ficha Anima v8.7.0.xlsm` de donde procede (respaldada por `./analysis/`).
   - Ante cualquier discrepancia o bug interno detectado en el Excel original, se documenta en `docs/DECISIONS.md` y se prioriza la fidelidad exacta a `Ficha Anima v8.7.0.xlsm` salvo corrección explícitamente justificada y registrada.
3. **Desacoplamiento absoluto del Motor de Reglas**:
   - Está **prohibido poner lógica de cálculo de reglas en componentes React (`src/ui/`)**.
   - Todo cálculo reside en `src/engine/` (TypeScript puro + Zod, determinista, sin dependencias de DOM ni React).
   - Cada cálculo relevante expone un desglose (`breakdown`) transparente (`base`, bonos por característica, categoría, bono natural, especial, equipo, etc.).
4. **Idioma oficial**:
   - Toda la interfaz, los datos, los esquemas legibles y los mensajes de validación deben estar en **español oficial de Anima: Beyond Fantasy**.
5. **Calidad y puertas de verificación**:
   - TypeScript en modo estricto (`strict: true`), sin `any` injustificados.
   - Todo módulo del motor, tabla extraída y flujo UI requiere tests verdes antes de marcarse completado en `docs/PARITY_MATRIX.md`.
   - No se avanza de fase hasta que el script de verificación de la fase actual termine con código de salida `0`.
6. **Persistencia ante límites de contexto**:
   - Mantener `PROGRESS.md` actualizado tras cada hito.
   - Al reanudar trabajo en un turno futuro, leer `AGENTS.md`, `PROGRESS.md` y `docs/PARITY_MATRIX.md` antes de actuar.
7. **Datos enriquecidos con PDFs sin alterar números**:
   - Los 10 PDFs oficiales de `./referencia/` se usan exclusivamente para completar descripciones, efectos textuales y dudas de reglas. Nunca deben sobrescribir valores numéricos extraídos del Excel.
