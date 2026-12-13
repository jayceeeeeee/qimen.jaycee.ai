import { earthlyBranches } from '@jaycee/calendar';
import type { EarthlyBranch, Pillar } from '@jaycee/calendar';
import type { PalaceId } from '@jaycee/qimen-data';
import type { QiMenChart } from './index';

export const branchPalaces = {
  zi: 'north',
  chou: 'northeast', yin: 'northeast',
  mao: 'east',
  chen: 'southeast', si: 'southeast',
  wu: 'south',
  wei: 'southwest', shen: 'southwest',
  you: 'west',
  xu: 'northwest', hai: 'northwest',
} as const satisfies Record<EarthlyBranch, PalaceId>;

const horseByBranch = {
  shen: 'yin', zi: 'yin', chen: 'yin',
  yin: 'shen', wu: 'shen', xu: 'shen',
  si: 'hai', you: 'hai', chou: 'hai',
  hai: 'si', mao: 'si', wei: 'si',
} as const satisfies Record<EarthlyBranch, EarthlyBranch>;

export type ChartMarkers = Pick<QiMenChart, 'voidBranches' | 'horseBranch'>;

export function calculateChartMarkers(pillar: Pillar): ChartMarkers {
  const firstInXun = pillar.cycleIndex - pillar.cycleIndex % 10;
  const branchCount = earthlyBranches.length;
  return {
    voidBranches: [earthlyBranches[(firstInXun + 10) % branchCount], earthlyBranches[(firstInXun + 11) % branchCount]],
    horseBranch: horseByBranch[pillar.branch],
  };
}
