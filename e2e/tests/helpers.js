import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';

const API = 'http://localhost:3000/api';
export const PASSWORD = 'geslo123';

// Vsak test ustvari svoje uporabnike in lokacijo, zato ni odvisen od drugih testov ali seed podatkov.
export function newUser(name) {
  const id = randomUUID().slice(0, 8);
  return { name: `${name} ${id}`, email: `e2e-${id}@zalivaj.test`, password: PASSWORD, location: `Blok ${id}` };
}

// Datum v časovnem pasu aplikacije, kot "YYYY-MM-DD".
export function dateFromToday(days) {
  const date = new Date(Date.now() + days * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Ljubljana' }).format(date);
}

async function call(request, path, { token, ...options }) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await request.post(`${API}${path}`, { headers, ...options });
  expect(response.ok(), `${path}: ${await response.text()}`).toBeTruthy();
  return response.json();
}

// Priprava podatkov prek API: uporabnik z žetonom.
export async function registerViaApi(request, name, overrides = {}) {
  const user = { ...newUser(name), ...overrides };
  const { token } = await call(request, '/auth/register', { data: user });
  return { ...user, token };
}

// Lastnik z rastlino in odprto prošnjo.
export async function createOpenRequest(request, { startInDays = 0, endInDays = 4 } = {}) {
  const owner = await registerViaApi(request, 'Lastnik');
  const plant = await call(request, '/plants', {
    token: owner.token,
    multipart: { name: 'Bazilika', wateringEveryDays: '2', waterAmountMl: '100' },
  });
  const sittingRequest = await call(request, '/requests', {
    token: owner.token,
    data: {
      startDate: dateFromToday(startInDays),
      endDate: dateFromToday(endInDays),
      location: owner.location,
      plantIds: [plant.id],
    },
  });
  return { owner, plant, sittingRequest };
}

export async function applyViaApi(request, sitter, requestId) {
  return call(request, `/requests/${requestId}/applications`, { token: sitter.token, data: { message: 'Z veseljem.' } });
}

export async function acceptViaApi(request, owner, applicationId) {
  return call(request, `/applications/${applicationId}/accept`, { token: owner.token });
}

export async function login(page, user) {
  await page.goto('/login');
  await page.getByLabel('E-pošta').fill(user.email);
  await page.getByLabel('Geslo').fill(user.password);
  await page.getByRole('button', { name: 'Prijava' }).click();
  await expect(page).toHaveURL(/\/plants$/);
}
