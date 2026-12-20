import { palaces, type PalaceId } from '@jaycee/qimen-data';
import { interpretationKeys, type Interpretation } from '@jaycee/qimen-data/sefirot';
import { methodIds, type AnalysisMethod } from './analysis-methods';
import { initialLayerSelection, normalizeLayerSelection, type LayerSelection } from './chart-layers';
import { chartTypes } from './chart-scales';

type DisplayPreferences = {
  methods: AnalysisMethod[];
  interpretations: Interpretation[];
};

function readDisplayPreferences(data?: { methods?: unknown; interpretations?: unknown }): DisplayPreferences {
  const { methods, interpretations } = data ?? {};
  return {
    methods: Array.isArray(methods) ? methodIds.filter(id => methods.includes(id)) : [],
    interpretations: Array.isArray(interpretations)
      ? interpretationKeys.filter(id => interpretations.includes(id)) : ['energy'],
  };
}

function storageKey(ownerId: string | undefined) {
  return `qimen:layers:v1:${ownerId ?? 'guest'}`;
}

export function readLayerPreferences(ownerId: string | undefined) {
  try {
    const raw = localStorage.getItem(storageKey(ownerId));
    const data = raw && JSON.parse(raw);
    if (data && chartTypes.every(({ id }) => Array.isArray(data.selection?.[id]))) {
      return {
        display: readDisplayPreferences(data.display),
        palaceId: palaces.find(({ id }) => id === data.palaceId)?.id ?? 'center',
        selection: normalizeLayerSelection(data.selection),
        checked: new Set<string>(ownerId && Array.isArray(data.checked)
          ? data.checked.filter((key: unknown) => typeof key === 'string') : []),
      };
    }
  } catch {
    // Storage can be blocked or contain malformed JSON.
  }
  return { selection: initialLayerSelection, checked: new Set<string>(), palaceId: 'center' as const, display: readDisplayPreferences() };
}

export function writeLayerPreferences(
  ownerId: string | undefined, selection: LayerSelection, checked: ReadonlySet<string>, palaceId: PalaceId,
  display: DisplayPreferences,
) {
  try {
    localStorage.setItem(storageKey(ownerId), JSON.stringify({ selection, palaceId, display, checked: ownerId ? [...checked] : [] }));
  } catch {
    // Keep the in-memory selection usable when storage is unavailable or full.
  }
}
