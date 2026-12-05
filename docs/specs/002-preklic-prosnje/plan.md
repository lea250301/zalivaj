# Plan 002 – Preklic prošnje

Sledi `spec.md`. Pri backendu uporabimo skill `nova-api-koncna-tocka`, pri testih `pisanje-testov`.

## Backend
1. `backend/src/services/request.service.js`: čista funkcija `cancelBlocker(request, today)`, ki vrne sporočilo razloga, zakaj preklic ni mogoč, ali `null` (status `OPEN`/`ACTIVE`, `today < startDate`). `getVisible` doda `canCancel` (lastnik in `cancelBlocker === null`).
2. Funkcija `cancel(requestId, ownerId)`: 404/403, `conflict` če preklic ni mogoč, nato `$transaction` (kot `accept`): `updateMany` s pogojem statusa `OPEN`/`ACTIVE` → `CANCELLED` (zaščita pred sočasnimi zahtevami), prijave `PENDING` → `REJECTED`, `deleteMany` opravil. Vrne `{ requestId, status, tasksDeleted }`.
3. `backend/src/routes/requests.routes.js`: `PATCH /:id/cancel` kliče service.
4. `backend/openapi.yaml`: pot `/api/requests/{id}/cancel` (200, 401, 403, 404, 409) in `canCancel` v opisu podrobnosti.
5. Testi v `request.service.test.js` za `cancelBlocker` (OPEN, ACTIVE, COMPLETED, CANCELLED, na dan začetka, po začetku).

## Frontend
6. `frontend/src/api/requests.js`: `cancel(id)`.
7. `RequestDetailView.vue`: gumb "Prekliči prošnjo" (`btn danger`) ob `request.canCancel`, `confirm`, nato `act(...)`.

## Tveganja in odločitve
- Brez migracij in sprememb sheme (v AGENTS.md prepovedano brez potrditve). Brez novih paketov.
- Opravila se brišejo (zahteva US-13), zato je transakcija obvezna (ADR-0006).
- Dan začetka že ni več "pred začetkom": preklic je mogoč do vključno dneva pred `startDate`.
