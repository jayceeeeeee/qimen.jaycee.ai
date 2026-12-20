import { type Language, initialLanguage, LanguageContext, rememberLanguage, useI18n } from './i18n';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { resolveCivilTime } from '@jaycee/calendar';
import type { CivilTimeInput } from '@jaycee/calendar';
import { calculateRotatingChart } from '@jaycee/qimen-engine';
import type { ChartType } from '@jaycee/qimen-engine';
import { interpretationKeys, interpretationLabels, type Interpretation } from '@jaycee/qimen-data/sefirot';
import { Account, useAccountSession } from './account';
import { ChartInfos } from './chart-infos';
import { chartTypes } from './chart-scales';
import { initialLayerSelection, LayerPicker } from './chart-layers';
import { readLayerPreferences, writeLayerPreferences } from './layer-preferences';
import type { ChartOverlay, LayerSelection, LayerSource, PalaceLayer } from './chart-layers';
import { PalaceChart } from './palace-chart';
import { analysisMethods, methodIds, type AnalysisMethod } from './analysis-methods';
import { SaveChartForm, SavedLayerControls, selectedSavedSources, useSavedCharts } from './saved-charts';
import { timeZoneGroups } from './time-zone-options';
import './style.css';

function currentTimeInZone(timeZone: string) {
  const now = new Date();
  now.setMilliseconds(0);
  return resolveCivilTime({ instant: now.toISOString(), timeZone });
}

type LanguageProps = { readonly selectLanguage: (language: Language) => void };

function AnalysisOptions<Key extends string>({ title, options, label, selected, onChange }: {
  title: string;
  options: readonly Key[];
  label: (key: Key) => string;
  selected: readonly Key[];
  onChange: (selection: Key[]) => void;
}) {
  return (
    <>
      <h3 className="layer-subheading">{title}</h3>
      <div className="layer-strip">
        <div className="layer-group" role="group" aria-label={title}>
          {options.map(key => (
            <label key={key}>
              <input type="checkbox" checked={selected.includes(key)}
                onChange={event => {
                  const checked = event.target.checked;
                  onChange(options.filter(id => id === key ? checked : selected.includes(id)));
                }} />
              {label(key)}
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

function CalendarPreview({ session, selectLanguage }: LanguageProps & { readonly session: ReturnType<typeof useAccountSession> }) {
  const { language, t } = useI18n();
  const ownerId = session?.user.id;
  const [preferences] = useState(() => readLayerPreferences(ownerId));
  const library = useSavedCharts(Boolean(ownerId), preferences.checked);
  const [selection, setSelection] = useState<LayerSelection>(preferences.selection);
  const [selectedMethods, setSelectedMethods] = useState<AnalysisMethod[]>(preferences.display.methods);
  const [interpretations, setInterpretations] = useState<Interpretation[]>(preferences.display.interpretations);
  const [palaceId, setPalaceId] = useState(preferences.palaceId);
  useEffect(() => {
    writeLayerPreferences(ownerId, selection, library.checked, palaceId, { methods: selectedMethods, interpretations });
  }, [ownerId, selection, library.checked, palaceId, selectedMethods, interpretations]);
  const [initialTime] = useState(() => currentTimeInZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'));
  const [submittedTime, submitChart] = useState<CivilTimeInput>({
    instant: initialTime.instant, timeZone: initialTime.timeZone,
  });
  const [dateTimeDraft, setDateTimeDraft] = useState(initialTime.localDateTime.slice(0, 19));
  const [timeZone, setTimeZone] = useState(initialTime.timeZone);
  const zoneGroups = useMemo(
    () => timeZoneGroups(dateTimeDraft || initialTime.localDateTime, initialTime.timeZone, language),
    [dateTimeDraft, initialTime, language],
  );
  const charts = useMemo(() => chartTypes.map(({ id: chartType, label }) => {
    try {
      const reading = calculateRotatingChart({
        chartType,
        time: submittedTime,
        calendar: { clock: 'civil', dayBoundary: 'midnight' },
      });
      return { chartType, label, reading };
    } catch (reason) {
      return { chartType, label, error: reason instanceof Error ? reason.message : String(reason) };
    }
  }), [submittedTime]);
  const referenceChart = charts.find(({ reading }) => reading)?.reading;
  const visibleCharts = charts.filter(({ chartType }) => selection[chartType].length > 0);
  const defaultOverlays = visibleCharts.flatMap(({ chartType, label, reading }) => {
    if (!reading) return [];
    const { instant, timeZone } = reading.structure.calendar.civilTime;
    const source: LayerSource = { chartType, label, instant, timeZone, layers: selection[chartType] };
    const overlay: ChartOverlay = { ...reading, chartType, layers: source.layers };
    return [{ overlay, source, reading }];
  });
  const savedOverlays = useMemo(() => selectedSavedSources(library.charts, library.checked, t).map(({ source, id, name, marker }) => {
    try {
      const reading = calculateRotatingChart({
        chartType: source.chartType,
        time: { instant: new Date(source.instant).toISOString(), timeZone: source.timeZone },
        calendar: { clock: 'civil', dayBoundary: 'midnight' },
      });
      const overlay: ChartOverlay = {
        ...reading, chartType: source.chartType, layers: source.layers, source: { id, name, marker },
      };
      return { overlay, source, reading, id, name, marker };
    } catch (reason) {
      return { name, error: reason instanceof Error ? reason.message : String(reason) };
    }
  }), [library.charts, library.checked, t]);
  const activeSavedOverlays = savedOverlays.flatMap((entry) => entry.overlay ? [entry] : []);
  const displayed = [...defaultOverlays, ...activeSavedOverlays];
  const boardTime = referenceChart?.structure.calendar.civilTime ?? activeSavedOverlays[0]?.reading.structure.calendar.civilTime;
  const currentInfo = referenceChart && {
    id: 'default', title: t('Default'), time: referenceChart.structure.calendar.civilTime,
    pillars: referenceChart.pillars, readings: defaultOverlays.map(({ reading }) => reading.structure),
  };
  const savedInfo = activeSavedOverlays.map(({ id, name, marker, reading }) => ({
    id, title: `${marker} · ${name}`, time: reading.structure.calendar.civilTime,
    pillars: reading.pillars, readings: [reading.structure],
  }));
  const errors = Array.from(new Set([
    ...(referenceChart ? visibleCharts : charts), ...savedOverlays,
  ].flatMap((entry) => {
    if (!entry.error) return [];
    const message = t(entry.error, 'Calcul impossible. Vérifiez la date, l’heure et le fuseau horaire.');
    return ['name' in entry ? `${entry.name} · ${message}` : message];
  })));

  function changeLayer(chartType: ChartType, layer: PalaceLayer, checked: boolean) {
    setSelection((current) => ({
      ...current,
      [chartType]: checked ? [...current[chartType], layer] : current[chartType].filter((id) => id !== layer),
    }));
  }

  function displayDefaultLayers(chartType: ChartType, active: boolean) {
    setSelection((current) => ({ ...current, [chartType]: active ? initialLayerSelection.hour : [] }));
  }

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitChart({ localDateTime: dateTimeDraft, timeZone });
  }

  function showNow() {
    const now = currentTimeInZone(timeZone);
    setDateTimeDraft(now.localDateTime.slice(0, 19));
    submitChart({ instant: now.instant, timeZone });
  }

  return (
    <main>
      <header>
        <h1>Jaycee Qi Men</h1>
        <div className="header-actions">
          <LanguageSwitch selectLanguage={selectLanguage} />
          <Account session={session} />
        </div>
      </header>
      <form className="chart-controls" onSubmit={update}>
        <label className="chart-field">
          {t('Local date and time')}
          <input
            type="datetime-local"
            name="localDateTime"
            value={dateTimeDraft}
            onChange={(event) => setDateTimeDraft(event.currentTarget.value)}
            step="1"
            required
          />
        </label>
        <label className="chart-field">
          {t('Time zone')}
          <select name="timeZone" value={timeZone} onChange={(event) => setTimeZone(event.currentTarget.value)}>
            {zoneGroups.map(({ label, options }) => (
              <optgroup key={label} label={label}>
                {options.map(({ id, label: city }) => <option key={id} value={id}>{city}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="chart-buttons">
          <button type="button" className="now-button" onClick={showNow}>{t('Now')}</button>
          <button type="submit">{t('Calculate')}</button>
        </div>
      </form>
      <section aria-live="polite">
        {errors.map((error) => <p role="alert" key={error}>{error}</p>)}
        <ChartInfos current={currentInfo} saved={savedInfo} />
      </section>
      <LayerPicker selection={selection} onChange={changeLayer} onDisplay={displayDefaultLayers}
        saved={ownerId ? <SavedLayerControls library={library} /> : undefined} />
      <details className="layer-picker panel-disclosure">
        <summary><h2>{t('Analysis method')}</h2></summary>
        <AnalysisOptions title={t('Qi Men tags')} options={methodIds} label={id => t(analysisMethods[id].label)}
          selected={selectedMethods} onChange={setSelectedMethods} />
        <AnalysisOptions title={t('Jaycee interpretations')} options={interpretationKeys}
          label={id => t(interpretationLabels[id])} selected={interpretations} onChange={setInterpretations} />
      </details>
      {boardTime && (
        <PalaceChart
          selectedId={palaceId}
          selectedMethods={selectedMethods}
          selectedInterpretations={interpretations}
          onSelect={setPalaceId}
          overlays={displayed.map(({ overlay }) => overlay)}
          headingAction={ownerId && (
            <SaveChartForm canSave={displayed.length > 0 && !library.loading} save={(name) =>
              library.save(name, boardTime, displayed.map(({ source }) => source))
            } />
          )}
        />
      )}
    </main>
  );
}

function LanguageSwitch({ selectLanguage }: LanguageProps) {
  const { language, t } = useI18n();
  return (
    <div className="language-switch" role="group" aria-label={t('Language')}>
      {(['en', 'fr'] as const).map((code) => (
        <button key={code} type="button" lang={code} aria-pressed={language === code}
          aria-label={code === 'fr' ? 'Français' : 'English'}
          onClick={() => selectLanguage(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function App() {
  const [language, setLanguage] = useState(initialLanguage);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const session = useAccountSession();
  return (
    <LanguageContext.Provider value={language}>
      <CalendarPreview key={session?.user.id ?? 'guest'} session={session}
        selectLanguage={(code) => { setLanguage(code); rememberLanguage(code); }} />
    </LanguageContext.Provider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
