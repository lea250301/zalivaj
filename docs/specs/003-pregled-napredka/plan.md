# Plan 003 – Pregled napredka za lastnika

Sledi `spec.md`. Pri backendu uporabimo skill `nova-api-koncna-tocka`, pri testih `pisanje-testov`.

## Backend
1. `backend/src/services/task.service.js`: čiste funkcije
   - `isOverdue(task, today)` – pravilo zamujenosti na enem mestu, uporabi ga tudi `serializeTask`;
   - `summarizeProgress(tasks, today)` – vrne `{ total, done, overdue, upcoming }` ali `null`, če opravil ni;
   - `canSeeProgress(request, userId)` – lastnik ali sprejeti varuh, uporabi ga tudi `listForRequest`.
2. `backend/src/services/request.service.js`: `getVisible` doda `progress` (sicer `null`).
3. `backend/openapi.yaml`: shema `Progress` in opis polja pri `GET /api/requests/{id}`.
4. Testi v `task.service.test.js`.

## Frontend
5. `frontend/src/utils.js`: `progressLabel(progress)` (sklanjatev) in `formatDateTime(iso)`, s testi v `utils.test.js`.
6. `RequestDetailView.vue`: povzetek nad urnikom; pri opravljenem zalivanju čas in opomba.

## E2E
7. `e2e/tests/06-pregled-napredka.spec.js`: lastnik vidi povzetek, čas in opombo; tretji uporabnik napredka ne vidi.

## Tveganja in odločitve
- Brez migracij, sprememb sheme in novih paketov.
- Polje v obstoječem odgovoru namesto nove končne točke: stran prošnje te podatke že naloži, vzorec je enak kot pri `canCancel`.
- Današnje neopravljeno zalivanje šteje med prihajajoča, ker še ni zamujeno.
- Čas opravljenega zalivanja prikažemo v časovnem pasu `Europe/Ljubljana`, ker je odsoten lastnik lahko v drugem pasu, urnik pa velja za kraj rastlin.
