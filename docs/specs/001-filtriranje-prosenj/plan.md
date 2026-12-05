# Plan 001 – Filtriranje odprtih prošenj

Sledi `spec.md`. Pri backendu uporabimo skill `nova-api-koncna-tocka`, pri testih `pisanje-testov`.

## Backend
1. `backend/src/services/request.service.js`: nova čista funkcija `overlaps(startDate, endDate, from, to)` (stringi YYYY-MM-DD; prekrivanje pomeni `start <= to && end >= from`, manjkajoča meja = neomejeno). `listOpen(userId, filters)` doda v Prisma `where` pogoje: `location` z `contains` + `mode: 'insensitive'`, `startDate lte to`, `endDate gte from`. Brez filtrov ostane obnašanje enako.
2. `backend/src/routes/requests.routes.js`: Zod shema `openQuerySchema` za `location`, `from`, `to` (datumi kot v obstoječi shemi `date`, `to >= from`). Pri neveljavnem vnosu `badRequest` s poljem. `GET /open` poda `req.query` v service.
3. `backend/openapi.yaml`: dokumentiraj query parametre in odgovor 400 pri `/api/requests/open`.
4. Testi: `backend/src/services/request.service.test.js` za `overlaps` (rob, brez mej, izven obdobja) in za validacijo query sheme, kolikor je mogoče brez baze.

## Frontend
5. `frontend/src/api/requests.js`: `open(params)` pošlje query parametre.
6. `frontend/src/views/OpenRequestsView.vue`: obrazec (lokacija, od, do, ponastavi), ob spremembi ponovno nalaganje seznama, sporočilo "Nobena odprta prošnja ne ustreza filtrom", če je filter aktiven in je seznam prazen.
7. Čista pomožna funkcija (npr. `hasActiveFilters`) v `frontend/src/utils.js` + test v `utils.test.js`.

## Tveganja in odločitve
- Brez migracij in sprememb sheme baze (v AGENTS.md prepovedano brez potrditve).
- Filtriranje na strežniku (ADR-0002: poslovna pravila v backendu), ne v frontendu.
- Brez novih paketov.
