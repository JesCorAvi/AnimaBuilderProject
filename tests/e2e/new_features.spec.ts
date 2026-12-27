import { expect, test } from '@playwright/test';

const SCRATCH = 'C:/Users/jesus/.gemini/antigravity/brain/f6184e07-e58f-4ece-bc0a-89dcc2954823/scratch';

test('buscador global Ctrl+K, estados en Modo Partida, subida de nivel, tienda y bestiario propio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ficha en blanco' }).waitFor();

  // 1) Buscador global Ctrl+K
  await page.keyboard.press('Control+k');
  const searchDialog = page.getByRole('dialog', { name: 'Buscador global del compendio' });
  await expect(searchDialog).toBeVisible();
  await searchDialog.getByPlaceholder(/Busca conjuros/i).fill('Archiquimera');
  await expect(searchDialog.getByText('Archiquimera').first()).toBeVisible({ timeout: 10000 });
  await page.keyboard.press('Escape');
  await expect(searchDialog).toBeHidden();

  // 2) Crear ficha en blanco y probar subida de nivel con snapshot
  await page.getByRole('button', { name: 'Ficha en blanco' }).click();
  await page.getByRole('button', { name: 'Subir de nivel' }).click();
  const lvlDialog = page.getByRole('dialog', { name: 'Evolución del personaje' });
  await expect(lvlDialog).toBeVisible();
  await expect(lvlDialog.getByText('PDs totales')).toBeVisible();
  await lvlDialog.getByRole('button', { name: /Confirmar subida/i }).click();
  await expect(lvlDialog.getByRole('tab', { name: /Historial \(1\)/i })).toBeVisible();
  await page.keyboard.press('Escape');

  // 3) Modo Partida: estados alterados + limpiar al descansar
  await page.getByRole('button', { name: 'Modo Partida' }).click();
  await expect(page.getByText('Estados alterados y penalizadores en vivo')).toBeVisible();
  await page.getByRole('button', { name: 'Dolor', exact: true }).click();
  await page.getByRole('button', { name: 'Derribado', exact: true }).click();
  await expect(page.getByText(/HA -70/)).toBeVisible();
  await page.screenshot({ path: `${SCRATCH}/desktop_partida_estados.png`, fullPage: false });
  await page.getByRole('button', { name: /Descanso completo/i }).click();
  await expect(page.getByText(/HA -70/)).toHaveCount(0);

  // 4) Inventario y Tienda (Resumen -> Equipo y Monedas -> Tienda)
  await page.getByRole('navigation', { name: 'Navegación de hojas' }).getByRole('button', { name: 'Resumen' }).click();
  await page.getByRole('button', { name: /Equipo y Monedas/i }).or(page.getByRole('tab', { name: /Equipo y Monedas/i })).first().click();
  await page.getByRole('button', { name: '+1 MO' }).click();
  await expect(page.getByText('Total: 1 MO')).toBeVisible();
  await page.getByRole('tab', { name: /Tienda/i }).click();
  await page.getByPlaceholder(/Buscar armas, armaduras/i).fill('Cuerda');
  const buyBtn = page.getByRole('button', { name: 'Comprar' }).first();
  await expect(buyBtn).toBeEnabled({ timeout: 8000 });
  await buyBtn.click();
  await expect(page.getByText(/Comprado:/i)).toBeVisible();
  await expect(page.getByText('Total: 1 MO')).toHaveCount(0);
  await page.screenshot({ path: `${SCRATCH}/desktop_tienda.png`, fullPage: false });

  // 5) Bestiario propio + Constructor de seres
  await page.getByRole('button', { name: /Ir al inicio/i }).click();
  await page.getByRole('button', { name: 'Bestiario' }).click();
  await page.getByRole('button', { name: /Crear ser/i }).click();
  const builder = page.getByRole('dialog', { name: 'Constructor de Seres e Invocaciones' });
  await expect(builder).toBeVisible();
  await builder.getByRole('textbox').first().fill('Gólem de Pruebas');
  await builder.getByRole('button', { name: /Guardar en Bestiario propio/i }).click();
  await expect(builder.getByText(/guardado en tu Bestiario propio/i)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tab', { name: /Propios \(1\)/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Gólem de Pruebas' })).toBeVisible();
});

test('experiencia móvil profesional (390x844 y 360x800) sin desbordamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ficha en blanco' }).waitFor();

  const checkNoOverflow = async (label: string) => {
    const dims = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    expect(dims.scrollW, `overflow in ${label}`).toBeLessThanOrEqual(dims.clientW + 2);
  };

  await checkNoOverflow('dashboard-390');
  await expect(page.getByRole('navigation', { name: 'Navegación móvil' })).toBeVisible();
  await page.screenshot({ path: `${SCRATCH}/mobile_dashboard_390.png`, fullPage: false });

  // Bestiario móvil
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Bestiario' }).click();
  await expect(page.getByRole('heading', { name: 'Archiquimera' }).or(page.getByRole('heading').first())).toBeVisible({ timeout: 10000 });
  await checkNoOverflow('bestiario-390');
  await page.screenshot({ path: `${SCRATCH}/mobile_bestiario_390.png`, fullPage: false });

  // Ficha + Modo Partida móvil en 360x800
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Fichas' }).click();
  await page.getByRole('button', { name: 'Ficha en blanco' }).click();
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Partida' }).click();
  await expect(page.getByText('Estados alterados y penalizadores en vivo')).toBeVisible();
  await checkNoOverflow('partida-360');
  await page.screenshot({ path: `${SCRATCH}/mobile_partida_360.png`, fullPage: false });

  // Verificar manifiesto PWA y service worker presentes
  const manifestRes = await page.request.get('/manifest.json');
  expect(manifestRes.ok()).toBe(true);
  const manifest = await manifestRes.json();
  expect(manifest.display).toBe('standalone');
  const swRes = await page.request.get('/sw.js');
  expect(swRes.ok()).toBe(true);
});
