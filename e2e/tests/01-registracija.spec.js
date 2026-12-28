import { expect, test } from '@playwright/test';
import { login, newUser } from './helpers.js';

test('uporabnik se registrira, odjavi in znova prijavi', async ({ page }) => {
  const user = newUser('Nova');

  await page.goto('/register');
  await page.getByLabel('Ime *').fill(user.name);
  await page.getByLabel('E-pošta *').fill(user.email);
  await page.getByLabel('Geslo *').fill(user.password);
  await page.getByLabel('Lokacija').fill(user.location);
  await page.getByRole('button', { name: 'Ustvari račun' }).click();
  await expect(page).toHaveURL(/\/plants$/);

  await page.getByRole('button', { name: 'Odjava' }).click();
  await expect(page).toHaveURL(/\/login$/);

  await login(page, user);
  await page.reload();
  await expect(page.getByRole('banner')).toContainText(user.name);
});
