#!/usr/bin/env node
/**
 * Búsqueda ultra-ligera en el manifiesto compilado de la Wiki (`manifest.json`).
 * Permite localizar rutas exactas `.md` y `statblocks/*.json` sin recorrer
 * ni leer los 1.175 artículos ni volcar JSON masivos al contexto.
 *
 * Uso:
 *   npm run wiki:find -- <término>
 *   npm run wiki:find -- --cat naciones abel
 *   npm run wiki:find -- --statblock --limit 25
 *   npm run wiki:find -- --slug kisidan
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'wiki', 'generated', 'manifest.json');

function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function usage() {
  console.log(
    [
      'Uso: npm run wiki:find -- [opciones] [consulta]',
      '  --cat <categoria>   Filtra por categoría (personajes, naciones, lugares, combate, etc.)',
      '  --statblock         Muestra solo entradas con ficha/anexo de combate',
      '  --limit <N>         Límite de resultados (por defecto: 15)',
      '  --slug <exacto>     Muestra metadatos y rutas exactas de un artículo',
      '  --help              Muestra esta ayuda',
    ].join('\n'),
  );
}

function parseArgs(argv) {
  const opts = {
    cat: '',
    statblock: false,
    limit: 15,
    slug: '',
    help: false,
    terms: [],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--statblock') {
      opts.statblock = true;
    } else if (arg === '--cat' || arg === '--category') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`La opción ${arg} requiere un valor de categoría.`);
      }
      opts.cat = normalize(val);
      i += 1;
    } else if (arg === '--limit') {
      const val = argv[i + 1];
      const n = Number.parseInt(val ?? '', 10);
      if (!Number.isFinite(n) || n <= 0) {
        throw new Error('La opción --limit requiere un entero positivo.');
      }
      opts.limit = n;
      i += 1;
    } else if (arg === '--slug') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error('La opción --slug requiere un slug exacto.');
      }
      opts.slug = val.trim();
      i += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Opción desconocida: ${arg}`);
    } else {
      opts.terms.push(arg);
    }
  }

  return opts;
}

function readFrontmatterHint(relMdPath) {
  const full = path.join(ROOT, relMdPath);
  if (!fs.existsSync(full)) return {};
  const text = fs.readFileSync(full, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const fm = match[1];
  const refId = fm.match(/^bestiaryRefId:\s*["']?([^\r\n"']+)["']?/m)?.[1]?.trim();
  const refSection = fm.match(/^bestiarySection:\s*["']?([^\r\n"']+)["']?/m)?.[1]?.trim();
  const statblockRef = fm.match(/^statblockRef:\s*["']?([^\r\n"']+)["']?/m)?.[1]?.trim();
  return { refId, refSection, statblockRef };
}

function getStatblockInfo(preview, manifest) {
  if (!preview.hasStatblock) return null;
  const slug = preview.slug;
  const localRel = `src/content/wiki/statblocks/${slug}.json`;
  const hasBucket = Boolean(manifest.statblockSlugToBucket && manifest.statblockSlugToBucket[slug]);
  const localExists = hasBucket || fs.existsSync(path.join(ROOT, localRel));
  if (localExists) {
    const origin = preview.statblockOrigin || 'sin_marcar';
    return { kind: 'local', path: localRel, origin, bucket: manifest.statblockSlugToBucket?.[slug] ?? null };
  }
  return { kind: 'bestiary', path: null, origin: 'oficial' };
}

function formatOneLine(preview, manifest) {
  const mdPath = `src/content/wiki/${preview.category}/${preview.slug}.md`;
  const sb = getStatblockInfo(preview, manifest);
  const parts = [`[${preview.category}] ${preview.slug}`, preview.title, mdPath];
  if (sb) {
    if (sb.kind === 'local') {
      parts.push(`statblock: ${sb.path} (${sb.origin})`);
    } else {
      parts.push('statblock: bestiario (vivo)');
    }
  }
  return parts.join(' | ');
}

const STOP_WORDS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'o', 'en', 'a', 'al', 'un', 'una', 'por', 'para', 'con', 'sin']);

function stemWord(w) {
  if (w.length <= 4) return w;
  return w.replace(/(aciones|icion|amientos|imiento|adores|adora|ando|iendo|mente|os|as|es|ar|er|ir|s)$/i, '');
}

function wordMatches(w, haystack, hayTokens) {
  if (haystack.includes(w)) return 2;
  const st = stemWord(w);
  if (st.length >= 4 && hayTokens.some((t) => t.startsWith(st) || (t.length >= 4 && stemWord(t) === st))) {
    return 1.2;
  }
  if (w.length >= 5) {
    const pref = w.slice(0, w.length - 1);
    if (hayTokens.some((t) => t.startsWith(pref))) return 1;
  }
  return 0;
}

function scoreEntry(preview, queryNorm) {
  if (!queryNorm) return 1;
  const slugNorm = normalize(preview.slug);
  const titleNorm = normalize(preview.title);
  const aliasesNorm = (preview.aliases ?? []).map(normalize);

  if (slugNorm === queryNorm) return 1000;
  if (titleNorm === queryNorm) return 950;
  if (aliasesNorm.some((a) => a === queryNorm)) return 900;
  if (slugNorm.startsWith(queryNorm)) return 750;
  if (titleNorm.startsWith(queryNorm)) return 700;
  if (aliasesNorm.some((a) => a.startsWith(queryNorm))) return 650;
  if (slugNorm.includes(queryNorm)) return 500;
  if (titleNorm.includes(queryNorm)) return 450;
  if (aliasesNorm.some((a) => a.includes(queryNorm))) return 400;

  const rawWords = queryNorm.split(/\s+/).filter(Boolean);
  const words = rawWords.filter((w) => !STOP_WORDS.has(w));
  const activeWords = words.length > 0 ? words : rawWords;
  const haystack = `${slugNorm.replace(/-/g, ' ')} ${titleNorm} ${aliasesNorm.join(' ')}`;
  const hayTokens = haystack.split(/[^a-z0-9]+/).filter(Boolean);

  if (activeWords.length === 1) {
    const m = wordMatches(activeWords[0], haystack, hayTokens);
    return m > 0 ? Math.round(160 * m) : 0;
  }

  // Coincidencia exacta de todos los términos
  if (activeWords.every((w) => haystack.includes(w))) {
    const titleAliasBoost = activeWords.filter((w) => titleNorm.includes(w) || aliasesNorm.some((a) => a.includes(w))).length * 15;
    return 300 + titleAliasBoost;
  }

  // Fallback de coincidencia parcial puntuada (AND -> parcial/OR ordenado por cobertura)
  let matched = 0;
  let scoreSum = 0;
  let exactTitleAlias = 0;
  for (const w of activeWords) {
    const m = wordMatches(w, haystack, hayTokens);
    if (m > 0) {
      matched += 1;
      scoreSum += m;
      if (titleNorm.includes(w) || aliasesNorm.some((a) => a.includes(w))) {
        exactTitleAlias += 1;
      }
    }
  }
  if (matched === 0) return 0;
  const coverage = matched / activeWords.length;
  // Prioriza artículos donde coinciden todos/más términos por raíz antes que coincidencias sueltas
  const base = matched === activeWords.length ? 260 : Math.round(80 + coverage * 140);
  return base + Math.round(scoreSum * 8) + exactTitleAlias * 12;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    usage();
    process.exit(1);
  }

  if (opts.help) {
    usage();
    return;
  }

  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(
      'No existe src/data/wiki/generated/manifest.json. Ejecuta primero: npm run build:wiki',
    );
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const previews = manifest.previews ?? {};

  if (opts.slug) {
    const key = normalize(opts.slug);
    const exact =
      previews[opts.slug] ??
      Object.values(previews).find((p) => normalize(p.slug) === key);

    if (!exact) {
      console.error(`No se encontró ningún artículo con slug "${opts.slug}".`);
      process.exit(1);
    }

    const mdPath = `src/content/wiki/${exact.category}/${exact.slug}.md`;
    const sb = getStatblockInfo(exact, manifest);
    const lines = [
      `[${exact.category}] ${exact.slug} | ${exact.title} | ${mdPath}`,
      `namespace: ${exact.namespace} | coverage: ${exact.coverage ?? 'n/a'} | bookTheme: ${exact.bookTheme} | fuente: ${exact.primaryBook} (${exact.primaryPages}) | faq: ${exact.authorFaqCount ?? 0}`,
      `chunk: ${manifest.slugToChunk?.[exact.slug] ?? exact.category}`,
    ];
    if (exact.aliases?.length) {
      lines.push(`aliases: ${exact.aliases.join(', ')}`);
    }
    if (sb) {
      if (sb.kind === 'local') {
        const hint = readFrontmatterHint(mdPath);
        const sbPath = hint.statblockRef ? `src/content/wiki/statblocks/${hint.statblockRef}.json` : sb.path;
        lines.push(`statblock: ${sbPath} | origen: ${sb.origin}${sb.bucket ? ` | bucket: ${sb.bucket}` : ''}`);
      } else {
        const hint = readFrontmatterHint(mdPath);
        const refText = hint.refId
          ? `${hint.refSection ? `${hint.refSection}/` : ''}${hint.refId}`
          : 'enlazado en frontmatter';
        lines.push(`statblock: bestiario (vivo) | origen: oficial | ref: ${refText}`);
      }
    }
    console.log(lines.join('\n'));
    return;
  }

  const queryNorm = normalize(opts.terms.join(' '));
  const matches = [];

  for (const preview of Object.values(previews)) {
    if (opts.cat && normalize(preview.category) !== opts.cat) continue;
    if (opts.statblock && !preview.hasStatblock) continue;
    const score = scoreEntry(preview, queryNorm);
    if (score > 0) {
      matches.push({ preview, score });
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const pDiff = (b.preview.priority ?? 0) - (a.preview.priority ?? 0);
    if (pDiff !== 0) return pDiff;
    return a.preview.slug.localeCompare(b.preview.slug, 'es');
  });

  if (matches.length === 0) {
    console.log('Sin resultados.');
    return;
  }

  const slice = matches.slice(0, opts.limit);
  for (const { preview } of slice) {
    console.log(formatOneLine(preview, manifest));
  }
  if (matches.length > opts.limit) {
    console.log(`... (${matches.length} coincidencias totales; mostrando ${slice.length})`);
  }
}

main();
