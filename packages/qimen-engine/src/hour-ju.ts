import { activeSolarTerm, calculateDayHourPillars, dayPillar, resolveCivilTime, solarTermsForYear } from '@jaycee/calendar';
import type { DayHourPillars, SolarTermId } from '@jaycee/calendar';
import type { LuoShuNumber } from '@jaycee/qimen-data';
import type { HourJu, QiMenInput } from './index';

export const defaultHourMethod = 'zhirun-rotating' as const;

const millisecondsPerDay = 86_400_000;
const daysPerYuan = 5;
const daysPerTerm = 3 * daysPerYuan;
const termsPerHalfYear = 12;
const daysPerHalfYear = termsPerHalfYear * daysPerTerm;
const maxInclusiveLead = 9;
const yuanNames = ['upper', 'middle', 'lower'] as const;

// Upper, middle and lower Ju from the Yanbo Diaosou Ge.
const juByTerm = {
  dongzhi: [1, 7, 4], xiaohan: [2, 8, 5], dahan: [3, 9, 6],
  lichun: [8, 5, 2], yushui: [9, 6, 3], jingzhe: [1, 7, 4],
  chunfen: [3, 9, 6], qingming: [4, 1, 7], guyu: [5, 2, 8],
  lixia: [4, 1, 7], xiaoman: [5, 2, 8], mangzhong: [6, 3, 9],
  xiazhi: [9, 3, 6], xiaoshu: [8, 2, 5], dashu: [7, 1, 4],
  liqiu: [2, 5, 8], chushu: [1, 4, 7], bailu: [9, 3, 6],
  qiufen: [7, 1, 4], hanlu: [6, 9, 3], shuangjiang: [5, 8, 2],
  lidong: [6, 9, 3], xiaoxue: [5, 8, 2], daxue: [4, 7, 1],
} as const satisfies Record<SolarTermId, readonly [LuoShuNumber, LuoShuNumber, LuoShuNumber]>;

function civilDayNumber(date: string): number {
  // Treat Gregorian date labels as UTC midnights for subtraction across DST.
  return Date.parse(`${date}T00:00:00Z`) / millisecondsPerDay;
}

function dateForCivilDay(day: number): string {
  return new Date(day * millisecondsPerDay).toISOString().split('T')[0];
}

export function calculateHourJu(input: QiMenInput): HourJu {
  const pillars = calculateDayHourPillars(input.time, input.calendar.dayBoundary);
  const year = new Date(`${pillars.civilTime.localDateTime}Z`).getUTCFullYear();
  if (year < 0 || year > 9999) {
    throw new RangeError('Hour Qi Men accepts four-digit Gregorian local years.');
  }

  return input.method === 'chaibu-rotating'
    ? calculateChaiBuJu(pillars)
    : calculateZhiRunJu(pillars, year);
}

function calculateChaiBuJu(pillars: DayHourPillars): HourJu {
  const term = activeSolarTerm(pillars.civilTime.instant);
  const daysSinceUpper = pillars.day.cycleIndex % daysPerTerm;
  const yuanIndex = Math.floor(daysSinceUpper / daysPerYuan);
  const upperYuanStartDate = dateForCivilDay(civilDayNumber(pillars.pillarDate) - daysSinceUpper);
  return {
    chartType: 'hour',
    method: { id: 'chaibu-rotating', version: '0.1.0' },
    calendar: { ...pillars, activeSolarTerm: term },
    dun: term.longitudeDegrees >= 270 || term.longitudeDegrees < 90 ? 'yang' : 'yin',
    ju: juByTerm[term.id][yuanIndex],
    yuan: yuanNames[yuanIndex],
    juBasis: { assignedTerm: term, upperYuanStartDate, intercalated: false },
  };
}

function calculateZhiRunJu(pillars: DayHourPillars, year: number): HourJu {
  const { timeZone, instant } = pillars.civilTime;
  const currentDay = civilDayNumber(pillars.pillarDate);
  const terms = [year - 1, year, year + 1].flatMap(solarTermsForYear);
  const solstices = terms.flatMap((term, termIndex) => {
    if (term.id !== 'dongzhi' && term.id !== 'xiazhi') return [];
    const date = resolveCivilTime({ instant: term.instant, timeZone }).localDateTime.split('T')[0];
    const daysSinceUpper = dayPillar(date).cycleIndex % daysPerTerm;
    const priorUpper = civilDayNumber(date) - daysSinceUpper;
    const shift = daysSinceUpper + 1 > maxInclusiveLead ? daysPerTerm : 0;
    return [{ termIndex, targetDay: priorUpper + shift }];
  });

  // A full solar year spans more than two 180-day schedules. Only the immediately
  // preceding solstice can constrain this start to keep all twelve term blocks intact.
  const schedule = solstices.slice(1).map((solstice, index) => ({
    termIndex: solstice.termIndex,
    startDay: Math.max(solstice.targetDay, solstices[index].targetDay + daysPerHalfYear),
  }));
  const halfYear = schedule.reverse().find(({ startDay }) => startDay <= currentDay);
  if (!halfYear) throw new Error('No Zhi Run solstice schedule covers this date.');

  const dayOffset = currentDay - halfYear.startDay;
  const dun = terms[halfYear.termIndex].id === 'dongzhi' ? 'yang' : 'yin';
  const blockIndex = Math.floor(dayOffset / daysPerTerm);
  const assignedTerm = terms[halfYear.termIndex + Math.min(blockIndex, termsPerHalfYear - 1)];
  const yuanIndex = Math.floor((dayOffset % daysPerTerm) / daysPerYuan);
  const upperYuanStartDate = dateForCivilDay(halfYear.startDay + blockIndex * daysPerTerm);
  const instantTimestamp = Date.parse(instant);
  const astronomicalTerm = terms.reverse().find((term) => Date.parse(term.instant) <= instantTimestamp);
  if (!astronomicalTerm) throw new Error('No astronomical solar term covers this instant.');

  return {
    chartType: 'hour',
    method: { id: defaultHourMethod, version: '0.1.0' },
    calendar: { ...pillars, activeSolarTerm: astronomicalTerm },
    dun,
    ju: juByTerm[assignedTerm.id][yuanIndex],
    yuan: yuanNames[yuanIndex],
    juBasis: { assignedTerm, upperYuanStartDate, intercalated: blockIndex >= termsPerHalfYear },
  };
}
