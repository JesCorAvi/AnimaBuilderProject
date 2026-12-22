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
