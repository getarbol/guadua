/**
 * Where every helper of `@arbol-ai/guadua/format` takes its language and its calendar. Nothing here is a global: a
 * product passes its locale and time zone to each call, and leaving them out means Árbol's first ones, Spanish
 * (Colombia) on Bogotá's calendar, so the server and the browser write the same text.
 */

/** The locale a helper formats in when it is given none. */
export const DEFAULT_LOCALE = 'es-CO';

/** The time zone a helper counts days and hours in when it is given none. */
export const DEFAULT_TIME_ZONE = 'America/Bogota';

/** The language and the calendar of a helper of `@arbol-ai/guadua/format`. */
export interface FormatOptions {
  /** A BCP 47 locale (`es-CO`, `en-US`). Default `es-CO`. */
  locale?: string;
  /** An IANA time zone (`America/Bogota`). Default `America/Bogota`: a clinical day is a day there, whoever reads it. */
  timeZone?: string;
}

/** {@link FormatOptions} and the moment a relative text is counted from (default: now). */
export interface RelativeOptions extends FormatOptions {
  now?: Date | number;
}

/** The options with their defaults filled in. */
export function resolved(options: FormatOptions = {}): { locale: string; timeZone: string } {
  return { locale: options.locale ?? DEFAULT_LOCALE, timeZone: options.timeZone ?? DEFAULT_TIME_ZONE };
}

/** Whether a locale is Spanish, whose short dates Guadua writes from their parts («4 dic 2026»). */
export function isSpanish(locale: string): boolean {
  return locale.toLowerCase().startsWith('es');
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** A date formatter, made once per locale, time zone and shape: making one is slow, using one is not. */
export function dateFormat(
  locale: string,
  timeZone: string,
  shape: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  const key = `${locale}|${timeZone}|${JSON.stringify(shape)}`;
  const known = formatters.get(key);
  if (known) {
    return known;
  }
  const made = new Intl.DateTimeFormat(locale, { timeZone, ...shape });
  formatters.set(key, made);
  return made;
}

/** An instant as a `Date`, from an ISO string, a `Date` or milliseconds. */
export function toDate(instant: string | Date | number): Date {
  return instant instanceof Date ? instant : new Date(instant);
}
