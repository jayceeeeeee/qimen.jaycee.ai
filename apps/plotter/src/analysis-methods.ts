import { deities, doors, heavenlyStemNames, stars } from '@jaycee/qimen-data';
import { sefirotMapping, type Sephirah } from '@jaycee/qimen-data/sefirot';

type SymbolName = { chineseName: string } & ({ englishName: string } | { pinyin: string });

function tags<Key extends string>(mapping: Record<Key, Sephirah>, symbols: Record<Key, SymbolName>) {
  const result = new Map<Sephirah, SymbolName>();
  for (const key of Object.keys(mapping) as Key[]) {
    result.set(mapping[key], symbols[key]);
  }
  return result;
}

export const analysisMethods = {
  'deity-invocation': { label: 'Deity invocation', missing: 'No deity', tags: tags(sefirotMapping.deities, deities) },
  doors: { label: 'Doors', missing: 'No door', tags: tags(sefirotMapping.doors, doors) },
  stars: { label: 'Stars', missing: 'No star', tags: tags(sefirotMapping.stars, stars) },
  stems: { label: 'Stems', missing: 'No stem', tags: tags(sefirotMapping.stems, heavenlyStemNames) },
};

export type AnalysisMethod = keyof typeof analysisMethods;

export const methodIds = Object.keys(analysisMethods) as AnalysisMethod[];
