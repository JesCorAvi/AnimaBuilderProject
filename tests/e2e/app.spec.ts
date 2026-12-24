import { expect, test } from '@playwright/test';

test.describe('Anima: Beyond Fantasy Web Sheet — Rediseño Nivel20/Pathbuilder E2E', () => {
  test('flujo completo fiel al Excel: Mis Personajes, Principal, PDs (Combate + Secundarias debajo), Drawers, Pickers, Ki, Místicos, Psíquicos, Elan, Resumen, Partida, PDF e IndexedDB', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();
    await expect(page.getByText('Valkor de Abel')).toHaveCount(0);
    await expect(page.getByText('Lyra Solarys')).toHaveCount(0);

    // 1. Crear personaje desde Asistente guiado
    await page.getByRole('button', { name: 'Nuevo personaje' }).click();
    await expect(page.getByRole('heading', { name: 'Asistente guiado de creación' })).toBeVisible();
    await page.getByPlaceholder('Ej. Kaelen de Togarini').fill('Soren Rediseño');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByLabel('Característica base FUE').fill('9');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByPlaceholder(/Buscar ventaja/).fill('Difícil de matar');
    await page.getByRole('button', { name: 'Elegir →' }).first().click();
    await page.getByRole('button', { name: 'Añadir Difícil de matar (1)' }).click();
    await page.getByRole('tab', { name: /Desventajas/ }).click();
    // Endeble es incompatible con Difícil de matar (1) y debe estar bloqueada
    await page.getByPlaceholder(/Buscar desventaja/).fill('Endeble');
    await expect(page.getByRole('button', { name: 'Añadir Endeble' }).first()).toBeDisabled();
    // Elegimos una desventaja compatible (Miopía)
    await page.getByPlaceholder(/Buscar desventaja/).fill('Miopía');
    await page.getByRole('button', { name: 'Añadir Miopía' }).first().click();
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await page.getByRole('button', { name: 'Crear personaje', exact: true }).click();

    // 2. Principal (hoja unificada) + BreakdownTip + Drawer de edición de característica
    await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();
    await page.getByRole('button', { name: 'Ver desglose de Fuerza' }).click();
    await expect(page.getByRole('region', { name: 'Desglose de Fuerza' })).toBeVisible();
    await page.keyboard.press('Escape');

    // Abrir drawer de Fuerza y cerrar
    await page.getByRole('button', { name: 'Editar Fuerza (FUE)' }).click();
    await expect(page.getByRole('heading', { name: /Fuerza \(FUE\)/ })).toBeVisible();
    await page.getByRole('button', { name: 'Listo' }).click();

    // 3. PDs unificada: verificar que Secundarias aparece DIRECTAMENTE DEBAJO de Combate en el DOM
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'PDs' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'PDs' })).toBeVisible();
    const orderOk = await page.evaluate(() => {
      const comb = document.getElementById('pds-combate');
      const sec = document.getElementById('pds-secundarias');
      if (!comb || !sec) return false;
      return Boolean(comb.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(orderOk, 'Habilidades Secundarias debe aparecer debajo de Combate dentro de PDs').toBe(true);

    // Probar toggle Solo entrenadas
    await page.getByText('Solo entrenadas').click();
    await page.getByText('Solo entrenadas').click();

    // 4. Combate + CatalogPickerModal
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Combate' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Combate' })).toBeVisible();
    await page.getByRole('button', { name: 'Equipar' }).click();
    await expect(page.getByRole('heading', { name: /Equipar arma o escudo/ })).toBeVisible();
    await page.getByRole('button', { name: /Equipar arma/ }).click();

    // 5. Ki + Sub-pestaña Creación de Técnicas
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Ki' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Ki' })).toBeVisible();
    await page.getByRole('tab', { name: /Creación de Técnicas/ }).click();
    await page.getByPlaceholder('Ej. Corte Carmesí').fill('Destello E2E');
    await page.getByRole('button', { name: 'Guardar técnica' }).click();
    await expect(page.getByText('Destello E2E')).toBeVisible();

    // 6. Místicos + Sub-pestaña Grimorio (640)
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Místicos' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Místicos' })).toBeVisible();
    await page.getByRole('tab', { name: /Grimorio/ }).click();
    await page.getByPlaceholder(/Buscar entre los 640 conjuros/).fill('Fuego');
    await expect(page.getByRole('button', { name: /Fuego/ }).first()).toBeVisible();

    // 7. Psíquicos + Sub-pestaña Grimorio Psíquico (125)
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Psíquicos' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Psíquicos' })).toBeVisible();
    await page.getByRole('tab', { name: /Grimorio Psíquico/ }).click();
    await expect(page.getByPlaceholder(/Buscar entre los 125 poderes/)).toBeVisible();

    // 8. Elan y Resumen
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Elan' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Elan' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Resumen' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Resumen' })).toBeVisible();

    // 9. Modo Partida + d100 abierto
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Modo Partida' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Modo Partida' })).toBeVisible();
    await page.getByRole('button', { name: /Dado libre/ }).click();
    await expect(page.getByText('d100 puro')).toBeVisible();

    // 10. PDF / Impresión
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: /PDF/ }).click();
    await expect(page.getByRole('heading', { name: 'Soren Rediseño' })).toBeVisible();
    await page.getByRole('button', { name: 'Grimorio / Técnicas' }).click();
    await expect(page.getByText('Destello E2E')).toBeVisible();

    // 11. Persistencia IndexedDB y ubicación exacta tras recarga (se mantiene en PDF / Impresión)
    await page.waitForTimeout(400);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Soren Rediseño' })).toBeVisible();
    await page.getByRole('button', { name: 'Grimorio / Técnicas' }).click();
    await expect(page.getByText('Destello E2E')).toBeVisible();

    // Pulsar el logo ANIMA arriba a la izquierda lleva siempre al inicio
    await page.getByRole('button', { name: 'Ir al inicio' }).click();
    await expect(page.getByRole('heading', { name: 'Mis Personajes' })).toBeVisible();
    await expect(page.getByText('Soren Rediseño')).toBeVisible();

    // 12. Exportar JSON y reimportar
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Exportar Soren Rediseño a JSON' }).click(),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();
    await page.locator('input[type="file"][accept*="json"]').setInputFiles(path!);
    await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();
    await expect(page.getByText('Soren Rediseño').first()).toBeVisible();

    expect(pageErrors, `Page errors: ${pageErrors.join(' | ')}`).toHaveLength(0);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toHaveLength(0);
  });
});
