import { useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { resolveCivilTime } from '@jaycee/calendar';
import type { CivilTimeInput, Pillar } from '@jaycee/calendar';
import { calculateEarthPlate, calculateHourJu } from '@jaycee/qimen-engine';
import { PalaceChart } from './palace-chart';
import './style.css';

function pillarLabel({ stem, branch }: Pillar) {
  return `${stem} ${branch}`;
}

function CalendarPreview() {
  const [initialTime] = useState(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const now = new Date();
    now.setMilliseconds(0);
    return resolveCivilTime({ instant: now.toISOString(), timeZone });
  });
  const [values, setValues] = useState<CivilTimeInput>({
    instant: initialTime.instant,
    timeZone: initialTime.timeZone,
  });
  let reading;
  let error;
  try {
    reading = calculateHourJu({
      chartType: 'hour',
      time: values,
      calendar: { clock: 'civil', dayBoundary: 'midnight' },
    });
  } catch (reason) {
    error = reason instanceof Error ? reason.message : String(reason);
  }

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setValues({
      localDateTime: String(form.get('localDateTime')),
      timeZone: String(form.get('timeZone')).trim(),
    });
  }

  return (
    <main>
      <header>
        <h1>Jaycee Qi Men</h1>
        <p>Hour Qi Men · Zhi Run</p>
      </header>
      <form onSubmit={update}>
        <label>
          Local date and time
          <input type="datetime-local" name="localDateTime" defaultValue={initialTime.localDateTime.slice(0, 19)} step="1" required />
        </label>
        <label>
          Time zone
          <input name="timeZone" defaultValue={initialTime.timeZone} placeholder="Europe/Paris" required />
        </label>
        <button type="submit">Calculate</button>
      </form>
      <section aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {reading && (
          <dl className="chart-metadata">
            <div><dt>Ju</dt><dd>{reading.dun} {reading.ju}</dd></div>
            <div><dt>Yuan</dt><dd>{reading.yuan}{reading.juBasis.intercalated && ' · intercalated'}</dd></div>
            <div><dt>Scheduled term</dt><dd>{reading.juBasis.assignedTerm.id}</dd></div>
            <div><dt>Active solar term</dt><dd>{reading.calendar.activeSolarTerm.id}</dd></div>
            <div><dt>Day pillar</dt><dd>{pillarLabel(reading.calendar.day)}</dd></div>
            <div><dt>Hour pillar</dt><dd>{pillarLabel(reading.calendar.hour)}</dd></div>
          </dl>
        )}
      </section>
      {reading && <PalaceChart earthPlate={calculateEarthPlate(reading)} />}
      <p className="conventions">Civil time · Midnight day boundary</p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<CalendarPreview />);
