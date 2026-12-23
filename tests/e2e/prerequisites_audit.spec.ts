import { expect, test } from '@playwright/test';

const BROKEN_TEXT_RE = /\b(NaN|Infinity|undefined|\[object Object\])\b/;

async function assertCleanPage(page: import('@playwright/test').Page) {
  const body = (await page.locator('body').innerText()).trim();
  expect(body).not.toMatch(BROKEN_TEXT_RE);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  );
  expect(overflow).toBe(false);
}

async function navClick(page: import('@playwright/test').Page, name: string) {
  await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name }).click();
}

test('auditoría E2E de prerrequisitos, bloqueo/desbloqueo dinámico y panel de validación', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Mis Personajes/i })).toBeVisible();

  // Crear ficha limpia Guerrero Nv 1
  await page.getByRole('button', { name: /Ficha en blanco/i }).click();
  await expect(page.getByRole('heading', { name: 'Principal', level: 1 })).toBeVisible();
  await assertCleanPage(page);

  // 1. Verificar badge de validación en cabecera y drawer de Regla de DJ
  const valBadge = page.getByTestId('validation-header-badge');
  await expect(valBadge).toBeVisible();
  await valBadge.click();
  await expect(page.getByText(/Regla de Director de Juego/i)).toBeVisible();
  await expect(page.getByRole('switch', { name: /Permitir omitir requisitos/i })).not.toBeChecked();
  await page.getByRole('button', { name: 'Listo' }).click();

  // 2. Ir a Ki: comprobar que "Control del Ki" está bloqueado sin "Uso del Ki"
  await navClick(page, 'Ki');
  await expect(page.getByRole('heading', { name: 'Ki', level: 1 })).toBeVisible();
  await assertCleanPage(page);
  await page.getByRole('button', { name: /Añadir \/ gestionar/i }).click();
  const kiModal = page.getByRole('dialog');
  await expect(kiModal).toBeVisible();
  await kiModal.getByRole('button', { name: /Control del Ki/i }).first().click();
  await expect(kiModal.getByRole('button', { name: /Añadir a la ficha/i })).toBeDisabled();
  await expect(kiModal.getByText(/Requiere: Uso del Ki/i).first()).toBeVisible();
  await kiModal.getByRole('button', { name: 'Cerrar selector' }).click();

  // 3. Ir a Místicos sin Don: comprobar alerta y bloqueo en Metamagia
  await navClick(page, 'Místicos');
  await expect(page.getByText(/Sin Don:/i)).toBeVisible();
  await page.getByRole('tab', { name: /Metamagia/i }).click();
  await assertCleanPage(page);
  const dobleDanoBtn = page.locator('button[data-meta-id="33_6"]');
  await expect(dobleDanoBtn).toBeDisabled();

  // 4. Ir a Psíquicos sin Acceso psíquico: comprobar alerta y bloqueo de disciplinas
  await navClick(page, 'Psíquicos');
  await expect(page.getByText(/Sin Acceso psíquico/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Telepatía' })).toBeDisabled();
  await assertCleanPage(page);

  // 5. Ir a Combate: comprobar filtro Solo disponibles y bloqueo de Mushin (Base)
  await navClick(page, 'Combate');
  await assertCleanPage(page);
  await page.getByRole('button', { name: /\+ Arte marcial/i }).click();
  const amModal = page.getByRole('dialog');
  await amModal.getByRole('searchbox').fill('Mushin');
  await amModal.getByRole('button', { name: /Mushin \(Base\)/i }).first().click();
  await expect(amModal.getByRole('button', { name: /Añadir a la ficha/i })).toBeDisabled();
  await amModal.getByRole('button', { name: 'Solo disponibles' }).click();
  await expect(amModal.getByText(/Sin resultados/i)).toBeVisible();
  await amModal.getByRole('button', { name: 'Cerrar selector' }).click();

  // 6. Ir a Principal y añadir "Don" -> verificar que se desbloquea el nodo inicial de Metamagia (10_9)
  await navClick(page, 'Principal');
  await page.getByRole('button', { name: /Añadir ventaja \/ desv\./i }).click();
  const advModal = page.getByRole('dialog');
  await advModal.getByRole('searchbox').fill('Don');
  await advModal.getByRole('button', { name: /^Añadir Don$/i }).first().click();
  await advModal.getByRole('button', { name: /Cerrar/i }).first().click();

  // En Místicos ya NO debe salir la alerta "Sin Don:"
  await navClick(page, 'Místicos');
  await expect(page.getByText(/Sin Don:/i)).toHaveCount(0);

  // Dar Nivel de Magia suficiente en PDs para desbloquear un nodo inicial de Metamagia
  await navClick(page, 'PDs');
  await assertCleanPage(page);
  await page.getByRole('button', { name: /Sobrenatural \/ Magia/i }).first().click().catch(() => {});
  await page.getByLabel(/Nivel de Magia PD categoría 1/i).fill('50');

  await navClick(page, 'Místicos');
  await page.getByRole('tab', { name: /Metamagia/i }).click();
  // Nodo inicial 10_9 desbloqueado, nodo central 33_6 sigue bloqueado
  await expect(page.locator('button[data-meta-id="10_9"]')).toBeEnabled();
  await expect(page.locator('button[data-meta-id="33_6"]')).toBeDisabled();

  // 7. Verificar cero errores de consola y cero pageerror
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
