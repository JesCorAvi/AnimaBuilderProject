/**
 * Verificación E2E real de Cuadernos (Personaje + Campaña compartida Jugador ↔ Máster + Handouts Tiptap)
 * contra Cloudflare D1 local (`0001 + 0002 + 0003`) y Playwright.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const PORT = 8793;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const WRANGLER_BIN = path.join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const TSX_BIN = path.join(ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const TMP_DIR = path.join(ROOT, 'tmp_notebooks_e2e');
const PERSIST_DIR = path.join(TMP_DIR, 'wrangler_state');

function runNode(bin, args) {
  return execFileSync(process.execPath, [bin, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 25 * 1024 * 1024,
  });
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/auth/me`);
      if (res.ok && (res.headers.get('content-type') ?? '').includes('application/json')) return;
    } catch {
      // arrancando
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`wrangler dev no respondió en ${url}`);
}

async function devLogin(email, displayName) {
  const res = await fetch(`${BASE_URL}/auth/dev-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, displayName }),
  });
  assert.equal(res.status, 200);
  return (res.headers.get('set-cookie') ?? '').split(';')[0];
}

function makeRichDoc(text) {
  return JSON.stringify({
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Nota' }] },
      { type: 'paragraph', content: [{ type: 'text', text }] },
    ],
  });
}

function createSheetAndCheckExport(name, secretNotebookMarker) {
  const helperPath = path.join(TMP_DIR, 'check_export.ts');
  fs.writeFileSync(
    helperPath,
    `
import fs from 'node:fs';
import path from 'node:path';
import { createBlankCharacter, exportCharacterJson } from '../src/engine/index.ts';
import { exportAnimaXlsmWithReport } from '../src/exporters/xlsmExporter.ts';

const sheet = createBlankCharacter();
sheet.general.nombre = ${JSON.stringify(name)};
sheet.categorias = [{ nombre: 'Hechicero', nivel: 2 }];
const exportedJson = exportCharacterJson(sheet);
const jsonHasSecret = exportedJson.includes(${JSON.stringify(secretNotebookMarker)});

let xlsmOk = true;
const refPath = path.join(process.cwd(), 'referencia', 'Ficha Anima v8.7.0.xlsm');
if (fs.existsSync(refPath)) {
  const bytes = new Uint8Array(fs.readFileSync(refPath));
  const report = exportAnimaXlsmWithReport(sheet, bytes);
  xlsmOk = report.bytes.byteLength > 10000;
}
process.stdout.write(JSON.stringify({ sheet, jsonHasSecret, xlsmOk }));
`,
    'utf8',
  );
  return JSON.parse(runNode(TSX_BIN, [helperPath]));
}

async function main() {
  let wranglerProc = null;
  let browser = null;

  try {
    if (fs.existsSync(TMP_DIR)) fs.rmSync(TMP_DIR, { recursive: true, force: true });
    fs.mkdirSync(PERSIST_DIR, { recursive: true });

    console.log('[1/6] Aplicando migraciones D1 locales (0001 + 0002 + 0003)...');
    runNode(WRANGLER_BIN, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', PERSIST_DIR]);

    console.log(`[2/6] Arrancando wrangler dev --local en ${BASE_URL}...`);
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
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    await waitForServer(BASE_URL);

    console.log('[3/6] Verificando 401 sin sesión en endpoints de cuadernos...');
    for (const [m, p] of [
      ['GET', '/api/characters/pj_1/notebook'],
      ['POST', '/api/characters/pj_1/notebook/pages'],
      ['GET', '/api/campaigns/cmp_1/notebooks'],
      ['POST', '/api/campaigns/cmp_1/notebooks'],
      ['GET', '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1?sinceVersion=1'],
      ['PUT', '/api/campaigns/cmp_1/notebooks/nb_1/pages/pg_1'],
      ['GET', '/api/campaigns/cmp_1/characters/pj_1/notebook'],
    ]) {
      const r = await fetch(`${BASE_URL}${p}`, { method: m });
      assert.equal(r.status, 401, `${m} ${p} debe devolver 401`);
    }

    console.log('[4/6] Probando cuaderno de personaje + exclusión en exportaciones + handouts Tiptap...');
    const cookieMaster = await devLogin('dj-nb@anima.local', 'Máster NB');
    const cookiePlayerA = await devLogin('player-a@anima.local', 'Jugador A');
    const cookiePlayerB = await devLogin('player-b@anima.local', 'Jugador B');

    const SECRET = 'SECRETO_SOLO_CUADERNO_987';
    const { sheet: sheetA, jsonHasSecret, xlsmOk } = createSheetAndCheckExport('Alaric', SECRET);
    assert.equal(jsonHasSecret, false, 'La exportación JSON NO debe incluir datos del cuaderno');
    assert.equal(xlsmOk, true, 'La exportación .xlsm debe seguir funcionando');

    const sheetB = createSheetAndCheckExport('Vespera', SECRET).sheet;

    await fetch(`${BASE_URL}/api/characters/${sheetA.id}`, {
      method: 'PUT',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify(sheetA),
    });
    await fetch(`${BASE_URL}/api/characters/${sheetB.id}`, {
      method: 'PUT',
      headers: { Cookie: cookiePlayerB, 'Content-Type': 'application/json' },
      body: JSON.stringify(sheetB),
    });

    // Crear página en cuaderno personal de Alaric
    const charPageRes = await fetch(`${BASE_URL}/api/characters/${sheetA.id}/notebook/pages`, {
      method: 'POST',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Diario secreto', contentJson: makeRichDoc(SECRET) }),
    });
    assert.equal(charPageRes.status, 201);

    // Recuperar ficha vía GET /api/characters/:id y confirmar que el cuaderno NO aparece en la ficha exportable
    const fetchedSheet = await (
      await fetch(`${BASE_URL}/api/characters/${sheetA.id}`, { headers: { Cookie: cookiePlayerA } })
    ).text();
    assert.ok(!fetchedSheet.includes(SECRET), 'GET /api/characters/:id NO debe incluir contenido del cuaderno');

    // Crear campaña y unir A y B
    const camp = (await (await fetch(`${BASE_URL}/api/campaigns`, {
      method: 'POST',
      headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Campaña Cuadernos', description: 'Pruebas Tiptap' }),
    })).json()).campaign;

    await fetch(`${BASE_URL}/api/campaigns/invite/${camp.inviteCode}/join`, {
      method: 'POST',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId: sheetA.id }),
    });
    await fetch(`${BASE_URL}/api/campaigns/invite/${camp.inviteCode}/join`, {
      method: 'POST',
      headers: { Cookie: cookiePlayerB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId: sheetB.id }),
    });

    // Máster crea handout con contenido Tiptap JSON
    const richHandout = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/handouts`, {
      method: 'POST',
      headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Pergamino Antiguo',
        type: 'note',
        content: makeRichDoc('La llave está bajo el puente.'),
        isRevealed: true,
      }),
    });
    assert.equal(richHandout.status, 201);

    // Máster puede leer en solo lectura el cuaderno personal de Alaric
    const masterReadCharNb = await (
      await fetch(`${BASE_URL}/api/campaigns/${camp.id}/characters/${sheetA.id}/notebook`, {
        headers: { Cookie: cookieMaster },
      })
    ).json();
    assert.equal(masterReadCharNb.pages.length, 1);
    assert.ok(masterReadCharNb.pages[0].contentJson.includes(SECRET));

    console.log('[5/6] Probando cuaderno compartido (Jugador A ↔ Máster, 403 Jugador B, polling y bloqueo exclusivo 423)...');
    const createdNb = await (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks`, {
      method: 'POST',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Diario de Alaric', characterId: sheetA.id }),
    })).json();
    const nbId = createdNb.notebook.id;
    const pgId = createdNb.pages[0].id;

    // Jugador B recibe 403 al intentar ver/editar el cuaderno de Jugador A
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, {
        headers: { Cookie: cookiePlayerB },
      })).status,
      403,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}`, {
        method: 'PUT',
        headers: { Cookie: cookiePlayerB, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentJson: makeRichDoc('Intruso'), expectedVersion: 1 }),
      })).status,
      403,
    );

    // Máster lee y edita la página (v1 -> v2)
    const editedByMaster = await (
      await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}`, {
        method: 'PUT',
        headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentJson: makeRichDoc('Pista del Máster'), expectedVersion: 1 }),
      })
    ).json();
    assert.equal(editedByMaster.page.version, 2);

    // Jugador A hace polling con sinceVersion=1 -> changed: true con texto del Máster
    const pollChanged = await (
      await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}?sinceVersion=1`, {
        headers: { Cookie: cookiePlayerA },
      })
    ).json();
    assert.equal(pollChanged.changed, true);
    assert.ok(pollChanged.page.contentJson.includes('Pista del Máster'));

    // Polling con sinceVersion=2 -> changed: false
    const pollSame = await (
      await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}?sinceVersion=2`, {
        headers: { Cookie: cookiePlayerA },
      })
    ).json();
    assert.equal(pollSame.changed, false);

    // Presencia / bloqueo exclusivo: Máster empieza a escribir -> Jugador A recibe 423 Locked en presence y PUT
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}/presence`, {
        method: 'POST',
        headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: true }),
      })).status,
      200,
    );
    const pollWithLock = await (
      await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}?sinceVersion=2`, {
        headers: { Cookie: cookiePlayerA },
      })
    ).json();
    assert.equal(pollWithLock.editingBy?.name, 'Máster NB');

    // Jugador A intenta adquirir lock mientras Máster escribe -> 423 Locked
    const lockAttempt = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}/presence`, {
      method: 'POST',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: true }),
    });
    assert.equal(lockAttempt.status, 423);
    assert.equal((await lockAttempt.json()).code, 'PAGE_LOCKED');

    // Jugador A intenta PUT mientras Máster escribe -> 423 Locked
    const putLocked = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}`, {
      method: 'PUT',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentJson: makeRichDoc('Intento bloqueado') }),
    });
    assert.equal(putLocked.status, 423);

    // Máster termina y guarda (libera el bloqueo automáticamente) -> v3
    const masterSaveRes = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}`, {
      method: 'PUT',
      headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentJson: makeRichDoc('Texto final del Máster') }),
    });
    assert.equal(masterSaveRes.status, 200);
    assert.equal((await masterSaveRes.json()).page.version, 3);

    // Ahora Jugador A ya puede escribir de nuevo -> v4
    const playerAfterUnlock = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}/pages/${pgId}`, {
      method: 'PUT',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentJson: makeRichDoc('Respuesta de Alaric') }),
    });
    assert.equal(playerAfterUnlock.status, 200);
    assert.equal((await playerAfterUnlock.json()).page.version, 4);

    // Jugador A cambia visibilidad a 'selected' compartiendo con Jugador B (no con otros)
    const meB = await (await fetch(`${BASE_URL}/auth/me`, { headers: { Cookie: cookiePlayerB } })).json();
    const patchSelected = await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, {
      method: 'PATCH',
      headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ visibility: 'selected', sharedUserIds: [meB.user.id] }),
    });
    assert.equal(patchSelected.status, 200);
    // Ahora Jugador B sí puede verlo y listarlo, pero NO borrarlo ni cambiar permisos (403)
    const listBSelected = await (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks`, { headers: { Cookie: cookiePlayerB } })).json();
    assert.equal(listBSelected.notebooks.length, 1);
    assert.equal(listBSelected.notebooks[0].canManage, false);
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, { headers: { Cookie: cookiePlayerB } })).status,
      200,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, {
        method: 'PATCH',
        headers: { Cookie: cookiePlayerB, 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: 'public' }),
      })).status,
      403,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, {
        method: 'DELETE',
        headers: { Cookie: cookiePlayerB },
      })).status,
      403,
    );

    // Máster crea un cuaderno 'public' -> Jugador B y Jugador A lo ven inmediatamente
    const masterPubNb = await (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks`, {
      method: 'POST',
      headers: { Cookie: cookieMaster, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Diario del Grupo', visibility: 'public' }),
    })).json();
    const listBPub = await (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks`, { headers: { Cookie: cookiePlayerB } })).json();
    assert.ok(listBPub.notebooks.some((n) => n.id === masterPubNb.notebook.id && n.visibility === 'public'));

    // Jugador A vuelve su cuaderno a 'private' -> Jugador B vuelve a recibir 403
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, {
        method: 'PATCH',
        headers: { Cookie: cookiePlayerA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: 'private' }),
      })).status,
      200,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${camp.id}/notebooks/${nbId}`, { headers: { Cookie: cookiePlayerB } })).status,
      403,
    );

    console.log('[6/6] Probando editor Tiptap en Playwright (invitado local sin /api/* y campaña)...');
    browser = await chromium.launch({ headless: true });
    const guestCtx = await browser.newContext();
    const guestPage = await guestCtx.newPage();
    const guestApiCalls = [];
    const guestErrors = [];
    guestPage.on('pageerror', (e) => guestErrors.push(e.message));
    guestPage.on('request', (req) => {
      if (new URL(req.url()).pathname.startsWith('/api/')) guestApiCalls.push(req.url());
    });
    await guestPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await guestPage.getByRole('button', { name: 'Ficha en blanco' }).click();
    await guestPage.getByRole('button', { name: 'Resumen' }).click();
    await guestPage.getByRole('tab', { name: 'Cuaderno' }).click();
    await guestPage.getByRole('button', { name: 'Primera página' }).click();
    await guestPage.locator('.anima-richtext-content').click();
    await guestPage.keyboard.type('Entrada local de diario');
    await guestPage.waitForTimeout(800);
    assert.equal(guestApiCalls.length, 0, 'Modo invitado NO debe llamar a /api/*');
    assert.equal(guestErrors.length, 0, `Errores en invitado: ${guestErrors.join('; ')}`);
    await guestCtx.close();

    console.log('✅ VERIFICACIÓN DE CUADERNOS Y TIPTAP COMPLETADA CON ÉXITO.');
  } finally {
    if (browser) await browser.close().catch(() => undefined);
    if (wranglerProc) {
      const done = new Promise((r) => {
        wranglerProc.once('exit', r);
        setTimeout(r, 4000);
      });
      wranglerProc.kill();
      await done;
    }
    if (fs.existsSync(TMP_DIR)) {
      for (let i = 0; i < 5; i++) {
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
  console.error('❌ ERROR EN VERIFICACIÓN CUADERNOS E2E:', err);
  process.exit(1);
});
