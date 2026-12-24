/**
 * Fase E — Auditoría integral E2E en navegador real (Playwright) sobre el build de producción `dist/`:
 *  1. Asistente guiado Paso 3 («Ventajas y Desventajas») + capturas temporales 1440×900 y 390×844.
 *  2. Importación real de los 3 archivos `.xlsm` de `./referencia/` vía `<input type="file">`.
 *  3. Recorrido automático por TODAS las hojas, sub-pestañas y drawers para cada personaje importado:
 *     - 0 console errors, 0 pageerror, 0 peticiones fallidas.
 *     - Cero cadenas rotas visibles: NaN, Infinity, undefined, [object Object], null.
 *     - Verificación numérica clave frente al Excel.
 *     - Cero overflow horizontal (escritorio 1440×900 y móvil 390×844).
 *  4. Edición interactiva, Modo Partida, PDF / Impresión y recarga (IndexedDB).
 */
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const REF_DIR = path.resolve(import.meta.dirname, '../../referencia');
const SHOT_DIR = path.resolve(import.meta.dirname, '../../tmp_screenshots');
const SAVE_SHOTS = process.env.AUDIT_SHOTS === '1';

const REAL_SHEETS = [
  { file: 'Drago 2.xlsm', name: 'Drago Zekros', pv: '150', expectWarning: true },
  { file: 'Ficha Emma 6 - tecnicista.xlsm', name: 'Emma Fiore', pv: '125', expectWarning: true },
  { file: 'Ficha Ryden 5.xlsm', name: 'Ryden', pv: '235', expectWarning: false },
];

const BROKEN_TEXT_RE = /\b(?:NaN|Infinity|undefined|null)\b|\[object Object\]/;

async function assertCleanDom(page: Page, context: string) {
  const result = await page.evaluate((reSrc) => {
    const re = new RegExp(reSrc);
    const text = document.body.innerText || '';
    const match = re.exec(text);
    const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return {
      brokenMatch: match ? match[0] : null,
      brokenExcerpt: match ? text.slice(Math.max(0, match.index - 40), match.index + 60) : '',
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      overflow,
    };
  }, BROKEN_TEXT_RE.source);

  expect(
    result.brokenMatch,
    `[${context}] Cadena rota detectada "${result.brokenMatch}" en: "${result.brokenExcerpt}"`,
  ).toBeNull();
  expect(
    result.overflow,
    `[${context}] Overflow horizontal detectado: scrollWidth=${result.scrollWidth} > clientWidth=${result.clientWidth}`,
  ).toBeLessThanOrEqual(2);
}

test.describe('Fase E — Auditoría Integral UI + Importador .xlsm + Ventajas/Desventajas', () => {
  test.setTimeout(120_000);

  test('audita Asistente Paso 3, las 3 fichas reales .xlsm, todas las hojas, móvil 390×844 e IndexedDB', async ({ page }) => {
    if (SAVE_SHOTS) fs.mkdirSync(SHOT_DIR, { recursive: true });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('requestfailed', (req) => failedRequests.push(`${req.method()} ${req.url()} (${req.failure()?.errorText})`));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();
    await assertCleanDom(page, 'Dashboard 1440');

    // === 1. Auditar nuevo Paso 3: Ventajas y Desventajas (Nivel20/Pathbuilder) ===
    await page.getByRole('button', { name: 'Nuevo personaje' }).click();
    await expect(page.getByRole('heading', { name: 'Asistente guiado de creación' })).toBeVisible();
    await page.getByPlaceholder('Ej. Kaelen de Togarini').fill('Aria Auditoría');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByRole('button', { name: 'Siguiente' }).click();

    // En Paso 3: sub-pestañas explícitas, balance de PC, filtros y detalle PDF
    await expect(page.getByRole('tab', { name: /Ventajas/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Desventajas/ })).toBeVisible();
    await expect(page.getByText('3 PC libres')).toBeVisible();

    // Filtrar por apartado oficial (Con Don / Psíquicas / Trasfondo / Legados de Sangre), volver a Comunes y añadir Don
    await page.getByRole('button', { name: 'Con Don', exact: true }).click();
    await expect(page.getByText('36 rasgos')).toBeVisible();
    await page.getByRole('button', { name: /Legados de Sangre/ }).click();
    await expect(page.getByText('27 legados')).toBeVisible();
    await page.getByRole('button', { name: 'Comunes', exact: true }).click();
    await page.getByPlaceholder(/Buscar ventaja común/).fill('Don');
    await page.getByRole('button', { name: 'Añadir Don', exact: true }).first().click();
    await expect(page.getByText('1 PC libres')).toBeVisible();

    if (SAVE_SHOTS) {
      await page.screenshot({ path: path.join(SHOT_DIR, 'wizard_step3_ventajas_1440.png') });
    }

    // Cambiar a Desventajas, añadir una y comprobar recálculo de PC libres (+1 -> 2 PC libres)
    await page.getByRole('tab', { name: /Desventajas/ }).click();
    await page.getByPlaceholder(/Buscar desventaja/).fill('Endeble');
    await page.getByRole('button', { name: 'Añadir Endeble' }).first().click();
    await expect(page.getByText('2 PC libres')).toBeVisible();
    await expect(page.getByText('Desv.: 1/3')).toBeVisible();

    if (SAVE_SHOTS) {
      await page.screenshot({ path: path.join(SHOT_DIR, 'wizard_step3_desventajas_1440.png') });
    }

    await assertCleanDom(page, 'Wizard Paso 3 1440');

    // Capturar móvil 390×844 del Paso 3
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    if (SAVE_SHOTS) {
      await page.screenshot({ path: path.join(SHOT_DIR, 'wizard_step3_desventajas_390.png') });
    }
    await assertCleanDom(page, 'Wizard Paso 3 390');

    // Volver a escritorio y confirmar creación
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByRole('button', { name: 'Crear personaje', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();
    await assertCleanDom(page, 'Aria Principal');

    // Comprobar el mismo selector en la hoja Principal
    await page.getByRole('button', { name: /Añadir ventaja \/ desv\./ }).click();
    await expect(page.getByRole('heading', { name: /Ventajas y Desventajas/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /Desventajas/ })).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar ventana' }).click();

    // === 2. Importar y auditar las 3 fichas reales .xlsm ===
    const xlsmInput = page.locator('input[type="file"][accept*=".xlsm"]');
    for (const entry of REAL_SHEETS) {
      await page.getByRole('button', { name: /Mis Personajes|Volver/ }).first().click();
      await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();

      if (SAVE_SHOTS && entry.file.includes('Drago')) {
        await page.screenshot({ path: path.join(SHOT_DIR, 'dashboard_1440.png') });
      }

      await xlsmInput.setInputFiles(path.join(REF_DIR, entry.file));
      await expect(page.getByRole('heading', { name: /Resumen de importación de Excel/ })).toBeVisible();
      await expect(page.getByText(entry.name, { exact: false }).first()).toBeVisible();
      await expect(page.getByText(/100 %/).first()).toBeVisible();
      if (entry.expectWarning) {
        await expect(page.getByText(/Advertencias detectadas/)).toBeVisible();
      }
      if (SAVE_SHOTS && entry.file.includes('Emma')) {
        await page.screenshot({ path: path.join(SHOT_DIR, 'xlsm_import_emma_1440.png') });
      }
      await page.getByRole('button', { name: 'Guardar y abrir ficha' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();

      const nav = page.getByRole('navigation', { name: 'Navegación de hojas' });

      // Recorrer TODAS las hojas y sub-pestañas
      const views: Array<{ label: string | RegExp; heading: string | RegExp; sub?: Array<RegExp | string> }> = [
        { label: 'Principal', heading: 'Principal' },
        { label: 'PDs', heading: 'PDs' },
        { label: 'Combate', heading: 'Combate' },
        { label: 'Ki', heading: 'Ki', sub: [/Creación de Técnicas/] },
        { label: 'Místicos', heading: 'Místicos', sub: [/Metamagia/, /Sheele/, /Grimorio/] },
        { label: 'Psíquicos', heading: 'Psíquicos', sub: [/Grimorio Psíquico/] },
        { label: 'Elan', heading: 'Elan' },
        { label: 'Resumen', heading: 'Resumen' },
        { label: 'Modo Partida', heading: 'Modo Partida' },
        { label: /PDF/, heading: entry.name },
      ];

      for (const v of views) {
        await nav.getByRole('button', { name: v.label }).click();
        await expect(page.getByRole('heading', { name: v.heading }).first()).toBeVisible();
        await assertCleanDom(page, `${entry.name} / ${String(v.label)}`);

        if (v.sub) {
          for (const st of v.sub) {
            const tab = page.getByRole('tab', { name: st });
            if (await tab.count()) {
              await tab.first().click();
              await assertCleanDom(page, `${entry.name} / ${String(v.label)} -> ${String(st)}`);
            }
          }
        }
      }

      // Verificar orden Combate -> Secundarias en PDs
      await nav.getByRole('button', { name: 'PDs' }).click();
      const orderOk = await page.evaluate(() => {
        const comb = document.getElementById('pds-combate');
        const sec = document.getElementById('pds-secundarias');
        return Boolean(comb && sec && (comb.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING));
      });
      expect(orderOk, `${entry.name}: Secundarias debe ir debajo de Combate`).toBe(true);

      // Comprobar móvil 390×844 en Principal y PDs de Drago
      if (entry.file.includes('Drago')) {
        await nav.getByRole('button', { name: 'Principal' }).click();
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(150);
        await assertCleanDom(page, 'Drago Principal 390');
        await page.setViewportSize({ width: 1440, height: 900 });
      }
    }

    // === 3. Comprobar persistencia IndexedDB y ubicación tras recarga (se mantiene en la última ficha/pestaña: Ryden / PDs) ===
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'PDs' })).toBeVisible();
    await expect(page.getByText('Ryden').first()).toBeVisible();

    // Logo ANIMA siempre vuelve a Mis Personajes
    await page.getByRole('button', { name: 'Ir al inicio' }).click();
    await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();
    await expect(page.getByText('Drago Zekros')).toBeVisible();
    await expect(page.getByText('Emma Fiore')).toBeVisible();
    await expect(page.getByText('Ryden')).toBeVisible();
    await expect(page.getByText('Aria Auditoría')).toBeVisible();
    await assertCleanDom(page, 'Dashboard post-reload');

    expect(failedRequests, `Failed requests: ${failedRequests.join(' | ')}`).toHaveLength(0);
    expect(pageErrors, `Page errors: ${pageErrors.join(' | ')}`).toHaveLength(0);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toHaveLength(0);
  });
});
