import type { PalaceId } from '@jaycee/qimen-data';
import { sefirot, sefirotMapping, type Sephirah } from '@jaycee/qimen-data/sefirot';
import type { ChartOverlay } from './chart-layers';

export function visibleSymbols({ layers, earthPlate, heavenPlate, doorPlate, deityPlate }: ChartOverlay, id: PalaceId) {
  return {
    earthStem: layers.includes('earth') ? earthPlate[id] : undefined,
    heavenStems: layers.includes('heaven') ? heavenPlate.palaces[id].heavenStems : undefined,
    starIds: layers.includes('stars') ? heavenPlate.palaces[id].starIds : [],
    doorId: layers.includes('doors') ? doorPlate.palaces[id] : null,
    deityId: layers.includes('deities') ? deityPlate[id] : null,
  };
}

export function palaceConvergence(palaceId: PalaceId, overlays: readonly ChartOverlay[]) {
  const contributions: Sephirah[] = [sefirotMapping.palaces[palaceId]];
  for (const overlay of overlays) {
    const { earthStem, heavenStems, starIds, doorId, deityId } = visibleSymbols(overlay, palaceId);
    if (earthStem) contributions.push(sefirotMapping.stems[earthStem]);
    // The second stem and star are hosted from Center 5 for display only.
    const mainStem = heavenStems?.[0];
    const [mainStar] = starIds;
    if (mainStem) contributions.push(sefirotMapping.stems[mainStem]);
    if (mainStar) contributions.push(sefirotMapping.stars[mainStar]);
    if (doorId) contributions.push(sefirotMapping.doors[doorId]);
    if (deityId) contributions.push(sefirotMapping.deities[deityId]);
  }
  const rows = sefirot.map(name => ({ name, count: contributions.filter(value => value === name).length }));
  return { rows, total: contributions.length, peak: Math.max(...rows.map(row => row.count)) };
}
