# Naloge 001 – Filtriranje odprtih prošenj

Označi opravljeno z `[x]`. Po vsaki skupini poženi `npm run lint` in `npm test` v spremenjeni mapi.

## Backend (skill: nova-api-koncna-tocka)
- [x] T1: Čista funkcija `overlaps(startDate, endDate, from, to)` v `request.service.js`.
- [x] T2: Test `request.service.test.js` za `overlaps` (rob, brez mej, izven obdobja, ena meja) (skill: pisanje-testov).
- [x] T3: `listOpen(userId, filters)` s filtri `location`, `from`, `to` v Prisma `where`.
- [x] T4: Zod `openQuerySchema` in uporaba v `GET /api/requests/open` (400 pri neveljavnih datumih ali `to < from`).
- [x] T5: Test za `openQuerySchema` (veljavni, neveljavni datum, `to < from`).
- [x] T6: Posodobitev `backend/openapi.yaml` (query parametri, odgovor 400).
- [x] T7: `cd backend && npm run lint && npm test` zeleno.

## Frontend
- [x] T8: `hasActiveFilters` v `frontend/src/utils.js` + test v `utils.test.js`.
- [x] T9: `requestsApi.open(params)` pošlje query parametre.
- [x] T10: Obrazec za filtre v `OpenRequestsView.vue` (lokacija, od, do, ponastavi), ponovno nalaganje ob spremembi.
- [x] T11: Sporočilo "Nobena odprta prošnja ne ustreza filtrom" ob aktivnem filtru in praznem seznamu.
- [x] T12: `cd frontend && npm run lint && npm test && npm run build` zeleno.

## Zaključek
- [x] T13: Preveri sprejemne kriterije iz `spec.md` in jih označi.
