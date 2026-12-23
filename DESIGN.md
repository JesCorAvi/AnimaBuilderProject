# DESIGN.md — Sistema de Diseño Editorial (Anima: Beyond Fantasy Web Sheet)

> Guía visual y de interacción permanente para `impeccable` y `emil-design-eng`. En caso de conflicto, la fidelidad matemática, de prerrequisitos y de organización de hojas respecto a `./referencia/Ficha Anima v8.7.0.xlsm` **siempre prevalece**.

---

## 1. Dirección artística: Hoja de Rol Editorial (Modo `Operate` / `Read`)

- **Propósito:** hoja de personaje impresa reinterpretada para web — densa, táctil, sobria y legible de un vistazo (cercana a *Nivel20* y *Pathbuilder*, respetando la topología de `Ficha Anima v8.7.0.xlsm`).
- **Anti-referencia explícita:** queda terminantemente descartada la estética de dashboard SaaS genérico (azul-pizarra Tailwind `#0f141a`/`#161d26`, cajas `rounded-xl` flotantes con mucho margen muerto, lluvia de cápsulas de colores, iconos `(i)` repetidos por fila o cabeceras con título gigante y subtítulo tutorial).
- **Principio compositivo:** una sola hoja de papel cálido (claro, protagonista) o grafito tinta cálida (oscuro, sin tinte azul), articulada en **bandas y rejillas arquitectónicas separadas por filetes finos (`1px`)**, con aprovechamiento pleno de pantallas anchas (`max-w-[1440px]`, `px-4 lg:px-6`).
- **Idioma y terminología:** 100 % español oficial de *Anima: Beyond Fantasy*.

---

## 2. Prohibiciones anti-IA explícitas

1. **Cero bordes gruesos de acento lateral («side-stripe»):** no usar `border-l-2`/`border-l-4` de color en tarjetas o alertas. Usar borde fino completo (`1px`), tinte sutil o filete horizontal (`border-b`/`border-t`).
2. **Cero burbujas `rounded-xl` / `rounded-2xl`:** radios arquitectónicos secos (`2px`–`4px`: `rounded-[2px]`, `rounded-[3px]`, `rounded-sm`). Cápsulas reservadas únicamente para switches o puntos indicadores mínimos.
3. **Cero glassmorphism decorativo ni sombras flotantes:** nada de `backdrop-blur` en barras/tarjetas ni `box-shadow` inflados. La jerarquía nace del contraste de superficie, filetes de `1px`, tipografía y espacio. (`::backdrop` de `<dialog>` admite un velo sobrio).
4. **Cero cajas anidadas dentro de cajas con borde:** máximo 1 nivel de marco. Dentro de una sección, estructurar con `divide-x`, `divide-y`, `border-t`/`border-b` o banda tonal (`bg-surface-elevated`).
5. **Cero lluvia de badges/pills ni iconos `(i)` repetidos:** metadatos de identidad como prosa tipográfica separada por puntos (`·`). Etiquetas con color estrictamente para errores, advertencias o estados interactivos. En tablas y vitales, el **propio número total** dispara `BreakdownTip` (subrayado punteado discreto al pasar el cursor y `cursor-help`).
6. **Cero cabeceras redundantes ni texto tutorial:** prohibidos bloques de 80px con título enorme + descripción larga o muletillas tipo *«Pulsa una fila para editar»*. Integrar título de hoja (`<h1>`) y acciones clave en una banda compacta (`~40px`).
7. **Cero abuso de `UPPERCASE tracking-widest`:** evitar etiquetas gritonas en mayúsculas espaciadas sobre cada micro-bloque; preferir `sentence case` o mayúsculas mínimas muy contenidas (`tracking-[0.03em]`) con peso `500–600`.

---

## 3. Sistema visual y tokens (`src/index.css`)

### Paletas duales (contraste WCAG AA mínimo 4.5:1 en texto de cuerpo y acciones)

| Token | Claro (*Papel Editorial*, protagonista) | Oscuro (*Grafito Cálido*, cero azul) | Uso |
|---|---|---|---|
| `--bg` | `#f3efe6` | `#121110` | Lienzo principal |
| `--surface` | `#fbf9f4` | `#1a1816` | Superficie de hoja, tablas, sidebar |
| `--surface-elevated` | `#eae4d7` | `#22201d` | Franjas de sección, hover de fila |
| `--surface-muted` | `#dfd7c6` | `#2c2925` | Tracks de progreso, controles inactivos |
| `--border-col` / `--border-strong-col` | `#d8d0c0` / `#b9ae9a` | `#2e2b27` / `#423e38` | Filetes `1px` y bordes de foco |
| `--fg` / `--muted-fg` | `#1a1816` / `#5e584f` | `#ece7df` / `#9a9287` | Tinta principal y metadatos secundarios |
| `--primary` / `--primary-text` | `#8a2432` / `#8a2432` | `#c95a52` / `#de7b72` | Acento carmesí (borde/marca y texto AA) |
| `--primary-solid` / `--primary-fg` | `#8a2432` / `#fbf9f4` | `#a83f38` / `#faf6f0` | Botón primario (contraste ≥5.6:1) |
| `--primary-soft` | `#efe1df` | `#2d211f` | Selección activa sutil |
| `--brass` | `#7a5924` | `#c8a060` | Bronce puntual para detalles grabados/SVG |
| `--success` / `--warning` / `--danger` | `#285c3e` / `#8a5412` / `#9e2a2b` | `#73b089` / `#cfa25e` / `#e0746b` | Estados de validación y requisitos |
| `--ki-col` / `--magic-col` / `--psychic-col` | `#824414` / `#33436e` / `#1d5955` | `#d49456` / `#9ba7cc` / `#76b0a9` | Tintas sobrias de rama |

### Tipografía autoalojada (`public/fonts/*.woff2`, 100 % offline)

- **Encabezados de ficha, nombre de personaje y monograma:** `"Newsreader", Georgia, "Palatino Linotype", serif` (pesos `500–600`, variable `.woff2`).
- **Cuerpo, etiquetas, botones y tablas densas:** `"IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif` (variable `.woff2`), con `tabular-nums` obligatorio en toda cifra numérica.
- **Códigos técnicos breves (abreviaturas de característica, referencias Excel, dados):** `"JetBrains Mono", "Cascadia Code", ui-monospace, monospace` (variable `.woff2`).

### Geometría y densidad

- **Contenedor principal:** `max-w-[1440px] mx-auto` con `px-4 lg:px-6 py-4`.
- **Cabecera fija:** `48px` (`h-12`), sin `backdrop-blur`, con identidad en línea, ledger tipográfico `PDs · PV · Turno`, indicador de validación y cambio de tema.
- **Sidebar escritorio:** `204px` (`w-[204px]`), filete `1px` derecho, sin sombras, pestaña activa marcada con fondo `bg-primary-soft` y filete inferior/punto discreto.
- **Hoja `Principal` sin scroll en `1440×900` / `1920×1080`:** banda de identidad compacta + columna izquierda (`Características` en `py-1.5` sin mini-cajas en `AGI..VOL`, banda unificada `Vitales + HA/HP/HE/Ll. Arm.` y matriz `Resistencias`) + columna derecha (`Secundarias Resumen` compacta con scroll interno si excede altura).
- **Tablas densas (`.anima-table`):** filetes horizontales de `1px`, encabezados `sticky`, sin rejilla de hoja de cálculo gruesa, `overflow-x: auto` aislado en `.table-wrapper`.

### Árboles SVG interactivos (`Metamagia`, `Ki`, `Némesis`)

- Estética de **grabado/diagrama de grimorio**: lámina cálida papel/grafito con sutil retícula punteada, conectores nítidos en tinta/bronce/carmesí/rama y placas rectangulares secas (`rounded-[2px]`), conservando íntegras las coordenadas exactas del Excel / *Arcana Exxet*.

---

## 4. Interacción y movimiento (`emil-design-eng`)

- **Curvas compartidas:**
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`120–180ms`) para botones, popovers y controles.
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (`200–260ms`) para drawers y modales.
- **Reglas estrictas:**
  1. Nunca `transition: all`; enumerar propiedades exactas.
  2. Respuesta táctil `active:scale-[0.97]` en botones accionables; nunca animar desde `scale(0)` (`@starting-style` desde `scale(0.96)` + `opacity: 0`).
  3. Sin animaciones en cambios frecuentes de pestaña ni acciones por teclado.
  4. Cero CLS (`tabular-nums`, alturas reservadas `md:h-[min(70vh,42rem)]` en grimorios).
  5. Respeto estricto a `@media (prefers-reduced-motion: reduce)` y foco visible `focus-visible:outline-2 outline-primary`.
