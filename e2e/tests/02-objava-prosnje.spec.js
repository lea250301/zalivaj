import { expect, test } from '@playwright/test';
import { dateFromToday, login, registerViaApi } from './helpers.js';

test('lastnik doda rastlino, objavi prošnjo in jo po osvežitvi najde med svojimi', async ({ page, request }) => {
  const owner = await registerViaApi(request, 'Lastnik');
  await login(page, owner);

  await page.getByLabel('Ime *').fill('Monstera');
  await page.getByLabel('Zalivanje na (dni)').fill('3');
  await page.getByRole('button', { name: 'Shrani' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'Monstera' })).toBeVisible();

  await page.goto('/requests/new');
  await page.getByLabel('Od *').fill(dateFromToday(7));
  await page.getByLabel('Do *').fill(dateFromToday(14));
  await page.getByRole('checkbox', { name: /Monstera/ }).check();
  await page.getByRole('button', { name: 'Objavi prošnjo' }).click();
  await expect(page).toHaveURL(/\/requests\/(?!new)[\w-]+$/);

  await page.goto('/requests');
  await page.reload();
  const card = page.getByRole('link').filter({ hasText: owner.location });
  await expect(card).toContainText('Monstera');
  await expect(card).toContainText('Odprta');
});
