import { resolveCivilTime } from '@jaycee/calendar';

const namedTimeZones = Intl.supportedValuesOf('timeZone');

function cityOption(id: string) {
  const [region, ...location] = id.split('/');
  const city = location.at(-1)?.replaceAll('_', ' ') ?? id;
  return { id, label: location.length ? `${city} · ${region}` : city };
}

function offsetAtDate(localDateTime: string, timeZone: string) {
  try {
    const { utcOffset } = resolveCivilTime({ localDateTime, timeZone, disambiguation: 'earlier' });
    const [hours, minutes, seconds = 0] = utcOffset.slice(1).split(':').map(Number);
    const sign = utcOffset.startsWith('-') ? -1 : 1;
    return { label: `UTC${utcOffset}`, seconds: sign * (hours * 3600 + minutes * 60 + seconds) };
  } catch {
    return { label: 'Other time zones', seconds: Number.POSITIVE_INFINITY };
  }
}

function offsetGroup(offset: number): number {
  if (!Number.isFinite(offset)) return 2;
  return offset < 0 ? 1 : 0;
}

export function timeZoneGroups(localDateTime: string, localTimeZone: string) {
  const ids = new Set([...namedTimeZones, localTimeZone]);
  ids.delete('UTC');
  const named = Array.from(ids, (id) => ({
    option: cityOption(id), offset: offsetAtDate(localDateTime, id),
  })).sort((first, second) =>
    offsetGroup(first.offset.seconds) - offsetGroup(second.offset.seconds)
    || first.offset.seconds - second.offset.seconds
    || first.option.label.localeCompare(second.option.label),
  );
  const groups = new Map<string, ReturnType<typeof cityOption>[]>([
    ['UTC+00:00', [{ id: 'UTC', label: 'UTC' }]],
  ]);
  for (const { option, offset } of named) {
    const group = groups.get(offset.label);
    if (group) group.push(option);
    else groups.set(offset.label, [option]);
  }
  return Array.from(groups, ([label, options]) => ({ label, options }));
}
