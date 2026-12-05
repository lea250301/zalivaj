# Naloge 002 – Preklic prošnje

Označi opravljeno z `[x]`. Po vsaki skupini poženi `npm run lint` in `npm test` v spremenjeni mapi.

## Backend (skill: nova-api-koncna-tocka)
- [x] T1: Čista funkcija `cancelBlocker(request, today)` v `request.service.js`.
- [x] T2: Testi za `cancelBlocker` (skill: pisanje-testov).
- [x] T3: `cancel(requestId, ownerId)` v transakciji (status, prijave, opravila).
- [x] T4: `canCancel` v `getVisible`.
- [x] T5: `PATCH /api/requests/:id/cancel` v `requests.routes.js`.
- [x] T6: Posodobitev `backend/openapi.yaml`.
- [x] T7: `cd backend && npm run lint && npm test` zeleno.

## Frontend
- [x] T8: `requestsApi.cancel(id)`.
- [x] T9: Gumb "Prekliči prošnjo" z `confirm` v `RequestDetailView.vue`.
- [x] T10: `cd frontend && npm run lint && npm test && npm run build` zeleno.

## Zaključek
- [x] T11: Preveri sprejemne kriterije iz `spec.md` in jih označi.
