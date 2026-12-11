import { palaces } from '@jaycee/qimen-data';
import type { PalaceId } from '@jaycee/qimen-data';
import type { HourJu, PlateStem } from './index';

const earthStems = [
  'wu', 'ji', 'geng', 'xin', 'ren', 'gui', 'ding', 'bing', 'yi',
] as const satisfies readonly PlateStem[];

export type EarthPlate = Readonly<Record<PalaceId, PlateStem>>;

export function calculateEarthPlate({ dun, ju }: Pick<HourJu, 'dun' | 'ju'>): EarthPlate {
  const direction = dun === 'yang' ? 1 : -1;
  const palaceCount = earthStems.length;
  return Object.fromEntries(palaces.map(({ id, luoShuNumber }) => {
    const offset = (luoShuNumber - ju) * direction;
    return [id, earthStems[(offset + palaceCount) % palaceCount]];
  })) as EarthPlate;
}
