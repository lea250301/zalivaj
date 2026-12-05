---
name: nova-api-koncna-tocka
description: Uporabi, ko je treba v backendu dodati ali razširiti REST končno točko (npr. nov GET/POST/PUT/DELETE pod /api). Vodi po korakih route, service, validacija, openapi.yaml in test.
---

# Nova API končna točka (backend)

Pred začetkom preberi ustrezno uporabniško zgodbo v `docs/05-uporabniske-zgodbe.md` (sprejemni kriteriji) in primerjaj z obstoječim vzorcem: `backend/src/routes/plants.routes.js` + `backend/src/services/plant.service.js`.

## Koraki
1. **Service** (`backend/src/services/<ime>.service.js`): vsa poslovna pravila in poizvedbe Prisma so tukaj (ADR-0002, ADR-0003). Napake meči s pomočniki iz `utils/httpError.js` (`badRequest`, `forbidden`, `notFound`), sporočila v slovenščini. Izpeljanih vrednosti ne shranjuj (ADR-0007).
2. **Route** (`backend/src/routes/<ime>.routes.js`): tanka plast. `router.use(requireAuth)`, `router.param('id', checkId)`, vhodne podatke validiraj z Zod shemo prek `validate(schema)`; za query parametre uporabi svojo Zod shemo (`safeParse` + `badRequest`). Route samo kliče service, brez poslovne logike.
   - Pisalne operacije, ki spremenijo več tabel, zaženi v `prisma.$transaction` (vzorec: `accept` v `application.service.js`, `cancel` v `request.service.js`). Pogoj stanja daj v `updateMany({ where: { id, status } })`, pri `count === 0` vrži `conflict`. Kode: 404 ne obstaja, 403 ni lastnik, 409 nedovoljen prehod stanja.
   - Pravila dovoljenih dejanj izloči v čisto funkcijo (npr. `cancelBlocker`), ki jo uporabita pisalna operacija in izpeljano polje v odgovoru (`canCancel`).
3. **Registracija**: če je nov router, ga dodaj v `backend/src/app.js`.
4. **OpenAPI**: dodaj pot in sheme v `backend/openapi.yaml` (tags, summary, odgovori 200/400/401/403/404 po potrebi).
5. **Test**: za čisto logiko napiši test po skillu `pisanje-testov`. Logiko, ki jo je mogoče testirati brez baze, izloči v čisto funkcijo.
6. **Preveri**: `cd backend && npm run lint && npm test`.

## Preverjanja pred oddajo
- Poslovno pravilo ni v routes ali frontendu.
- Uporabnik vidi samo podatke, do katerih ima pravico (lastnik/varuh/odprta prošnja).
- Ni sprememb v `prisma/migrations/` brez izrecne potrditve uporabnika.
