import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { CivilTime } from '@jaycee/calendar';
import { allowedLayers, normalizeLayerSelection, palaceLayers } from './chart-layers';
import type { LayerSource, PalaceLayer } from './chart-layers';
import { chartTypes } from './chart-scales';
import { supabase } from './supabase';
import type { SavedChart } from './supabase';

const chartColumns = 'id, name, chart_instant, time_zone, layers, layer_sources';

type ChartEntry = { readonly id: string; readonly name: string; readonly sources: readonly LayerSource[] };

function chartEntry(chart: SavedChart): ChartEntry {
  const { id, name, layer_sources } = chart;
  if (Array.isArray(layer_sources)) {
    const sources = layer_sources.flatMap((source): LayerSource[] => {
      if (!source || typeof source.label !== 'string' || typeof source.timeZone !== 'string'
        || typeof source.instant !== 'string' || !chartTypes.some(({ id: type }) => type === source.chartType)) return [];
      const layers = allowedLayers(source.layers);
      return layers.length ? [{ ...source, layers }] : [];
    });
    return { id, name, sources };
  }

  const layers = normalizeLayerSelection(chart.layers);
  const sources: LayerSource[] = chartTypes.flatMap(({ id: chartType, label }) => layers[chartType].length ? [{
    chartType, label, instant: chart.chart_instant, timeZone: chart.time_zone, layers: layers[chartType],
  }] : []);
  return { id, name, sources };
}

function layerKey(chartId: string, index: number, layer: PalaceLayer) {
  return `${chartId}:${index}:${layer}`;
}

function errorText(error: unknown) {
  return typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
    ? error.message : 'The request failed. Try again.';
}

export function useSavedCharts(enabled: boolean) {
  const [charts, setCharts] = useState<readonly ChartEntry[]>([]);
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set());
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled || !supabase) return;
    const client = supabase;
    const request = new AbortController();
    async function load() {
      try {
        const { data, error: failure } = await client.from('qimen_saved_charts')
          .select(chartColumns).order('created_at', { ascending: false }).abortSignal(request.signal);
        if (failure) throw failure;
        if (!request.signal.aborted) setCharts(data.map(chartEntry));
      } catch (reason) {
        if (!request.signal.aborted) setError(errorText(reason));
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => request.abort();
  }, [enabled]);

  function toggle(chartId: string, index: number, layer: PalaceLayer, active: boolean) {
    const key = layerKey(chartId, index, layer);
    setChecked((current) => {
      const next = new Set(current);
      if (active) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  async function save(name: string, chartTime: CivilTime, sources: readonly LayerSource[]) {
    if (!supabase || !sources.length) return;
    const { data, error: failure } = await supabase.from('qimen_saved_charts').insert({
      name, chart_instant: chartTime.instant, time_zone: chartTime.timeZone,
      layers: { hour: [], day: [], month: [], year: [] }, layer_sources: [...sources],
    }).select(chartColumns).single();
    if (failure) throw failure;
    setCharts((current) => [chartEntry(data), ...current]);
  }

  async function remove(id: string) {
    if (!supabase) return;
    const { error: failure } = await supabase.from('qimen_saved_charts').delete().eq('id', id);
    if (failure) throw failure;
    setCharts((current) => current.filter((chart) => chart.id !== id));
    setChecked((current) => new Set([...current].filter((key) => !key.startsWith(`${id}:`))));
  }

  return { charts, checked, loading, error, toggle, save, remove };
}

export function selectedSavedSources(charts: readonly ChartEntry[], checked: ReadonlySet<string>) {
  return charts.flatMap((chart, chartIndex) => chart.sources.flatMap((source, index) => {
    const layers = source.layers.filter((layer) => checked.has(layerKey(chart.id, index, layer)));
    if (!layers.length) return [];
    return [{
      source: { ...source, layers },
      id: `${chart.id}:${index}`, name: `${chart.name} · ${source.label}`,
      marker: `S${chartIndex + 1}${chart.sources.length > 1 ? `.${index + 1}` : ''}`,
    }];
  }));
}

export function SavedLayerControls({ library }: { readonly library: ReturnType<typeof useSavedCharts> }) {
  const [confirmId, setConfirmId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove(id: string) {
    setBusy(true);
    setError('');
    try {
      await library.remove(id);
      setConfirmId('');
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {library.loading && <p className="layer-status" role="status">Loading saved charts…</p>}
      {(library.error || error) && <p className="layer-status" role="alert">{error || library.error}</p>}
      {!library.loading && !library.error && !library.charts.length && <p className="layer-status">No saved charts yet.</p>}
      <div className="layer-strip">
        {library.charts.map((chart, chartIndex) => (
          <div className="layer-group" key={chart.id} role="group" aria-label={chart.name}>
            <span className="layer-group-label">{chart.name} <small>· S{chartIndex + 1}</small></span>
            {chart.sources.flatMap((source, index) => palaceLayers.filter(({ id }) => source.layers.includes(id)).map(({ id, label }) => {
              const key = layerKey(chart.id, index, id);
              return (
                <label key={key} title={`${source.label} · ${source.instant} · ${source.timeZone}`}>
                  <input type="checkbox" checked={library.checked.has(key)}
                    aria-label={`${chart.name} ${source.label} ${label}`}
                    onChange={(event) => library.toggle(chart.id, index, id, event.currentTarget.checked)} />
                  {chart.sources.length > 1 && <small>{`S${chartIndex + 1}.${index + 1} · ${source.label}`}</small>}{label}
                </label>
              );
            }))}
            {confirmId === chart.id ? (
              <span className="layer-delete-actions">
                <button type="button" className="layer-delete" disabled={busy} onClick={() => void remove(chart.id)}>Confirm delete</button>
                <button type="button" className="layer-delete" disabled={busy} onClick={() => setConfirmId('')}>Cancel</button>
              </span>
            ) : <button type="button" className="layer-delete" disabled={busy} aria-label={`Delete ${chart.name}`} onClick={() => setConfirmId(chart.id)}>Delete</button>}
          </div>
        ))}
      </div>
    </>
  );
}

export function SaveChartForm({ canSave, save }: {
  readonly canSave: boolean;
  readonly save: (name: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave || busy) return;
    const form = event.currentTarget;
    const name = String(new FormData(form).get('name')).trim();
    setStatus('');
    setError('');
    if (!name) {
      setError('Enter a chart name.');
      return;
    }
    setBusy(true);
    try {
      await save(name);
      form.reset();
      setStatus('Chart saved.');
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="save-chart" onSubmit={submit}>
      <label>Chart name <input name="name" required maxLength={80} disabled={busy} /></label>
      <button type="submit" disabled={!canSave || busy}>Save chart</button>
      {error && <span role="alert">{error}</span>}
      {status && <span role="status">{status}</span>}
    </form>
  );
}
