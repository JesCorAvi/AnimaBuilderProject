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

    // Verificar las 3 pestañas principales
    await expect(page.getByRole('tab', { name: 'Criaturas (166)' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Arquetipos (165)' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Animales (33)' })).toBeVisible();

    // Verificar los 8 grupos temáticos de criaturas (sin división por libros)
    const creatureTabs = [
      'Todas',
      'Elementales',
      'No Muertos',
      'Demonios',
      'Espíritus y Celestiales',
      'Dragones y Sierpes',
      'Constructos y Máquinas',
      'Bestias y Plantas',
      'Aberraciones y Entidades',
    ];
    for (const label of creatureTabs) {
      await expect(page.getByRole('tab', { name: new RegExp(`^${label} \\(`) })).toBeVisible();
    }

    // Confirmar que no aparecen títulos de libros en la vista
    await expect(page.getByText(/Core Exxet|Los que Caminaron|Complemento Web|Gaïa Vol\./i)).toHaveCount(0);

    // 1. Criaturas -> Dragones y Sierpes: seleccionar Dragón (Antiguo), comprobar lore/habilidades en 2 columnas y capturar escritorio
    await page.getByRole('tab', { name: /^Dragones y Sierpes \(/ }).click();
    await page.getByRole('cell', { name: /Dragón \(Antiguo\)/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Dragón (Antiguo)' })).toBeVisible();
    await expect(page.getByText('7.015').first()).toBeVisible();
    await expect(page.getByText(/Desde que el hombre tiene memoria, los dragones han existido/)).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Modus Operandi' })).toBeVisible();
    await expect(page.getByText('Mordisco:', { exact: true })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_criaturas_dragones.png`, fullPage: true });

    // 1b. Capturar también Archiquimera (misma criatura que la referencia de diseño del usuario)
    await page.getByRole('tab', { name: /^Bestias y Plantas \(/ }).click();
    await page.getByRole('cell', { name: /^Archiquimera/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Archiquimera' })).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/bestiario_archiquimera.png`, fullPage: true });

    // 2. Criaturas -> Constructos y Máquinas: Armadura Animada (VOL: '—') y nuevas criaturas
    await page.getByRole('tab', { name: /^Constructos y Máquinas \(/ }).click();
    await expect(page.getByRole('cell', { name: /Prototipo de Nascal/ })).toBeVisible();
    await expect(page.getByRole('cell', { name: /Praefectus Claudia Dalca/ })).toBeVisible();
    await page.getByRole('cell', { name: /Armadura Animada/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Armadura Animada' })).toBeVisible();
    await expect(page.getByText(/Sin atributo \(VOL: '-'/)).toBeVisible();

    // 2b. Criaturas -> Aberraciones y Entidades: Ophanim
    await page.getByRole('tab', { name: /^Aberraciones y Entidades \(/ }).click();
    await expect(page.getByRole('cell', { name: /^Ophanim/ })).toBeVisible();

    // 2c. Criaturas -> Demonios: Avatar de Baal
    await page.getByRole('tab', { name: /^Demonios \(/ }).click();
    await expect(page.getByRole('cell', { name: /Avatar de Baal/ })).toBeVisible();

    // 2d. Criaturas -> Elementales: Stribog (Elemental de Hielo)
    await page.getByRole('tab', { name: /^Elementales \(/ }).click();
    await expect(page.getByRole('cell', { name: /Stribog \(Elemental de Hielo\)/ })).toBeVisible();

    // 3. Criaturas -> No Muertos: verificar que conviven Zombi, Goul, Karridor y Señor de los Muertos
    await page.getByRole('tab', { name: /^No Muertos \(/ }).click();
    await expect(page.getByRole('cell', { name: /^Goul/ })).toBeVisible();
    await expect(page.getByRole('cell', { name: /^Zombi/ })).toBeVisible();
    await expect(page.getByRole('cell', { name: /^Karridor/ })).toBeVisible();

    // 4. Criaturas -> Espíritus y Celestiales: verificar Harekawa
    await page.getByRole('tab', { name: /^Espíritus y Celestiales \(/ }).click();
    await expect(page.getByRole('cell', { name: /Harekawa/ })).toBeVisible();

    // 5. Arquetipos -> Comunes: verificar Samurai
    await page.getByRole('tab', { name: /^Arquetipos \(/ }).click();
    await page.getByRole('tab', { name: /^Comunes \(/ }).click();
    await page.getByLabel('Buscar en el bestiario').fill('Samurai');
    await page.getByRole('cell', { name: /^Samurai/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Samurai' })).toBeVisible();

    // 6. Arquetipos -> Viejo Continente -> Lannet: Soldado samurái
    await page.getByLabel('Buscar en el bestiario').fill('');
    await page.getByRole('tab', { name: /^Viejo Continente \(/ }).click();
    await page.getByLabel('Subsección:').selectOption('Lannet');
    await page.getByRole('cell', { name: /Soldado samurái/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Soldado samurái' })).toBeVisible();

    // 7. Arquetipos -> Tierras Lejanas: Agente Básico de Equilibrium
    await page.getByRole('tab', { name: /^Tierras Lejanas \(/ }).click();
    await expect(page.getByRole('cell', { name: /Agente Básico de Equilibrium/ })).toBeVisible();

    // 8. Animales: Tiranosaurio y abrir como ficha
    await page.getByRole('tab', { name: /^Animales \(/ }).click();
    await expect(page.getByText(/Core Exxet|Gaïa Vol\./i)).toHaveCount(0);
    await page.getByRole('cell', { name: /Tiranosaurio/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Tiranosaurio' })).toBeVisible();

    // Verificar persistencia al recargar
    await page.reload();
    await expect(page.getByText('Bestiario y Arquetipos', { exact: true })).toBeVisible();

    // Abrir como ficha y comprobar PV exacto (Tiranosaurio = 2765)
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
