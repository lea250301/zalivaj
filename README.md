# Zalivaj

**Zalivaj** je spletna aplikacija za organizacijo varstva sobnih rastlin med študenti in sosedi. Lastnik pred odhodom objavi prošnjo za varstvo, sosedje se nanjo prijavijo, lastnik izbere varuha, sistem pa samodejno ustvari urnik zalivanja. Varuh opravila sproti odkljuka, lastnik spremlja napredek na daljavo in na koncu varuha oceni.

## Tehnologije

| Področje | Tehnologije |
|---|---|
| Frontend | Vue 3, Vite, Vue Router, Pinia, Axios |
| Backend | Node.js, Express, Prisma, Zod, Multer, date-fns |
| Podatkovna baza | PostgreSQL |
| Avtentikacija | JWT (jsonwebtoken), bcrypt (bcryptjs) |
| Lokalni razvoj | Docker Compose, nodemon, Swagger UI, Git |

## Lokalni zagon

### Zahteve

- [Node.js](https://nodejs.org/) 20 ali novejši
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (za podatkovno bazo)

### 1. Podatkovna baza

V korenu projekta zaženite PostgreSQL:

```bash
docker compose up -d db
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows (PowerShell): copy .env.example .env
npx prisma migrate dev    # ustvari tabele
npx prisma db seed        # naloži testne podatke
npm run dev               # API na http://localhost:3000, Swagger na http://localhost:3000/api-docs
```

### 3. Frontend

V novem terminalu:

```bash
cd frontend
npm install
npm run dev               # aplikacija na http://localhost:5173
```

### Testni računi

| Vloga | E-pošta | Geslo |
|---|---|---|
| Administrator | `admin@zalivaj.test` | `admin123` |
| Lastnica | `ana@zalivaj.test` | `test123` |
| Varuh | `luka@zalivaj.test` | `test123` |
| Varuh | `marko@zalivaj.test` | `test123` |

## Stanje razvoja (MVP)

- [x] US-01 – Registracija in prijava
- [x] US-02 – Profili rastlin
- [x] US-03 – Ustvarjanje prošnje za varstvo
- [x] US-05 – Prijava na prošnjo
- [x] US-06 – Izbira varuha
- [x] US-07 – Samodejni urnik zalivanja
- [x] US-08 – Nadzorna plošča varuha in odkljukanje opravil

## Dokumentacija

- [01 – Zasnova rešitve](docs/01-zasnova-resitve.md)
- [02 – Funkcionalnosti in obseg](docs/02-funkcionalnosti-in-obseg.md)
- [03 – Podatkovni model](docs/03-podatkovni-model.md)
- [04 – Arhitektura in tehnološki sklad](docs/04-arhitektura-in-tehnoloski-sklad.md)
- [05 – Uporabniške zgodbe](docs/05-uporabniske-zgodbe.md)
- [06 – Wireframes](docs/06-wireframes.md)
- [Arhitekturne odločitve (ADR)](docs/adr/)

## Struktura repozitorija

```
frontend/   Vue aplikacija
backend/    REST API (Node.js + Express + Prisma)
docs/       dokumentacija, wireframes in ADR
```

## Razvojni proces

Projekt sledi GitHub Flow: vsaka sprememba nastane na svoji veji in se v `main` združi prek pull requesta. Naloge so vodene kot GitHub Issues na tabli GitHub Projects.

# Zalivaj

[![CI/CD](https://github.com/lea250301/zalivaj/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/lea250301/zalivaj/actions/workflows/ci-cd.yml)

## Aplikacija

[Aplikacijo odpri tukaj](https://zalivaj-frontend.pages.dev/)

## CI/CD cevovod

- **Lint:** preveri slog kode v frontendu in backendu.
- **Build:** zgradi frontend in backend Docker sliko ter shrani artefakte.
- **Test:** izvede teste frontenda in backenda.
- **Deploy:** objavi frontend na Cloudflare Pages in backend na Render.

### Združevanje in samodejna združitev
Pogoje preverja `.github/workflows/merge-gate.yml` (status »Vrata za združitev«), pravila za agenta so v `AGENTS.md`.

- Samodejno: agentov PR za `Bug`/`Task` + `size:small`, s potrjenim `pullfrog-approval`, brez pripomb, brez `needs-human` in brez občutljivih datotek.
- Sicer človek odobri zadnjo verzijo; pri lastnem PR napiše komentar `/potrdi <sha zadnjega commita>`.

Nastavitve, ki iz repozitorija niso vidne:
- GitHub, pravila za `main`: obvezna preverjanja `Gradnja`, `Preverjanje kode`, `Testi`, `E2E testi`, `MegaLinter` in `Vrata za združitev`; »Require review from Code Owners« z 0 obveznimi odobritvami; Merge Queue.
- GitHub: »Allow auto-merge«. Spremembe datotek iz `CODEOWNERS`, ki jih odpre lastnica sama, združi z izjemo (bypass) za administratorja, ker lastnega PR ne more odobriti.
- Pullfrog, Review PRs: »Allow Pullfrog to approve PRs«, »Review Pullfrog's own PRs«, »approval verdict as a Check« in »Auto-merge approved PRs«.

## Agentno programiranje

Projekt je pripravljen za delo s kodirnim agentom **Claude Code**.

### Kako ga zaženemo
1. Kloniraj repozitorij in preklopi na želeno vejo, namesti odvisnosti (`npm ci` v `backend/` in `frontend/`, ukazi so v `AGENTS.md`).
2. Za GitHub MCP nastavi osebni žeton v okoljski spremenljivki, nikoli ga ne zapisuj v repozitorij:
   - PowerShell: `$env:GITHUB_PAT = "github_pat_..."`
   - macOS/Linux: `export GITHUB_PAT="github_pat_..."`
3. V korenu projekta zaženi `claude`. Ob prvem zagonu potrdi MCP strežnik `github`, z `/mcp` preveri povezavo.

### Pregled datotek za agenta
| Datoteka | Namen |
|---|---|
| `AGENTS.md` | navodila za agenta: ukazi, struktura, konvencije, pravila pred oddajo, prepovedana področja |
| `CLAUDE.md` | uvozi `AGENTS.md` (`@AGENTS.md`) |
| `.claude/skills/nova-api-koncna-tocka/` | skill: dodajanje nove API končne točke (route, service, Zod, OpenAPI, test) |
| `.claude/skills/pisanje-testov/` | skill: pisanje testov Vitest po konvencijah projekta |
| `.claude/settings.json` | varnostne omejitve (prepoved branja `.env` in ključev, `rm -rf`, `git push --force`) in hook |
| `.claude/hooks/lint-changed.sh` | po urejanju `.js`/`.vue` datoteke zažene `eslint --fix` |
| `.mcp.json` | konfiguracija MCP strežnika GitHub (žeton iz `GITHUB_PAT`) |
| `docs/specs/001-filtriranje-prosenj/` | specifikacijski tok: `spec.md`, `plan.md`, `tasks.md` |
| `docs/05-uporabniske-zgodbe.md`, `docs/adr/` | uporabniške zgodbe in arhitekturne odločitve, ki jih agent bere pred delom |