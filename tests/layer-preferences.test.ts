import { afterEach, expect, it, vi } from 'vitest';
import { initialLayerSelection } from '../apps/plotter/src/chart-layers';
import { readLayerPreferences, writeLayerPreferences } from '../apps/plotter/src/layer-preferences';

afterEach(() => { vi.unstubAllGlobals(); });

const defaults = { methods: [], interpretations: ['energy'] } as const;
const hidden = { methods: [], interpretations: [] };

it('restores mixed layers and saved checks separately for guests and each account', () => {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: entries.get.bind(entries), setItem: entries.set.bind(entries) });
  const empty = { hour: [], day: [], month: [], year: [] };
  const selection = { ...empty, day: ['stars'], year: ['earth', 'doors'] } as const;
  const checked = new Set(['chart:1:heaven']);
  writeLayerPreferences(undefined, empty, new Set(), 'north', { methods: ['stars'], interpretations: ['energy'] });
  writeLayerPreferences('alice', selection, checked, 'east', { methods: ['doors', 'stems'], interpretations: ['body', 'question'] });
  expect(readLayerPreferences('alice')).toEqual({ selection, checked, palaceId: 'east',
    display: { methods: ['doors', 'stems'], interpretations: ['body', 'question'] } });
  expect(readLayerPreferences(undefined)).toEqual({ selection: empty, checked: new Set(), palaceId: 'north',
    display: { methods: ['stars'], interpretations: ['energy'] } });
  expect(readLayerPreferences('bob')).toEqual({ selection: initialLayerSelection, checked: new Set(), palaceId: 'center', display: defaults });
  writeLayerPreferences('alice', empty, new Set(), 'west', hidden);
  expect(readLayerPreferences('alice')).toEqual({ selection: empty, checked: new Set(), palaceId: 'west', display: hidden });
});

it('falls back to the default layers for invalid data or blocked storage', () => {
  for (const raw of ['{', '{"selection":{}}']) {
    vi.stubGlobal('localStorage', { getItem: () => raw });
    expect(readLayerPreferences(undefined).selection).toEqual(initialLayerSelection);
  }
  vi.stubGlobal('localStorage', undefined);
  expect(readLayerPreferences(undefined).selection).toEqual(initialLayerSelection);
  expect(() => writeLayerPreferences(undefined, initialLayerSelection, new Set(), 'center', hidden)).not.toThrow();
});

it('keeps restored layers when the palace is unknown', () => {
  const selection = { ...initialLayerSelection, day: ['stars'] };
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ selection, palaceId: 'invalid' }) });
  expect(readLayerPreferences(undefined)).toEqual({ selection, checked: new Set(), palaceId: 'center', display: defaults });
});

it('ignores unknown or repeated options and restores defaults for invalid interpretations', () => {
  const display = { methods: ['doors', 'unknown', 'doors'], interpretations: false };
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ selection: initialLayerSelection, display }) });
  expect(readLayerPreferences(undefined).display).toEqual({ methods: ['doors'], interpretations: ['energy'] });
});
