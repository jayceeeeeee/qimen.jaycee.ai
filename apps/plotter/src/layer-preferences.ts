import { palaces, type PalaceId } from '@jaycee/qimen-data';
import { initialLayerSelection, normalizeLayerSelection, type LayerSelection } from './chart-layers';
import { chartTypes } from './chart-scales';

function storageKey(ownerId: string | undefined) {
  return `qimen:layers:v1:${ownerId ?? 'guest'}`;
}

export function readLayerPreferences(ownerId: string | undefined) {
  try {
    const raw = localStorage.getItem(storageKey(ownerId));
    const data = raw && JSON.parse(raw);
    if (data && chartTypes.every(({ id }) => Array.isArray(data.selection?.[id]))) {
      return {
        palaceId: palaces.find(({ id }) => id === data.palaceId)?.id ?? 'center',
        selection: normalizeLayerSelection(data.selection),
        checked: new Set<string>(ownerId && Array.isArray(data.checked)
          ? data.checked.filter((key: unknown) => typeof key === 'string') : []),
      };
    }
  } catch {
    // Storage can be blocked or contain malformed JSON.
  }
  return { selection: initialLayerSelection, checked: new Set<string>(), palaceId: 'center' as const };
}

export function writeLayerPreferences(
  ownerId: string | undefined, selection: LayerSelection, checked: ReadonlySet<string>, palaceId: PalaceId,
) {
  try {
    localStorage.setItem(storageKey(ownerId), JSON.stringify({ selection, palaceId, checked: ownerId ? [...checked] : [] }));
  } catch {
    // Keep the in-memory selection usable when storage is unavailable or full.
  }
}
