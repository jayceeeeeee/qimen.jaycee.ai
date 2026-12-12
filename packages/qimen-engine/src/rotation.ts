import type { PalaceId } from '@jaycee/qimen-data';

export const clockwiseRing = [
  'north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest',
] as const satisfies readonly PalaceId[];

export type OuterPalaceId = typeof clockwiseRing[number];

export function rotationPalace(palaceId: PalaceId): OuterPalaceId {
  return palaceId === 'center' ? 'southwest' : palaceId;
}
