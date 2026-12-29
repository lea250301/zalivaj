import { describe, expect, it } from 'vitest';
import { formatDate, formatRange, hasActiveFilters, plural, trustLabel, wateringLabel } from './utils.js';

describe('frontend utils', () => {
  it('formatira datum', () => {
    expect(formatDate('2026-11-01')).toBe('1. 11. 2026');
  });

  it('za prazen datum vrne prazen niz', () => {
    expect(formatDate('')).toBe('');
  });

  it('formatira datumski razpon', () => {
    expect(formatRange('2026-11-01', '2026-11-10')).toBe('1. 11. 2026 – 10. 11. 2026');
  });

  it('uporabi ednino pri številu 1', () => {
    expect(plural(1, 'varstvo', 'varstvi', 'varstva', 'varstev')).toBe('varstvo');
  });

  it('uporabi dvojino pri številu 2', () => {
    expect(plural(2, 'varstvo', 'varstvi', 'varstva', 'varstev')).toBe('varstvi');
  });

  it('uporabi množino pri številu 3', () => {
    expect(plural(3, 'varstvo', 'varstvi', 'varstva', 'varstev')).toBe('varstva');
  });

  it('uporabi množino pri številu 4', () => {
    expect(plural(4, 'varstvo', 'varstvi', 'varstva', 'varstev')).toBe('varstva');
  });

  it('uporabi množino pri številu 5', () => {
    expect(plural(5, 'varstvo', 'varstvi', 'varstva', 'varstev')).toBe('varstev');
  });

  it('pri pogostosti zalivanja 1 uporabi ednino', () => {
    expect(wateringLabel(1)).toBe('na 1 dan');
  });

  it('pri pogostosti zalivanja nad 1 uporabi obliko "dni"', () => {
    expect(wateringLabel(2)).toBe('na 2 dni');
    expect(wateringLabel(3)).toBe('na 3 dni');
    expect(wateringLabel(7)).toBe('na 7 dni');
  });

  it('novega varuha označi kot še neocenjenega', () => {
    expect(trustLabel(null)).toBe('Nov varuh – še brez ocen');
  });

  it('prikaže povprečno oceno z decimalno vejico', () => {
    expect(trustLabel({ averageRating: 4.5, completedSittings: 2 }))
      .toBe('★ 4,5 · 2 opravljeni varstvi');
  });

  it('zazna aktivne filtre', () => {
    expect(hasActiveFilters({ location: 'Rožna', from: '', to: '' })).toBe(true);
    expect(hasActiveFilters({ location: '', from: '2026-12-01', to: '' })).toBe(true);
  });

  it('prazni ali presledkovni filtri niso aktivni', () => {
    expect(hasActiveFilters({ location: '', from: '', to: '' })).toBe(false);
    expect(hasActiveFilters({ location: '   ', from: '', to: '' })).toBe(false);
  });
});
