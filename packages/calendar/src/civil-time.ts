import { Temporal } from '@js-temporal/polyfill';

const localPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::[0-5]\d(?:\.\d{1,3})?)?$/u;
const utcPattern = /^(?:\d{4}|[+-]\d{6})-\d{2}-\d{2}T\d{2}:\d{2}:[0-5]\d(?:\.\d{1,3})?Z$/u;

export type CivilTimeInput =
  | { readonly localDateTime: string; readonly timeZone: string; readonly disambiguation?: 'earlier' | 'later' | 'reject' }
  | { readonly instant: string; readonly timeZone: string };

export interface CivilTime {
  readonly instant: string;
  readonly timeZone: string;
  readonly localDateTime: string;
  readonly utcOffset: string;
}

export function resolveCivilTime(input: CivilTimeInput): CivilTime {
  if (!input.timeZone || /^[+-]/u.test(input.timeZone)) {
    throw new RangeError('Provide a named time zone such as Europe/Paris or UTC.');
  }

  const zoned = 'instant' in input
    ? parseUtcInstant(input.instant).toZonedDateTimeISO(input.timeZone)
    : parseLocalDateTime(input.localDateTime).toZonedDateTime(input.timeZone, {
      disambiguation: input.disambiguation ?? 'reject',
    });

  return {
    instant: zoned.toInstant().toString({ smallestUnit: 'millisecond' }),
    timeZone: zoned.timeZoneId,
    localDateTime: zoned.toPlainDateTime().toString({ smallestUnit: 'millisecond' }),
    utcOffset: zoned.offset,
  };
}

function parseLocalDateTime(value: string): Temporal.PlainDateTime {
  if (!localPattern.test(value)) {
    throw new RangeError('Use a Gregorian local date and time such as 2026-06-21T10:30.');
  }
  return Temporal.PlainDateTime.from(value);
}

export function parseUtcInstant(value: string): Temporal.Instant {
  if (!utcPattern.test(value)) {
    throw new RangeError('Use a UTC timestamp such as 2026-06-21T08:30:00Z.');
  }
  return Temporal.Instant.from(value);
}
