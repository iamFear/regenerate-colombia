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
  await expect(page.locator('#carousel-status')).toHaveText('Pregunta 2 de 3');
  await page.getByRole('button', { name: 'Ver explicación anterior' }).click();
  await expect(page.locator('#carousel-status')).toHaveText('Pregunta 1 de 3');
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

test('booking validates fields and never fakes a reservation without an endpoint', async ({ page }) => {
  await page.goto('/');
  await page.locator('#booking-form').evaluate(el => { (el as HTMLElement).dataset.endpoint = ''; });
  await page.getByRole('link', { name: 'Quiero conocer mi informe' }).click();
  await expect(page.locator('#service')).toHaveValue('test');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toBeHidden();
  await fillForm(page);
  const requests: string[] = [];
  page.on('request', req => { if (req.method() === 'POST') requests.push(req.url()); });
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toContainText('tus datos no se han enviado');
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
    await route.fulfill({ status: 200, json: { registered: true, id: 'test' } });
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

test('a real request reaches the private registry', async ({ page }) => {
  await page.goto('/');
  test.skip(await page.locator('#booking-form').getAttribute('data-endpoint') !== '/api/solicitudes', 'Requires local API build');
  await fillForm(page);
  const response = page.waitForResponse(r => r.url().endsWith('/api/solicitudes'));
  await page.locator('button[type="submit"]').click();
  const receipt = await response;
  expect(receipt.status()).toBe(201);
  expect(await receipt.json()).toMatchObject({ registered: true, id: expect.any(String), slot: null });
  await expect(page.locator('#form-status')).toContainText('Recibimos tu solicitud');
});

test('calendar opens on demand and returns keyboard focus', async ({ page }) => {
  await page.route('https://app.cal.com/**', route => route.abort());
  await page.goto('/');
  const open = page.locator('#open-calendar');
  test.skip(!await open.count(), 'Local schedule configured');
  await expect(page.locator('script[src*="app.cal.com"]')).toHaveCount(0);
  await open.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link')).toHaveAttribute('href', /^https:\/\/cal\.com\/.+\/.+/);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test('Netlify receives a URL-encoded form name even with a field named name', async ({ page }) => {
  await page.goto('/');
  await page.locator('#booking-form').evaluate(form => {
    form.setAttribute('name', 'consulta');
    form.setAttribute('data-endpoint', 'netlify');
  });
  await fillForm(page);
  await page.route('**/', async route => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    expect(request.headers()['content-type']).toContain('application/x-www-form-urlencoded');
    const fields = new URLSearchParams(request.postData() || '');
    expect(fields.get('form-name')).toBe('consulta');
    expect(fields.get('name')).toBe('Persona de prueba');
    expect(fields.get('consent')).toBe('on');
    await route.fulfill({ status: 200, body: 'OK' });
  });
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#form-status')).toContainText('Solicitud enviada');
});

test('Esther is visible on the first screen and the question has uninterrupted text', async ({ page }) => {
  await page.goto('/');
  const portrait = page.locator('.hero-visual img');
  await expect(portrait).toHaveAttribute('src', '/images/esther.webp');
  await expect(page.locator('.hero-visual')).toBeInViewport({ ratio: 0.65 });
  await expect(page.locator('#intro-title img')).toHaveCount(0);
  await expect(page.locator('#intro-title')).toHaveText(/¿Qué te gustaría\s*cambiar hoy\?/);
  await page.locator('.hero-visual').press('Enter');
  await expect(page).toHaveURL(/#esther$/);
});

test('legal pages are linked, identify the controller and consent links to them', async ({ page }) => {
  await page.goto('/');
  for (const [name, path, heading] of [
    ['Política de privacidad', '/privacidad', 'Política de tratamiento de datos personales'],
    ['Términos y condiciones', '/terminos', 'Términos y condiciones'],
    ['Cookies', '/cookies', 'Política de cookies'],
  ]) {
    await expect(page.locator('footer').getByRole('link', { name })).toHaveAttribute('href', path);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await page.goto('/');
  }
  await expect(page.locator('.consent a[href="/privacidad"]')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/demostraci[oó]n/i);
});
