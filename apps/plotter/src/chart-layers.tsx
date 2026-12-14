import { useI18n } from './i18n';
import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ChartMarkers, ChartType, DeityPlate, DoorPlate, EarthPlate, HeavenPlate } from '@jaycee/qimen-engine';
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

export interface ChartOverlay extends ChartMarkers {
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

export function LayerActions({ name, children, actions }: {
  readonly name: string;
  readonly children: ReactNode;
  readonly actions: readonly { label: string; run: () => void }[];
}) {
  const { language } = useI18n();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  return (
    <div className="layer-actions"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button type="button" ref={trigger} className="layer-group-label layer-action-trigger"
        aria-label={language === 'fr' ? `Options de ${name}` : `${name} options`} aria-expanded={open} aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {children}<span className="disclosure-arrow" aria-hidden="true" />
      </button>
      <div className="layer-action-menu" id={panelId} hidden={!open}>
        {actions.map(({ label, run }) => (
          <button type="button" key={label} onClick={() => {
            setOpen(false);
            trigger.current?.focus();
            run();
          }}>{label}</button>
        ))}
      </div>
    </div>
  );
}

export function LayerPicker({ selection, onChange, onDisplay, saved }: {
  readonly selection: LayerSelection;
  readonly onChange: (chartType: ChartType, layer: PalaceLayer, checked: boolean) => void;
  readonly onDisplay: (chartType: ChartType, active: boolean) => void;
  readonly saved?: ReactNode;
}) {
  const { t } = useI18n();
  const headingId = useId();
  return (
    <details className="layer-picker panel-disclosure" aria-labelledby={headingId}>
      <summary><h2 id={headingId}>{t('Fractal layers')}</h2></summary>
      <h3 className="layer-subheading">{t('Default')}</h3>
      <div className="layer-strip">
        {chartTypes.map(({ id, label: scale }) => (
          <div className="layer-group" key={id} role="group" aria-label={t(scale)}>
            <LayerActions name={t(scale)} actions={[
              { label: t('Display all'), run: () => onDisplay(id, true) },
              { label: t('Display nothing'), run: () => onDisplay(id, false) },
            ]}>{t(scale)}</LayerActions>
            {palaceLayers.map(({ id: layer, label }) => (
              <label key={layer}>
                <input
                  type="checkbox"
                  aria-label={`${t(scale)} ${t(label)}`}
                  checked={selection[id].includes(layer)}
                  onChange={(event) => onChange(id, layer, event.currentTarget.checked)}
                />
                {t(label)}
              </label>
            ))}
          </div>
        ))}
        <div className="layer-group" role="group" aria-label={t('Future layers')}>
          <span className="layer-group-label">{t('Future')}</span>
          {futureLayers.map((label) => (
            <label key={label}><input type="checkbox" disabled />{t(label)}</label>
          ))}
        </div>
      </div>
      <h3 className="layer-subheading">{t('Saved')}</h3>
      {saved ?? <p className="layer-status">{t('Sign in to save charts.')}</p>}
    </details>
  );
}
