# Spec 001 – Brskanje in filtriranje odprtih prošenj (US-04)

Vir: `docs/05-uporabniske-zgodbe.md`, US-04 (F4).

## Cilj
Varuh na strani "Odprte prošnje" filtrira prošnje po lokaciji in datumih, da hitro najde take, ki jih lahko prevzame.

## Obstoječe stanje
- `GET /api/requests/open` vrne vse odprte prošnje drugih uporabnikov (varuhove lastne prošnje so že izključene).
- Stran `OpenRequestsView.vue` prikaže seznam brez filtrov; ob praznem seznamu piše "Trenutno ni odprtih prošenj."

## Zahteve
1. API sprejme neobvezna query parametra `location` (iskanje po lokaciji, brez razlikovanja velikih/malih črk) in `from` / `to` (datuma `YYYY-MM-DD`).
2. Filter po datumih vrne le prošnje, katerih obdobje se prekriva z izbranim obdobjem [from, to].
3. Filtra se kombinirata (logični in). Brez parametrov je odziv enak kot doslej.
4. Neveljavni datumi ali `to` pred `from` vrnejo 400 s sporočilom po poljih.
5. Frontend ima obrazec s poljem za lokacijo in poljema od/do ter gumb za ponastavitev filtra.
6. Ko nobena prošnja ne ustreza filtrom, se prikaže "Nobena odprta prošnja ne ustreza filtrom". Brez filtrov ostane obstoječe sporočilo.
7. Vsaka prošnja na seznamu še naprej kaže lokacijo, datume in število rastlin.

## Sprejemni kriteriji
- [ ] Seznam kaže le prošnje `OPEN` drugih uporabnikov (lastne se nikoli ne pokažejo).
- [ ] Filter `location=Rožna` prikaže le prošnje, katerih lokacija vsebuje "Rožna".
- [ ] Filter `from`/`to` prikaže le prošnje s prekrivajočim se obdobjem (vključno z robom: prošnja 1.–5. 12. ustreza filtru 5.–10. 12.).
- [ ] Kombinacija lokacije in datumov deluje.
- [ ] Brez ujemanja se prikaže sporočilo "Nobena odprta prošnja ne ustreza filtrom".
- [ ] Neveljaven datum ali `to < from` → 400.
- [ ] Čista funkcija za preverjanje prekrivanja ima enotne teste; `npm run lint` in `npm test` sta zelena.

## Izven obsega
Stranjenje, razvrščanje, filtriranje po številu rastlin, spremembe sheme baze.
