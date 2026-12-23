import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const ROOT = path.resolve(import.meta.dirname, '../..');
const REF_DIR = path.join(ROOT, 'referencia');
const OUT_DIR = path.join(ROOT, 'tmp_web_renders');
fs.mkdirSync(OUT_DIR, { recursive: true });

const PORT = 4189;
const URL = `http://127.0.0.1:${PORT}/`;

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Preview server did not start in time');
}

async function importXlsm(page, fileName) {
  const backBtn = page.getByRole('button', { name: /Mis Personajes|Volver/ }).first();
  if (await backBtn.isVisible().catch(() => false)) {
    await backBtn.click();
    await page.waitForTimeout(200);
  }
  await page.getByRole('heading', { name: 'Mis Personajes' }).waitFor({ state: 'visible' });
  const input = page.locator('input[type="file"][accept*=".xlsm"]');
  await input.setInputFiles(path.join(REF_DIR, fileName));
  await page.getByRole('heading', { name: /Resumen de importación de Excel/ }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Guardar y abrir ficha' }).click();
  await page.getByRole('heading', { level: 1, name: 'Principal' }).waitFor({ state: 'visible' });
  await page.waitForTimeout(250);
}

async function navClick(page, label) {
  await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: label }).click();
  await page.waitForTimeout(300);
}

async function setTheme(page, mode) {
  // Cycle theme button until meta[name="color-scheme"] matches mode
  for (let i = 0; i < 4; i++) {
    const cur = await page.evaluate(() => {
      const m = document.querySelector('meta[name="color-scheme"]');
      return m ? m.getAttribute('content') : 'light';
    });
    if (cur === mode) break;
    await page.getByRole('button', { name: /Cambiar tema/i }).click();
    await page.waitForTimeout(150);
  }
}

async function checkAndShot(page, name, issues, fullPage = false) {
  await page.waitForTimeout(250);
  const res = await page.evaluate(() => {
    const text = document.body.innerText || '';
    const bad = /\b(?:NaN|Infinity|undefined)\b|\[object Object\]/.exec(text);
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return { bad: bad ? bad[0] : null, overflow, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  if (res.bad || res.overflow > 2) {
    issues.push({ name, ...res });
  }
  await page.screenshot({ path: path.join(OUT_DIR, `${name}.png`), fullPage });
  console.log(`SHOT ${name} (overflow=${res.overflow}px, bad=${res.bad ?? 'none'})`);
}

async function main() {
  const srv = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'],
    { cwd: ROOT, stdio: 'pipe', shell: process.platform === 'win32' },
  );

  const issues = [];
  const consoleErrors = [];
  const pageErrors = [];
  let browser;
  try {
    await waitForServer(URL);
    browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto(URL);
    await page.getByRole('heading', { name: 'Mis Personajes' }).waitFor({ state: 'visible' });
    await setTheme(page, 'light');
    await checkAndShot(page, '00_dashboard_light_1440', issues);

    // === DRAGO 2 ===
    await importXlsm(page, 'Drago 2.xlsm');
    await checkAndShot(page, '01_drago_principal_light_1440', issues, true);

    await navClick(page, 'PDs');
    await checkAndShot(page, '02_drago_pds_light_1440', issues, false);

    await navClick(page, 'Combate');
    await checkAndShot(page, '03_drago_combate_light_1440', issues, true);

    await navClick(page, 'Ki');
    await checkAndShot(page, '04_drago_ki_tree_light_1440', issues, false);
    // Scroll down to center tree
    await page.evaluate(() => window.scrollTo(0, 420));
    await checkAndShot(page, '04b_drago_ki_tree_zoom_light_1440', issues, false);

    await page.getByRole('button', { name: /Uso del Némesis/i }).click();
    await checkAndShot(page, '05_drago_nemesis_tree_light_1440', issues, false);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('tab', { name: /Creación de Técnicas/i }).click();
    await checkAndShot(page, '06_drago_ki_tecnicas_light_1440', issues, true);

    await navClick(page, 'Resumen');
    await checkAndShot(page, '07_drago_resumen_light_1440', issues, false);

    await navClick(page, 'Modo Partida');
    await checkAndShot(page, '08_drago_partida_light_1440', issues, false);

    await navClick(page, 'PDF / Impresión');
    await checkAndShot(page, '09_drago_pdf_light_1440', issues, false);

    // Dark mode Drago
    await setTheme(page, 'dark');
    await navClick(page, 'Principal');
    await checkAndShot(page, '10_drago_principal_dark_1440', issues, false);
    await navClick(page, 'Combate');
    await checkAndShot(page, '11_drago_combate_dark_1440', issues, false);
    await navClick(page, 'Ki');
    await page.evaluate(() => window.scrollTo(0, 420));
    await checkAndShot(page, '12_drago_ki_tree_dark_1440', issues, false);

    // Mobile Drago
    await setTheme(page, 'light');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkAndShot(page, '13_drago_ki_mobile_390', issues, false);
    await page.getByRole('button', { name: 'Abrir navegación' }).click();
    await page.getByRole('navigation', { name: 'Menú móvil' }).or(page.getByRole('navigation', { name: 'Navegación móvil' })).getByRole('button', { name: 'Principal' }).click();
    await checkAndShot(page, '14_drago_principal_mobile_390', issues, false);
    await page.getByRole('button', { name: 'Abrir navegación' }).click();
    await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Combate' }).click();
    await checkAndShot(page, '15_drago_combate_mobile_390', issues, false);

    // === RYDEN 5 (Magic, Metamagia, Sheele, Elan) ===
    await page.setViewportSize({ width: 1440, height: 900 });
    await importXlsm(page, 'Ficha Ryden 5.xlsm');
    await navClick(page, 'Místicos');
    await checkAndShot(page, '16_ryden_misticos_light_1440', issues, true);

    await page.getByRole('tab', { name: /Metamagia/i }).click();
    await page.waitForTimeout(350);
    await checkAndShot(page, '17_ryden_metamagia_light_1440', issues, false);

    await setTheme(page, 'dark');
    await checkAndShot(page, '18_ryden_metamagia_dark_1440', issues, false);

    await setTheme(page, 'light');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    await checkAndShot(page, '19_ryden_metamagia_mobile_390', issues, false);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('tab', { name: /Sheele/i }).click();
    await checkAndShot(page, '20_ryden_sheele_light_1440', issues, false);

    await page.getByRole('tab', { name: /Grimorio/i }).click();
    await checkAndShot(page, '22_ryden_grimorio_light_1440', issues, false);

    await navClick(page, 'Elan');
    await checkAndShot(page, '21_ryden_elan_light_1440', issues, true);

    // === EMMA 6 (Psychic) ===
    await importXlsm(page, 'Ficha Emma 6 - tecnicista.xlsm');
    await navClick(page, 'Psíquicos');
    await checkAndShot(page, '23_emma_psiquicos_light_1440', issues, true);

    await setTheme(page, 'dark');
    await checkAndShot(page, '24_emma_psiquicos_dark_1440', issues, false);

    await setTheme(page, 'light');
    await page.getByRole('tab', { name: /Grimorio Psíquico/i }).click();
    await checkAndShot(page, '25_emma_psi_grimorio_light_1440', issues, false);

    console.log('\n=== SUMMARY ===');
    console.log('ISSUES:', JSON.stringify(issues, null, 2));
    console.log('CONSOLE_ERRORS:', consoleErrors);
    console.log('PAGE_ERRORS:', pageErrors);
  } finally {
    if (browser) await browser.close();
    srv.kill('SIGTERM');
    try { process.kill(srv.pid); } catch {}
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
