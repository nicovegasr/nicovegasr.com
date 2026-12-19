import { expect, test, type Page } from '@playwright/test';
import { ACHIEVEMENTS } from '@/shared/achievements/catalogue';

// Turnstile stands in with a stub that has already passed: the real widget is Cloudflare's to test.
const passedTurnstile = `
  document.querySelectorAll('.cf-turnstile').forEach((widget) => {
    const token = document.createElement('input');
    token.type = 'hidden';
    token.name = 'cf-turnstile-response';
    token.value = 'passed';
    widget.append(token);
  });
  window.turnstile = { reset() {} };
`;

const fillForm = async (page: Page) => {
  await page.getByLabel('Nombre').fill('Ana López');
  await page.getByLabel('Tu correo').fill('ana.lopez@gmail.com');
  await page.getByLabel('Mensaje').fill('Tengo un servicio que se cae los lunes.');
};

test.beforeEach(async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: passedTurnstile }),
  );
});

test('the header leads to the contact page in each language', async ({ page }) => {
  await page.goto('/');
  await page.locator('.site-header').getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL(/\/contacto\/$/);
  await expect(page.locator('h1')).toHaveText('En qué puedo ayudarte');

  await page.goto('/en/');
  await page.locator('.site-header').getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/en\/contact\/$/);
  await expect(page.locator('h1')).toHaveText('What I can help you with');
});

test('an empty form names every missing field and sends nothing', async ({ page }) => {
  let posted = false;
  await page.route('**/api/contact', (route) => {
    posted = true;
    return route.fulfill({ json: { sent: true } });
  });
  await page.goto('/contacto/');

  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByText('Dime cómo te llamas.')).toBeVisible();
  await expect(page.getByText('Revisa el correo: algo como nombre@dominio.com.')).toBeVisible();
  await expect(page.getByText('Cuéntame un poco más, al menos 20 caracteres.')).toBeVisible();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  expect(posted).toBe(false);
});

test('a complete form posts the message and thanks the visitor', async ({ page }) => {
  let body: Record<string, unknown> = {};
  await page.route('**/api/contact', (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ json: { sent: true } });
  });
  await page.goto('/contacto/');
  await expect(page.getByText('¡Recibido!')).toBeHidden();

  await fillForm(page);
  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByText('¡Recibido!')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enviar' })).toBeHidden();
  expect(body).toMatchObject({
    name: 'Ana López',
    email: 'ana.lopez@gmail.com',
    message: 'Tengo un servicio que se cae los lunes.',
    locale: 'es',
    turnstileToken: 'passed',
  });
});

test('a failed send keeps the message and offers the address instead', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'send' } }));
  await page.goto('/contacto/');

  await fillForm(page);
  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByRole('alert')).toContainText('No se ha podido enviar');
  await expect(page.getByLabel('Mensaje')).toHaveValue('Tengo un servicio que se cae los lunes.');
});

test('the mascot does not believe a made-up name, and sending stops on it', async ({ page }) => {
  let posted = false;
  await page.route('**/api/contact', (route) => {
    posted = true;
    return route.fulfill({ json: { sent: true } });
  });
  await page.goto('/contacto/');

  await fillForm(page);
  await page.getByLabel('Nombre').fill('asdfgh');
  await page.getByLabel('Tu correo').focus();
  await expect(page.getByText('no te creo', { exact: true })).toBeVisible();
  await expect(page.getByRole('banner').getByRole('button', { name: /Logros/ })).toContainText(
    `1/${ACHIEVEMENTS.length}`,
  );

  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByText('Revisa lo marcado en rojo antes de enviarlo.')).toBeVisible();
  await expect(page.getByLabel('Nombre')).toBeFocused();
  await expect(page.getByLabel('Nombre')).toHaveAttribute('aria-invalid', '');
  expect(posted).toBe(false);

  await page.getByLabel('Nombre').fill('Ana López');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('¡Recibido!')).toBeVisible();
});

test('a field shows its error only once the visitor leaves it', async ({ page }) => {
  await page.goto('/contacto/');
  const error = page.getByText('Revisa el correo: algo como nombre@dominio.com.');

  await page.getByLabel('Tu correo').fill('ana@');
  await expect(error).toBeHidden();

  await page.getByLabel('Mensaje').focus();
  await expect(error).toBeVisible();

  await page.getByLabel('Tu correo').fill('ana@gmail.com');
  await expect(error).toBeHidden();
});
