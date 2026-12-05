# Zalivaj MCP strežnik

MCP strežnik, prek katerega kodirni agent (npr. Claude Code) uporablja aplikacijo Zalivaj. Strežnik teče lokalno (stdio) in kliče obstoječi REST API backenda; poslovna pravila ostanejo v backendu.

## Zagon
1. Zaženi backend (`docker compose up -d db`, v `backend/`: `npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`).
2. Ustvari ločen račun za agenta (npr. prek strani za registracijo ali `POST /api/auth/register`).
3. Nastavi okoljske spremenljivke (glej `.env.example`; pravih vrednosti ne shranjuj v repozitorij):
   - `ZALIVAJ_API_URL` (privzeto `http://localhost:3000`)
   - `ZALIVAJ_AGENT_EMAIL`
   - `ZALIVAJ_AGENT_PASSWORD`
4. `cd mcp-server && npm ci && npm run build`
5. Strežnik je v korenskem `.mcp.json` vpisan kot `zalivaj`. V Claude Code ga odobri z `/mcp`.

Razvoj: `npm run lint`, `npm test`, `npm run build`.

## Orodja
| Orodje | Tip | Opis |
|---|---|---|
| `list_my_plants` | branje | Rastline agentovega računa |
| `list_open_requests` | branje | Odprte prošnje drugih uporabnikov, filtri `location`, `from`, `to` |
| `create_plant` | pisanje | Doda rastlino (`name`, `wateringEveryDays`, neobvezno `species`, `waterAmountMl`, `light`, `notes`) |
| `create_request` | pisanje | Ustvari prošnjo (`startDate`, `endDate`, `location`, `plantIds`, neobvezno `note`) |
| `cancel_request` | pisanje | Prekliče lastno prošnjo (`requestId`), le pred začetkom (US-13) |

Argumenti so validirani z Zod (UUID, datumi `YYYY-MM-DD`, dolžine, končni datum ni pred začetnim). Napake API-ja se vrnejo agentu kot rezultat z `isError`.

## Viri
- `zalivaj://data-model`: opis podatkovnega modela (`docs/03-podatkovni-model.md`): entitete, polja in statusi.

## Varnost
Poverilnice se berejo samo iz okoljskih spremenljivk. Agent ima navaden uporabniški račun, zato lahko dela le to, kar lahko običajen uporabnik (npr. prekliče samo lastne prošnje).

## Primer uporabe z agentom
Ukaz agentu: *"Dodaj rastlino Monstera (zalivanje na 7 dni), ustvari prošnjo za varstvo od 20. do 25. decembra 2026 v Rožni dolini in jo nato prekliči."*

Agent kliče orodja po vrsti:
1. `create_plant` (name: "Monstera", wateringEveryDays: 7) → vrne `id` rastline
2. `create_request` (startDate: "2026-12-20", endDate: "2026-12-25", location: "Rožna dolina", plantIds: [id]) → prošnja `OPEN`
3. `cancel_request` (requestId) → status `CANCELLED`

![PRIKZA](image.png)