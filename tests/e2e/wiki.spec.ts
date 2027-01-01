import { expect, test } from '@playwright/test';

async function checkNoHorizontalOverflow(page: import('@playwright/test').Page, label: string) {
  const dims = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
  }));
  expect(dims.scrollW, `Desbordamiento horizontal en ${label}: ${dims.scrollW} > ${dims.innerW}`).toBeLessThanOrEqual(
    dims.innerW + 2,
  );
}

test.describe('Wiki enciclopédica v2 y buscador Modo Partida', () => {
  test('Ctrl+K (alias, erratas, preview, badges, pin + Enter), navegación enciclopédica y Catálogos sin seres_lore', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const bestiaryLoreRequests: string[] = [];

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));
    page.on('request', (req) => {
      if (req.url().includes('data-bestiary-lore')) {
        bestiaryLoreRequests.push(req.url());
      }
    });

    await page.setViewportSize({ width: 1366, height: 860 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Ficha en blanco' }).waitFor();

    // 1. Abrir Ctrl+K desde fuera de la Wiki (Dashboard)
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: /Buscador Modo Partida/i });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole('searchbox', { name: 'Buscar en la Wiki y catálogos' });

    // Alias TA, ACT, CM + quickTable en vista previa
    for (const [abbr, expectedText] of [
      ['TA', /Daño y Armadura|Tipo de Armadura/i],
      ['ACT', /Acumulación de Zeón|Lanzamiento|Fundamentos de la Magia/i],
      ['CM', /Conocimiento Marcial|Técnicas de Dominio|Artes Marciales/i],
    ] as const) {
      await input.fill(abbr);
      await expect(dialog.getByText(/Alias expandidos:/i)).toBeVisible();
      await expect(dialog.getByText(expectedText).first()).toBeVisible({ timeout: 10000 });
    }

    // Erratas tipográficas (top 3 en resultados)
    await input.fill('tencica');
    await expect(dialog.getByRole('option', { name: /Técnicas de/i }).first()).toBeVisible({ timeout: 10000 });
    await input.fill('gnossis');
    await expect(dialog.getByRole('heading', { level: 3, name: /Gnosis y Natura/i })).toBeVisible({ timeout: 10000 });

    // Personaje fan-made (Sylvia -> badge Ficha (Fan)), nación (Abel) y organización (Wissenschaft)
    await input.fill('Sylvia');
    await expect(dialog.getByText('Sylvia Ul Del Sylvanus').first()).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByText('Ficha (Fan)').first()).toBeVisible();

    await input.fill('Romeo Exxet');
    await expect(dialog.getByRole('heading', { level: 3, name: 'Romeo Exxet' })).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByText('Ficha', { exact: true }).first()).toBeVisible();

    await input.fill('Abel');
    await expect(dialog.getByText(/Imperio de Abel/i).first()).toBeVisible({ timeout: 10000 });

    await input.fill('Wissenschaft');
    await expect(dialog.getByText(/Wissenschaft/i).first()).toBeVisible({ timeout: 10000 });

    // Presa: flechas ↑/↓, vista previa con acciones arriba, TL;DR, quickTable, badge Aclaración del Autor, fijar y Enter
    await input.fill('Presa');
    await expect(dialog.getByRole('heading', { level: 3, name: 'Presa' })).toBeVisible({ timeout: 10000 });
    const openBtn = dialog.getByRole('button', { name: 'Abrir artículo' });
    const pinBtn = dialog.getByRole('button', { name: 'Fijar en barra de partida' });
    const enPartidaLabel = dialog.getByText('En partida', { exact: true });
    await expect(openBtn).toBeVisible();
    await expect(pinBtn).toBeVisible();
    await expect(enPartidaLabel).toBeVisible();
    const openBox = await openBtn.boundingBox();
    const tldrBox = await enPartidaLabel.boundingBox();
    expect(openBox!.y, 'Abrir artículo debe aparecer arriba del resumen En partida').toBeLessThan(tldrBox!.y);
    await expect(dialog.getByText('Parálisis menor').first()).toBeVisible();
    await expect(dialog.getByTestId('search-preview-pane').getByText('FAQ Autor')).toBeVisible();

    await page.keyboard.press('ArrowDown');
    await expect(dialog.getByRole('heading', { level: 3 })).not.toHaveText('Presa');
    await page.keyboard.press('ArrowUp');
    await expect(dialog.getByRole('heading', { level: 3, name: 'Presa' })).toBeVisible();

    await pinBtn.click();
    await expect(dialog.getByRole('button', { name: 'Desfijar' })).toBeVisible();

    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();

    // Fuera de la pestaña Wiki, Ctrl+K abre el artículo en WikiQuickViewDrawer (INT1);
    // desde allí se pulsa "Abrir en Wiki completa" para verificar WikiView completo con Infobox.
    const quickDrawer = page.locator('[data-slot="wiki-quickview-drawer"]');
    await expect(quickDrawer).toBeVisible({ timeout: 5000 });
    await expect(quickDrawer.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible();
    await quickDrawer.getByRole('button', { name: /Abrir en Wiki completa/i }).click();
    await expect(quickDrawer).toBeHidden();

    // 2. WikiView sobre artículo Presa: Infobox, Aclaración del Autor, :::catalog, WikiLinkPopover, backlinks y pestañas
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible();
    await expect(page.getByLabel('Resumen en partida')).toBeVisible();
    await expect(page.locator('aside[aria-label^="Aclaración del autor:"]').first()).toBeVisible();
    await expect(page.getByText('Estado Presa').first()).toBeVisible();
    await expect(page.getByText('Grados de Parálisis').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Qué enlaza aquí \(\d+\)/ })).toBeVisible();
    // Infobox lateral
    await expect(page.getByText('Maniobra de combate').first()).toBeVisible();

    // Hover preview en [[wikilink]]
    const linkBtn = page.locator('article').getByRole('button', { name: 'Maniobras de Combate' }).first();
    await linkBtn.hover();
    await expect(page.getByRole('button', { name: 'Abrir artículo →' })).toBeVisible({ timeout: 5000 });

    // Abrir segundo artículo para comprobar pestañas múltiples
    await page.getByRole('button', { name: 'Abrir artículo →' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Maniobras de Combate' })).toBeVisible();
    const openTabs = page.getByRole('tablist', { name: 'Artículos abiertos' });
    await expect(openTabs.getByRole('tab', { name: 'Presa' })).toBeVisible();
    await expect(openTabs.getByRole('tab', { name: 'Maniobras de Combate' })).toBeVisible();

    // 3. Portada/Índice: ámbitos, FAQ Autor, Personajes A-Z, paginación y Con ficha
    await openTabs.getByRole('tab', { name: 'Índice' }).click();
    await expect(page.getByRole('button', { name: /^Reglas\s*\d+/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Lore\s*\d+/ })).toBeVisible();
    const catalogosTab = page.getByRole('button', { name: /^Catálogos\s*\d+/ });
    await expect(catalogosTab).toBeVisible();
    const catalogosText = (await catalogosTab.innerText()).replace(/\s+/g, ' ');
    expect(catalogosText).not.toMatch(/\b0$/);

    // Reglas -> solo subcategorías de Reglas + FAQ Autor acotado al ámbito Reglas
    await page.getByRole('button', { name: /^Reglas\s*\d+/ }).click();
    await expect(page.getByRole('button', { name: /^Combate\s*\d+/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Sistema\s*\d+/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Lugares\s*\d+/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Personajes\s*\d+/ })).toHaveCount(0);
    const faqPill = page.getByRole('button', { name: /^FAQ Autor\s*\d+/ });
    await expect(faqPill).toBeVisible();
    const faqMatch = (await faqPill.innerText()).match(/(\d+)/);
    const reglasFaqCount = Number(faqMatch?.[1] ?? 0);
    expect(reglasFaqCount).toBeGreaterThanOrEqual(65);
    expect(reglasFaqCount).toBeLessThan(151);
    await faqPill.click();
    await expect(page.getByText(/FAQ Autor/i).first()).toBeVisible();

    // Lore -> solo subcategorías de Lore + FAQ Autor acotado al ámbito Lore
    await page.getByRole('button', { name: /^Lore\s*\d+/ }).click();
    await expect(page.getByRole('button', { name: /^Lugares\s*\d+/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Combate\s*\d+/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Sistema\s*\d+/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Dirección\s*\d+/ })).toHaveCount(0);
    const loreFaqPill = page.getByRole('button', { name: /^FAQ Autor\s*\d+/ });
    const loreFaqCount = Number(((await loreFaqPill.innerText()).match(/(\d+)/))?.[1] ?? 0);
    expect(loreFaqCount).toBeGreaterThan(0);
    expect(loreFaqCount).toBeLessThan(reglasFaqCount);
    await page.getByRole('button', { name: /^Personajes\s*\d+/ }).click();
    await expect(page.getByText(/Mostrando 1–48 de \d+ artículos/)).toBeVisible();
    await page.getByRole('button', { name: 'Siguiente', exact: true }).click();
    await expect(page.getByText(/Mostrando 49–\d+ de \d+ artículos/)).toBeVisible();
    await page.getByRole('button', { name: 'Anterior', exact: true }).click();

    await page.getByRole('button', { name: 'S', exact: true }).click();
    await expect(page.getByRole('button', { name: /Sylvia Ul Del Sylvanus/i })).toBeVisible();
    await page.getByRole('button', { name: 'Todas', exact: true }).last().click();

    await page.getByRole('button', { name: 'Con ficha' }).click();
    const readFilteredCount = async () => {
      const footer = page.getByText(/Mostrando 1–\d+ de (\d+) artículos/);
      if (await footer.count()) {
        const text = (await footer.textContent()) ?? '';
        return Number(text.match(/de (\d+) artículos/)?.[1] ?? 0);
      }
      return page.locator('button.anima-plate').count();
    };
    const countAll = await readFilteredCount();
    await expect(page.getByRole('button', { name: 'Incl. Fan-Made' })).toBeVisible();
    await page.getByRole('button', { name: 'Incl. Fan-Made' }).click();
    await expect(page.getByRole('button', { name: 'Solo oficiales' })).toBeVisible();
    const countOfficial = await readFilteredCount();
    expect(countAll).toBeGreaterThan(countOfficial);
    expect(countOfficial).toBeGreaterThanOrEqual(40);

    // 4. Catálogos vivos sin arrastrar data-bestiary-lore (seres_lore.json)
    await catalogosTab.click();
    await expect(page.getByRole('button', { name: /Conjuros/i }).first()).toBeVisible();
    await page.getByRole('button', { name: /Ars Magnus/i }).first().click();
    await expect(page.getByText(/Ars Magnus menores/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Bestiario \(Índice\)/i }).first().click();
    await expect(page.getByRole('button', { name: 'Abrir Bestiario completo' })).toBeVisible();
    expect(bestiaryLoreRequests).toEqual([]);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Anexos de Combate: oficial (Romeo Exxet), Bestiario en vivo (Nascal) y fan-made Opción A (Sylvia)', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.setViewportSize({ width: 1366, height: 900 });

    // Oficial (JSON statblock)
    await page.goto('/?view=wiki&article=romeo-exxet');
    await expect(page.getByRole('heading', { level: 1, name: 'Romeo Exxet' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: 'Anexo: Ficha de Combate' }).click();
    await expect(page.getByText('Anexo · Ficha')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Abrir como ficha/i })).toBeVisible();

    // Enlazada en vivo al Bestiario (sin duplicar stats)
    await page.goto('/?view=wiki&article=nascal');
    await expect(page.getByRole('heading', { level: 1, name: /Nascal/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('tab', { name: 'Anexo: Ficha de Combate' }).click();
    await expect(page.getByText(/Enlazada en vivo desde Bestiario oficial/i)).toBeVisible({ timeout: 10000 });

    // Fan-made Opción A (Sylvia): lore canon oficial + banner obligatorio encima del anexo
    await page.goto('/?view=wiki&article=sylvia-ul-del-sylvanus');
    await expect(page.getByRole('heading', { level: 1, name: 'Sylvia Ul Del Sylvanus' })).toBeVisible({
      timeout: 10000,
    });
    const lorePanel = page.getByRole('tabpanel', { name: 'Lore y perfil' });
    await expect(lorePanel).toContainText('POD');
    await expect(lorePanel).toContainText('15');
    await expect(lorePanel).toContainText('no utiliza arco ni flechas');
    await expect(lorePanel).not.toContainText('Kaithel Real');

    await page.getByRole('tab', { name: 'Anexo: Ficha de Combate' }).click();
    const banner = page.locator('aside[aria-label="Aviso de conversión fan-made"]');
    await expect(banner).toBeVisible({ timeout: 10000 });
    await expect(banner).toContainText('Conversión fan-made · no oficial');
    await expect(banner).toContainText('Compilación de los Foros');
    await expect(page.getByText('Anexo · Fan-Made')).toBeVisible();
    await expect(page.getByRole('button', { name: /Abrir como ficha/i })).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('persistencia de pines en ModoPartidaView, deep-link, responsive móvil (390x844) y modo claro/oscuro', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 820 });

    // 1. Fijar Presa desde deep-link
    await page.goto('/?view=wiki&article=presa');
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Fijar', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Fijado', exact: true })).toBeVisible();
    await expect(page.getByText(/Fijadas \(1\/5\)/)).toBeVisible();
    // Dar margen para que la transacción asíncrona de IndexedDB (Dexie) termine antes de recargar
    await page.waitForTimeout(300);

    // 2. Recargar página y comprobar persistencia de pines en ModoPartidaView
    await page.reload();
    await expect(page.getByText(/Fijadas \(1\/5\)/)).toBeVisible({ timeout: 10000 });

    await page.goto('/');
    await page.getByRole('button', { name: 'Ficha en blanco' }).click();
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Modo Partida' }).click();
    await expect(page.getByText('Estados alterados y penalizadores en vivo')).toBeVisible();

    const pinToggle = page.getByRole('button', { name: /Reglas fijadas \(1\/5\)/i });
    await expect(pinToggle).toBeVisible();
    // Si está colapsada, expandir
    if ((await pinToggle.getAttribute('aria-expanded')) === 'false') {
      await pinToggle.click();
    }
    await page.getByRole('button', { name: /^Presa\s+FAQ Autor/i }).click();
    const quickDialog = page.getByRole('dialog', { name: 'Presa' });
    await expect(quickDialog).toBeVisible({ timeout: 10000 });
    await expect(quickDialog.getByRole('button', { name: 'Abrir en Wiki' })).toBeVisible();
    // Modo Partida sigue activo detrás del diálogo
    await expect(page.getByText('Estados alterados y penalizadores en vivo')).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(quickDialog).toBeHidden();

    // 3. Deep-link + móvil (390x844) sin desbordamiento horizontal + temas claro/oscuro
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?view=wiki&article=presa');
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });
    await checkNoHorizontalOverflow(page, 'wiki-presa-390');

    // Cambiar a modo oscuro y luego claro comprobando cambio de color real
    const getBg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const themeBtn = page.getByRole('button', { name: /Cambiar tema/i });
    const bgBefore = await getBg();
    await themeBtn.click();
    await page.waitForTimeout(100);
    const bgStep1 = await getBg();
    await themeBtn.click();
    await page.waitForTimeout(100);
    const bgStep2 = await getBg();
    expect(new Set([bgBefore, bgStep1, bgStep2]).size).toBeGreaterThanOrEqual(2);

    // También comprobar anexo fan-made en móvil sin overflow horizontal
    await page.goto('/?view=wiki&article=sylvia-ul-del-sylvanus');
    await expect(page.getByRole('heading', { level: 1, name: 'Sylvia Ul Del Sylvanus' })).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole('tab', { name: 'Anexo: Ficha de Combate' }).click();
    await expect(page.locator('aside[aria-label="Aviso de conversión fan-made"]')).toBeVisible({ timeout: 10000 });
    await checkNoHorizontalOverflow(page, 'wiki-sylvia-anexo-390');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('breadcrumb, botón Atrás/Adelante, historial del navegador y seguridad en deep-link', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    // 1. Deep-link directo: breadcrumb completo y Atrás lleva al índice (no sale de la app)
    await page.setViewportSize({ width: 1280, height: 820 });
    await page.goto('/?view=wiki&article=presa');
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });
    const breadcrumb = page.getByRole('navigation', { name: 'Migas de pan' });
    await expect(breadcrumb).toBeVisible();
    await expect(breadcrumb.getByRole('link', { name: 'Inicio' })).toBeVisible();
    await expect(breadcrumb.getByRole('link', { name: 'Wiki' })).toBeVisible();
    await expect(breadcrumb.getByRole('link', { name: 'Reglas' })).toBeVisible();
    await expect(breadcrumb.getByRole('link', { name: 'Combate' })).toBeVisible();
    await expect(breadcrumb.getByRole('link', { name: 'Presa' })).toHaveAttribute('aria-current', 'page');

    await page.getByRole('button', { name: /Volver al índice de la Wiki/i }).click();
    await expect(page).toHaveURL(/view=wiki/);
    await expect(page).not.toHaveURL(/article=/);

    // 2. Navegar Presa -> Maniobras de Combate y probar Atrás / Adelante en app y navegador
    await page.getByRole('button', { name: /Reglas\s*\d+/ }).click();
    await page.getByRole('button', { name: /^Combate\s*\d+/ }).click();
    await expect(breadcrumb.getByRole('link', { name: 'Combate' })).toHaveAttribute('aria-current', 'page');
    await page.locator('button.anima-plate').filter({ has: page.getByRole('heading', { level: 2, name: 'Presa', exact: true }) }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });

    await page.locator('article').getByRole('button', { name: 'Maniobras de Combate' }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: 'Maniobras de Combate' })).toBeVisible({
      timeout: 10000,
    });
    await expect(breadcrumb.getByRole('link', { name: 'Maniobras de Combate' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    // Botón Atrás in-app -> Presa
    await page.getByRole('button', { name: /Volver a Presa/i }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });

    // Botón Adelante in-app -> Maniobras de Combate
    await page.getByRole('button', { name: /Ir adelante a Maniobras de Combate/i }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Maniobras de Combate' })).toBeVisible({
      timeout: 10000,
    });

    // Historial nativo del navegador (Back / Forward)
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1, name: 'Maniobras de Combate' })).toBeVisible({
      timeout: 10000,
    });

    // Clic en ancestro del breadcrumb (Combate) vuelve al índice filtrado
    await breadcrumb.getByRole('link', { name: 'Combate', exact: true }).click();
    await expect(breadcrumb.getByRole('link', { name: 'Combate', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('button', { name: /Presa/i }).first()).toBeVisible();

    // 3. Breadcrumb en ficha de personaje + volver con Atrás del navegador
    await breadcrumb.getByRole('link', { name: 'Inicio' }).click();
    await page.getByRole('button', { name: 'Ficha en blanco' }).click();
    const sheetCrumb = page.getByRole('navigation', { name: 'Migas de pan' });
    await expect(sheetCrumb).toBeVisible();
    await expect(sheetCrumb.getByRole('link', { name: 'Principal' })).toHaveAttribute('aria-current', 'page');
    await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Combate' }).click();
    await expect(sheetCrumb.getByRole('link', { name: 'Combate' })).toHaveAttribute('aria-current', 'page');
    await page.goBack();
    await expect(sheetCrumb.getByRole('link', { name: 'Principal' })).toHaveAttribute('aria-current', 'page');

    // 4. Sin desbordamiento horizontal en móvil 390x844 con breadcrumb + controles
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?view=wiki&article=maniobras-de-combate');
    await expect(page.getByRole('heading', { level: 1, name: 'Maniobras de Combate' })).toBeVisible({
      timeout: 10000,
    });
    await checkNoHorizontalOverflow(page, 'wiki-breadcrumb-390');

    // 5. Layout responsive de Ctrl+K: sin <select> nativo, chips con contador en móvil y 3 columnas con contadores en escritorio
    await page.keyboard.press('Control+k');
    const mobileDialog = page.getByRole('dialog', { name: /Buscador Modo Partida/i });
    await expect(mobileDialog).toBeVisible();
    await expect(mobileDialog.locator('select')).toHaveCount(0);
    await expect(mobileDialog.getByTestId('search-preview-pane')).toBeHidden();
    await expect(mobileDialog.getByTestId('search-sidebar')).toBeHidden();
    await expect(mobileDialog.getByRole('tab', { name: /Reglas\s*\d+/ })).toBeVisible();
    const mobileInput = mobileDialog.getByRole('searchbox', { name: 'Buscar en la Wiki y catálogos' });
    await mobileInput.fill('Presa');
    const presaRow = mobileDialog.getByRole('option', { name: /Presa\s+FAQ Autor/i }).first();
    await expect(presaRow).toBeVisible({ timeout: 10000 });
    await checkNoHorizontalOverflow(page, 'search-dialog-mobile-390');
    await presaRow.click();
    await expect(mobileDialog).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'Presa' })).toBeVisible({ timeout: 10000 });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.keyboard.press('Control+k');
    const deskDialog = page.getByRole('dialog', { name: /Buscador Modo Partida/i });
    await expect(deskDialog).toBeVisible();
    await expect(deskDialog.locator('select')).toHaveCount(0);
    const sidebar = deskDialog.getByTestId('search-sidebar');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole('button', { name: /Combate\s*\d+/ })).toBeVisible();
    await expect(deskDialog.getByRole('tab', { name: /Reglas\s*\d+/ })).toBeVisible();
    await expect(deskDialog.getByRole('tab', { name: /Lore\s*\d+/ })).toBeVisible();
    const deskInput = deskDialog.getByRole('searchbox', { name: 'Buscar en la Wiki y catálogos' });
    await deskInput.fill('Gnosis');
    const previewPane = deskDialog.getByTestId('search-preview-pane');
    const previewTitle = previewPane.getByRole('heading', { level: 3, name: /Gnosis y Natura/i });
    await expect(previewTitle).toBeVisible({ timeout: 10000 });
    const sidebarBox = await sidebar.boundingBox();
    const previewBox = await previewPane.boundingBox();
    const titleBox = await previewTitle.boundingBox();
    const listWidth = previewBox!.x - (sidebarBox!.x + sidebarBox!.width);
    expect(previewBox!.width, 'Preview debe ser más ancha que la lista en escritorio').toBeGreaterThan(listWidth);
    expect(titleBox!.y, 'Título de la preview no debe estar recortado arriba').toBeGreaterThanOrEqual(
      previewBox!.y,
    );
    await page.keyboard.press('Escape');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Preguntar a la Wiki exige sesión iniciada y nunca llama a /api/wiki-ask sin login', async ({
    page,
  }) => {
    const wikiAskRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/wiki-ask')) {
        wikiAskRequests.push(req.url());
      }
    });

    await page.setViewportSize({ width: 1280, height: 820 });
    await page.goto('/?view=wiki');
    await expect(page.getByRole('heading', { level: 1, name: 'Wiki Enciclopédica' })).toBeVisible({
      timeout: 10000,
    });

    const askBtn = page.getByRole('button', { name: /Preguntar a la Wiki/i });
    await expect(askBtn).toBeVisible();
    await askBtn.click();

    const askDialog = page.getByRole('dialog', { name: 'Preguntar a la Wiki' });
    await expect(askDialog).toBeVisible();
    await expect(
      askDialog.getByText('Inicia sesión para hacer preguntas a la IA de la Wiki'),
    ).toBeVisible();
    await expect(askDialog.locator('textarea')).toHaveCount(0);

    // El botón directo abre el flujo existente de inicio de sesión
    await askDialog.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(askDialog).toBeHidden();
    await expect(page.getByRole('dialog', { name: /Acceder al Grimorio/i })).toBeVisible();

    expect(wikiAskRequests).toEqual([]);
  });
});
