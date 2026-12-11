import { SearchSunLongitude, SunPosition } from 'astronomy-engine';
import { parseUtcInstant } from './civil-time';

// Longitude order beginning with Xiaohan at 285 degrees.
export const solarTermIds = [
  'xiaohan', 'dahan', 'lichun', 'yushui', 'jingzhe', 'chunfen',
  'qingming', 'guyu', 'lixia', 'xiaoman', 'mangzhong', 'xiazhi',
  'xiaoshu', 'dashu', 'liqiu', 'chushu', 'bailu', 'qiufen',
  'hanlu', 'shuangjiang', 'lidong', 'xiaoxue', 'daxue', 'dongzhi',
] as const;

export type SolarTermId = typeof solarTermIds[number];

export interface SolarTerm {
  readonly id: SolarTermId;
  readonly longitudeDegrees: number;
  readonly instant: string;
}

function findTerm(index: number, start: Date): SolarTerm {
  const longitudeDegrees = (285 + 15 * index) % 360;
  // Consecutive crossings are about 15 days apart.
  const crossing = SearchSunLongitude(longitudeDegrees, start, 22);
  if (!crossing) {
    throw new Error(`Astronomy Engine could not find ${solarTermIds[index]} after ${start.toISOString()}.`);
  }
  return { id: solarTermIds[index], longitudeDegrees, instant: crossing.date.toISOString() };
}

function validateYear(year: number): void {
  if (!Number.isInteger(year) || year < -1 || year > 10000) {
    throw new RangeError('Provide a Gregorian UTC year from -1 through 10000.');
  }
}

export function solarTermsForYear(year: number): readonly SolarTerm[] {
  validateYear(year);
  return calculateTerms(year);
}

function calculateTerms(year: number): SolarTerm[] {
  // setUTCFullYear preserves ISO years 0–99. Date.UTC treats them as 1900–1999.
  const startOfYear = new Date(0);
  startOfYear.setUTCFullYear(year, 0, 1);
  const endOfYear = new Date(0);
  endOfYear.setUTCFullYear(year + 1, 0, 1);

  // Start before January 1 to include a crossing at the beginning of that date.
  let start = new Date(startOfYear);
  start.setUTCDate(0);
  const solarSector = Math.floor(SunPosition(start).elon / 15);
  let index = (solarSector + 1 - 19 + 24) % 24;
  const terms: SolarTerm[] = [];

  while (true) {
    const term = findTerm(index, start);
    start = new Date(term.instant);
    if (start >= endOfYear) return terms;
    if (start >= startOfYear) terms.push(term);
    index = (index + 1) % solarTermIds.length;
  }
}

export function activeSolarTerm(utcInstant: string): SolarTerm {
  const timestamp = parseUtcInstant(utcInstant).epochMilliseconds;
  const year = new Date(timestamp).getUTCFullYear();
  validateYear(year);
  const active = calculateTerms(year).reverse().find((term) => Date.parse(term.instant) <= timestamp);
  if (active) return active;
  const previous = calculateTerms(year - 1);
  return previous[previous.length - 1];
}
