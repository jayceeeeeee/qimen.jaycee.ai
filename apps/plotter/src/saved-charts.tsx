import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { resolveCivilTime } from '@jaycee/calendar';
import type { CivilTime } from '@jaycee/calendar';
import type { LayerSelection } from './chart-layers';
import { supabase } from './supabase';
import type { BirthProfile, SavedChart } from './supabase';

const profileColumns = 'id, name, birth_instant, time_zone';
const chartColumns = 'id, name, chart_instant, time_zone, layers, profile_ids';

function errorText(error: unknown) {
  return typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
    ? error.message : 'The request failed. Try again.';
}

export function SavedCharts({ chartTime, layers, activeProfiles, onProfilesChange, onOpen }: {
  readonly chartTime: CivilTime;
  readonly layers: LayerSelection;
  readonly activeProfiles: readonly BirthProfile[];
  readonly onProfilesChange: (profiles: readonly BirthProfile[]) => void;
  readonly onOpen: (chart: SavedChart, profiles: readonly BirthProfile[]) => void;
}) {
  const zoneListId = useId();
  const [profiles, setProfiles] = useState<BirthProfile[]>([]);
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const request = new AbortController();
    void Promise.all([
      supabase.from('qimen_birth_profiles').select(profileColumns).order('created_at', { ascending: false }).abortSignal(request.signal),
      supabase.from('qimen_saved_charts').select(chartColumns).order('created_at', { ascending: false }).abortSignal(request.signal),
    ]).then(([profileResult, chartResult]) => {
      if (request.signal.aborted) return;
      if (profileResult.error || chartResult.error) throw profileResult.error ?? chartResult.error;
      setProfiles(profileResult.data ?? []);
      setCharts(chartResult.data ?? []);
    }).catch((reason) => {
      if (!request.signal.aborted) setError(errorText(reason));
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy || loading) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const { instant, timeZone } = resolveCivilTime({
        localDateTime: String(values.get('birth')),
        timeZone: String(values.get('zone')).trim(),
      });
      const { data, error: failure } = await supabase.from('qimen_birth_profiles')
        .insert({ name: String(values.get('name')).trim(), birth_instant: instant, time_zone: timeZone })
        .select(profileColumns).single();
      if (failure) throw failure;
      setProfiles((current) => [data, ...current]);
      form.reset();
      setStatus('Birth profile saved.');
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  async function saveChart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || busy || loading) return;
    const form = event.currentTarget;
    const name = String(new FormData(form).get('name')).trim();
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const { data, error: failure } = await supabase.from('qimen_saved_charts').insert({
        name, chart_instant: chartTime.instant, time_zone: chartTime.timeZone, layers,
        profile_ids: activeProfiles.map(({ id }) => id),
      }).select(chartColumns).single();
      if (failure) throw failure;
      setCharts((current) => [data, ...current]);
      form.reset();
      setStatus('Chart saved.');
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  function openChart(chart: SavedChart) {
    setError('');
    setStatus('');
    const savedProfiles = chart.profile_ids.flatMap((id) => profiles.find((profile) => profile.id === id) ?? []);
    if (savedProfiles.length !== chart.profile_ids.length) {
      setError('Some birth profiles from this chart could not be loaded.');
      return;
    }
    try {
      onOpen(chart, savedProfiles);
      setStatus(`Opened ${chart.name}.`);
    } catch (reason) {
      setError(errorText(reason));
    }
  }

  return (
    <details className="saved-charts">
      <summary>Saved charts</summary>
      <div className="saved-chart-layout">
        <section>
          <h3>Birth profiles</h3>
          <form onSubmit={saveProfile}>
            <label>Name <input name="name" required maxLength={80} /></label>
            <label>Birth date and time <input name="birth" type="datetime-local" required /></label>
            <label>Birth time zone <input name="zone" list={zoneListId} defaultValue={chartTime.timeZone} required /></label>
            <datalist id={zoneListId}>
              <option value="UTC" />
              {Intl.supportedValuesOf('timeZone').map((zone) => <option key={zone} value={zone} />)}
            </datalist>
            <button type="submit" disabled={busy || loading}>Save birth profile</button>
          </form>
          {profiles.length > 0 && (
            <ul className="saved-chart-list">
              {profiles.map((profile) => {
                const index = activeProfiles.findIndex(({ id }) => id === profile.id);
                return (
                  <li key={profile.id}>
                    <label className="birth-profile-option">
                      <input type="checkbox" checked={index >= 0} onChange={(event) => {
                        onProfilesChange(event.currentTarget.checked
                          ? [...activeProfiles, profile] : activeProfiles.filter(({ id }) => id !== profile.id));
                      }} />
                      {index >= 0 && <span className="profile-marker">D{index + 1}</span>}{profile.name}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section>
          <h3>Saved combinations</h3>
          <form onSubmit={saveChart}>
            <label>Name <input name="name" required maxLength={80} /></label>
            <button type="submit" disabled={busy || loading}>Save current chart</button>
          </form>
          {charts.length > 0 && (
            <ul className="saved-chart-list">
              {charts.map((chart) => (
                <li key={chart.id}><button className="account-switch" type="button" onClick={() => openChart(chart)}>{chart.name}</button></li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {loading && <p role="status">Loading saved charts…</p>}
      {error && <p role="alert">{error}</p>}
      {status && <p role="status">{status}</p>}
    </details>
  );
}
