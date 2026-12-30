# Spec 003 – Pregled napredka za lastnika (US-10)

Vir: `docs/05-uporabniske-zgodbe.md`, US-10 (F10), in issue #20.

## Cilj
Odsoten lastnik na strani prošnje vidi, kako poteka zalivanje njegovih rastlin, ne da bi moral kontaktirati varuha.

## Obstoječe stanje
- `GET /api/requests/:id/tasks` vrne opravila, razvrščena po datumu, z `overdue`, `doneAt` in `note`. Dostop imata le lastnik in sprejeti varuh.
- `RequestDetailView.vue` prikaže urnik s stanjem (Opravljeno, Čaka, Zamujeno), ne pa povzetka, časa in opombe.

## Zahteve
1. `GET /api/requests/:id` vrne izpeljano polje `progress`: `{ total, done, overdue, upcoming }`. Vrednost se izračuna ob branju in se ne shranjuje (ADR-0007).
2. Zamujeno je opravilo `PENDING` z datumom pred današnjim (v časovnem pasu aplikacije). Vsa druga opravila `PENDING` so prihajajoča, tudi današnja, zato velja `done + overdue + upcoming = total`.
3. `progress` dobita le lastnik in sprejeti varuh. Vsi drugi dobijo `null`, prav tako prošnja brez urnika (odprta ali preklicana).
4. Na strani prošnje je nad urnikom povzetek, npr. "7 / 9 opravljenih · 1 zamujeno · 1 prihajajoče".
5. Pri vsakem opravljenem zalivanju sta v urniku vidna čas (v časovnem pasu aplikacije) in opomba varuha, če jo je vpisal.

## Sprejemni kriteriji
- [x] Lastnik vidi vsa opravila prošnje, razvrščena po datumu, vsako s stanjem.
- [x] Povzetek prikaže število opravljenih, zamujenih in prihajajočih zalivanj.
- [x] Pri opravljenem zalivanju sta vidna čas in opomba varuha.
- [x] Napredek vidita le lastnik in sprejeti varuh; drugi uporabnik ga ne dobi niti v odgovoru API.
- [x] Čiste funkcije imajo enotne teste; `npm run lint` in `npm test` sta zelena (backend in frontend).

## Izven obsega
Povzetek na seznamu prošenj, obvestila lastniku, sprotno osveževanje strani, sprememba sheme baze, zaključek varstva in ocena (US-11).
