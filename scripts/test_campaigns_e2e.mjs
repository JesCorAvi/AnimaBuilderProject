/**
 * Verificación E2E integral del sistema de Campañas (Máster y Jugadores) + Recursos/Handouts
 * contra Cloudflare D1 local (`wrangler dev --local`) y Playwright.
 *
 * Comprueba todos los requisitos:
 *  1. Creación de campaña por Usuario A (Máster) y obtención de enlace de invitación.
 *  2. Unión de Usuario B (Jugador) eligiendo uno de sus personajes.
 *  3. Usuario A puede ver la ficha completa de Usuario B.
 *  4. Usuario C (otro jugador) solo recibe `name` y `portraitUrl` de B si `is_revealed = 1`,
 *     NO recibe ni nombre ni retrato cuando `is_revealed = 0`, y recibe `403` si intenta ver la ficha completa.
 *  5. Handouts (nota, imagen https://, archivo https://) creados ocultos: B NO los recibe;
 *     al revelarlos, B sí los recibe; B recibe `403` al intentar crear/editar/borrar; `data:image/` y `javascript:` dan `400`.
 *  6. Ningún endpoint de campañas ni handouts funciona sin sesión (`401`).
 *  7. Flujo real Playwright: anónimo en `/?invite=...` -> AuthDialog sin llamadas `/api/campaigns`;
 *     autenticado -> diálogo de unión -> vista de campaña -> Máster «Ver ficha» solo lectura.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const ROOT = process.cwd();
const PORT = 8791;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const WRANGLER_BIN = path.join(ROOT, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const TSX_BIN = path.join(ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs');
const TMP_DIR = path.join(ROOT, 'tmp_campaigns_e2e');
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
  const cookie = (res.headers.get('set-cookie') ?? '').split(';')[0];
  assert.ok(cookie.startsWith('anima_session='));
  return cookie;
}

function makeSampleSheet(name, portraitUrl = '') {
  const helperPath = path.join(TMP_DIR, 'make_sheet.ts');
  fs.writeFileSync(
    helperPath,
    `
import { createBlankCharacter } from '../src/engine/index.ts';
const s = createBlankCharacter();
s.general.nombre = ${JSON.stringify(name)};
s.general.retratoDataUrl = ${JSON.stringify(portraitUrl)};
s.categorias = [{ nombre: 'Guerrero', nivel: 4 }];
s.notas.principal = 'SECRETO_SOLO_MASTER';
process.stdout.write(JSON.stringify(s));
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

    console.log('[1/6] Aplicando migraciones D1 locales (0001 + 0002)...');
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

    console.log('[3/6] Verificando 401 sin sesión en todos los endpoints de campañas...');
    const anonEndpoints = [
      ['GET', '/api/campaigns'],
      ['POST', '/api/campaigns'],
      ['GET', '/api/campaigns/cmp_1'],
      ['GET', '/api/campaigns/invite/AbCdEf123456'],
      ['POST', '/api/campaigns/invite/AbCdEf123456/join'],
      ['POST', '/api/campaigns/cmp_1/handouts'],
      ['PATCH', '/api/campaigns/cmp_1/handouts/hnd_1'],
      ['DELETE', '/api/campaigns/cmp_1/handouts/hnd_1'],
      ['GET', '/api/campaigns/cmp_1/characters/pj_1'],
    ];
    for (const [m, p] of anonEndpoints) {
      const r = await fetch(`${BASE_URL}${p}`, { method: m });
      assert.equal(r.status, 401, `${m} ${p} sin sesión debe devolver 401`);
    }

    console.log('[4/6] Probando flujo Máster (A) + Jugador B + Jugador C + privacidad estricta...');
    const cookieA = await devLogin('master-a@anima.local', 'Máster A');
    const cookieB = await devLogin('player-b@anima.local', 'Jugador B');
    const cookieC = await devLogin('player-c@anima.local', 'Jugador C');

    const sheetB = makeSampleSheet('Sir Aldric', 'https://cdn.example.com/aldric.webp');
    const sheetC = makeSampleSheet('Lyra Sombra', 'https://cdn.example.com/lyra.webp');

    assert.equal(
      (await fetch(`${BASE_URL}/api/characters/${sheetB.id}`, {
        method: 'PUT',
        headers: { Cookie: cookieB, 'Content-Type': 'application/json' },
        body: JSON.stringify(sheetB),
      })).status,
      200,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/characters/${sheetC.id}`, {
        method: 'PUT',
        headers: { Cookie: cookieC, 'Content-Type': 'application/json' },
        body: JSON.stringify(sheetC),
      })).status,
      200,
    );

    // A crea campaña
    const createCmpRes = await fetch(`${BASE_URL}/api/campaigns`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Crónicas de Abel', description: 'Campaña secreta' }),
    });
    assert.equal(createCmpRes.status, 201);
    const { campaign } = await createCmpRes.json();
    assert.ok(campaign.inviteCode.length >= 10);

    // B y C se unen con sus fichas
    const joinB = await (
      await fetch(`${BASE_URL}/api/campaigns/invite/${campaign.inviteCode}/join`, {
        method: 'POST',
        headers: { Cookie: cookieB, 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: sheetB.id }),
      })
    ).json();
    assert.equal(joinB.campaignId, campaign.id);

    const joinC = await (
      await fetch(`${BASE_URL}/api/campaigns/invite/${campaign.inviteCode}/join`, {
        method: 'POST',
        headers: { Cookie: cookieC, 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: sheetC.id }),
      })
    ).json();
    assert.equal(joinC.campaignId, campaign.id);

    // A ve la ficha completa de B
    const masterSheetRes = await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/characters/${sheetB.id}`, {
      headers: { Cookie: cookieA },
    });
    assert.equal(masterSheetRes.status, 200);
    const masterSheetBody = await masterSheetRes.json();
    assert.equal(masterSheetBody.sheet.general.nombre, 'Sir Aldric');
    assert.equal(masterSheetBody.sheet.notas.principal, 'SECRETO_SOLO_MASTER');

    // C recibe 403 al intentar acceder a la ficha completa de B
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/characters/${sheetB.id}`, {
        headers: { Cookie: cookieC },
      })).status,
      403,
    );

    // Cuando B está visible (`is_revealed = 1`), C recibe SOLO name y portraitUrl (ni notas, ni user_id, ni characterId)
    const detailCVisible = await (
      await fetch(`${BASE_URL}/api/campaigns/${campaign.id}`, { headers: { Cookie: cookieC } })
    ).json();
    const bSeenByC = detailCVisible.members.find((m) => m.id === joinB.memberId);
    assert.equal(bSeenByC.name, 'Sir Aldric');
    assert.equal(bSeenByC.portraitUrl, 'https://cdn.example.com/aldric.webp');
    assert.equal(bSeenByC.userId, undefined);
    assert.equal(bSeenByC.characterId, undefined);
    assert.ok(!JSON.stringify(bSeenByC).includes('SECRETO_SOLO_MASTER'));

    // Máster oculta a B (`is_revealed = 0`) -> C NO recibe ni nombre ni retrato
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/members/${joinB.memberId}/visibility`, {
        method: 'PATCH',
        headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRevealed: false }),
      })).status,
      200,
    );
    const detailCHidden = await (
      await fetch(`${BASE_URL}/api/campaigns/${campaign.id}`, { headers: { Cookie: cookieC } })
    ).json();
    const bHiddenForC = detailCHidden.members.find((m) => m.id === joinB.memberId);
    assert.equal(bHiddenForC.hidden, true);
    assert.equal(bHiddenForC.name, undefined);
    assert.equal(bHiddenForC.portraitUrl, undefined);

    console.log('[5/6] Probando Recursos/Handouts (ocultos -> revelados, 403 jugador, 400 URLs prohibidas)...');
    // Rechazar URLs prohibidas con 400
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
        method: 'POST',
        headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Bad img', type: 'image', url: 'data:image/png;base64,AAAA' }),
      })).status,
      400,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
        method: 'POST',
        headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Bad js', type: 'file', url: 'javascript:alert(1)' }),
      })).status,
      400,
    );

    // Máster crea 3 handouts ocultos (nota, imagen, archivo)
    const hNote = (await (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Carta Sellada', type: 'note', content: 'El traidor es el duque.' }),
    })).json()).handout;
    const hImg = (await (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Mapa de Abel', type: 'image', url: 'https://cdn.example.com/mapa.webp', content: 'Zona norte' }),
    })).json()).handout;
    const hFile = (await (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
      method: 'POST',
      headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Dossier PDF', type: 'file', url: 'https://drive.google.com/file/d/abc/view', content: 'Documento oficial' }),
    })).json()).handout;

    // B no recibe ningún handout oculto
    const bHiddenDetail = await (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}`, { headers: { Cookie: cookieB } })).json();
    assert.equal(bHiddenDetail.handouts.length, 0);
    assert.ok(!JSON.stringify(bHiddenDetail).includes('Carta Sellada'));

    // B recibe 403 si intenta crear/editar/borrar handouts
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts`, {
        method: 'POST',
        headers: { Cookie: cookieB, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Intruso', type: 'note', content: 'x' }),
      })).status,
      403,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts/${hNote.id}`, {
        method: 'PATCH',
        headers: { Cookie: cookieB, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRevealed: true }),
      })).status,
      403,
    );
    assert.equal(
      (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts/${hNote.id}`, {
        method: 'DELETE',
        headers: { Cookie: cookieB },
      })).status,
      403,
    );

    // Máster revela los 3 handouts
    for (const h of [hNote, hImg, hFile]) {
      assert.equal(
        (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}/handouts/${h.id}`, {
          method: 'PATCH',
          headers: { Cookie: cookieA, 'Content-Type': 'application/json' },
          body: JSON.stringify({ isRevealed: true }),
        })).status,
        200,
      );
    }

    const bRevealedDetail = await (await fetch(`${BASE_URL}/api/campaigns/${campaign.id}`, { headers: { Cookie: cookieB } })).json();
    assert.equal(bRevealedDetail.handouts.length, 3);

    console.log('[6/6] Probando flujos UI en Playwright (anónimo ?invite, jugador, Máster Ver ficha)...');
    browser = await chromium.launch({ headless: true });

    // Anónimo abre /?invite=... -> AuthDialog y 0 llamadas a /api/campaigns
    const anonCtx = await browser.newContext();
    const anonPage = await anonCtx.newPage();
    const anonCampCalls = [];
    anonPage.on('request', (req) => {
      if (new URL(req.url()).pathname.startsWith('/api/campaigns')) anonCampCalls.push(req.url());
    });
    await anonPage.goto(`${BASE_URL}/?invite=${campaign.inviteCode}`, { waitUntil: 'networkidle' });
    await anonPage.getByRole('heading', { name: 'Acceder al Grimorio en la Nube' }).waitFor({ timeout: 10000 });
    assert.equal(anonCampCalls.length, 0, 'Anónimo no debe llamar a /api/campaigns');
    await anonCtx.close();

    // Jugador C ve campaña con compañero oculto y handouts revelados
    const ctxC = await browser.newContext();
    const pageC = await ctxC.newPage();
    await pageC.goto(BASE_URL, { waitUntil: 'networkidle' });
    await pageC.evaluate(async () => {
      await fetch('/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'player-c@anima.local', displayName: 'Jugador C' }),
      });
    });
    await pageC.reload({ waitUntil: 'networkidle' });
    await pageC.getByRole('button', { name: 'Campañas' }).click();
    await pageC.getByText('Crónicas de Abel').waitFor({ timeout: 10000 });
    await pageC.getByRole('button', { name: 'Entrar a la campaña' }).click();
    await pageC.getByText('Personaje oculto por el Máster').waitFor({ timeout: 10000 });
    await pageC.getByText('Carta Sellada').waitFor({ timeout: 10000 });
    await pageC.getByText('Dossier PDF').waitFor({ timeout: 10000 });
    await ctxC.close();

    // Máster A abre campaña y pulsa "Ver ficha" de Sir Aldric en solo lectura
    const ctxA = await browser.newContext();
    const pageA = await ctxA.newPage();
    await pageA.goto(BASE_URL, { waitUntil: 'networkidle' });
    await pageA.evaluate(async () => {
      await fetch('/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'master-a@anima.local', displayName: 'Máster A' }),
      });
    });
    await pageA.reload({ waitUntil: 'networkidle' });
    await pageA.getByRole('button', { name: 'Campañas' }).click();
    await pageA.getByRole('button', { name: 'Abrir panel de Máster' }).click();
    await pageA.getByText('Sir Aldric').waitFor({ timeout: 10000 });
    // Recargar dentro del detalle de campaña debe mantenerse en esa misma campaña
    await pageA.reload({ waitUntil: 'networkidle' });
    await pageA.getByText('Información y Recursos (Handouts)').waitFor({ timeout: 10000 });
    await pageA.getByText('Sir Aldric').waitFor({ timeout: 10000 });
    await pageA.getByRole('button', { name: 'Ver ficha' }).first().click();
    await pageA.getByTestId('master-readonly-banner').waitFor({ timeout: 10000 });
    // Recargar dentro de Ver ficha de Máster debe mantenerse ahí
    await pageA.reload({ waitUntil: 'networkidle' });
    await pageA.getByTestId('master-readonly-banner').waitFor({ timeout: 10000 });
    // Logo ANIMA lleva siempre al inicio
    await pageA.getByRole('button', { name: 'Ir al inicio' }).click();
    await pageA.getByRole('heading', { name: 'Mis Personajes' }).waitFor({ timeout: 10000 });
    await ctxA.close();

    console.log('✅ VERIFICACIÓN DE CAMPAÑAS Y HANDOUTS COMPLETADA CON ÉXITO.');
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
  console.error('❌ ERROR EN VERIFICACIÓN CAMPAÑAS E2E:', err);
  process.exit(1);
});
