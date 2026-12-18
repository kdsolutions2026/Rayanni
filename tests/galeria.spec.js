const { test, expect } = require('@playwright/test');
const path = require('node:path');

const base = 'http://rayanni.test/';
const root = path.resolve(__dirname, '..');

test.beforeEach(async ({ context }) => {
  // Serve somente os arquivos da galeria. Nenhuma requisição sai para a internet.
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1);
    if (url.origin + '/' !== base || !/^(index\.html|(assets|css|js|pages)\/[\w.-]+)$/.test(file)) {
      return route.abort();
    }
    return route.fulfill({ path: path.join(root, file) });
  });
});

test('a página inicial abre a galeria pelo teclado e filtra as dimensões', async ({ page }) => {
  await page.goto(base + 'index.html');
  await page.locator('[data-card-link="pages/artes.html"]').press('Enter');
  await expect(page).toHaveURL(base + 'pages/artes.html');
  const works = page.locator('[data-category]');
  for (const filter of await page.locator('[data-filter]').all()) {
    await filter.click();
    const size = await filter.getAttribute('data-filter');
    const shown = works.filter({ visible: true });
    expect(await shown.count()).toBeGreaterThan(0);
    if (size === 'todos') {
      await expect(shown).toHaveCount(await works.count());
    } else {
      const dimensions = await shown.locator('.product-photo span').allTextContents();
      expect(dimensions.every(text => text.toLowerCase().replace(' ', '-') === size)).toBe(true);
    }
  }
});

test('a galeria de fotos responde às setas e à tecla Escape', async ({ page }) => {
  await page.goto(base + 'pages/necessaires.html');
  await page.locator('[data-gallery-images*="|"]').first().click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  const image = modal.locator('img');
  const first = await image.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(image).not.toHaveAttribute('src', first);
  await page.keyboard.press('ArrowLeft');
  await expect(image).toHaveAttribute('src', first);
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

test('o carrinho persiste, evita duplicatas e exibe a mensagem sem abrir outra página', async ({ page, context }) => {
  await page.goto(base + 'pages/artes.html');
  const artwork = page.locator('[data-id="arte-one-piece"]');
  await artwork.click();
  await artwork.click();
  await page.goto(base + 'pages/necessaires.html');
  await page.locator('[data-id="nec-box-iris"]').click();
  await page.locator('.cart-link:visible, .floating-cart-button:visible').first().click();
  await expect(page).toHaveURL(base + 'pages/carrinho.html');
  await page.reload();
  const items = page.locator('.cart-item');
  await expect(items).toHaveCount(2);
  const preview = page.locator('#order-preview');
  const button = page.getByRole('button', { name: 'Ver mensagem' });
  await button.click();
  await expect(preview).toContainText('1. One Piece');
  await expect(preview).toContainText('2. Necessaire Box IRIS');
  expect(context.pages()).toHaveLength(1);
  expect(await page.locator('a[href*="wa.me"]').count()).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await items.first().getByRole('button').click();
  await expect(items).toHaveCount(1);
  await expect(preview).toBeHidden();
  await button.click();
  await expect(preview).not.toContainText('One Piece');
  await page.locator('[data-clear-cart]').click();
  await expect(button).toBeDisabled();
  await expect(page.locator('.empty-cart')).toBeVisible();
});
