import { expect, it } from 'vitest';
import { solarTermsForYear } from '@jaycee/calendar';
import { calculateHourJu } from '@jaycee/qimen-engine';

function read(date: string, timeZone = 'Asia/Hong_Kong', dayBoundary: 'midnight' | 'zi-start' = 'midnight') {
  const localDateTime = date.includes('T') ? date : `${date}T12:00`;
  return calculateHourJu({
    chartType: 'hour',
    time: { localDateTime, timeZone },
    calendar: { clock: 'civil', dayBoundary },
  });
}

// Joey Yap, "Qi Extension Method", summer and winter examples from 1998.
it.each([
  ['1998-06-11', 'yang', 9, 'lower', 'mangzhong', false, '1998-06-01'],
  ['1998-06-15', 'yang', 9, 'lower', 'mangzhong', false, '1998-06-01'],
  ['1998-06-16', 'yin', 9, 'upper', 'xiazhi', false, '1998-06-16'],
  ['1998-06-21', 'yin', 3, 'middle', 'xiazhi', false, '1998-06-16'],
  ['1998-12-08', 'yin', 1, 'lower', 'daxue', false, '1998-11-28'],
  ['1998-12-12', 'yin', 1, 'lower', 'daxue', false, '1998-11-28'],
  ['1998-12-13', 'yin', 4, 'upper', 'daxue', true, '1998-12-13'],
  ['1998-12-18', 'yin', 7, 'middle', 'daxue', true, '1998-12-13'],
  ['1998-12-23', 'yin', 1, 'lower', 'daxue', true, '1998-12-13'],
  ['1998-12-27', 'yin', 1, 'lower', 'daxue', true, '1998-12-13'],
  ['1998-12-28', 'yang', 1, 'upper', 'dongzhi', false, '1998-12-28'],
  ['1999-01-02', 'yang', 7, 'middle', 'dongzhi', false, '1998-12-28'],
])('matches the 1998 book schedule on %s', (date, dun, ju, yuan, id, intercalated, upperYuanStartDate) => {
  expect(read(date)).toMatchObject({
    dun, ju, yuan,
    juBasis: { assignedTerm: { id }, intercalated, upperYuanStartDate },
  });
});

it.each([
  ['2026-06-19', 'yin', 9, 'upper', 'xiazhi', 'mangzhong', false],
  ['2027-12-10', 'yin', 1, 'lower', 'daxue', 'daxue', false],
  ['2027-12-11', 'yin', 4, 'upper', 'daxue', 'daxue', true],
  ['2027-12-16', 'yin', 7, 'middle', 'daxue', 'daxue', true],
  ['2027-12-22', 'yin', 1, 'lower', 'daxue', 'dongzhi', true],
  ['2027-12-26', 'yang', 1, 'upper', 'dongzhi', 'dongzhi', false],
])('matches the supplied daily calendar on %s', (date, dun, ju, yuan, scheduled, active, intercalated) => {
  expect(read(date)).toMatchObject({
    dun, ju, yuan,
    calendar: { activeSolarTerm: { id: active } },
    juBasis: { assignedTerm: { id: scheduled }, intercalated },
  });
});

it('repeats Mangzhong when the summer lead requires intercalation in the chart zone', () => {
  // The 2013 solstice fell on June 21 in Hong Kong and June 20 in Honolulu.
  expect(read('2013-06-12')).toMatchObject({
    dun: 'yang', ju: 6, yuan: 'upper',
    juBasis: { assignedTerm: { id: 'mangzhong' }, intercalated: true },
  });
  expect(read('2013-06-27')).toMatchObject({ dun: 'yin', ju: 9, yuan: 'upper' });
  expect(read('2013-06-12', 'Pacific/Honolulu')).toMatchObject({
    dun: 'yin', ju: 9, yuan: 'upper',
    juBasis: { assignedTerm: { id: 'xiazhi' }, intercalated: false },
  });
});

it('uses the strict greater-than-nine inclusive-count rule at the threshold', () => {
  // December 14 through December 22, 2015 is nine dates inclusive in Hong Kong.
  expect(read('2015-12-14')).toMatchObject({
    dun: 'yang', ju: 1, yuan: 'upper',
    juBasis: { assignedTerm: { id: 'dongzhi' }, intercalated: false },
  });
});

it('uses the selected day boundary when the Yin/Yang schedule changes', () => {
  expect(read('1998-12-27T23:30').dun).toBe('yin');
  expect(read('1998-12-27T23:30', 'Asia/Hong_Kong', 'zi-start').dun).toBe('yang');
});

it('preserves all 12 term blocks when two distant solstice targets are 165 days apart', () => {
  expect(read('3999-06-30', 'UTC')).toMatchObject({
    yuan: 'upper', dun: 'yin',
    juBasis: { assignedTerm: { id: 'xiazhi' }, intercalated: false },
  });
});

it.each(['0000-01-01', '2500-06-21', '9999-12-31'])('calculates a serializable Ju outside the book for %s', (date) => {
  const result = read(date, 'UTC');
  expect(result.ju).toBeGreaterThanOrEqual(1);
  expect(result.ju).toBeLessThanOrEqual(9);
  expect(JSON.parse(JSON.stringify(result))).toEqual(result);
});

it('matches the published Chai Bu middle-Yuan Yang 5 chart in Shanghai', () => {
  expect(calculateHourJu({
    chartType: 'hour',
    time: { localDateTime: '2027-02-06T10:00', timeZone: 'Asia/Shanghai' },
    method: 'chaibu-rotating',
    calendar: { clock: 'civil', dayBoundary: 'midnight' },
  })).toMatchObject({
    method: { id: 'chaibu-rotating' },
    dun: 'yang', ju: 5, yuan: 'middle',
    juBasis: { assignedTerm: { id: 'lichun' }, upperYuanStartDate: '2027-01-30', intercalated: false },
  });
});

it('switches Chai Bu at the astronomical boundary while Zhi Run stays in its scheduled block', () => {
  const winter = solarTermsForYear(2027).find(({ id }) => id === 'dongzhi')!;
  const civilCalendar = { clock: 'civil', dayBoundary: 'midnight' } as const;
  const input = {
    chartType: 'hour' as const,
    time: { instant: winter.instant, timeZone: 'Asia/Hong_Kong' },
    calendar: civilCalendar,
  };
  const before = new Date(Date.parse(winter.instant) - 1).toISOString();
  expect(calculateHourJu({
    ...input, time: { ...input.time, instant: before }, method: 'chaibu-rotating',
  })).toMatchObject({ dun: 'yin', ju: 1, yuan: 'lower', juBasis: { assignedTerm: { id: 'daxue' } } });
  expect(calculateHourJu({ ...input, method: 'chaibu-rotating' })).toMatchObject({
    dun: 'yang', ju: 4, yuan: 'lower', juBasis: { assignedTerm: winter, intercalated: false },
  });
  expect(calculateHourJu(input)).toMatchObject({
    method: { id: 'zhirun-rotating' },
    dun: 'yin', ju: 1, yuan: 'lower', juBasis: { assignedTerm: { id: 'daxue' }, intercalated: true },
  });
});
