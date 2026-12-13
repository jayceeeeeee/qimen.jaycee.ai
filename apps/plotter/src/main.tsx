import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { resolveCivilTime } from '@jaycee/calendar';
import type { CivilTimeInput } from '@jaycee/calendar';
import { calculateRotatingChart } from '@jaycee/qimen-engine';
import type { ChartType } from '@jaycee/qimen-engine';
import { ChartMetadata, MetadataItem } from './chart-metadata';
import { chartTypes, FourPillars } from './chart-scales';
import { initialLayerSelection, LayerPicker } from './chart-layers';
import type { LayerSelection, PalaceLayer } from './chart-layers';
import { PalaceChart } from './palace-chart';
import { timeZoneGroups } from './time-zone-options';
import './style.css';

function currentTimeInZone(timeZone: string) {
  const now = new Date();
  now.setMilliseconds(0);
  return resolveCivilTime({ instant: now.toISOString(), timeZone });
}

function CalendarPreview() {
  const [selection, setSelection] = useState<LayerSelection>(initialLayerSelection);
  const [initialTime] = useState(() => currentTimeInZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'));
  const [submittedTime, submitChart] = useState<CivilTimeInput>({
    instant: initialTime.instant, timeZone: initialTime.timeZone,
  });
  const [dateTimeDraft, setDateTimeDraft] = useState(initialTime.localDateTime.slice(0, 19));
  const [timeZone, setTimeZone] = useState(initialTime.timeZone);
  const zoneGroups = useMemo(
    () => timeZoneGroups(dateTimeDraft || initialTime.localDateTime, initialTime.timeZone),
    [dateTimeDraft, initialTime],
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
  const overlays = visibleCharts.flatMap(({ chartType, reading }) =>
    reading ? [{ ...reading, chartType, layers: selection[chartType] }] : [],
  );
  const errors = Array.from(new Set((referenceChart ? visibleCharts : charts).flatMap(({ error }) => error ? [error] : [])));

  function changeLayer(chartType: ChartType, layer: PalaceLayer, checked: boolean) {
    setSelection((current) => ({
      ...current,
      [chartType]: checked ? [...current[chartType], layer] : current[chartType].filter((id) => id !== layer),
    }));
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
      </header>
      <form className="chart-controls" onSubmit={update}>
        <label className="chart-field">
          Local date and time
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
          Time zone
          <select name="timeZone" value={timeZone} onChange={(event) => setTimeZone(event.currentTarget.value)}>
            {zoneGroups.map(({ label, options }) => (
              <optgroup key={label} label={label}>
                {options.map(({ id, label: city }) => <option key={id} value={id}>{city}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="chart-buttons">
          <button type="button" className="now-button" onClick={showNow}>Now</button>
          <button type="submit">Calculate</button>
        </div>
      </form>
      <section aria-live="polite">
        {errors.map((error) => <p role="alert" key={error}>{error}</p>)}
        {referenceChart && (
          <section className="chart-info" aria-labelledby="chart-info-heading">
            <h2 id="chart-info-heading">Chart Infos</h2>
            <dl className="chart-metadata">
              <FourPillars pillars={referenceChart.pillars} />
              {visibleCharts.map(({ chartType, label, reading }) => reading && (
                <ChartMetadata key={chartType} reading={reading.structure} prefix={visibleCharts.length > 1 ? `${label} ` : ''} />
              ))}
              <MetadataItem label="Time zone" text={`UTC${referenceChart.structure.calendar.civilTime.utcOffset}`} />
            </dl>
          </section>
        )}
      </section>
      <LayerPicker selection={selection} onChange={changeLayer} />
      {referenceChart && <PalaceChart overlays={overlays} />}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<CalendarPreview />);
