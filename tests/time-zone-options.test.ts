import { expect, it } from 'vitest';
import { timeZoneGroups } from '../apps/plotter/src/time-zone-options';

it('localizes time zone labels without changing their identifiers', () => {
  const options = timeZoneGroups('2026-07-15T12:00', 'Europe/Paris', 'fr').flatMap((group) => group.options);
  expect(options).toContainEqual({ id: 'Europe/London', label: 'Londres · Europe' });
  expect(options).toContainEqual({ id: 'America/New_York', label: 'New York · Amérique' });
});

it('shows plain city names and includes the initial browser zone even when it is an alias', () => {
  const july = timeZoneGroups('2026-07-15T12:00', 'US/Eastern').flatMap(({ options }) => options);
  expect(july.find(({ id }) => id === 'Europe/Paris')?.label).toBe('Paris · Europe');
  expect(july.find(({ id }) => id === 'Australia/Adelaide')?.label).toBe('Adelaide · Australia');
  expect(july.find(({ id }) => id === 'US/Eastern')?.label).toBe('Eastern · US');
});

it('starts at UTC, then orders positive offsets and negative offsets in increasing order', () => {
  const groups = timeZoneGroups('2026-07-15T12:00', 'Europe/Paris');
  const options = groups.flatMap(({ options }) => options);
  const sortedZones = ['UTC', 'Europe/Paris', 'Australia/Adelaide', 'Pacific/Honolulu', 'America/New_York'];
  expect(groups[0].label).toBe('UTC+00:00');
  expect(options[0]).toEqual({ id: 'UTC', label: 'UTC' });
  expect(options.filter(({ id }) => sortedZones.includes(id)).map(({ id }) => id)).toEqual(sortedZones);
});

it('groups cities by the date-specific offset, including daylight saving changes', () => {
  const winter = timeZoneGroups('2026-01-15T12:00', 'Europe/Paris');
  const summer = timeZoneGroups('2026-07-15T12:00', 'Europe/Paris');
  const summerGroup = summer.find(({ label }) => label === 'UTC+02:00');
  expect(winter.find(({ label }) => label === 'UTC+01:00')?.options.map(({ id }) => id)).toContain('Europe/Paris');
  expect(summerGroup?.options.map(({ id }) => id)).toEqual(expect.arrayContaining(['Africa/Johannesburg', 'Europe/Paris']));
  expect(summer.find(({ label }) => label === 'UTC+09:30')?.options.map(({ id }) => id)).toContain('Australia/Adelaide');
});
