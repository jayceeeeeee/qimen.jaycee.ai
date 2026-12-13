import { useId } from 'react';
import type { ReactNode } from 'react';
import type { ChartType, DeityPlate, DoorPlate, EarthPlate, HeavenPlate } from '@jaycee/qimen-engine';
import { chartTypes } from './chart-scales';

export const palaceLayers = [
  { id: 'earth', label: 'Earth Stem' },
  { id: 'heaven', label: 'Heaven Stem' },
  { id: 'stars', label: 'Stars' },
  { id: 'doors', label: 'Doors' },
  { id: 'deities', label: 'Deities' },
] as const;

const futureLayers = ['Seven Star Path', 'Constellation', 'Hexagram', 'Changing Yao', 'Feng Shui'];

export type PalaceLayer = typeof palaceLayers[number]['id'];
export type LayerSelection = Readonly<Record<ChartType, readonly PalaceLayer[]>>;

export interface LayerSource {
  readonly chartType: ChartType;
  readonly label: string;
  readonly instant: string;
  readonly timeZone: string;
  readonly layers: readonly PalaceLayer[];
}

export interface ChartOverlay {
  readonly chartType: ChartType;
  readonly source?: { readonly id: string; readonly name: string; readonly marker: string };
  readonly layers: readonly PalaceLayer[];
  readonly earthPlate: EarthPlate;
  readonly heavenPlate: HeavenPlate;
  readonly doorPlate: DoorPlate;
  readonly deityPlate: DeityPlate;
}

export const initialLayerSelection: LayerSelection = {
  hour: palaceLayers.map(({ id }) => id), day: [], month: [], year: [],
};

export function normalizeLayerSelection(selection: LayerSelection): LayerSelection {
  return {
    hour: allowedLayers(selection?.hour),
    day: allowedLayers(selection?.day),
    month: allowedLayers(selection?.month),
    year: allowedLayers(selection?.year),
  };
}

export function allowedLayers(value: unknown): readonly PalaceLayer[] {
  return Array.isArray(value) ? palaceLayers.map(({ id }) => id).filter((id) => value.includes(id)) : [];
}

export function LayerPicker({ selection, onChange, saved }: {
  readonly selection: LayerSelection;
  readonly onChange: (chartType: ChartType, layer: PalaceLayer, checked: boolean) => void;
  readonly saved?: ReactNode;
}) {
  const headingId = useId();
  return (
    <section className="layer-picker" aria-labelledby={headingId}>
      <h2 id={headingId}>Fractal layers</h2>
      <h3 className="layer-subheading">Default</h3>
      <div className="layer-strip">
        {chartTypes.map(({ id, label: scale }) => (
          <div className="layer-group" key={id} role="group" aria-label={scale}>
            <span className="layer-group-label">{scale}</span>
            {palaceLayers.map(({ id: layer, label }) => (
              <label key={layer}>
                <input
                  type="checkbox"
                  aria-label={`${scale} ${label}`}
                  checked={selection[id].includes(layer)}
                  onChange={(event) => onChange(id, layer, event.currentTarget.checked)}
                />
                {label}
              </label>
            ))}
          </div>
        ))}
        <div className="layer-group" role="group" aria-label="Future layers">
          <span className="layer-group-label">Future</span>
          {futureLayers.map((label) => (
            <label key={label}><input type="checkbox" disabled />{label}</label>
          ))}
        </div>
      </div>
      <h3 className="layer-subheading">Saved</h3>
      {saved ?? <p className="layer-status">Sign in to save charts.</p>}
    </section>
  );
}
