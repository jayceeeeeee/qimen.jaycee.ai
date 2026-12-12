import { palaces } from '@jaycee/qimen-data';
import type { LuoShuNumber, PalaceId } from '@jaycee/qimen-data';

export type PeriodLuckPlate = Readonly<Record<PalaceId, LuoShuNumber>>;

export function calculatePeriodLuckPlate(ju: LuoShuNumber): PeriodLuckPlate {
  return Object.fromEntries(palaces.map(({ id, luoShuNumber }) => [
    id, ((luoShuNumber + ju + 3) % 9 + 1) as LuoShuNumber,
  ])) as PeriodLuckPlate;
}
