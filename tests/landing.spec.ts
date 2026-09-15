import { test, expect } from '@playwright/test';

test('content, images and viewport remain usable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page).toHaveTitle(/Regenerate Colombia/);
  await expect(page.locator('h1')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const heading = await page.locator('h1').evaluate(el => ({ height: el.getBoundingClientRect().height, line: parseFloat(getComputedStyle(el).lineHeight) }));
  expect(heading.height / heading.line).toBeLessThanOrEqual(3.1);
  for (const image of await page.locator('img').all()) {
    if (await image.isVisible()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(i => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)).toBe(true);
    }
  }
  await expect.poll(() => page.locator('img').evaluateAll(images => images.filter(i => !i.closest('[hidden]')).every(i => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  expect(errors).toEqual([]);
});

test('services, carousel and FAQ respond to keyboard and controls', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Interpretación', exact: true }).click();
  await expect(page.locator('#service-reading')).toBeVisible();
  await expect(page.locator('#service-test')).toBeHidden();
  await page.getByRole('button', { name: 'Ver siguiente explicación' }).click();
  await expect(page.locator('#carousel-status')).toHaveText('2 / 3');
  await page.getByRole('button', { name: 'Ver explicación anterior' }).click();
  await expect(page.locator('#carousel-status')).toHaveText('1 / 3');
  await page.locator('summary').filter({ hasText: '¿Esther es médica?' }).click();
  await expect(page.locator('.faq-list details[open]')).toContainText('No. Esther Gómez');
});

async function fillForm(page: import('@playwright/test').Page) {
  await page.locator('#name').fill('Persona de prueba');
  await page.locator('#email').fill('prueba@example.com');
  await page.locator('#phone').fill('+57 300 123 4567');
  await page.locator('#service').selectOption('test');
  await page.locator('input[name="consent"]').check();
}

test('booking validates fields and does not fake a reservation in preview', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Quiero conocer mi informe' }).click();
  await expect(page.locator('#service')).toHaveValue('test');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toBeHidden();
  await fillForm(page);
  const requests: string[] = [];
  page.on('request', req => { if (req.method() === 'POST') requests.push(req.url()); });
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toContainText('no se han enviado tus datos ni reservado una cita');
  expect(requests).toEqual([]);
});

test('configured endpoint success and failure states are honest', async ({ page }) => {
  await page.goto('/');
  await page.locator('#booking-form').evaluate(el => { (el as HTMLElement).dataset.endpoint = '/api/test-booking'; });
  await page.route('**/api/test-booking', route => route.fulfill({ status: 500 }));
  await fillForm(page);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toContainText('No pudimos confirmar');
  await expect(page.locator('#name')).toHaveValue('Persona de prueba');
  await page.unroute('**/api/test-booking');
  await page.route('**/api/test-booking', async route => {
    expect(route.request().postDataJSON().consent).toBe(true);
    expect(route.request().postDataJSON().timezone).toBe('America/Bogota');
    await route.fulfill({ status: 200, body: '{}' });
  });
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toContainText('Recibimos tu solicitud');
  await expect(page.locator('#form-status')).toContainText('cuando confirmemos');
  await expect(page.locator('#name')).toHaveValue('');
});

test('reduced motion preserves content and mobile menu closes with Escape', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/motion-paused/);
  await expect(page.locator('#motion-toggle')).toHaveText('Activar animaciones');
  await expect(page.locator('h1')).toBeVisible();
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(page.locator('#mobile-nav')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-nav')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeFocused();
  }
});
