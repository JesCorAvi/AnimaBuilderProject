import { expect, test } from '@playwright/test';

const BROKEN_TEXT_RE = /\b(NaN|Infinity|undefined|\[object Object\])\b/;

async function navClick(page: import('@playwright/test').Page, name: string) {
  await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name }).click();
}

test('árboles SVG interactivos (Ki, Némesis, Metamagia), Sheele y Elan poblados', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(e.message));

  await page.goto('/');
  await page.getByRole('button', { name: /Ficha en blanco/i }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();

  // 1. Verificar árbol SVG de Ki: nodo raíz -> clic -> inspector -> toggle lista -> desbloqueo
  await navClick(page, 'Ki');
  await expect(page.locator('[data-tree-node="ki:Uso del Ki"]')).toBeVisible();
  await page.locator('[data-tree-node="ki:Control del Ki"]').click();
  await expect(page.getByRole('heading', { level: 3, name: 'Control del Ki' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Añadir Control del Ki/i })).toBeDisabled();

  // Botón zoom y Ajustar
  await page.getByRole('button', { name: 'Acercar árbol' }).click();
  await page.getByRole('button', { name: 'Ajustar a pantalla' }).click();

  // Toggle Vista Lista
  await page.getByRole('button', { name: 'Lista', exact: true }).click();
  await expect(page.locator('[data-tree-node="ki:Uso del Ki"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Árbol', exact: true }).click();
  await expect(page.locator('[data-tree-node="ki:Uso del Ki"]')).toBeVisible();

  // Cambiar a árbol de Némesis (21 nodos incl. Inhumanidad / Zen)
  await page.getByRole('button', { name: /Uso del Némesis/i }).click();
  await expect(page.locator('[data-tree-node="nemesis:Uso del Némesis"]')).toBeVisible();
  await expect(page.locator('[data-tree-node="nemesis:Inhumanidad"]')).toBeVisible();
  await expect(page.locator('[data-tree-node="nemesis:Zen"]')).toBeVisible();

  // 2. Verificar árbol SVG de Metamagia (68 esferas + inspector + zoom/fit + búsqueda)
  await navClick(page, 'Místicos');
  await page.getByRole('tab', { name: /Metamagia/i }).click();
  await expect(page.locator('button[data-meta-id]')).toHaveCount(68);
  await expect(page.getByText('Arcana Shephirah — 68 esferas')).toBeVisible();
  await page.getByRole('button', { name: 'Ajustar a pantalla' }).click();
  await page.getByPlaceholder(/Buscar esfera/i).fill('Alta Magia');
  await page.getByPlaceholder(/Buscar esfera/i).press('Enter');
  await expect(page.getByRole('heading', { level: 3, name: 'Alta Magia' })).toBeVisible();

  // 3. Verificar Sheele poblada (3 columnas + poderes base elementales)
  await page.getByRole('tab', { name: /Sheele/i }).click();
  await page.locator('select').first().selectOption('Sí');
  await expect(page.getByText('Vitales, Movimiento y Potenciación')).toBeVisible();
  await expect(page.getByText(/Poderes Base \(Aire\)/i)).toBeVisible();
  await expect(page.getByText('Vuelo Místico 10')).toBeVisible();

  // 4. Verificar Elan poblado (modificadores <50/>50/Penalizadores sin filas vacías '0' + tabla inferior)
  await navClick(page, 'Elan');
  await page.getByRole('button', { name: 'Añadir deidad' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Mikael/i }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: /Añadir afinidad/i }).click();
  await expect(page.getByText('Elan < 50')).toBeVisible();
  await expect(page.getByText('Elan > 50')).toBeVisible();
  await expect(page.getByText('Penalizadores', { exact: true })).toBeVisible();
  await expect(page.getByText(/Poderes de Elan adquiridos/i)).toBeVisible();

  // 5. Verificar Técnicas de Ki oficiales (127 de Core y Dominus Exxet)
  await navClick(page, 'Ki');
  await page.getByRole('button', { name: /Elegir técnica oficial \(127\)/i }).click();
  const techModal = page.getByRole('dialog');
  await expect(techModal).toBeVisible();
  await techModal.getByRole('searchbox').fill('Feuer');
  await techModal.getByRole('button', { name: /Feuer/i }).first().click();
  await techModal.getByRole('button', { name: /Añadir técnica oficial/i }).click();
  await techModal.getByRole('button', { name: 'Cerrar selector' }).click();
  await expect(techModal).toBeHidden();
  await expect(page.locator('strong', { hasText: 'Feuer' }).first()).toBeVisible();
  await expect(page.getByText('Ignis (Core Exxet)', { exact: true }).first()).toBeVisible();
  // Verificar desglose por característica en la tarjeta de Feuer (FUE 3 Mant 1, POD 1, VOL 5 Mant 1)
  await expect(page.locator('[title="FUE: 3 Ki (Mant. 1)"]').first()).toBeVisible();
  await expect(page.locator('[title="POD: 1 Ki"]').first()).toBeVisible();
  await expect(page.locator('[title="VOL: 5 Ki (Mant. 1)"]').first()).toBeVisible();

  // 6. Verificar Habilidades Secundarias agrupadas en Principal y PDs
  await navClick(page, 'Principal');
  for (const grp of ['Atléticas', 'Sociales', 'Perceptivas', 'Intelectuales', 'Vigor', 'Subterfugio', 'Creativas']) {
    await expect(page.locator('th[scope="colgroup"]', { hasText: grp }).first()).toBeVisible();
  }
  await navClick(page, 'PDs');
  for (const grp of ['Atléticas', 'Sociales', 'Perceptivas', 'Intelectuales', 'Vigor', 'Subterfugio', 'Creativas', 'Extra']) {
    await expect(page.locator('th[scope="colgroup"]', { hasText: grp }).first()).toBeVisible();
  }

  // 7. Verificar Grimorio de hechizos reparado (640/640, Libre Acceso sin colisiones ID, Mant., Diario, Vías cerradas)
  await navClick(page, 'Místicos');
  await page.getByRole('tab', { name: /Grimorio/i }).click();
  await expect(page.getByText('640 / 640')).toBeVisible();
  await page.getByLabel('Filtrar por vía').selectOption('Libre acceso');
  await expect(page.getByText('120 / 640')).toBeVisible();
  await page.getByRole('button', { name: /Apertura/i }).first().click();
  await expect(page.getByRole('heading', { level: 3, name: 'Apertura' })).toBeVisible();
  await expect(page.getByText(/Vías cerradas:/i)).toBeVisible();
  await page.getByRole('button', { name: /Mover objetos/i }).first().click();
  await expect(page.getByRole('heading', { level: 3, name: 'Mover objetos' })).toBeVisible();
  // Verificar scroll real hasta nivel 100 (sin recorte CSS Grid)
  await page.getByLabel('Filtrar por vía').selectOption('Luz');
  await expect(page.getByText('40 / 640')).toBeVisible();
  const holocaustoBtn = page.getByRole('button', { name: /Holocausto de luz/i }).first();
  await holocaustoBtn.scrollIntoViewIfNeeded();
  await holocaustoBtn.click();
  await expect(page.getByRole('heading', { level: 3, name: 'Holocausto de luz' })).toBeVisible();
  await expect(page.getByText(/Nivel:?\s*100/)).toBeVisible();

  // Cero cadenas rotas y cero errores
  const body = await page.locator('body').innerText();
  expect(body).not.toMatch(BROKEN_TEXT_RE);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
