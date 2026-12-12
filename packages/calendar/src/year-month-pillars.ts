import { parseUtcInstant } from './civil-time';
import { sexagenaryPillar } from './sexagenary';
import type { Pillar } from './sexagenary';
import { activeSolarTerm, solarTermsForYear } from './solar-terms';

export interface YearMonthPillars {
  readonly year: Pillar;
  readonly month: Pillar;
}

export function calculateYearMonthPillars(utcInstant: string): YearMonthPillars {
  const timestamp = parseUtcInstant(utcInstant).epochMilliseconds;
  const utcYear = new Date(timestamp).getUTCFullYear();
  const terms = solarTermsForYear(utcYear);
  const lichun = terms.find(({ id }) => id === 'lichun');
  if (!lichun) throw new Error('No Lichun crossing was found for this year.');
  const solarYear = timestamp < Date.parse(lichun.instant) ? utcYear - 1 : utcYear;
  const year = sexagenaryPillar(solarYear - 1984);

  const term = terms.filter(({ instant }) => Date.parse(instant) <= timestamp).at(-1)
    ?? activeSolarTerm(utcInstant);
  // The Yin month begins at 315°, with another month starting every 30°.
  const monthFromYin = Math.floor(((term.longitudeDegrees - 315 + 360) % 360) / 30);
  // Five Tigers. Jia/Ji start with Bing Yin, then the starting pair advances by 12.
  const firstMonth = 2 + (year.cycleIndex % 5) * 12;

  return { year, month: sexagenaryPillar(firstMonth + monthFromYin) };
}
