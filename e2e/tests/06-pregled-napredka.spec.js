import { expect, test } from '@playwright/test';
import { acceptViaApi, applyViaApi, createOpenRequest, login, registerViaApi } from './helpers.js';

const API = 'http://localhost:3000/api';

test('lastnik vidi napredek zalivanja, drug uporabnik pa ne', async ({ page, request }) => {
  const { owner, sittingRequest } = await createOpenRequest(request);
  const sitter = await registerViaApi(request, 'Varuh');
  const other = await registerViaApi(request, 'Drugi');
  const as = (user) => ({ headers: { Authorization: `Bearer ${user.token}` } });
  const url = `${API}/requests/${sittingRequest.id}`;

  const open = await request.get(url, as(other));
  expect((await open.json()).progress).toBeNull();

  const application = await applyViaApi(request, sitter, sittingRequest.id);
  await acceptViaApi(request, owner, application.id);
  const [firstTask] = await (await request.get(`${url}/tasks`, as(sitter))).json();
  const done = await request.patch(`${API}/tasks/${firstTask.id}/done`, { ...as(sitter), data: { note: 'Zalito zjutraj' } });
  expect(done.ok()).toBeTruthy();

  await login(page, owner);
  await page.goto(`/requests/${sittingRequest.id}`);
  await expect(page.getByText('1 / 3 opravljenih · 0 zamujenih · 2 prihajajoči')).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: 'Opravljeno' });
  await expect(row).toContainText(/\d+\. \d+\. \d{4} ob \d{2}:\d{2}/);
  await expect(row).toContainText('Opomba: Zalito zjutraj');

  const sitterView = await request.get(url, as(sitter));
  expect((await sitterView.json()).progress).toEqual({ total: 3, done: 1, overdue: 0, upcoming: 2 });
  expect((await request.get(url, as(other))).status()).toBe(403);
  expect((await request.get(`${url}/tasks`, as(other))).status()).toBe(403);
});
