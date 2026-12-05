---
name: pisanje-testov
description: Uporabi pri pisanju ali dopolnjevanju avtomatskih testov (Vitest) v backendu ali frontendu tega projekta, v skladu z obstoječimi konvencijami.
---

# Pisanje testov (Vitest)

Vzorca: `backend/src/services/schedule.service.test.js` in `frontend/src/utils.test.js`.

## Konvencije
- Test leži ob datoteki, ki jo testira: `ime.service.js` → `ime.service.test.js`.
- Uvozi: `import { describe, expect, it } from 'vitest';`
- Ena `describe` na funkcijo, `it` z opisom v slovenščini, ki pove pričakovano vedenje (npr. `it('vrne prazen urnik, če ni rastlin', ...)`).
- Testiraj čiste funkcije brez baze in omrežja. Logiko, ki je zapletena s Prismo, izloči v čisto funkcijo in testiraj njo.
- Datume v testih podajaj izrecno (`new Date('2026-11-01T00:00:00.000Z')`), nikoli odvisno od današnjega datuma.
- Pokrij: običajen primer, robne primere (prazen vnos, meje intervalov) in napačen vnos.
- Testov ne preskakuj (`it.skip`) in ne briši, da bi bili zeleni.

## Zagon
- Backend: `cd backend && npm test`
- Frontend: `cd frontend && npm test`
- Ob zagonu se spremenijo datoteke v `coverage/`; teh sprememb ne commitaj.
