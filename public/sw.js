// Service Worker offline-first para Anima: Beyond Fantasy Web Sheet.
// Compatible con raíz (Cloudflare Workers) y subruta (GitHub Pages vía VITE_BASE_PATH).
// NUNCA cachea rutas /api/ ni /auth/ para preservar privacidad y frescura de sesiones.
const CACHE_VERSION = 'anima-web-v2';

function getBasePath() {
  try {
    const scopePath = new URL(self.registration.scope).pathname;
    return scopePath.endsWith('/') ? scopePath : `${scopePath}/`;
  } catch {
    return '/';
  }
}

function getPrecacheUrls() {
  const base = getBasePath();
  return [
    base,
    `${base}manifest.json`,
    `${base}favicon.svg`,
    `${base}icons/icon-192.png`,
    `${base}icons/icon-512.png`,
    `${base}icons/apple-touch-icon.png`,
    `${base}fonts/ibm-plex-sans-latin.woff2`,
    `${base}fonts/newsreader-latin.woff2`,
    `${base}fonts/cinzel-latin.woff2`,
    `${base}fonts/jetbrains-mono-latin.woff2`,
  ];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(getPrecacheUrls()).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isBypassedRequest(url, base) {
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith(`${base}api/`)) return true;
  if (url.pathname.startsWith('/auth/') || url.pathname.startsWith(`${base}auth/`)) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const base = getBasePath();
  const url = new URL(req.url);
  if (isBypassedRequest(url, base)) return;

  // Navegación HTML: network-first con fallback a shell cacheado (funciona offline)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(base, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => caches.match(base).then((m) => m || Response.error())),
    );
    return;
  }

  // Assets estáticos con hash (incluidos chunks wiki-*, wiki-manifest y wiki-search-index),
  // fuentes, iconos y plantillas: cache-first relativo a BASE_URL.
  const relPath = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : null;
  if (
    relPath !== null &&
    (relPath.startsWith('assets/') ||
      relPath.startsWith('fonts/') ||
      relPath.startsWith('icons/') ||
      relPath.startsWith('templates/') ||
      relPath === 'favicon.svg' ||
      relPath === 'manifest.json')
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        });
      }),
    );
  }
});
