import { expect, test } from '@playwright/test';
import { acceptViaApi, applyViaApi, createOpenRequest, login, registerViaApi } from './helpers.js';

test('varuh odkljuka današnje zalivanje in to ostane po osvežitvi', async ({ page, request }) => {
  const { owner, sittingRequest } = await createOpenRequest(request);
  const sitter = await registerViaApi(request, 'Varuh');
  const application = await applyViaApi(request, sitter, sittingRequest.id);
  await acceptViaApi(request, owner, application.id);
  await login(page, sitter);

  await page.goto('/sittings');
  await expect(page.getByRole('heading', { name: 'Danes (1)' })).toBeVisible();
  await page.getByPlaceholder('Opomba (neobvezno)').fill('Zalito zjutraj');
  await page.getByRole('button', { name: 'Opravljeno' }).and(page.locator(':enabled')).click();
  await expect(page.getByRole('heading', { name: 'Opravljeno (1)' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('Opomba: Zalito zjutraj')).toBeVisible();
});
