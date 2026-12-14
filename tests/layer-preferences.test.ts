import { afterEach, expect, it, vi } from 'vitest';
import { initialLayerSelection } from '../apps/plotter/src/chart-layers';
import { readLayerPreferences, writeLayerPreferences } from '../apps/plotter/src/layer-preferences';

afterEach(() => { vi.unstubAllGlobals(); });

it('restores mixed layers and saved checks separately for guests and each account', () => {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: entries.get.bind(entries), setItem: entries.set.bind(entries) });
  const empty = { hour: [], day: [], month: [], year: [] };
  const selection = { ...empty, day: ['stars'], year: ['earth', 'doors'] } as const;
  const checked = new Set(['chart:1:heaven']);
  writeLayerPreferences(undefined, empty, new Set(), 'north');
  writeLayerPreferences('alice', selection, checked, 'east');
  expect(readLayerPreferences('alice')).toEqual({ selection, checked, palaceId: 'east' });
  expect(readLayerPreferences(undefined)).toEqual({ selection: empty, checked: new Set(), palaceId: 'north' });
  expect(readLayerPreferences('bob')).toEqual({ selection: initialLayerSelection, checked: new Set(), palaceId: 'center' });
  writeLayerPreferences('alice', empty, new Set(), 'west');
  expect(readLayerPreferences('alice')).toEqual({ selection: empty, checked: new Set(), palaceId: 'west' });
});

it('falls back to the default layers for invalid data or blocked storage', () => {
  for (const raw of ['{', '{"selection":{}}']) {
    vi.stubGlobal('localStorage', { getItem: () => raw });
    expect(readLayerPreferences(undefined).selection).toEqual(initialLayerSelection);
  }
  vi.stubGlobal('localStorage', undefined);
  expect(readLayerPreferences(undefined).selection).toEqual(initialLayerSelection);
  expect(() => writeLayerPreferences(undefined, initialLayerSelection, new Set(), 'center')).not.toThrow();
});

it('keeps restored layers when the palace is unknown', () => {
  const selection = { ...initialLayerSelection, day: ['stars'] };
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ selection, palaceId: 'invalid' }) });
  expect(readLayerPreferences(undefined)).toEqual({ selection, checked: new Set(), palaceId: 'center' });
});
