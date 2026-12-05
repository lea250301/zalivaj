import { describe, expect, it } from 'vitest';
import { openQuerySchema } from '../routes/requests.routes.js';
import { cancelBlocker, overlaps } from './request.service.js';

describe('overlaps', () => {
  it('brez meja vrne vse prošnje', () => {
    expect(overlaps('2026-12-01', '2026-12-05')).toBe(true);
  });

  it('prepozna prekrivanje obdobij', () => {
    expect(overlaps('2026-12-01', '2026-12-10', '2026-12-05', '2026-12-07')).toBe(true);
  });

  it('upošteva rob: prošnja, ki se konča na začetek filtra, ustreza', () => {
    expect(overlaps('2026-12-01', '2026-12-05', '2026-12-05', '2026-12-10')).toBe(true);
  });

  it('zavrne prošnjo pred obdobjem filtra', () => {
    expect(overlaps('2026-12-01', '2026-12-04', '2026-12-05', '2026-12-10')).toBe(false);
  });

  it('zavrne prošnjo po obdobju filtra', () => {
    expect(overlaps('2026-12-11', '2026-12-15', '2026-12-05', '2026-12-10')).toBe(false);
  });

  it('deluje s samo eno mejo', () => {
    expect(overlaps('2026-12-01', '2026-12-05', '2026-12-06')).toBe(false);
    expect(overlaps('2026-12-08', '2026-12-12', undefined, '2026-12-07')).toBe(false);
    expect(overlaps('2026-12-08', '2026-12-12', undefined, '2026-12-08')).toBe(true);
  });
});

describe('openQuerySchema', () => {
  it('sprejme prazne filtre', () => {
    expect(openQuerySchema.parse({})).toEqual({});
    expect(openQuerySchema.parse({ location: '', from: '', to: '' })).toEqual({});
  });

  it('sprejme veljavne filtre', () => {
    expect(openQuerySchema.parse({ location: ' Rožna ', from: '2026-12-01', to: '2026-12-10' })).toEqual({
      location: 'Rožna',
      from: '2026-12-01',
      to: '2026-12-10',
    });
  });

  it('zavrne neveljaven datum', () => {
    expect(openQuerySchema.safeParse({ from: 'včeraj' }).success).toBe(false);
  });

  it('zavrne končni datum pred začetnim', () => {
    const result = openQuerySchema.safeParse({ from: '2026-12-10', to: '2026-12-01' });
    expect(result.success).toBe(false);
    expect(result.error.issues[0].path).toEqual(['to']);
  });
});

describe('cancelBlocker', () => {
  const request = (status, startDate = '2026-12-10') => ({ status, startDate: new Date(`${startDate}T00:00:00.000Z`) });

  it('dovoli preklic odprte prošnje pred začetkom', () => {
    expect(cancelBlocker(request('OPEN'), '2026-12-05')).toBeNull();
  });

  it('dovoli preklic aktivne prošnje pred začetkom', () => {
    expect(cancelBlocker(request('ACTIVE'), '2026-12-09')).toBeNull();
  });

  it('prepove preklic na dan začetka', () => {
    expect(cancelBlocker(request('OPEN'), '2026-12-10')).toMatch(/že začeto/);
  });

  it('prepove preklic po začetku', () => {
    expect(cancelBlocker(request('ACTIVE'), '2026-12-12')).toMatch(/že začeto/);
  });

  it('prepove preklic zaključene in že preklicane prošnje', () => {
    expect(cancelBlocker(request('COMPLETED'), '2026-12-01')).toMatch(/odprto ali aktivno/);
    expect(cancelBlocker(request('CANCELLED'), '2026-12-01')).toMatch(/odprto ali aktivno/);
  });
});
