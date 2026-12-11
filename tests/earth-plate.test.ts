import { expect, it } from 'vitest';
import { palaces } from '@jaycee/qimen-data';
import { calculateEarthPlate, calculateHourJu } from '@jaycee/qimen-engine';

// Qimena's worked Yang 5 chart, in numerical Luo Shu order.
it('matches the published Yang 5 earth plate through numerical wraparound', () => {
  const plate = calculateEarthPlate({ dun: 'yang', ju: 5 });
  expect(palaces.map(({ id }) => plate[id])).toEqual([
    'gui', 'ding', 'bing', 'yi', 'wu', 'ji', 'geng', 'xin', 'ren',
  ]);
});

it('places the Earth Plate of Joey Yap’s summer 1998 Yin 9 date', () => {
  const hourJu = calculateHourJu({
    chartType: 'hour',
    time: { localDateTime: '1998-06-16T12:00', timeZone: 'Asia/Hong_Kong' },
    calendar: { clock: 'civil', dayBoundary: 'midnight' },
  });
  const plate = calculateEarthPlate(hourJu);
  expect(palaces.map(({ id }) => plate[id])).toEqual([
    'yi', 'bing', 'ding', 'gui', 'ren', 'xin', 'geng', 'ji', 'wu',
  ]);
});

it.each(['yin', 'yang'] as const)('fills every palace with a distinct stem for all %s Ju', (dun) => {
  for (const { id, luoShuNumber: ju } of palaces) {
    const plate = calculateEarthPlate({ dun, ju });
    expect(plate[id]).toBe('wu');
    expect(new Set(Object.values(plate)).size).toBe(9);
  }
});
