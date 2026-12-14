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
    for (const stem of heavenStems ?? []) contributions.push(sefirotMapping.stems[stem]);
    for (const star of starIds) contributions.push(sefirotMapping.stars[star]);
    if (doorId) contributions.push(sefirotMapping.doors[doorId]);
    if (deityId) contributions.push(sefirotMapping.deities[deityId]);
  }
  const rows = sefirot.map(name => ({ name, count: contributions.filter(value => value === name).length }));
  return { rows, total: contributions.length, peak: Math.max(...rows.map(row => row.count)) };
}
