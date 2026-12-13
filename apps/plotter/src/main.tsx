import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { resolveCivilTime } from '@jaycee/calendar';
import type { CivilTimeInput } from '@jaycee/calendar';
import { calculateRotatingChart } from '@jaycee/qimen-engine';
import type { ChartType } from '@jaycee/qimen-engine';
import { ChartMetadata } from './chart-metadata';
import { ChartTypePicker, FourPillars } from './chart-scales';
import { PalaceChart } from './palace-chart';
import { timeZoneGroups } from './time-zone-options';
import './style.css';

function currentTimeInZone(timeZone: string) {
  const now = new Date();
  now.setMilliseconds(0);
  return resolveCivilTime({ instant: now.toISOString(), timeZone });
}

function CalendarPreview() {
  const [chartScale, setChartScale] = useState<ChartType>('hour');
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
  const { reading, error } = useMemo(() => {
    try {
      const reading = calculateRotatingChart({
        chartType: chartScale,
        time: submittedTime,
        calendar: { clock: 'civil', dayBoundary: 'midnight' },
      });
      return { reading };
    } catch (reason) {
      return { error: reason instanceof Error ? reason.message : String(reason) };
    }
  }, [chartScale, submittedTime]);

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
        <div className="chart-buttons">
          <button type="button" className="now-button" onClick={showNow}>Now</button>
          <button type="submit">Calculate</button>
        </div>
      </form>
      <section aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {reading && (
          <>
            <FourPillars pillars={reading.pillars} />
            <ChartMetadata reading={reading.structure} />
          </>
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
