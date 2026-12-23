import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { unzipSync } from 'fflate';

const TEMPLATE_PATH = path.resolve(
  import.meta.dirname,
  '../../public/templates/Ficha_Anima_v8.7.0.xlsm',
);

test.describe('Exportación .xlsm desde la UI', () => {
  test('descarga un .xlsm válido con workbook.xml y vbaProject.bin intactos', async ({ page }) => {
    test.skip(!fs.existsSync(TEMPLATE_PATH), 'No existe plantilla local public/templates/Ficha_Anima_v8.7.0.xlsm');

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();

    // Crear ficha en blanco rápida
    await page.getByRole('button', { name: 'Ficha en blanco' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();

    // Disparar exportación .xlsm desde la cabecera
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Exportar .xlsm' }).click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/_v8\.7\.0\.xlsm$/);
    const dlPath = await download.path();
    expect(dlPath).toBeTruthy();

    const rawBytes = new Uint8Array(fs.readFileSync(dlPath!));
    const entries = unzipSync(rawBytes);
    expect(entries['xl/workbook.xml']).toBeDefined();
    expect(entries['xl/vbaProject.bin']).toBeDefined();
    expect(entries['xl/calcChain.xml']).toBeUndefined();

    // Verificar diálogo de confirmación editorial
    await expect(page.getByRole('heading', { name: 'Ficha exportada a Excel (.xlsm)' })).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click();

    expect(pageErrors).toHaveLength(0);
    expect(consoleErrors).toHaveLength(0);
  });
});
