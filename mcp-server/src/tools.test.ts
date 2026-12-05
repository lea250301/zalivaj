import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { cancelRequestShape, createPlantShape, createRequestShape, dateRangeError, dateSchema } from './tools.js';

const validId = '11111111-1111-4111-8111-111111111111';

describe('dateSchema', () => {
  it('sprejme veljaven datum', () => {
    expect(dateSchema.safeParse('2026-12-10').success).toBe(true);
  });

  it('zavrne napačno obliko in neobstoječ datum', () => {
    expect(dateSchema.safeParse('10.12.2026').success).toBe(false);
    expect(dateSchema.safeParse('2026-13-45').success).toBe(false);
  });
});

describe('dateRangeError', () => {
  it('vrne napako, če je konec pred začetkom', () => {
    expect(dateRangeError('2026-12-10', '2026-12-01')).not.toBeNull();
  });

  it('dovoli enak dan in manjkajoče datume', () => {
    expect(dateRangeError('2026-12-10', '2026-12-10')).toBeNull();
    expect(dateRangeError(undefined, '2026-12-10')).toBeNull();
  });
});

describe('create_request', () => {
  const schema = z.object(createRequestShape);
  const valid = { startDate: '2026-12-10', endDate: '2026-12-15', location: 'Rožna dolina', plantIds: [validId] };

  it('sprejme veljaven vnos', () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it('zavrne prazen seznam rastlin in neveljaven ID', () => {
    expect(schema.safeParse({ ...valid, plantIds: [] }).success).toBe(false);
    expect(schema.safeParse({ ...valid, plantIds: ['abc'] }).success).toBe(false);
  });
});

describe('create_plant', () => {
  const schema = z.object(createPlantShape);

  it('zahteva ime in pogostost zalivanja vsaj 1 dan', () => {
    expect(schema.safeParse({ name: 'Monstera', wateringEveryDays: 7 }).success).toBe(true);
    expect(schema.safeParse({ name: 'Monstera', wateringEveryDays: 0 }).success).toBe(false);
    expect(schema.safeParse({ wateringEveryDays: 7 }).success).toBe(false);
  });

  it('zavrne neznano stopnjo svetlobe', () => {
    expect(schema.safeParse({ name: 'Fikus', wateringEveryDays: 5, light: 'EXTREME' }).success).toBe(false);
  });
});

describe('cancel_request', () => {
  it('zahteva UUID prošnje', () => {
    const schema = z.object(cancelRequestShape);
    expect(schema.safeParse({ requestId: validId }).success).toBe(true);
    expect(schema.safeParse({ requestId: '123' }).success).toBe(false);
  });
});