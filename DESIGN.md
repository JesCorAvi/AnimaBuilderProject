# DESIGN.md — Dirección Artística *Anima: Beyond Fantasy* + Plano 1:1 del Excel

> Guía visual y estructural permanente. Extraída directamente de los PDFs oficiales de `./referencia/` (*Core Exxet*, *Arcana Exxet*, *Dominus Exxet*, *Gaia Vol. I*) y de los volcados reales de `Ficha Anima v8.7.0.xlsm` (`Drago 2`, `Ryden 5`, `Emma 6`). En caso de conflicto, la fidelidad matemática y de organización de hojas respecto al `.xlsm` **siempre prevalece**.

---

## 1. Filosofía: Hoja de Rol *Anima* 1:1 (Sin Barra Lateral SaaS)

- **Navegación tipo libro Excel:** sin barra lateral izquierda. La interfaz usa una **barra superior compacta (~44px)** con la marca grabada `ANIMA`, identidad del personaje, ledger (`PDs · PV · Turno`), estado de validación, `Modo Partida`, `Imprimir`, `JSON` y tema; inmediatamente debajo, una **tira horizontal de pestañas de hojas** (`Principal`, `PDs`, `Combate`, `Ki`, `Místicos`, `Psíquicos`, `Elan`, `Resumen`) que libera ~210px de ancho horizontal para emular las láminas completas del Excel (`max-w-[1600px]`).
- **Inspiración real en los PDFs oficiales de `./referencia/`:**
  - *Core Exxet* (pág. 13, *Recuadro II* y pág. 327): pergamino cálido `#F6EFE0` / `#F0E0C0`, cabeceras carmesí-óxido `#6E1F16` / `#962A10` con texto marfil en versalitas serif y doble filete dorado/sepia.
  - *Arcana Exxet* (pág. 19 y 21, *Arcana Shephirah*): tablas con **barra de cabecera sólida terracotta/índigo + filas cebra alternas marfil/arena (`#F7F0DC` / `#E9DEC8`)**, marcos dobles en oro viejo `#8D824E` / `#B38F4C`.
  - *Dominus Exxet* (pág. 14, *Tabla 6*): cabeceras granate/bronce oscuro `#6E2412` / `#8F1711`, filas cebra cálidas y acentos bronce/ámbar.
  - *Psíquicos*: acento verde pizarra / turquesa oscuro `#1B4A48`.
  - *Elan*: acento dorado ceremonial `#57411D` / `#A88332`.

---

## 2. Paletas Duales Muestreadas de los PDFs (WCAG AA)

| Token | Claro (*Pergamino Oficial*) | Oscuro (*Grimorio Nocturno*) | Uso |
|---|---|---|---|
| `--bg` | `#e5d4b7` (pergamino envejecido cálido) | `#110e0b` (obsidiana cálida) | Mesa / lienzo exterior con textura SVG `feTurbulence` (~4,2 % / 2,5 %) |
| `--surface` | `#f4e8d2` (hoja de manual) | `#1a1511` (página de grimorio) | Láminas y bloques de ficha |
| `--surface-elevated` | `#ece0c7` (franja arena) | `#231c16` (elevación cálida) | Sub-cabeceras y controles |
| `--surface-muted` | `#dfd0b1` | `#2d241c` | Tracks y controles inactivos |
| `--border-col` / `--border-strong-col` | `#c6b593` / `#8d7554` | `#3a3025` / `#63513b` | Filetes sepia/tinta y marcos dobles |
| `--fg` / `--muted-fg` | `#211b16` / `#5a4c3d` | `#f2e9d8` / `#b3a48e` | Tinta sepia profunda y metadatos |
| `--primary` / `--primary-text` | `#993112` / `#8d2c10` | `#d26b46` / `#e68f6b` | Siena / teja quemado muestreado de *Tabla 2* y *Dominar la Vida* |
| `--slate-tech` | `#526168` | `#9cb0b8` | Grafito-pizarra apagado para títulos de técnicas (*Ryukanzan*, *Shoryuzan*) |
| `--brass` | `#947132` | `#c69f58` | Oro viejo / bronce para marcos, rombos y SVG |
| `--zebra` | `#ddd5b6` | `#221d16` | Beige-oliva cálido alterno exacto de *Tabla 2* |

### Bandas de cabecera por libro Exxet (texto marfil `#fbf4e4` con degradado vertical sutil)

| Libro / Hoja | Claro | Oscuro |
|---|---|---|
| `core` (`Principal`, `Combate`, `PDs`, `Resumen`, `Dashboard`) | `#8c2d10` (`#a13a18`→`#76240c`, siena *Core Exxet*) | `#5e2412` (`#6f2c16`→`#4c1c0e`) |
| `dominus` (`Ki`, `Escuelas`, `Creación de Técnicas`) | `#7a3513` (`#90421a`→`#64290e`) | `#522914` |
| `arcana` (`Místicos`, `Metamagia`, `Sheele`, `Grimorio`) | `#2c3255` (`#38406b`→`#222744`) | `#232842` |
| `psychic` (`Psíquicos`, `Grimorio Psíquico`) | `#1e4d49` (`#27625d`→`#163b38`) | `#183533` |
| `elan` (`Elan`) | `#63481b` (`#7a5a23`→`#4e3814`) | `#423115` |

**Regla de color semántico y densidad de bandas:** todas las cifras normales van en tinta/marfil (`--fg`), reservando el siena/alerta únicamente a títulos, etiquetas, penalizadores y errores/excesos reales. En `Principal` solo los 3 bloques mayores (`Características`, `Puntos de Creación`, `Habilidades Secundarias`) llevan barra sólida siena; los bloques secundarios y las 4 cajas de vitales usan **títulos en versalitas/cursiva siena con filete horizontal fino (`1px`)**.

---

## 3. Gramática Visual *Anima* (Primitivos)

- **Láminas de manual (`.anima-plate`):** borde exterior `1px solid var(--border-strong-col)` + marco interior fino (`box-shadow: inset 0 0 0 1px var(--inner-frame)`) y esquinas secas (`2px`), sin sombras SaaS difusas ni `rounded-xl`.
- **Textura pergamino offline:** capa fija `body::before` con SVG `feTurbulence` data-URI (`--parchment-grain`), oculta automáticamente en `@media print`.
- **Cabeceras de bloque (`.anima-band` / `.anima-rule-header`):** franja tintada con degradado sutil y filete dorado inferior para bloques mayores, o título en versalitas/cursiva siena con filete fino `1px` para bloques secundarios y vitales.
- **Entradas exactas de manual:**
  - **Conjuros (`MagiaView`):** `.anima-entry-title` en siena + filete continuo, fila 3 columnas (`Nivel:` · `Acción:` · `Tipo:`), prosa `Efecto:`, tabla sin rejilla `.anima-book-table` (`Grado / Zeon / Int. R.`), líneas `Base..Arcano` y `Mantenimiento:` con *`Diario`* en cursiva.
  - **Escuelas y Técnicas de Ki (`KiView`):** `.anima-school-title` siena versalitas (`Nº de Técnicas` / `CM total`) y `.anima-tech-title` pizarra-grafito versalitas, `Nivel` / `CM`, prosa, coste en negrita cursiva (`DES 4 POD 4`), `Efectos:`, `Ventajas:`, `Desventaja:`, `Tipo:`.
  - **Resto de entradas (`Psíquicos`, `Ventajas`, `Elan`, `CatalogPickerModal`, inspectores SVG):** misma gramática tipográfica de título + filete fino y etiquetas en negrita sin cajas redundantes ni pills.
- **Tablas tipo *Tabla 2* (`.anima-table` dentro de `@layer components`):** cabecera sólida con degradado sutil y texto marfil, filas cebra beige-oliva (`#ddd5b6`), y especificidad compatible con utilidades `text-right` / `text-center` de Tailwind v4.
- **Separadores de capítulo (`.anima-rule-diamond`):** línea horizontal `1px` con rombo central dorado/sepia (SVG minimalista).
- **Desglose transparente:** el **propio valor numérico** dispara `BreakdownTip` (sin columna de iconos `(i)`).

---

## 4. Tipografía Autoalojada (`public/fonts/*.woff2`, 100 % offline)

- **Títulos de hoja, marca y cabeceras mayores:** `"Cinzel", "Newsreader", Georgia, serif` (pesos `500–700`, evocando el carácter editorial clásico de *Anima: Beyond Fantasy*).
- **Nombres de personaje, subtítulos de bloque y citas:** `"Newsreader", Georgia, serif`.
- **Cuerpo, tablas y formularios:** `"IBM Plex Sans", "Segoe UI", system-ui, sans-serif` con `tabular-nums`.
- **Abreviaturas y códigos (`AGI`, `PDs!AA94`, `d100`):** `"JetBrains Mono", ui-monospace, monospace`.

---

## 5. Mapa Espacial ~1:1 del Excel por Hoja

| Hoja | Estructura espacial exacta replicada |
|---|---|
| `Principal` | **3 columnas exactas de `drago_Principal.png`:** (1) Izq.: `Características` → `Turno` desglosado (`Base + AGI+DES + Cat. + Armad. + Sin arma + Esp. = Total`) → `Resistencias` (`Pres. Base \| RF..RP`) → `Lenguas`; (2) Centro: fila compacta `Puntos de Vida \| Regeneración \| Movimiento \| Cansancio` → `Habilidades de Combate` (`HA, HP, HE, Ll. Arm., Arma des., Acciones`) → `Puntos de Creación` (`Ventajas, Legados, Desventajas, Bonos Caract., PC libres`) → `Notas Principal` & `Puntos de Destino`; (3) Dcha.: `Habilidades Secundarias` vertical completa. Debajo (*Pág. 2 Capacidades Innatas*): `Tipo de Criatura`, `Ajustes de nivel`, `Habilidades Esenciales`, `Poderes de Criatura`. |
| `PDs` | Arriba: `Categorías` + `Cambio de categoría` lado a lado (`drago_PDs.png`) → `1. Habilidades Primarias` (`Habilidades de Combate`, `Místicas`, `Psíquicas`) → `2. Habilidades Secundarias y Múltiplos de Vida` al final, con barras de límite estilo manual. |
| `Combate` | Arriba: `Armadura` (matriz 7 TA + `Cabeza` + `TOTAL` + `Rest. Mov. / Req. / Pen.`) emparejada con `Calculadora de daño`. Medio: `Desarmado` + `Críticos / Armas adicionales` + `Modificadores`. Cuerpo: **cuadrícula 2 columnas de Tarjetas de Arma** (`Turno \| At. \| Def. \| Daño` + `Ent/Rot/Pres/FUE min/TA def`). Abajo: `Capacidades de Combate` (`Tablas de Armas`, `Estilos`, `Artes Marciales`, `Ars Magnus`, `Notas`). |
| `Ki` | **Spread fiel a `drago_Ki.png`:** izq. `Puntos de Ki / Acumulaciones` (`Acu. \| Mitad \| Ki \| Actual`) + `Puntos de CM` + `Sellos Dragón` + `Detección / Ocultación Ki` + `Límite` + árbol `Uso del Némesis`; dcha. árbol `Uso del Ki` (alternables también en pestaña/lista para pantallas estrechas). Debajo: cuadrícula 2 columnas de `Técnicas de Dominio` (`AGI..VOL` + `M:X`). Sub-pestaña `Creación de Técnicas` fiel a `Creación de Técnicas!AM33:AM43`. |
| `Místicos` | **3 columnas de `ryden_Misticos.png`:** `Nivel de Magia + Vías` | `Acumulación + Proyección Mágica + Zeón + Convocatoria + Invocaciones` | `Dificultades` ref. `Metamagia`: lámina completa **11 columnas *Arcana Shephirah*** (esferas con doble filete oro/índigo y cartucho central dorado). `Sheele`: 3 columnas. `Grimorio`: carta de 4 grados con scroll real hasta Nv 100. |
| `Psíquicos` | **2 páginas de `emma_Psiquicos.png`:** izq. `Tabla general de CVs` + `Potencial` + `Proyección` + `Concentración` + `Disciplinas afines` + `Patrones Mentales` + `Dificultades`; dcha. `Poderes` ordenados por nivel + `Innatos activos`. |
| `Elan` | **Exacto a `ryden_Elan.png`:** paneles de deidades lado a lado (`Elan` + `Modificadores <50 / >50 / Penalizadores`) + tabla inferior a ancho completo `Poderes de Elan adquiridos \| Descripción`. |
| `Resumen` | Lámina compacta de mesa estilo `drago_Resumen.png` + sub-pestañas `Equipo y Monedas` / `Idiomas y Notas`. |
| `Dashboard` | Biblioteca de fichas/grimorios sobre pergamino con marcos dobles y botón de importación `.xlsm`/`.json`. |

---

## 6. Interacción y Movimiento (`emil-design-eng`)

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`120–180ms`) y `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (`200–260ms`).
- Nunca `transition: all`, nunca `scale(0)`, `active:scale-[0.97]` en botones, `@starting-style` en modales/drawers/popovers, respeto estricto a `prefers-reduced-motion` y foco visible `focus-visible:outline-2 outline-primary`.
