import { Temporal } from '@js-temporal/polyfill';
import { resolveCivilTime } from './civil-time';
import type { CivilTime, CivilTimeInput } from './civil-time';

export const heavenlyStems = [
  'jia', 'yi', 'bing', 'ding', 'wu', 'ji', 'geng', 'xin', 'ren', 'gui',
] as const;

export const earthlyBranches = [
  'zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai',
] as const;

export type HeavenlyStem = typeof heavenlyStems[number];
export type EarthlyBranch = typeof earthlyBranches[number];
export type DayBoundary = 'midnight' | 'zi-start';

export interface Pillar {
  readonly cycleIndex: number;
  readonly stem: HeavenlyStem;
  readonly branch: EarthlyBranch;
}

export interface DayHourPillars {
  readonly civilTime: CivilTime;
  readonly dayBoundary: DayBoundary;
  readonly pillarDate: string;
  readonly day: Pillar;
  readonly hour: Pillar;
}

export interface DoubleHourInterval {
  readonly start: string;
  readonly end: string;
}

// Jia Zi day in the continuous sexagenary count.
const epoch = Temporal.PlainDate.from('2000-01-07');

function doubleHourIndex(hour: number): number {
  return Math.floor((hour + 1) / 2);
}

/** Returns the local clock bounds of the hour branch, with an exclusive end. */
export function calculateDoubleHourInterval(civilTime: CivilTime): DoubleHourInterval {
  const local = Temporal.PlainDateTime.from(civilTime.localDateTime);
  const start = local.toPlainDate().toPlainDateTime({ hour: 0 })
    .add({ hours: 2 * doubleHourIndex(local.hour) - 1 });
  return {
    start: start.toString({ smallestUnit: 'minute' }),
    end: start.add({ hours: 2 }).toString({ smallestUnit: 'minute' }),
  };
}

export function sexagenaryPillar(index: number): Pillar {
  if (!Number.isSafeInteger(index)) {
    throw new RangeError('The sexagenary index must be a safe integer.');
  }
  const cycleIndex = ((index % 60) + 60) % 60;
  return {
    cycleIndex,
    stem: heavenlyStems[cycleIndex % 10],
    branch: earthlyBranches[cycleIndex % 12],
  };
}

export function dayPillar(date: string): Pillar {
  if (!/^(?:\d{4}|[+-]\d{6})-\d{2}-\d{2}$/u.test(date)) {
    throw new RangeError('Use an ISO Gregorian date.');
  }
  return sexagenaryPillar(epoch.until(Temporal.PlainDate.from(date)).days);
}

export function calculateDayHourPillars(input: CivilTimeInput, dayBoundary: DayBoundary): DayHourPillars {
  const civilTime = resolveCivilTime(input);
  const local = Temporal.PlainDateTime.from(civilTime.localDateTime);
  const localDate = local.toPlainDate();
  const date = dayBoundary === 'zi-start' && local.hour === 23
    ? localDate.add({ days: 1 })
    : localDate;
  const day = sexagenaryPillar(epoch.until(date).days);
  const hourBranchIndex = doubleHourIndex(local.hour) % 12;
  const ziHourIndex = (day.cycleIndex % 5) * 12;

  return {
    civilTime,
    dayBoundary,
    pillarDate: date.toString(),
    day,
    hour: sexagenaryPillar(ziHourIndex + hourBranchIndex),
  };
}
