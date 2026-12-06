import { formatDay, formatMonth, parseIsoDate, toIsoDate } from '@/lib/dates';
import { deletionWarning } from '@/features/categories/deletion-warning';
import type { Category } from '@/api/types';

describe('dates', () => {
  it('formats days without timezone shifts', () => {
    expect(formatDay('2026-11-10')).toBe('10 Nov');
    expect(formatDay('2026-01-01', true)).toBe('1 Jan 2026');
    expect(formatDay('2026-12-31', true)).toBe('31 Dec 2026');
  });

  it('formats months', () => {
    expect(formatMonth('2026-11')).toBe('November 2026');
    expect(formatMonth('2027-01')).toBe('January 2027');
  });

  it('round-trips ISO dates through local midnight', () => {
    const date = parseIsoDate('2026-11-05');

    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(10);
    expect(date.getDate()).toBe(5);
    expect(toIsoDate(date)).toBe('2026-11-05');
    expect(toIsoDate(new Date(2026, 0, 9))).toBe('2026-01-09');
  });
});

describe('deletionWarning', () => {
  const base: Category = {
    id: 1,
    name: 'Pets',
    type: 'expense',
    color: null,
    icon: null,
    parent_id: null,
    is_custom: true,
  };

  it('says when a category is unused', () => {
    expect(deletionWarning(base)).toBe('This category is not used anywhere yet.');
  });

  it('lists what will change, with correct plurals', () => {
    const warning = deletionWarning({
      ...base,
      usage: { transactions: 1, budgets: 2, rules: 1, recurring: 0 },
    });

    expect(warning).toContain('1 transaction and 0 recurring schedules will become uncategorised.');
    expect(warning).toContain('Its 2 budgets and 1 smart rule will be deleted.');
  });
});
