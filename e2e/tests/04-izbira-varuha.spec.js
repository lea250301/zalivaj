import { expect, test } from '@playwright/test';
import { applyViaApi, createOpenRequest, login, registerViaApi } from './helpers.js';

test('lastnik izbere varuha in dobi urnik zalivanja', async ({ page, request }) => {
  const { owner, sittingRequest } = await createOpenRequest(request, { startInDays: 1, endInDays: 5 });
  const sitter = await registerViaApi(request, 'Varuh');
  await applyViaApi(request, sitter, sittingRequest.id);
  await login(page, owner);

  await page.goto(`/requests/${sittingRequest.id}`);
  await expect(page.getByRole('heading', { name: 'Prijave (1)' })).toBeVisible();
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Sprejmi' }).click();
  await expect(page.getByRole('heading', { name: 'Urnik zalivanja' })).toBeVisible();

  await page.reload();
  await expect(page.getByText(`Varuh: ${sitter.name}`)).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Bazilika' }).first()).toBeVisible();
});
