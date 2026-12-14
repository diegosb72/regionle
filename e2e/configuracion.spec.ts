import { expect, test } from '@playwright/test';
import { open, seed } from './helpers';

test('explains accepted answers and automatic initials in Spanish and English', async ({ page }) => {
  await seed(page);
  await open(page, '/configuracion');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Respuestas aceptadas');
  await expect(page.locator('.setup-head .lead')).toContainText('Cada pieza tiene un ID');
  await expect(page.locator('.ti-rule')).toContainText('Con la opción activa');
  await expect(page.locator('.ti-rule')).toContainText('se controlan por separado');

  await page.getByRole('group', { name: 'Idioma' }).getByRole('button', { name: 'EN' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Accepted answers');
  await expect(page.locator('.setup-head .lead')).toContainText('Each piece has an ID');
  await expect(page.locator('.ti-rule')).toContainText('When this is on');
  await expect(page.locator('.ti-rule')).toContainText('are controlled separately');
});
