import type { Pillar } from '@jaycee/calendar';
import { doors, palaces } from '@jaycee/qimen-data';
import type { DoorId, PalaceId } from '@jaycee/qimen-data';
import type { HeavenPlate } from './heaven-plate';
import type { Dun, QiMenChart } from './index';
import { clockwiseRing, rotationPalace } from './rotation';
import type { OuterPalaceId } from './rotation';

const doorByHome = Object.fromEntries(
  Object.entries(doors).map(([id, door]) => [door.homePalaceId, id]),
) as Readonly<Record<OuterPalaceId, DoorId>>;

export interface DoorPlate {
  readonly palaces: Readonly<Record<PalaceId, DoorId | null>>;
  readonly chiefDoor: QiMenChart['chiefDoor'];
}

export function calculateDoorPlate(dun: Dun, hour: Pillar, heaven: HeavenPlate): DoorPlate {
  const homePalaceId = heaven.chiefStar.homePalaceId;
  const home = palaces.find(({ id }) => id === homePalaceId)!;
  const steps = hour.cycleIndex - heaven.xunHead.pillar.cycleIndex;
  const direction = dun === 'yang' ? 1 : -1;
  const palaceCount = palaces.length;
  const landingNumber = (home.luoShuNumber - 1 + direction * steps + palaceCount) % palaceCount + 1;
  const landing = palaces.find(({ luoShuNumber }) => luoShuNumber === landingNumber)!;

  const origin = rotationPalace(homePalaceId);
  const palaceId = rotationPalace(landing.id);
  const shift = clockwiseRing.indexOf(palaceId) - clockwiseRing.indexOf(origin);
  const ringSize = clockwiseRing.length;
  const outerPlacements = Object.fromEntries(clockwiseRing.map((destination, index) => {
    const source = clockwiseRing[(index - shift + ringSize) % ringSize];
    return [destination, doorByHome[source]];
  })) as Record<OuterPalaceId, DoorId>;

  return {
    chiefDoor: { entityId: doorByHome[origin], homePalaceId, palaceId },
    palaces: { ...outerPlacements, center: null },
  };
}
