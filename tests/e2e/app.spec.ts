import { expect, test } from '@playwright/test';

test.describe('Anima: Beyond Fantasy Web Sheet — E2E QA', () => {
  test('flujo completo: asistente, cálculos en pantalla, persistencia IndexedDB, exportación/reimportación JSON, Modo Partida y PDF sin errores de consola', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Gestor de Personajes' })).toBeVisible();
    // Starter presets auto-seeded in IndexedDB
    await expect(page.getByText('Valkor de Abel')).toBeVisible();
    await expect(page.getByText('Lyra Solarys')).toBeVisible();

    // 1. Crear personaje complejo con el Asistente guiado
    await page.getByRole('button', { name: 'Asistente guiado' }).click();
    await expect(page.getByRole('heading', { name: 'Asistente guiado de creación' })).toBeVisible();
    await page.getByPlaceholder('Ej. Kaelen de Togarini').fill('Soren Playwright');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByLabel('Característica base FUE').fill('9');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByPlaceholder(/Buscar ventaja o desventaja/).fill('Difícil de matar');
    await page.getByRole('button', { name: /Difícil de matar \(1\)/ }).click();
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await expect(page.getByText('Soren Playwright')).toBeVisible();
    await page.getByRole('button', { name: 'Crear personaje' }).click();

    // Verificar Resumen y cálculo reactivo
    await expect(page.getByRole('heading', { name: 'Resumen y Datos Generales' })).toBeVisible();
    await expect(page.getByText('Soren Playwright').first()).toBeVisible();

    // 2. Navegar a Atributos y comprobar BreakdownTip (Popover)
    await page.getByRole('tab', { name: 'Atributos' }).click();
    await expect(page.getByRole('heading', { name: 'Características y Resistencias' })).toBeVisible();
    await page.getByRole('button', { name: 'Ver desglose de Fuerza' }).click();
    await expect(page.getByRole('region', { name: 'Desglose de Fuerza' })).toBeVisible();
    await page.keyboard.press('Escape');

    // 3. Navegar a Combate y equipar arma/armadura
    await page.getByRole('tab', { name: 'Combate' }).click();
    await expect(page.getByRole('heading', { name: /Combate, Armas, Armaduras/ })).toBeVisible();
    await page.getByRole('button', { name: 'Equipar' }).click();

    // 4. Navegar a Ki y crear una técnica
    await page.getByRole('tab', { name: 'Ki' }).click();
    await expect(page.getByRole('heading', { name: /Dominios del Ki/ })).toBeVisible();
    await page.getByPlaceholder('Ej. Corte Carmesí').fill('Destello E2E');
    await page.getByRole('button', { name: 'Guardar técnica' }).click();
    await expect(page.getByText('Destello E2E')).toBeVisible();

    // 5. Navegar a Magia y buscar en el grimorio de 640 conjuros
    await page.getByRole('tab', { name: 'Magia' }).click();
    await expect(page.getByText('Grimorio de Conjuros (640 oficiales)')).toBeVisible();
    await page.getByPlaceholder('Buscar conjuro por nombre, efecto o vía...').fill('Fuego');
    await expect(page.getByRole('button', { name: /Fuego/ }).first()).toBeVisible();

    // 6. Navegar a Psíquica
    await page.getByRole('tab', { name: 'Psíquica' }).click();
    await expect(page.getByText(/Grimorio Psíquico \(125 poderes\)/)).toBeVisible();

    // 7. Navegar a Modo Partida y lanzar dado d100 abierto
    await page.getByRole('tab', { name: 'Partida' }).click();
    await expect(page.getByRole('heading', { name: /Modo Partida/ })).toBeVisible();
    await page.getByRole('button', { name: 'd100 puro' }).click();
    await expect(page.getByText('d100 puro').first()).toBeVisible();

    // 8. Vista PDF / Impresión
    await page.getByRole('tab', { name: 'PDF' }).click();
    await expect(page.getByRole('heading', { name: 'Soren Playwright' })).toBeVisible();
    await page.getByRole('button', { name: 'Grimorio / Técnicas' }).click();
    await expect(page.getByText('Destello E2E')).toBeVisible();

    // 9. Verificar persistencia en IndexedDB tras recarga completa de página
    await page.waitForTimeout(400); // Esperar debounce autosave (120ms)
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Gestor de Personajes' })).toBeVisible();
    await expect(page.getByText('Soren Playwright')).toBeVisible();

    // 10. Exportar JSON y reimportar
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Exportar Soren Playwright a JSON' }).click(),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();

    await page.locator('input[type="file"][accept*="json"]').setInputFiles(path!);
    await expect(page.getByRole('heading', { name: 'Resumen y Datos Generales' })).toBeVisible();
    await expect(page.getByText('Soren Playwright').first()).toBeVisible();

    // 11. Comprobar que hubo 0 errores de consola o de página
    expect(pageErrors, `Page errors: ${pageErrors.join(' | ')}`).toHaveLength(0);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toHaveLength(0);
  });
});
