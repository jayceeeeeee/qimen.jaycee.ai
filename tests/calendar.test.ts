import { describe, expect, it } from 'vitest';
import {
  activeSolarTerm, calculateDayHourPillars, calculateDoubleHourInterval, calculateYearMonthPillars, dayPillar, resolveCivilTime,
  sexagenaryPillar, solarTermsForYear,
} from '@jaycee/calendar';

describe('double-hour intervals', () => {
  it.each([
    ['2026-12-12T08:59:59', '2026-12-12T07:00', '2026-12-12T09:00'],
    ['2026-12-12T09:00', '2026-12-12T09:00', '2026-12-12T11:00'],
    ['2026-12-31T23:30', '2026-12-31T23:00', '2027-01-01T01:00'],
    ['2027-01-01T00:30', '2026-12-31T23:00', '2027-01-01T01:00'],
  ])('returns the local bounds around %s', (localDateTime, start, end) => {
    const civilTime = resolveCivilTime({ localDateTime, timeZone: 'Europe/Paris' });
    expect(calculateDoubleHourInterval(civilTime)).toEqual({ start, end });
  });
});

describe('solar year and month pillars', () => {
  it('switches both pillars at Lichun', () => {
    const lichun = solarTermsForYear(2026).find(({ id }) => id === 'lichun')!;
    const before = new Date(Date.parse(lichun.instant) - 1).toISOString();
    expect(calculateYearMonthPillars(before)).toMatchObject({
      year: { stem: 'yi', branch: 'si' }, month: { stem: 'ji', branch: 'chou' },
    });
    expect(calculateYearMonthPillars(lichun.instant)).toMatchObject({
      year: { stem: 'bing', branch: 'wu' }, month: { stem: 'geng', branch: 'yin' },
    });
  });

  it('starts the Zi month at Daxue and keeps it through the winter solstice', () => {
    const terms = solarTermsForYear(2026);
    const daxue = terms.find(({ id }) => id === 'daxue')!;
    const dongzhi = terms.find(({ id }) => id === 'dongzhi')!;
    const before = new Date(Date.parse(daxue.instant) - 1).toISOString();
    expect(calculateYearMonthPillars(before).month).toMatchObject({ stem: 'ji', branch: 'hai' });
    expect(calculateYearMonthPillars(daxue.instant).month).toMatchObject({ stem: 'geng', branch: 'zi' });
    expect(calculateYearMonthPillars(dongzhi.instant)).toEqual(calculateYearMonthPillars(daxue.instant));
    expect(calculateYearMonthPillars('2027-01-01T00:00:00Z')).toEqual(calculateYearMonthPillars(daxue.instant));
  });
});

describe('Gregorian civil time', () => {
  it('resolves an explicit zone even when UTC falls on the previous date', () => {
    expect(resolveCivilTime({ localDateTime: '2026-06-21T00:30', timeZone: 'Asia/Hong_Kong' }))
      .toEqual({
        instant: '2026-06-20T16:30:00.000Z',
        localDateTime: '2026-06-21T00:30:00.000',
        timeZone: 'Asia/Hong_Kong',
        utcOffset: '+08:00',
      });
  });

  it('rejects invalid date, local offsets, invalid zone and excess instant precision', () => {
    expect(() => dayPillar('2025-02-29')).toThrow(RangeError);
    expect(dayPillar('2024-02-29').cycleIndex).toBe(59);
    expect(dayPillar('2024-03-01').cycleIndex).toBe(0);
    expect(() => resolveCivilTime({ localDateTime: '2026-06-21T09:00+02:00', timeZone: 'UTC' })).toThrow(RangeError);
    expect(() => resolveCivilTime({ localDateTime: '2026-06-21T09:00', timeZone: 'Europe/Invalid' })).toThrow(RangeError);
    expect(() => resolveCivilTime({ instant: '2026-06-21T09:00:00.0001Z', timeZone: 'UTC' })).toThrow(RangeError);
  });

  it('rejects Paris DST gaps and overlaps by default', () => {
    for (const localDateTime of ['2026-03-29T02:30', '2026-10-25T02:30']) {
      expect(() => resolveCivilTime({ localDateTime, timeZone: 'Europe/Paris' })).toThrow(RangeError);
    }
  });

  it('resolves both occurrences of a repeated hour with explicit disambiguation', () => {
    const input = { localDateTime: '2026-10-25T02:30', timeZone: 'Europe/Paris' };
    const earlier = resolveCivilTime({ ...input, disambiguation: 'earlier' });
    const later = resolveCivilTime({ ...input, disambiguation: 'later' });
    expect(earlier.instant).toBe('2026-10-25T00:30:00.000Z');
    expect(later.instant).toBe('2026-10-25T01:30:00.000Z');
    expect(resolveCivilTime({ instant: later.instant, timeZone: input.timeZone })).toEqual(later);
  });
});

describe('sexagenary cycle and pillars', () => {
  it('anchors Jia Zi to 2000-01-07 and wraps in both directions', () => {
    expect(dayPillar('2000-01-07')).toEqual({ cycleIndex: 0, stem: 'jia', branch: 'zi' });
    expect(dayPillar('2000-01-06')).toEqual({ cycleIndex: 59, stem: 'gui', branch: 'hai' });
    expect(sexagenaryPillar(60)).toEqual(sexagenaryPillar(0));
    expect(sexagenaryPillar(-1)).toEqual(sexagenaryPillar(59));
  });

  it('matches the Hong Kong Observatory and Joey Yap for the summer-solstice day in 2026', () => {
    expect(dayPillar('2026-06-21')).toEqual({ cycleIndex: 2, stem: 'bing', branch: 'yin' });
  });

  it('applies the Five Rats sequence on Jia days and crosses branch boundaries', () => {
    const read = (clock: string) => calculateDayHourPillars(
      { localDateTime: `2000-01-07T${clock}`, timeZone: 'UTC' }, 'midnight',
    ).hour;
    expect(read('00:59')).toMatchObject({ stem: 'jia', branch: 'zi' });
    expect(read('01:00')).toMatchObject({ stem: 'yi', branch: 'chou' });
    expect(read('03:00')).toMatchObject({ stem: 'bing', branch: 'yin' });
  });

  it('applies the chosen 23:00 or midnight day change consistently to both pillars', () => {
    const input = { localDateTime: '2000-01-07T23:00', timeZone: 'UTC' };
    expect(calculateDayHourPillars(input, 'midnight')).toMatchObject({
      pillarDate: '2000-01-07', day: { stem: 'jia', branch: 'zi' }, hour: { stem: 'jia', branch: 'zi' },
    });
    expect(calculateDayHourPillars(input, 'zi-start')).toMatchObject({
      pillarDate: '2000-01-08', day: { stem: 'yi', branch: 'chou' }, hour: { stem: 'bing', branch: 'zi' },
    });
  });
});

describe('solar terms', () => {
  it('returns all 24 crossings in chronological order', () => {
    const terms = solarTermsForYear(2026);
    expect(terms).toHaveLength(24);
    expect(new Set(terms.map(({ id }) => id)).size).toBe(24);
    expect(terms.map(({ instant }) => instant)).toEqual(terms.map(({ instant }) => instant).sort());
    expect(terms[0]).toMatchObject({ id: 'xiaohan', longitudeDegrees: 285 });
    expect(terms[23]).toMatchObject({ id: 'dongzhi', longitudeDegrees: 270 });
  });

  it.each([
    ['chunfen', '2026-03-20T14:46:00Z'],
    ['xiazhi', '2026-06-21T08:25:00Z'],
    ['dongzhi', '2026-12-21T20:50:00Z'],
  ])('matches the HKO almanac crossing for %s within five minutes', (id, reference) => {
    const term = solarTermsForYear(2026).find((candidate) => candidate.id === id);
    expect(term).toBeDefined();
    expect(Math.abs(Date.parse(term!.instant) - Date.parse(reference))).toBeLessThan(5 * 60_000);
  });

  it('switches at the computed instant, including a one-millisecond boundary', () => {
    const summer = solarTermsForYear(2026)[11];
    expect(activeSolarTerm(new Date(Date.parse(summer.instant) - 1).toISOString()).id).toBe('mangzhong');
    expect(activeSolarTerm(summer.instant)).toEqual(summer);
  });

  it('carries winter solstice across the new year', () => {
    expect(activeSolarTerm('2027-01-01T00:00:00Z')).toEqual(solarTermsForYear(2026)[23]);
  });

  it.each([0, 42, 1589, 2500, 9999])('calculates crossings algorithmically in Gregorian UTC year %s', (year) => {
    const terms = solarTermsForYear(year);
    const yearPrefix = String(year).padStart(4, '0');
    expect(terms).toHaveLength(24);
    expect(terms[0].instant.startsWith(`${yearPrefix}-01-`)).toBe(true);
    expect(terms[23].instant.startsWith(`${yearPrefix}-12-`)).toBe(true);
  });

  it('finds the active term even when the previous year ends with Xiaohan', () => {
    const previous = solarTermsForYear(9998);
    expect(activeSolarTerm('9999-01-01T00:00:00Z')).toEqual(previous[previous.length - 1]);
    expect(previous[previous.length - 1].id).toBe('xiaohan');
  });
});
