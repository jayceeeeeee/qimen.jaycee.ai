import type { DeityId, PalaceId } from '@jaycee/qimen-data';
import type { Dun } from './index';
import { clockwiseRing, rotationPalace } from './rotation';
import type { OuterPalaceId } from './rotation';

const deityOrder = {
  yang: ['chief', 'snake', 'moon', 'harmony', 'hook', 'phoenix', 'nine-earth', 'nine-heaven'],
  yin: ['chief', 'snake', 'moon', 'harmony', 'tiger', 'tortoise', 'nine-earth', 'nine-heaven'],
} as const satisfies Record<Dun, readonly DeityId[]>;

export type DeityPlate = Readonly<Record<PalaceId, DeityId | null>>;

export function calculateDeityPlate(dun: Dun, chiefStarPalaceId: PalaceId): DeityPlate {
  const anchor = clockwiseRing.indexOf(rotationPalace(chiefStarPalaceId));
  const direction = dun === 'yang' ? 1 : -1;
  const ringSize = clockwiseRing.length;
  const outerPlacements = Object.fromEntries(deityOrder[dun].map((id, index) => {
    const palaceId = clockwiseRing[(anchor + direction * index + ringSize) % ringSize];
    return [palaceId, id];
  })) as Record<OuterPalaceId, DeityId>;
  return { ...outerPlacements, center: null };
}
