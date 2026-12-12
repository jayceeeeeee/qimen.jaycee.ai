import { resolveCivilTime, solarPillarInterval, solarTermsForYear } from '@jaycee/calendar';
import type { DayHourPillars, Pillar, SolarTermId } from '@jaycee/calendar';
import type { LuoShuNumber } from '@jaycee/qimen-data';
import type { ChartType, Dun, Yuan } from './index';

type PeriodChartType = Exclude<ChartType, 'hour'>;

interface Structure {
  readonly dun: Dun;
  readonly ju: LuoShuNumber;
  readonly yuan: Yuan;
}

export interface PeriodJu extends Structure {
  readonly chartType: PeriodChartType;
  readonly calendar: DayHourPillars;
  readonly interval: { readonly start: string; readonly end: string } | null;
}

const yuanOrder = ['upper', 'middle', 'lower'] as const;
const yinStructures = [1, 4, 7] as const;
// In Joey Yap's Month Charts, head branches Zi, Chou and Yin start Ju 1, 7 and 4.
const monthYuanByHeadBranch = [0, 2, 1] as const;
const dayCycles = {
  dongzhi: { dun: 'yang', ju: 1, yuan: 'upper' },
  yushui: { dun: 'yang', ju: 7, yuan: 'middle' },
  guyu: { dun: 'yang', ju: 4, yuan: 'lower' },
  xiazhi: { dun: 'yin', ju: 9, yuan: 'upper' },
  chushu: { dun: 'yin', ju: 3, yuan: 'middle' },
  shuangjiang: { dun: 'yin', ju: 6, yuan: 'lower' },
} as const satisfies Partial<Record<SolarTermId, Structure>>;

function isDayCycleTerm(id: SolarTermId): id is keyof typeof dayCycles {
  return Object.hasOwn(dayCycles, id);
}

function calculateDayStructure(calendar: DayHourPillars): Structure {
  const { civilTime, pillarDate, day } = calendar;
  const utcYear = new Date(civilTime.instant).getUTCFullYear();
  const term = [...solarTermsForYear(utcYear)].reverse().find(({ id, instant }) =>
    isDayCycleTerm(id) && resolveCivilTime({ instant, timeZone: civilTime.timeZone }).localDateTime.split('T')[0] <= pillarDate,
  );
  // Early January still belongs to the previous December solstice cycle.
  const cycle = term && isDayCycleTerm(term.id) ? dayCycles[term.id] : dayCycles.dongzhi;
  const dayOffset = (cycle.dun === 'yang' ? 1 : -1) * day.cycleIndex;
  const ju = (((cycle.ju - 1 + dayOffset) % 9 + 9) % 9 + 1) as LuoShuNumber;
  return { ...cycle, ju };
}

export function calculatePeriodJu(
  chartType: PeriodChartType,
  calendar: DayHourPillars,
  solarYear: number,
  yearPillar: Pillar,
): PeriodJu {
  if (chartType === 'day') {
    return { chartType, calendar, ...calculateDayStructure(calendar), interval: null };
  }

  // The head year of each five-year group starts with Jia or Ji.
  const headBranch = (yearPillar.cycleIndex - yearPillar.cycleIndex % 5) % 12;
  const sixtyYearCycle = Math.floor((solarYear - 1864) / 60);
  const yuanIndex = chartType === 'month'
    ? monthYuanByHeadBranch[headBranch % 3]
    : (sixtyYearCycle % 3 + 3) % 3;
  return {
    chartType, calendar, dun: 'yin', ju: yinStructures[yuanIndex], yuan: yuanOrder[yuanIndex],
    interval: solarPillarInterval(calendar.civilTime.instant, chartType),
  };
}
