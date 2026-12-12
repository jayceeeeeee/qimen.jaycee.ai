import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { calculateDayHourPillars, calculateYearMonthPillars, resolveCivilTime } from '@jaycee/calendar';
import {
  calculateDeityPlate, calculateDoorPlate, calculateEarthPlate, calculateHeavenPlate,
  calculateHourJu, defaultHourMethod,
} from '@jaycee/qimen-engine';
import type { QiMenInput } from '@jaycee/qimen-engine';
import { ChartMetadata } from './chart-metadata';
import { ChartTypePicker, FourPillars } from './chart-scales';
import type { ChartScale } from './chart-scales';
import { PalaceChart } from './palace-chart';
import { timeZoneGroups } from './time-zone-options';
import './style.css';

function currentTimeInZone(timeZone: string) {
  const now = new Date();
  now.setMilliseconds(0);
  return resolveCivilTime({ instant: now.toISOString(), timeZone });
}

function CalendarPreview() {
  const [chartScale, setChartScale] = useState<ChartScale>('hour');
  const [initialTime] = useState(() => currentTimeInZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'));
  const [submitted, submitChart] = useState<Required<Pick<QiMenInput, 'time' | 'method'>>>({
    time: { instant: initialTime.instant, timeZone: initialTime.timeZone },
    method: defaultHourMethod,
  });
  const [dateTimeDraft, setDateTimeDraft] = useState(initialTime.localDateTime.slice(0, 19));
  const [timeZone, setTimeZone] = useState(initialTime.timeZone);
  const zoneGroups = useMemo(
    () => timeZoneGroups(dateTimeDraft || initialTime.localDateTime, initialTime.timeZone),
    [dateTimeDraft, initialTime],
  );
  const { method } = submitted;
  const { reading, pillars, error } = useMemo(() => {
    try {
      const hourJu = chartScale === 'hour' ? calculateHourJu({
        chartType: 'hour',
        ...submitted,
        calendar: { clock: 'civil', dayBoundary: 'midnight' },
      }) : undefined;
      const calendar = hourJu?.calendar ?? calculateDayHourPillars(submitted.time, 'midnight');
      const pillars = { ...calculateYearMonthPillars(calendar.civilTime.instant), day: calendar.day, hour: calendar.hour };
      if (!hourJu) return { pillars };

      const earthPlate = calculateEarthPlate(hourJu);
      const { dun, calendar: { hour } } = hourJu;
      const heavenPlate = calculateHeavenPlate(earthPlate, hour);
      const doorPlate = calculateDoorPlate(dun, hour, heavenPlate);
      const deityPlate = calculateDeityPlate(dun, heavenPlate.chiefStar.palaceId);
      return { pillars, reading: { ...hourJu, earthPlate, heavenPlate, doorPlate, deityPlate } };
    } catch (reason) {
      return { error: reason instanceof Error ? reason.message : String(reason) };
    }
  }, [chartScale, submitted]);

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitChart({ time: { localDateTime: dateTimeDraft, timeZone }, method });
  }

  function showNow() {
    const now = currentTimeInZone(timeZone);
    setDateTimeDraft(now.localDateTime.slice(0, 19));
    submitChart({ time: { instant: now.instant, timeZone }, method });
  }

  function changeMethod(useZhiRun: boolean) {
    submitChart((current) => ({ ...current, method: useZhiRun ? defaultHourMethod : 'chaibu-rotating' }));
  }

  return (
    <main>
      <header>
        <h1>Jaycee Qi Men</h1>
        <p>{chartScale === 'hour'
          ? `Rotating plate · ${method === defaultHourMethod ? 'Zhi Run' : 'Chai Bu'}`
          : 'Qi Men Dun Jia'}</p>
      </header>
      <ChartTypePicker active={chartScale} select={setChartScale} />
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
        <div className="chart-actions">
          {chartScale === 'hour' && (
            <div className="method-choice">
              <input id="use-zhi-run" type="checkbox" checked={method === defaultHourMethod} onChange={(event) => changeMethod(event.currentTarget.checked)} aria-describedby="method-hint" />
              <div>
                <label htmlFor="use-zhi-run">Use Zhi Run</label>
                <small id="method-hint">Uncheck for Chai Bu</small>
              </div>
            </div>
          )}
          <div className="chart-buttons">
            <button type="button" className="now-button" onClick={showNow}>Now</button>
            <button type="submit">Calculate</button>
          </div>
        </div>
      </form>
      <section aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {pillars && <FourPillars pillars={pillars} active={chartScale} />}
        {reading && <ChartMetadata reading={reading} />}
        {pillars && chartScale !== 'hour' && (
          <div className="chart-unavailable">
            <p>The {chartScale} chart calculation is coming soon.</p>
          </div>
        )}
      </section>
      {reading && (
        <PalaceChart
          earthPlate={reading.earthPlate}
          heavenPlate={reading.heavenPlate}
          doorPlate={reading.doorPlate}
          deityPlate={reading.deityPlate}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<CalendarPreview />);
