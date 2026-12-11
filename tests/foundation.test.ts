import { expect, it } from 'vitest';
import { palaces, southUpPalaceRows } from '@jaycee/qimen-data';
import { defaultHourMethod } from '@jaycee/qimen-engine';

it('preserves stable palace IDs and the traditional south-up Luo Shu order', () => {
  expect(new Set(palaces.map(({ id }) => id)).size).toBe(9);
  const numbers = southUpPalaceRows.map((row) => row.map(
    (id) => palaces.find((palace) => palace.id === id)?.luoShuNumber,
  ));
  expect(numbers).toEqual([[4, 9, 2], [3, 5, 7], [8, 1, 6]]);
  expect(palaces.find(({ id }) => id === 'center')?.trigram).toBeNull();
});

it('selects Zhi Run with Rotating Palace placement as the first Hour Qi Men method', () => {
  expect(defaultHourMethod).toBe('zhirun-rotating');
});
