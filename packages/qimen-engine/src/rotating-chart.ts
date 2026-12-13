import { calculateDayHourPillars, calculateSolarPillars } from '@jaycee/calendar';
import type { Pillar } from '@jaycee/calendar';
import { calculateChartMarkers } from './chart-markers';
import { calculateDeityPlate } from './deity-plate';
import { calculateDoorPlate } from './door-plate';
import { calculateEarthPlate } from './earth-plate';
import { calculateHeavenPlate } from './heaven-plate';
import { calculateHourJu } from './hour-ju';
import { calculatePeriodJu } from './period-ju';
import { calculatePeriodLuckPlate } from './period-luck-plate';
import type { ChartType, HourJu, QiMenInput } from './index';
import type { PeriodJu } from './period-ju';

export type FourPillars = Readonly<Record<ChartType, Pillar>>;
export type ChartJu = HourJu | PeriodJu;
export type RotatingChartInput = QiMenInput | (Omit<QiMenInput, 'chartType' | 'method'> & {
  readonly chartType: Exclude<ChartType, 'hour'>;
});

export function calculateRotatingChart(input: RotatingChartInput) {
  const hourJu = input.chartType === 'hour' ? calculateHourJu(input) : undefined;
  const calendar = hourJu?.calendar ?? calculateDayHourPillars(input.time, input.calendar.dayBoundary);
  const { solarYear, year, month } = calculateSolarPillars(calendar.civilTime.instant);
  const { day, hour } = calendar;
  const pillars: FourPillars = { year, month, day, hour };
  const structure = input.chartType === 'hour' ? hourJu! : calculatePeriodJu(input.chartType, calendar, solarYear, year);
  const pillar = pillars[input.chartType];
  const earthPlate = calculateEarthPlate(structure);
  const heavenPlate = calculateHeavenPlate(earthPlate, pillar);
  const doorPlate = calculateDoorPlate(structure.dun, pillar, heavenPlate);
  const deityPlate = calculateDeityPlate(structure.dun, heavenPlate.chiefStar.palaceId);
  const periodLuckPlate = calculatePeriodLuckPlate(structure.ju);

  return { structure, pillars, earthPlate, heavenPlate, doorPlate, deityPlate, periodLuckPlate, ...calculateChartMarkers(pillar) };
}
