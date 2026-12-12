import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { resolveCivilTime } from '@jaycee/calendar';
import type { Pillar } from '@jaycee/calendar';
import {
  calculateDeityPlate, calculateDoorPlate, calculateEarthPlate, calculateHeavenPlate,
  calculateHourJu, defaultHourMethod,
} from '@jaycee/qimen-engine';
import type { QiMenInput } from '@jaycee/qimen-engine';
import { PalaceChart } from './palace-chart';
import { timeZoneOffsetLabel, timeZoneOptions } from './time-zone-options';
import './style.css';

function pillarLabel({ stem, branch }: Pillar) {
  return `${stem} ${branch}`;
}

function currentTimeInZone(timeZone: string) {
  const now = new Date();
  now.setMilliseconds(0);
  return resolveCivilTime({ instant: now.toISOString(), timeZone });
}

function CalendarPreview() {
  const [initialTime] = useState(() => currentTimeInZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'));
  const [submitted, submitChart] = useState<Pick<QiMenInput, 'time' | 'method'>>({
    time: { instant: initialTime.instant, timeZone: initialTime.timeZone },
    method: defaultHourMethod,
  });
  const [dateTimeDraft, setDateTimeDraft] = useState(initialTime.localDateTime.slice(0, 19));
  const [timeZoneDraft, setTimeZoneDraft] = useState('local');
  const [useZhiRun, setUseZhiRun] = useState(true);
  const zoneOptions = useMemo(() => timeZoneOptions(dateTimeDraft), [dateTimeDraft]);
  const browserOffset = timeZoneOffsetLabel(dateTimeDraft, initialTime.timeZone);
  const timeZone = timeZoneDraft === 'local' ? initialTime.timeZone : timeZoneDraft;
  const method = useZhiRun ? defaultHourMethod : 'chaibu-rotating';
  const { reading, error } = useMemo(() => {
    try {
      const hourJu = calculateHourJu({
        chartType: 'hour',
        ...submitted,
        calendar: { clock: 'civil', dayBoundary: 'midnight' },
      });
      const earthPlate = calculateEarthPlate(hourJu);
      const { dun, calendar: { hour } } = hourJu;
      const heavenPlate = calculateHeavenPlate(earthPlate, hour);
      const doorPlate = calculateDoorPlate(dun, hour, heavenPlate);
      const deityPlate = calculateDeityPlate(dun, heavenPlate.chiefStar.palaceId);
      return { reading: { ...hourJu, earthPlate, heavenPlate, doorPlate, deityPlate } };
    } catch (reason) {
      return { error: reason instanceof Error ? reason.message : String(reason) };
    }
  }, [submitted]);

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitChart({ time: { localDateTime: dateTimeDraft, timeZone }, method });
  }

  function showNow() {
    const now = currentTimeInZone(timeZone);
    setDateTimeDraft(now.localDateTime.slice(0, 19));
    submitChart({ time: { instant: now.instant, timeZone }, method });
  }

  return (
    <main>
      <header>
        <h1>Jaycee Qi Men</h1>
        <p>Hour Qi Men · {submitted.method === defaultHourMethod ? 'Zhi Run' : 'Chai Bu'}</p>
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
          <select name="timeZone" value={timeZoneDraft} onChange={(event) => setTimeZoneDraft(event.currentTarget.value)}>
            <option value="local">
              Browser · {initialTime.timeZone}{browserOffset && ` (${browserOffset})`}
            </option>
            <optgroup label="UTC offsets">
              {zoneOptions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </optgroup>
          </select>
        </label>
        <div className="chart-actions">
          <div className="method-choice">
            <input id="use-zhi-run" type="checkbox" checked={useZhiRun} onChange={(event) => setUseZhiRun(event.currentTarget.checked)} aria-describedby="method-hint" />
            <div>
              <label htmlFor="use-zhi-run">Use Zhi Run</label>
              <small id="method-hint">Uncheck for Chai Bu</small>
            </div>
          </div>
          <div className="chart-buttons">
            <button type="button" className="now-button" onClick={showNow}>Now</button>
            <button type="submit">Calculate</button>
          </div>
        </div>
      </form>
      <section aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {reading && (
          <dl className="chart-metadata">
            <div><dt>Ju</dt><dd>{reading.dun} {reading.ju}</dd></div>
            <div><dt>Yuan</dt><dd>{reading.yuan}{reading.juBasis.intercalated && ' · intercalated'}</dd></div>
            <div><dt>Solar term</dt><dd>{reading.juBasis.assignedTerm.id}</dd></div>
            <div><dt>Time zone</dt><dd>UTC{reading.calendar.civilTime.utcOffset}</dd></div>
            <div><dt>Day pillar</dt><dd>{pillarLabel(reading.calendar.day)}</dd></div>
            <div><dt>Hour pillar</dt><dd>{pillarLabel(reading.calendar.hour)}</dd></div>
          </dl>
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
      <p className="conventions">Civil time · Midnight day boundary</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<CalendarPreview />);
