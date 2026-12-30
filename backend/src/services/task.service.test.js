import { describe, expect, it } from 'vitest';
import { canSeeProgress, isOverdue, summarizeProgress } from './task.service.js';

const task = (status, dueDate) => ({ status, dueDate: new Date(`${dueDate}T00:00:00.000Z`) });

describe('isOverdue', () => {
  it('neopravljeno zalivanje s preteklim datumom je zamujeno', () => {
    expect(isOverdue(task('PENDING', '2026-12-04'), '2026-12-05')).toBe(true);
  });

  it('današnje in prihodnje zalivanje ni zamujeno', () => {
    expect(isOverdue(task('PENDING', '2026-12-05'), '2026-12-05')).toBe(false);
    expect(isOverdue(task('PENDING', '2026-12-06'), '2026-12-05')).toBe(false);
  });

  it('opravljeno zalivanje s preteklim datumom ni zamujeno', () => {
    expect(isOverdue(task('DONE', '2026-12-04'), '2026-12-05')).toBe(false);
  });
});

describe('summarizeProgress', () => {
  it('prešteje opravljena, zamujena in prihajajoča zalivanja', () => {
    const tasks = [
      task('DONE', '2026-12-01'),
      task('DONE', '2026-12-03'),
      task('PENDING', '2026-12-04'),
      task('PENDING', '2026-12-06'),
      task('PENDING', '2026-12-07'),
      task('PENDING', '2026-12-08'),
    ];
    expect(summarizeProgress(tasks, '2026-12-05')).toEqual({ total: 6, done: 2, overdue: 1, upcoming: 3 });
  });

  it('današnje neopravljeno zalivanje šteje med prihajajoča', () => {
    expect(summarizeProgress([task('PENDING', '2026-12-05')], '2026-12-05')).toEqual({
      total: 1,
      done: 0,
      overdue: 0,
      upcoming: 1,
    });
  });

  it('vrne null, če prošnja nima urnika', () => {
    expect(summarizeProgress([], '2026-12-05')).toBeNull();
  });
});

describe('canSeeProgress', () => {
  const request = { ownerId: 'lastnik', sitterId: 'varuh' };

  it('dovoli vpogled lastniku in sprejetemu varuhu', () => {
    expect(canSeeProgress(request, 'lastnik')).toBe(true);
    expect(canSeeProgress(request, 'varuh')).toBe(true);
  });

  it('zavrne drugega uporabnika', () => {
    expect(canSeeProgress(request, 'drugi')).toBe(false);
    expect(canSeeProgress({ ownerId: 'lastnik', sitterId: null }, 'drugi')).toBe(false);
  });
});
