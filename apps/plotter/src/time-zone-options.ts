import { resolveCivilTime } from '@jaycee/calendar';

const citiesAndRegions = Intl.supportedValuesOf('timeZone').map((id) => {
  const [region, ...location] = id.split('/');
  const city = location.at(-1)?.replaceAll('_', ' ') ?? id;
  return { id, label: `${city} · ${region}` };
});

export function timeZoneOffsetLabel(localDateTime: string, timeZone: string): string {
  if (!localDateTime) return '';
  const input = { localDateTime, timeZone } as const;
  try {
    return `UTC${resolveCivilTime(input).utcOffset}`;
  } catch {
    try {
      const earlier = resolveCivilTime({ ...input, disambiguation: 'earlier' });
      const later = resolveCivilTime({ ...input, disambiguation: 'later' });
      return earlier.localDateTime === later.localDateTime
        ? `UTC${earlier.utcOffset} / UTC${later.utcOffset}`
        : 'Local time skipped';
    } catch {
      return '';
    }
  }
}

export function timeZoneOptions(localDateTime: string) {
  const named = citiesAndRegions.map(({ id, label }) => {
    const offset = timeZoneOffsetLabel(localDateTime, id);
    return { id, label: offset ? `${offset} · ${label}` : label, sortOffset: offsetSeconds(offset) };
  });
  return [...named, { id: 'UTC', label: 'UTC+00:00', sortOffset: 0 }]
    .sort((first, second) => first.sortOffset - second.sortOffset || first.label.localeCompare(second.label));
}

function offsetSeconds(label: string): number {
  const parts = /^UTC([+-])(\d{2}):(\d{2})(?::(\d{2}))?/u.exec(label);
  if (!parts) return Number.POSITIVE_INFINITY;
  const [, sign, hours, minutes, seconds = '0'] = parts;
  return (sign === '-' ? -1 : 1) * (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds));
}
