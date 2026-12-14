import { type Translate, useI18n } from './i18n';
import { Fragment, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { CivilTime } from '@jaycee/calendar';
import { allowedLayers, LayerActions, normalizeLayerSelection, palaceLayers } from './chart-layers';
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

function SavedSourceDate({ source }: { readonly source: LayerSource }) {
  const { language } = useI18n();
  const instant = new Date(source.instant);
  if (!Number.isFinite(instant.getTime())) return null;
  try {
    const formatted = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-GB', {
      dateStyle: 'medium', timeStyle: 'short', timeZone: source.timeZone,
    }).format(instant);
    return (
      <small className="saved-source-date">
        <span aria-hidden="true">· </span>
        <time dateTime={instant.toISOString()} title={source.timeZone} lang={language}>{formatted}</time>
      </small>
    );
  } catch {
    return null;
  }
}

function errorText(error: unknown) {
  return typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
    ? error.message : 'The request failed. Try again.';
}

export function useSavedCharts(enabled: boolean, initialChecked: ReadonlySet<string>) {
  const [charts, setCharts] = useState<readonly ChartEntry[]>([]);
  const [checked, setChecked] = useState(initialChecked);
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

  function display(chart: ChartEntry, active: boolean) {
    setChecked((current) => {
      const next = new Set(current);
      chart.sources.forEach(({ layers }, index) => {
        for (const layer of layers) {
          const key = layerKey(chart.id, index, layer);
          if (active) next.add(key);
          else next.delete(key);
        }
      });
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

  async function rename(id: string, name: string) {
    if (!supabase) return;
    const { data, error: failure } = await supabase.from('qimen_saved_charts')
      .update({ name }).eq('id', id).select('name').single();
    if (failure) throw failure;
    setCharts((current) => current.map((chart) => chart.id === id ? { ...chart, name: data.name } : chart));
  }

  return { charts, checked, loading, error, toggle, display, save, remove, rename };
}

export function selectedSavedSources(charts: readonly ChartEntry[], checked: ReadonlySet<string>, t: Translate) {
  return charts.flatMap((chart, chartIndex) => chart.sources.flatMap((source, index) => {
    const layers = source.layers.filter((layer) => checked.has(layerKey(chart.id, index, layer)));
    if (!layers.length) return [];
    return [{
      source: { ...source, layers },
      id: `${chart.id}:${index}`, name: `${chart.name} · ${t(source.label)}`,
      marker: `S${chartIndex + 1}${chart.sources.length > 1 ? `.${index + 1}` : ''}`,
    }];
  }));
}

export function SavedLayerControls({ library }: { readonly library: ReturnType<typeof useSavedCharts> }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState<{ id: string; action: 'rename' | 'delete' }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function applyEdit(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
      setEditing(undefined);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  function rename(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get('name')).trim();
    if (!name) {
      setError('Enter a chart name.');
      return;
    }
    void applyEdit(() => library.rename(id, name));
  }

  function edit(id: string, action: 'rename' | 'delete') {
    if (busy) return;
    setError('');
    setEditing({ id, action });
  }

  return (
    <>
      {library.loading && <p className="layer-status" role="status">{t('Loading saved charts…')}</p>}
      {(library.error || error) && <p className="layer-status" role="alert">{t(error || library.error, 'Impossible de charger ou de modifier les cartes. Réessayez.')}</p>}
      {!library.loading && !library.error && !library.charts.length && <p className="layer-status">{t('No saved charts yet.')}</p>}
      <div className="layer-strip">
        {library.charts.map((chart, chartIndex) => {
          const firstSource = chart.sources[0];
          const hasDifferentTimes = chart.sources.some((source) =>
            source.timeZone !== firstSource.timeZone || Date.parse(source.instant) !== Date.parse(firstSource.instant),
          );
          return (
          <div className="layer-group" key={chart.id} role="group" aria-label={chart.name}>
            <LayerActions name={chart.name} actions={[
              { label: t('Display all'), run: () => library.display(chart, true) },
              { label: t('Display nothing'), run: () => library.display(chart, false) },
              { label: t('Rename'), run: () => edit(chart.id, 'rename') },
              { label: t('Delete'), run: () => edit(chart.id, 'delete') },
            ]}>{chart.name} <small>· S{chartIndex + 1}</small></LayerActions>
            {firstSource && !hasDifferentTimes && <SavedSourceDate source={firstSource} />}
            {editing?.id === chart.id && (editing.action === 'rename' ? (
              <form className="layer-edit" onSubmit={(event) => rename(event, chart.id)}>
                <input aria-label={t('Chart name')} name="name" defaultValue={chart.name} required maxLength={80} disabled={busy} autoFocus />
                <button type="submit" className="layer-edit-button" disabled={busy}>{t('Save')}</button>
                <button type="button" className="layer-edit-button" disabled={busy} onClick={() => setEditing(undefined)}>{t('Cancel')}</button>
              </form>
            ) : (
              <span className="layer-edit">
                <button type="button" className="layer-edit-button" disabled={busy} onClick={() => void applyEdit(() => library.remove(chart.id))}>{t('Confirm delete')}</button>
                <button type="button" className="layer-edit-button" disabled={busy} onClick={() => setEditing(undefined)}>{t('Cancel')}</button>
              </span>
            ))}
            {chart.sources.map((source, index) => {
              const marker = `S${chartIndex + 1}.${index + 1} · ${t(source.label)}`;
              return (
                <Fragment key={index}>
                  {hasDifferentTimes && (
                    <span className="saved-source-heading"><small>{marker}</small> <SavedSourceDate source={source} /></span>
                  )}
                  {palaceLayers.filter(({ id }) => source.layers.includes(id)).map(({ id, label }) => {
                    const key = layerKey(chart.id, index, id);
                    return (
                      <label key={key} title={`${t(source.label)} · ${source.instant} · ${source.timeZone}`}>
                        <input type="checkbox" checked={library.checked.has(key)}
                          aria-label={`${chart.name} ${t(source.label)} ${t(label)}`}
                          onChange={(event) => library.toggle(chart.id, index, id, event.currentTarget.checked)} />
                        {chart.sources.length > 1 && <small>{marker}</small>}{t(label)}
                      </label>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
          );
        })}
      </div>
    </>
  );
}

export function SaveChartForm({ canSave, save }: {
  readonly canSave: boolean;
  readonly save: (name: string) => Promise<void>;
}) {
  const { t } = useI18n();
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
      <label>{t('Chart name')} <input name="name" required maxLength={80} disabled={busy} /></label>
      <button type="submit" disabled={!canSave || busy}>{t('Save chart')}</button>
      {error && <span role="alert">{t(error, 'Impossible d’enregistrer la carte. Réessayez.')}</span>}
      {status && <span role="status">{t(status)}</span>}
    </form>
  );
}
