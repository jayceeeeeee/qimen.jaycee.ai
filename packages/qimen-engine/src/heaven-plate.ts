import { sexagenaryPillar } from '@jaycee/calendar';
import type { Pillar } from '@jaycee/calendar';
import { palaces, stars } from '@jaycee/qimen-data';
import type { PalaceId, StarId } from '@jaycee/qimen-data';
import type { EarthPlate } from './earth-plate';
import type { PlateStem, QiMenChart } from './index';
import { clockwiseRing, rotationPalace } from './rotation';

const xunStems = ['wu', 'ji', 'geng', 'xin', 'ren', 'gui'] as const;

const starByHome = Object.fromEntries(
  Object.entries(stars).map(([id, star]) => [star.homePalaceId, id]),
) as Readonly<Record<PalaceId, StarId>>;

export interface HeavenPlacement {
  readonly heavenStems: readonly PlateStem[];
  readonly starIds: readonly StarId[];
}

export interface HeavenPlate extends Pick<QiMenChart, 'xunHead' | 'chiefStar'> {
  readonly palaces: Readonly<Record<PalaceId, HeavenPlacement>>;
  readonly centerHostPalaceId: PalaceId;
}

function earthStemPalace(earthPlate: EarthPlate, stem: PlateStem): PalaceId {
  const palace = palaces.find(({ id }) => earthPlate[id] === stem);
  if (!palace) throw new RangeError(`The Earth Plate is missing the stem ${stem}.`);
  return palace.id;
}

export function calculateHeavenPlate(earthPlate: EarthPlate, hour: Pillar): HeavenPlate {
  const xun = Math.floor(hour.cycleIndex / 10);
  const hiddenStem = xunStems[xun];
  if (!hiddenStem || !Number.isInteger(hour.cycleIndex)) {
    throw new RangeError('The hour pillar cycle index must be an integer from 0 to 59.');
  }
  const xunHead = { pillar: sexagenaryPillar(xun * 10), hiddenStem };
  const homePalaceId = earthStemPalace(earthPlate, hiddenStem);
  const hourStem = hour.stem === 'jia' ? hiddenStem : hour.stem;
  const palaceId = rotationPalace(earthStemPalace(earthPlate, hourStem));
  const shift = clockwiseRing.indexOf(palaceId) - clockwiseRing.indexOf(rotationPalace(homePalaceId));
  const ringSize = clockwiseRing.length;
  const centerHostIndex = clockwiseRing.indexOf('southwest');
  const centerHostPalaceId = clockwiseRing[(centerHostIndex + shift + ringSize) % ringSize];

  const outerPlacements = Object.fromEntries(clockwiseRing.map((destination, index) => {
    const origin = clockwiseRing[(index - shift + ringSize) % ringSize];
    const placement: HeavenPlacement = origin === 'southwest'
      ? { heavenStems: [earthPlate[origin], earthPlate.center], starIds: [starByHome[origin], 'tian-qin'] }
      : { heavenStems: [earthPlate[origin]], starIds: [starByHome[origin]] };
    return [destination, placement];
  })) as Record<typeof clockwiseRing[number], HeavenPlacement>;

  return {
    xunHead,
    chiefStar: { entityId: starByHome[homePalaceId], homePalaceId, palaceId },
    centerHostPalaceId,
    palaces: { ...outerPlacements, center: { heavenStems: [], starIds: [] } },
  };
}
