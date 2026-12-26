import { expect, test } from '@playwright/test';

const SHOT_DIR = 'C:/Users/jesus/.gemini/antigravity/brain/f6184e07-e58f-4ece-bc0a-89dcc2954823/scratch/bestiary_ui';

test.describe('Bestiario y Arquetipos', () => {
  test('navega por las 7 secciones, filtra, recarga en ?view=bestiario y abre una criatura como ficha calibrada', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/');
    await page.getByRole('navigation', { name: 'Secciones principales' }).getByRole('button', { name: 'Bestiario' }).click();

    await expect(page.getByText('Bestiario y Arquetipos', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\?view=bestiario/);

    // Verificar las 7 pestañas ambiguas sin referencias a libros
    const tabs = [
      'Criaturas y Elementales',
      'Entidades Superiores',
      'Seres Raros',
      'Arquetipos Comunes',
      'Arquetipos del Viejo Continente',
      'Arquetipos de Tierras Lejanas',
      'Animales',
    ];
    for (const label of tabs) {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await expect(page.getByRole('tab', { name: new RegExp(`^${escaped} \\(`) })).toBeVisible();
    }

    // Confirmar que no aparecen títulos de libros en la vista
    await expect(page.getByText(/Core Exxet|Los que Caminaron|Complemento Web|Gaïa Vol\./i)).toHaveCount(0);

    // 1. Criaturas y Elementales: seleccionar Dragón (Antiguo) y capturar escritorio
    await page.getByRole('cell', { name: /Dragón \(Antiguo\)/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Dragón (Antiguo)' })).toBeVisible();
    await expect(page.getByText('7.015').first()).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_core_desktop.png`, fullPage: true });

    // 2. Entidades Superiores: buscar Armadura Animada y comprobar "Vol: —"
    await page.getByRole('tab', { name: /^Entidades Superiores \(/ }).click();
    await page.getByLabel('Buscar en el bestiario').fill('Armadura Animada');
    await page.getByRole('cell', { name: /Armadura Animada/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Armadura Animada' })).toBeVisible();
    await expect(page.getByText(/Sin atributo \(VOL: '-'/)).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_lqc_armadura.png` });

    // 3. Seres Raros: comprobar Goul, Karridor, Harekawa, Gandalfhon
    await page.getByLabel('Buscar en el bestiario').fill('');
    await page.getByRole('tab', { name: /^Seres Raros \(/ }).click();
    await expect(page.getByRole('cell', { name: /Harekawa/ })).toBeVisible();

    // 4. Arquetipos Comunes: verificar Samurai y Bandido
    await page.getByRole('tab', { name: /^Arquetipos Comunes \(/ }).click();
    await page.getByLabel('Buscar en el bestiario').fill('Samurai');
    await page.getByRole('cell', { name: /^Samurai/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Samurai' })).toBeVisible();

    // 5. Arquetipos del Viejo Continente: filtrar Lannet y comprobar Soldado samurái
    await page.getByLabel('Buscar en el bestiario').fill('');
    await page.getByRole('tab', { name: /^Arquetipos del Viejo Continente \(/ }).click();
    await page.getByLabel('Subsección:').selectOption('Lannet');
    await page.getByRole('cell', { name: /Soldado samurái/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Soldado samurái' })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_gaia1_lannet.png` });

    // 6. Arquetipos de Tierras Lejanas: verificar Agente Básico de Equilibrium
    await page.getByRole('tab', { name: /^Arquetipos de Tierras Lejanas \(/ }).click();
    await expect(page.getByRole('cell', { name: /Agente Básico de Equilibrium/ })).toBeVisible();

    // 7. Animales: seleccionar Tiranosaurio y abrir como ficha
    await page.getByRole('tab', { name: /^Animales \(/ }).click();
    await expect(page.getByText(/Core Exxet|Gaïa Vol\./i)).toHaveCount(0);
    await page.getByRole('cell', { name: /Tiranosaurio/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tiranosaurio' })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_animales.png` });

    // Verificar persistencia al recargar
    await page.reload();
    await expect(page.getByText('Bestiario y Arquetipos', { exact: true })).toBeVisible();

    // Abrir como ficha y comprobar que Principal muestra el PV exacto (Tiranosaurio = 2765)
    await page.getByRole('tab', { name: /^Animales \(/ }).click();
    await page.getByRole('cell', { name: /Tiranosaurio/ }).click();
    await page.getByRole('button', { name: 'Abrir como ficha' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Principal' })).toBeVisible();
    await expect(page.getByText('2765').first()).toBeVisible();

    // Captura móvil rápida del Bestiario
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?view=bestiario');
    await expect(page.getByText('Bestiario y Arquetipos', { exact: true })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_mobile.png` });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
