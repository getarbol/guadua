import { DEFAULT_LOCALE } from './zone';

/**
 * A number with at most `decimals` decimals, in the locale's own marks: «68,5», «1.250».
 *
 * @example
 * formatNumber(68.54); // '68,5'
 * formatNumber(68.54, { decimals: 0, locale: 'en-US' }); // '69'
 */
export function formatNumber(value: number, { decimals = 1, locale = DEFAULT_LOCALE } = {}): string {
  return value.toLocaleString(locale, { maximumFractionDigits: decimals });
}

/**
 * A whole count in the locale: «1.250» or «1,250».
 *
 * @example
 * countText(1250); // '1.250'
 */
export function countText(count: number, locale = DEFAULT_LOCALE): string {
  return count.toLocaleString(locale);
}

/**
 * Picks the complete message for a count's grammatical number, by the locale's own rules. Pass whole sentences, never
 * a word to glue: «Se borró 1 nota» and «Se borraron 3 notas» differ in more than the noun.
 *
 * @example
 * byCount(n, () => `Se borró ${n} nota`, () => `Se borraron ${n} notas`);
 */
export function byCount(
  count: number,
  one: () => string,
  many: () => string,
  locale = DEFAULT_LOCALE
): string {
  return new Intl.PluralRules(locale).select(count) === 'one' ? one() : many();
}

/**
 * A count and its noun: «1 consulta», «3 consultas», with the count in the locale's marks.
 *
 * @example
 * plural(day.items.length, 'consulta', 'consultas'); // '3 consultas'
 */
export function plural(count: number, one: string, many: string, locale = DEFAULT_LOCALE): string {
  return `${countText(count, locale)} ${byCount(
    count,
    () => one,
    () => many,
    locale
  )}`;
}

/**
 * A file's size, as a list of files shows it: «120 KB» under a megabyte, «1,5 MB» from one on. Never under 1 KB,
 * since «0 KB» reads as an empty file.
 *
 * @example
 * sizeOf(file.size); // '1,5 MB'
 */
export function sizeOf(bytes: number, locale = DEFAULT_LOCALE): string {
  if (bytes < 1024 * 1024) {
    return `${countText(Math.max(1, Math.round(bytes / 1024)), locale)} KB`;
  }
  const megabytes = (bytes / (1024 * 1024)).toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${megabytes} MB`;
}

/**
 * How long something has been running, in words: «12 s», «1 min 5 s» (`12s`, `1m 5s` in English), in the locale's
 * narrow units. For a wait that is being watched ({@link WorkingIndicator}); a recording's time is {@link clock}.
 *
 * @example
 * durationOf(65); // '1 min 5 s'
 */
export function durationOf(seconds: number, locale = DEFAULT_LOCALE): string {
  const whole = Math.max(0, Math.floor(seconds));
  const unit = (value: number, name: 'second' | 'minute') =>
    new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: 'narrow' }).format(value);
  if (whole < 60) {
    return unit(whole, 'second');
  }
  return `${unit(Math.floor(whole / 60), 'minute')} ${unit(whole % 60, 'second')}`;
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * A stopwatch's time: «04:07», and «1:00:00» from an hour on. For a recording or a call, where the digits tick in
 * place.
 *
 * @example
 * clock(247); // '04:07'
 */
export function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const rest = `${pad(Math.floor((whole % 3600) / 60))}:${pad(whole % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
}
