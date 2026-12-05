# Spec 002 – Pravila preklica prošnje (US-13)

Vir: `docs/05-uporabniske-zgodbe.md`, US-13 (F13).

## Cilj
Lastnik prekliče svojo prošnjo pred začetkom varstva, da nihče ne pride zalivat njegovih rastlin, ko se načrti spremenijo.

## Obstoječe stanje
- Status `CANCELLED` že obstaja v shemi in `STATUS_LABELS` ("Preklicana"), vendar prošnje ni mogoče preklicati.
- `GET /api/requests/open` že vrača le prošnje s statusom `OPEN`, zato preklicane prošnje na seznamu za varuhe niso prikazane.
- Opravila zalivanja se ustvarijo ob sprejemu varuha (`application.service.js`, `accept`).

## Zahteve
1. Nova končna točka `PATCH /api/requests/:id/cancel` (le lastnik prošnje).
2. Preklic je mogoč le pri statusu `OPEN` ali `ACTIVE` in le pred začetnim datumom prošnje (današnji datum < `startDate`, v časovnem pasu aplikacije). Sicer 409 s sporočilom.
3. Po preklicu je status `CANCELLED`.
4. V isti transakciji (ADR-0006): vse prijave `PENDING` postanejo `REJECTED` in vsa opravila zalivanja prošnje se izbrišejo. Prijave `ACCEPTED` in `WITHDRAWN` ostanejo.
5. Ne-lastnik dobi 403, neobstoječa prošnja 404.
6. Možnost preklica je izpeljana vrednost (ADR-0007): `GET /api/requests/:id` vrne `canCancel` (true le za lastnika, ko pravila iz točke 2 veljajo). Frontend ne ponavlja pravil.
7. Na strani prošnje lastnik ob `canCancel` vidi gumb "Prekliči prošnjo" s potrditvijo; po preklicu se stran osveži in kaže status "Preklicana".

## Sprejemni kriteriji
- [x] Gumb "Prekliči prošnjo" je na voljo le pred začetnim datumom in le pri `OPEN` ali `ACTIVE`.
- [x] Po preklicu je status `CANCELLED`.
- [x] Prijave `PENDING` so `REJECTED`, opravila zalivanja so izbrisana.
- [x] Preklicana prošnja ni več na seznamu odprtih prošenj.
- [x] Prošnje, ki je že začeta, zaključena ali preklicana, ni mogoče preklicati (409); tuje prošnje ne (403).
- [x] Čista funkcija s pravili ima enotne teste; `npm run lint` in `npm test` sta zelena (backend in frontend).

## Izven obsega
Obveščanje varuha po e-pošti, razlog preklica, sprememba sheme baze, odpoved varstva, ki je že začeto.
