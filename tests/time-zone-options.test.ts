import { expect, it } from 'vitest';
import { timeZoneOffsetLabel, timeZoneOptions } from '../apps/plotter/src/time-zone-options';

it('shows dated offsets beside city names, including fractional offsets', () => {
  const july = timeZoneOptions('2026-07-15T12:00');
  expect(july.find(({ id }) => id === 'Europe/Paris')?.label).toBe('UTC+02:00 · Paris · Europe');
  expect(july.find(({ id }) => id === 'Australia/Adelaide')?.label).toBe('UTC+09:30 · Adelaide · Australia');
  expect(timeZoneOffsetLabel('2026-01-15T12:00', 'Europe/Paris')).toBe('UTC+01:00');
});

it('orders the menu by signed UTC offset and places UTC in the zero-offset group', () => {
  const options = timeZoneOptions('2026-07-15T12:00');
  const sortedZones = ['Pacific/Honolulu', 'America/New_York', 'UTC', 'Europe/Paris', 'Australia/Adelaide'];
  expect(options.filter(({ id }) => sortedZones.includes(id)).map(({ id }) => id)).toEqual(sortedZones);
});

it('handles repeated, skipped, and incomplete local times in the menu', () => {
  expect(timeZoneOffsetLabel('2026-10-25T02:30', 'Europe/Paris')).toBe('UTC+02:00 / UTC+01:00');
  expect(timeZoneOffsetLabel('2026-03-29T02:30', 'Europe/Paris')).toBe('Local time skipped');
  expect(timeZoneOffsetLabel('', 'Europe/Paris')).toBe('');
  expect(timeZoneOffsetLabel('10000-01-01T00:00', 'Europe/Paris')).toBe('');
});
