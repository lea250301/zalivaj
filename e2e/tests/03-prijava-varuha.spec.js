import { expect, test } from '@playwright/test';
import { createOpenRequest, login, registerViaApi } from './helpers.js';

test('varuh filtrira odprte prošnje in se prijavi na eno', async ({ page, request }) => {
  const { owner } = await createOpenRequest(request, { startInDays: 3, endInDays: 8 });
  const sitter = await registerViaApi(request, 'Varuh');
  await login(page, sitter);

  await page.goto('/open');
  await page.getByLabel('Lokacija').fill(owner.location);
  await page.getByRole('button', { name: 'Filtriraj' }).click();
  const cards = page.getByRole('link').filter({ hasText: 'Lastnik' });
  await expect(cards).toHaveCount(1);
  await cards.click();

  await page.getByLabel('Sporočilo lastniku').fill('Doma sem ves teden.');
  await page.getByRole('button', { name: 'Prijavi se' }).click();
  await expect(page.getByRole('button', { name: 'Umakni prijavo' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('Lastnik bo izbral varuha med prijavljenimi.')).toBeVisible();
});
