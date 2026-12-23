/**
 * Verificación E2E integral real contra Cloudflare Workers + D1 local (wrangler dev --local)
 * + Round-trip sin pérdida de las 3 fichas reales de ./referencia/
 * + Playwright en contexto limpio (solo lectura + clonar copia).
 */
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const PORT = 8789;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const WRANGLER_BIN = path.join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const TSX_BIN = path.join(ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const TMP_DIR = path.join(ROOT, 'tmp_cf_e2e');
const PERSIST_DIR = path.join(TMP_DIR, 'wrangler_state');

function runNode(bin, args, opts = {}) {
  return execFileSync(process.execPath, [bin, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 25 * 1024 * 1024,
    ...opts,
  });
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/auth/me`);
      if (res.ok) {
        const ct = res.headers.get('content-type') ?? '';
        if (ct.includes('application/json')) return;
      }
    } catch {
      // aún arrancando
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`wrangler dev no respondió en ${url} tras ${timeoutMs} ms`);
}

function queryD1Json(sql) {
  const out = runNode(WRANGLER_BIN, [
    'd1',
    'execute',
    'DB',
    '--local',
    '--persist-to',
    PERSIST_DIR,
    '--json',
    '--command',
    sql,
  ]);
  const parsed = JSON.parse(out);
  return parsed[0]?.results ?? [];
}

function extractRealSheetsViaTsx() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const helperPath = path.join(TMP_DIR, 'load_real_sheets.ts');
  fs.writeFileSync(
    helperPath,
    `
import fs from 'node:fs';
import path from 'node:path';
import { importAnimaXlsm } from '../src/importers/xlsmImporter.ts';
import { computeCharacter } from '../src/engine/index.ts';
import { sanitizeCharacterPortraits } from '../src/ui/lib/portraitUrl.ts';

const files = [
  'Drago 2.xlsm',
  'Ficha Emma 6 - tecnicista.xlsm',
  'Ficha Ryden 5.xlsm',
];

const payload = files.map((file) => {
  const buf = fs.readFileSync(path.join(process.cwd(), 'referencia', file));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const res = importAnimaXlsm(ab);
  const sanitized = sanitizeCharacterPortraits(res.sheet).sheet;
  const computed = computeCharacter(sanitized);
  return {
    file,
    sheet: sanitized,
    summaryCheck: {
      pv: computed.char.pv.total,
      pdTotales: computed.dev.pdTotales,
      pdGastados: computed.dev.pdGastadosTotal,
      turno: computed.char.turnoNatural.total,
      zeon: computed.magic.zeonMax,
      ki: computed.ki.kiTotal,
    },
  };
});

process.stdout.write(JSON.stringify(payload));
`,
    'utf8',
  );
  const raw = runNode(TSX_BIN, [helperPath]);
  return JSON.parse(raw);
}

function compareComputedViaTsx(pairs) {
  const helperPath = path.join(TMP_DIR, 'compare_computed.ts');
  const inputPath = path.join(TMP_DIR, 'compare_input.json');
  fs.writeFileSync(inputPath, JSON.stringify(pairs), 'utf8');
  fs.writeFileSync(
    helperPath,
    `
import fs from 'node:fs';
import { computeCharacter } from '../src/engine/index.ts';

const pairs = JSON.parse(fs.readFileSync(${JSON.stringify(inputPath)}, 'utf8'));
const results = pairs.map((p: { file: string; original: any; hydrated: any }) => {
  const c1 = computeCharacter(p.original);
  const c2 = computeCharacter(p.hydrated);
  return {
    file: p.file,
    equal: JSON.stringify(c1) === JSON.stringify(c2),
    pv1: c1.char.pv.total,
    pv2: c2.char.pv.total,
  };
});
process.stdout.write(JSON.stringify(results));
`,
    'utf8',
  );
  return JSON.parse(runNode(TSX_BIN, [helperPath]));
}

async function main() {
  let wranglerProc = null;
  let browser = null;

  try {
    if (fs.existsSync(TMP_DIR)) {
      fs.rmSync(TMP_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(PERSIST_DIR, { recursive: true });

    console.log('[1/7] Aplicando migraciones D1 locales...');
    runNode(WRANGLER_BIN, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', PERSIST_DIR]);

    console.log('[2/7] Importando y saneando las 3 fichas reales de ./referencia/...');
    const realSheets = extractRealSheetsViaTsx();
    console.log(
      '      Importadas:',
      realSheets.map((r) => `${r.file} (${(JSON.stringify(r.sheet).length / 1024).toFixed(1)} KB)`).join(', '),
    );

    console.log(`[3/7] Arrancando wrangler dev --local en ${BASE_URL}...`);
    wranglerProc = spawn(
      process.execPath,
      [
        WRANGLER_BIN,
        'dev',
        '--local',
        '--persist-to',
        PERSIST_DIR,
        '--port',
        String(PORT),
        '--var',
        'ENABLE_DEV_AUTH:true',
        '--log-level',
        'warn',
      ],
      {
        cwd: ROOT,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );

    let stderrBuf = '';
    wranglerProc.stderr.on('data', (d) => {
      stderrBuf += d.toString();
    });

    await waitForServer(BASE_URL);

    console.log('[4/7] Verificando Auth, CSRF y rechazo de data:image/...');
    const unauthRes = await fetch(`${BASE_URL}/api/characters`);
    assert.equal(unauthRes.status, 401, 'Sin sesión /api/characters debe devolver 401');

    const unauthPubProbe = await fetch(`${BASE_URL}/api/public/characters/AbCdEf1234`);
    assert.equal(unauthPubProbe.status, 401, 'Sin sesión /api/public/characters/:shareId debe devolver 401');

    const malformedRes = await fetch(`${BASE_URL}/api/characters`, {
      headers: { Cookie: 'anima_session=formato-invalido' },
    });
    assert.equal(malformedRes.status, 401, 'Con cookie malformada /api/characters debe devolver 401');

    const meAnon = await (await fetch(`${BASE_URL}/auth/me`)).json();
    assert.equal(meAnon.authenticated, false);
    assert.equal(meAnon.devAuthEnabled, true);

    const csrfBad = await fetch(`${BASE_URL}/auth/dev-login`, {
      method: 'POST',
      headers: { Origin: 'https://evil.example.com', 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(csrfBad.status, 403, 'Origin externo debe devolver 403 por CSRF');

    const loginRes = await fetch(`${BASE_URL}/auth/dev-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2e-cloud@anima.local', displayName: 'Cronista E2E' }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') ?? '';
    assert.ok(setCookie.includes('anima_session='), 'Falta cookie anima_session');
    assert.ok(/HttpOnly/i.test(setCookie), 'Cookie anima_session debe ser HttpOnly');
    const sessionCookie = setCookie.split(';')[0];

    const meAuth = await (
      await fetch(`${BASE_URL}/auth/me`, { headers: { Cookie: sessionCookie } })
    ).json();
    assert.equal(meAuth.authenticated, true);
    assert.equal(meAuth.user.email, 'e2e-cloud@anima.local');

    // Rechazo estricto de data:image/ en el Worker
    const badSheet = structuredClone(realSheets[0].sheet);
    badSheet.general.retratoDataUrl = 'data:image/png;base64,iVBORw0KGgo=';
    const badPut = await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(badSheet.id)}`, {
      method: 'PUT',
      headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(badSheet),
    });
    assert.equal(badPut.status, 400, 'data:image/ debe ser rechazado con 400 Bad Request');

    console.log('[5/7] Probando round-trip SQLite sin pérdida en D1 local...');
    const comparePairs = [];
    for (const item of realSheets) {
      const putRes = await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(item.sheet.id)}`, {
        method: 'PUT',
        headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
        body: JSON.stringify(item.sheet),
      });
      assert.equal(putRes.status, 200, `Error guardando ${item.file}: ${await putRes.clone().text()}`);

      const getRes = await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(item.sheet.id)}`, {
        headers: { Cookie: sessionCookie },
      });
      assert.equal(getRes.status, 200);
      const body = await getRes.json();
      assert.deepStrictEqual(body.character, item.sheet, `Round-trip mismatch en ${item.file}`);
      comparePairs.push({ file: item.file, original: item.sheet, hydrated: body.character });
    }

    const computeResults = compareComputedViaTsx(comparePairs);
    for (const r of computeResults) {
      assert.equal(r.equal, true, `computeCharacter mismatch en ${r.file}`);
    }

    // Comprobar filas reales en las tablas relacionales de D1
    const counts = {
      characters: queryD1Json('SELECT COUNT(*) AS n FROM characters')[0]?.n ?? 0,
      subsystems: queryD1Json('SELECT COUNT(*) AS n FROM character_subsystems')[0]?.n ?? 0,
      advantages: queryD1Json('SELECT COUNT(*) AS n FROM character_advantages')[0]?.n ?? 0,
      equipment: queryD1Json('SELECT COUNT(*) AS n FROM character_equipment')[0]?.n ?? 0,
      spells: queryD1Json('SELECT COUNT(*) AS n FROM character_spells')[0]?.n ?? 0,
      ki: queryD1Json('SELECT COUNT(*) AS n FROM character_ki_techniques')[0]?.n ?? 0,
    };
    console.log('      Filas en D1:', counts);
    assert.ok(counts.characters >= 3, 'Se esperaban al menos 3 filas en characters');
    assert.ok(counts.subsystems >= 3, 'Se esperaban al menos 3 filas en character_subsystems');
    assert.ok(counts.advantages > 0, 'Se esperaban filas en character_advantages');
    assert.ok(counts.equipment > 0, 'Se esperaban filas en character_equipment');

    console.log('[6/7] Probando Modo Partida (PATCH vitals) y compartición pública...');
    const targetId = realSheets[0].sheet.id;
    const vitRes = await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(targetId)}/vitals`, {
      method: 'PATCH',
      headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentHp: 42, currentFatigue: 5, currentKi: 18, currentZeon: 12 }),
    });
    assert.equal(vitRes.status, 200);
    const afterVit = await (
      await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(targetId)}`, {
        headers: { Cookie: sessionCookie },
      })
    ).json();
    assert.equal(afterVit.character.partida.pvActual, 42);
    assert.equal(afterVit.character.partida.cansancioActual, 5);
    assert.equal(afterVit.character.partida.kiActual, 18);
    assert.equal(afterVit.character.partida.zeonActual, 12);

    // Activar enlace público
    const shareOn = await (
      await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(targetId)}/share`, {
        method: 'PATCH',
        headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: true }),
      })
    ).json();
    assert.equal(shareOn.isPublic, true);
    assert.ok(typeof shareOn.shareId === 'string' && shareOn.shareId.length === 10);

    // Verificar que un usuario anónimo recibe 401 en /api/public/characters/:shareId
    const pubAnon = await fetch(`${BASE_URL}/api/public/characters/${shareOn.shareId}`);
    assert.equal(pubAnon.status, 401, 'Sin sesión /api/public/characters/:shareId debe devolver 401');

    // Con sesión Google válida, sí devuelve 200 sin exponer user_id ni email propietario
    const pubRes = await fetch(`${BASE_URL}/api/public/characters/${shareOn.shareId}`, {
      headers: { Cookie: sessionCookie },
    });
    assert.equal(pubRes.status, 200);
    const pubText = await pubRes.text();
    assert.ok(!pubText.includes('user_id'), 'La respuesta pública no debe incluir user_id');
    assert.ok(!pubText.includes('e2e-cloud@anima.local'), 'La respuesta pública no debe exponer email');
    const pubData = JSON.parse(pubText);
    assert.equal(pubData.sheet.general.nombre, realSheets[0].sheet.general.nombre);

    // Revocar enlace compartido
    const shareOff = await (
      await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(targetId)}/share`, {
        method: 'PATCH',
        headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: false }),
      })
    ).json();
    assert.equal(shareOff.isPublic, false);
    const pubAfterOff = await fetch(`${BASE_URL}/api/public/characters/${shareOn.shareId}`, {
      headers: { Cookie: sessionCookie },
    });
    assert.equal(pubAfterOff.status, 404, 'Un enlace revocado debe devolver 404 incluso con sesión');

    // Reactivar conservando el mismo shareId
    const shareBack = await (
      await fetch(`${BASE_URL}/api/characters/${encodeURIComponent(targetId)}/share`, {
        method: 'PATCH',
        headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: true }),
      })
    ).json();
    assert.equal(shareBack.shareId, shareOn.shareId, 'Reactivar debe conservar el shareId');

    console.log('[7/7] Ejecutando Playwright E2E real (nube + enlace compartido en contexto limpio)...');
    browser = await chromium.launch({ headless: true });

    // Contexto propietario
    const ownerCtx = await browser.newContext();
    const ownerPage = await ownerCtx.newPage();
    const ownerErrors = [];
    ownerPage.on('pageerror', (e) => {
      ownerErrors.push(e.message);
      console.error('      [owner pageerror]', e.message);
    });
    ownerPage.on('console', (m) => {
      if (m.type() === 'error') console.error('      [owner console.error]', m.text());
    });
    await ownerPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await ownerPage.evaluate(async () => {
      await fetch('/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'e2e-cloud@anima.local', displayName: 'Cronista E2E' }),
      });
    });
    const hydrateCheck = await ownerPage.evaluate(async () => {
      const r = await fetch('/api/characters?hydrate=1');
      return { status: r.status, text: (await r.text()).slice(0, 300) };
    });
    console.log('      [/api/characters?hydrate=1]', hydrateCheck.status, hydrateCheck.text.slice(0, 180));
    await ownerPage.reload({ waitUntil: 'networkidle' });
    await ownerPage.getByText('Sincronizado en la nube').waitFor({ timeout: 10000 });
    await ownerPage.getByText(realSheets[0].sheet.general.nombre).first().waitFor({ timeout: 10000 });

    // Comprobar que la tarjeta en la nube muestra datos reales calculados (PV, Turno, HA, HD, PDs) y no "—"
    const firstCard = ownerPage.locator('.anima-plate').filter({ hasText: realSheets[0].sheet.general.nombre }).first();
    const cardText = await firstCard.innerText();
    assert.ok(/\bPV\b/i.test(cardText) && /\bTURNO\b/i.test(cardText) && /\bHA\b/i.test(cardText) && /\b(HP|HE)\b/i.test(cardText), `Faltan stats en tarjeta nube: ${cardText}`);
    assert.ok(!cardText.includes('Abre la ficha para calcular'), 'La tarjeta nube no se hidrató con ?hydrate=1');

    // Comprobar que el botón Eliminar está 100 % dentro del borde derecho de la tarjeta (sin recorte)
    const deleteBtn = firstCard.getByRole('button', { name: `Eliminar ${realSheets[0].sheet.general.nombre}` });
    const cardBox = await firstCard.boundingBox();
    const delBox = await deleteBtn.boundingBox();
    assert.ok(cardBox && delBox, 'No se pudo medir tarjeta o botón Eliminar');
    assert.ok(delBox.x + delBox.width <= cardBox.x + cardBox.width + 1, `Botón Eliminar recortado: del=${delBox.x + delBox.width}, card=${cardBox.x + cardBox.width}`);

    // Captura visual de las tarjetas en la nube (dentro de TMP_DIR para autolimpieza)
    const shotPath = path.join(TMP_DIR, 'dashboard_cloud_check.png');
    await ownerPage.screenshot({ path: shotPath, fullPage: true });

    // Verificar duplicar + eliminar desde la tarjeta en la nube
    const beforeCount = await ownerPage.getByRole('button', { name: /^Eliminar / }).count();
    await firstCard.getByRole('button', { name: `Duplicar ${realSheets[0].sheet.general.nombre}` }).click();
    await ownerPage.waitForFunction((n) => document.querySelectorAll('button[aria-label^="Eliminar "]').length === n + 1, beforeCount, { timeout: 10000 });
    const copyName = `${realSheets[0].sheet.general.nombre} (Copia)`;
    await ownerPage.getByRole('button', { name: `Eliminar ${copyName}` }).first().click();
    await ownerPage.getByRole('button', { name: 'Eliminar ficha' }).click();
    await ownerPage.waitForFunction((n) => document.querySelectorAll('button[aria-label^="Eliminar "]').length === n, beforeCount, { timeout: 10000 });

    // Abrir diálogo Compartir desde la ficha y comprobar enlace visible
    await ownerPage.getByRole('button', { name: `Compartir ${realSheets[0].sheet.general.nombre}` }).click();
    const shareInput = ownerPage.getByLabel('Enlace público para compartir');
    await shareInput.waitFor({ timeout: 10000 });
    const sharedUrl = await shareInput.inputValue();
    assert.ok(sharedUrl.includes(`/?s=${shareBack.shareId}`), `URL compartida inesperada: ${sharedUrl}`);
    assert.equal(ownerErrors.length, 0, `Errores en contexto propietario: ${ownerErrors.join('; ')}`);
    await ownerCtx.close();

    // Contexto anónimo (sin cookies ni IndexedDB): abrir /?s=<shareId> debe abrir AuthDialog
    // y NO realizar ninguna llamada a /api/*
    const anonCtx = await browser.newContext();
    const anonPage = await anonCtx.newPage();
    const anonApiRequests = [];
    const anonErrors = [];
    anonPage.on('pageerror', (e) => anonErrors.push(e.message));
    anonPage.on('request', (req) => {
      if (new URL(req.url()).pathname.startsWith('/api/')) {
        anonApiRequests.push(req.url());
      }
    });
    await anonPage.goto(sharedUrl, { waitUntil: 'networkidle' });
    await anonPage.getByTestId('shared-auth-required').waitFor({ timeout: 10000 });
    await anonPage.getByRole('heading', { name: 'Acceder al Grimorio en la Nube' }).waitFor({ timeout: 10000 });
    assert.equal(anonApiRequests.length, 0, `Usuario anónimo no debe llamar a /api/*: ${anonApiRequests.join(', ')}`);
    assert.equal(anonErrors.length, 0, `Errores en contexto anónimo: ${anonErrors.join('; ')}`);

    // Comprobar que al ir a biblioteca local (modo invitado) tampoco se llama a /api/*
    await anonPage.keyboard.press('Escape');
    await anonPage.getByRole('button', { name: 'Ir a mi biblioteca local' }).click();
    await anonPage.getByRole('heading', { name: 'Mis Personajes' }).waitFor({ timeout: 10000 });
    assert.equal(anonApiRequests.length, 0, `Modo invitado no debe llamar a /api/*: ${anonApiRequests.join(', ')}`);

    // Ahora iniciar sesión con un segundo usuario autenticado en el contexto y abrir /?s=<shareId>
    await anonPage.evaluate(async () => {
      await fetch('/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'viewer-cloud@anima.local', displayName: 'Lector E2E' }),
      });
    });
    await anonPage.goto(sharedUrl, { waitUntil: 'networkidle' });
    await anonPage.getByTestId('shared-readonly-banner').waitFor({ timeout: 10000 });
    const bannerText = await anonPage.getByTestId('shared-readonly-banner').innerText();
    assert.ok(bannerText.includes('solo lectura'), 'Falta etiqueta solo lectura en la banda compartida');

    // Comprobar que inputs dentro del área solo lectura están deshabilitados
    await anonPage.getByRole('button', { name: 'Combate', exact: true }).click();
    const hasEnabledEditable = await anonPage.evaluate(() => {
      const root = document.querySelector('[data-shared-readonly="true"]');
      if (!root) return false;
      const controls = Array.from(root.querySelectorAll('input, textarea, select'));
      return controls.some((el) => !el.disabled);
    });
    assert.equal(hasEnabledEditable, false, 'Hay controles editables habilitados en vista solo lectura');

    // Guardar copia en la biblioteca en la nube del segundo usuario
    await anonPage.getByRole('button', { name: 'Guardar copia en mi biblioteca' }).click();
    await anonPage.waitForFunction(() => !window.location.search.includes('s='), { timeout: 10000 });
    await anonPage.getByRole('button', { name: 'Volver a Mis Personajes' }).waitFor({ timeout: 10000 });
    assert.equal(
      await anonPage.getByTestId('shared-readonly-banner').count(),
      0,
      'La banda de solo lectura debe desaparecer tras guardar copia',
    );
    assert.equal(anonErrors.length, 0, `Errores en contexto lector: ${anonErrors.join('; ')}`);
    await anonCtx.close();

    if (stderrBuf.trim()) {
      console.log('      (Avisos stderr wrangler dev):', stderrBuf.trim().split('\n').slice(0, 4).join(' | '));
    }
    console.log('✅ VERIFICACIÓN CLOUDFLARE D1 + PLAYWRIGHT COMPLETADA CON ÉXITO.');
  } finally {
    if (browser) await browser.close().catch(() => undefined);
    if (wranglerProc) {
      const exitPromise = new Promise((resolve) => {
        wranglerProc.once('exit', resolve);
        setTimeout(resolve, 4000);
      });
      wranglerProc.kill();
      await exitPromise;
    }
    if (fs.existsSync(TMP_DIR)) {
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          fs.rmSync(TMP_DIR, { recursive: true, force: true });
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    }
  }
}

main().catch((err) => {
  console.error('❌ ERROR EN VERIFICACIÓN CLOUDFLARE D1 E2E:', err);
  process.exit(1);
});
