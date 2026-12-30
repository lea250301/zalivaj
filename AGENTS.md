# AGENTS.md – Zalivaj

Spletna aplikacija za varstvo sobnih rastlin: lastnik objavi prošnjo, varuh se prijavi, sistem ustvari urnik zalivanja.

## Ukazi
Baza (v korenu): `docker compose up -d db`

Backend (`cd backend`):
- namestitev: `npm ci`, nato `cp .env.example .env` in `npx prisma generate`
- baza: `npx prisma migrate dev`, `npx prisma db seed`
- zagon: `npm run dev` (API :3000, Swagger /api-docs)
- lint: `npm run lint` · testi: `npm test`

Frontend (`cd frontend`):
- namestitev: `npm ci` · zagon: `npm run dev` (:5173) · build: `npm run build`
- lint: `npm run lint` · testi: `npm test`

## Struktura
- `backend/src/routes/*.routes.js` – Express poti, Zod validacija vhodov
- `backend/src/services/*.service.js` – vsa poslovna pravila (ADR-0002, ADR-0003)
- `backend/src/middleware/` – auth (JWT), validate, upload, errorHandler
- `backend/prisma/` – schema.prisma, migrations/, seed.js
- `backend/openapi.yaml` – opis API (Swagger)
- `frontend/src/views/` strani, `components/` komponente, `api/` klici Axios, `stores/` Pinia, `router/`
- `docs/` – dokumentacija, `docs/adr/` odločitve, `docs/specs/` specifikacije
- `.github/workflows/ci-cd.yml` – CI/CD (lint, build, test, deploy)

## Dokumentacija – kdaj jo prebrati
- `docs/05-uporabniske-zgodbe.md` – pred vsako novo funkcionalnostjo (sprejemni kriteriji).
- `docs/03-podatkovni-model.md` – pred spremembo sheme ali poizvedb.
- `docs/04-arhitektura-in-tehnoloski-sklad.md` in `docs/adr/` – pred arhitekturno odločitvijo; nova odločitev = nov ADR po `docs/adr/adr-template.md`.
- `docs/06-wireframes.md`, `docs/wireframes/` – pred spremembo UI.
- `docs/specs/NNN-ime/` – spec.md, plan.md, tasks.md trenutne funkcionalnosti.

## Konvencije
- JavaScript (ES moduli) na obeh straneh (ADR-0009), 2 presledka, enojni narekovaji, podpičja.
- Datoteke: `ime.routes.js`, `ime.service.js`, test ob datoteki `ime.service.test.js`; Vue komponente PascalCase (`TaskRow.vue`), strani `*View.vue`.
- Identifikatorji v angleščini; komentarji, sporočila za uporabnika in imena testov v slovenščini.
- Poslovna pravila samo v services, nikoli v routes ali frontendu.
- Izpeljane vrednosti (zamujenost, ocena zaupanja) se izračunajo, ne shranjujejo (ADR-0007).
- Nova API končna točka: posodobi tudi `backend/openapi.yaml`.
- Napake mečemo s pomočniki iz `backend/src/utils/httpError.js` (`badRequest`, `forbidden`, `notFound`, `conflict` ...); `conflict` (409) za nedovoljen prehod stanja.
- Spremembe več tabel (npr. preklic, sprejem varuha) so v `prisma.$transaction` (ADR-0006); pogoj stanja v `updateMany` varuje pred sočasnimi zahtevami.
- Ali je dejanje dovoljeno (npr. `canCancel`), izračuna backend in ga vrne v odgovoru; frontend samo prikaže gumb.

## Pred oddajo spremembe
1. V vsakem spremenjenem delu (frontend/backend) poženi `npm run lint` in `npm test`.
2. Oddaj šele, ko sta oba zelena. Testov ne preskakuj in ne briši, da bi bili zeleni.
3. Sprememb v `coverage/` in `.wrangler/` ne commitaj (nastanejo ob zagonu testov); datoteke dodajaj posamično (ne `git add -A`).
4. Nova funkcionalnost gre po specifikacijskem toku: `docs/specs/NNN-ime/` (`spec.md` → `plan.md` → `tasks.md`), v `tasks.md` označuj opravljeno z `[x]`.

## Delo agenta na issueju (@pullfrog)

### 1. Razvrstitev (pred pisanjem kode)
- Določi Issue Type: `Bug` (nekaj ne deluje po zahtevah), `Task` (tehnično opravilo, popravek besedila ali UI) ali `Feature` (nova funkcionalnost za uporabnika).
- Dodaj natanko eno oznako: `size:small` (ena omejena sprememba, do približno 3 datoteke, brez sprememb sheme, API ali poslovnih pravil) ali `size:large` (vse drugo). Če nisi prepričan, izberi `size:large`.
- Če tipa ali oznake ne moreš nastaviti, to napiši v komentar na issueju.

### 2. Pristop
- `Bug` ali `Task` + `size:small`: naredi omejen popravek in ga preveri (lint, test; pri napaki dodaj test).
- `size:large`: najprej v komentarju na issueju napiši načrt in kaj boš preveril, nato implementiraj.
- `Feature`: najprej `docs/specs/NNN-ime/` (`spec.md` → `plan.md` → `tasks.md`), šele nato koda.

### 3. Oddaja
- PR v `main` z `Closes #N`, isto oznako velikosti kot issue in opisom, kaj si preveril.
- Ne spreminjaj datotek iz poglavja »Brez izrecne potrditve uporabnika«. Če jih naloga zahteva, dodaj `needs-human` in pojasni, zakaj.

### 4. Neuspešni popravki
- Če testi, CI ali pregled ne uspejo, popravi. Po največ 3 neuspešnih poskusih se ustavi, dodaj oznako `needs-human` in napiši, kaj si poskusil in kaj še ne deluje.

## Združevanje PR
- Obvezno preverjanje »Vrata za združitev« (`.github/workflows/merge-gate.yml`).
- Brez človeka: agentov PR za `Bug`/`Task` + `size:small`, s potrjenim `pullfrog-approval`, brez pripomb, brez `needs-human` in brez občutljivih datotek.
- Sicer človek odobri zadnjo verzijo (Approve); pri lastnem PR napiše komentar `/potrdi <sha zadnjega commita>`.
- Vrat, `CODEOWNERS` in pogojev agent ne spreminja.

## Brez izrecne potrditve uporabnika NE spreminjaj
- `backend/prisma/migrations/` in `backend/prisma/schema.prisma`
- `.github/workflows/`
- `.env`, `.env.*`, `docker-compose.yml`, `backend/Dockerfile`
- `.claude/settings.json`, `.mcp.json`
- odvisnosti v `package.json` (dodajanje paketov)

## Varnostne omejitve (`.claude/settings.json`)
- Brez branja `.env*` (razen `.env.example`) in ključev (`*.pem`, `*.key`).
- Prepovedano: `rm -rf`, `git push --force`, `git reset --hard`.
- Hook po vsakem urejanju zažene `eslint --fix` na spremenjeni datoteki.
