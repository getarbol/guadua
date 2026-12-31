import { dateFormat, isSpanish, resolved, toDate } from './zone';
import type { FormatOptions, RelativeOptions } from './zone';

/** An instant, as an ISO string, a `Date` or milliseconds since the epoch. */
export type Instant = string | Date | number;

const DAY_KEY_SHAPE: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };

/**
 * The calendar day of an instant in the time zone, `YYYY-MM-DD`: the key to compare or group days by. It never
 * depends on the browser's own zone.
 *
 * @example
 * dayKey('2026-12-02T03:00:00Z'); // '2026-12-01' in Bogotá
 */
export function dayKey(instant: Instant, options?: FormatOptions): string {
  const { timeZone } = resolved(options);
  return dateFormat('en-CA', timeZone, DAY_KEY_SHAPE).format(toDate(instant));
}

/** The day before a `YYYY-MM-DD` key, as a key. */
function previousDay(key: string): string {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function capitalized(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/** Whether an instant falls in the current year (the year of `now`), both read on the time zone's calendar. */
function isThisYear(instant: Instant, options: RelativeOptions): boolean {
  return dayKey(instant, options).slice(0, 4) === dayKey(options.now ?? new Date(), options).slice(0, 4);
}

const LONG_SHAPE: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };

/** The weekday and the day, with or without the year, without the comma after the weekday. */
function weekdayAndDay(instant: Instant, withYear: boolean, options?: FormatOptions): string {
  const { locale, timeZone } = resolved(options);
  const shape: Intl.DateTimeFormatOptions = withYear ? { ...LONG_SHAPE, year: 'numeric' } : LONG_SHAPE;
  const text = dateFormat(locale, timeZone, shape).format(toDate(instant)).replace(',', '');
  return capitalized(text, locale);
}

/**
 * The weekday and the day: «Sábado 5 de diciembre» (`Saturday December 5`). It never says the year, so it is for a
 * day whose year the screen already tells; a list's heading is {@link dayHeading}, which says it when it matters.
 *
 * @example
 * longDay('2026-12-05T15:00:00Z'); // 'Sábado 5 de diciembre'
 */
export function longDay(instant: Instant, options?: FormatOptions): string {
  return weekdayAndDay(instant, false, options);
}

/**
 * A day's heading in a list grouped by day, in the locale's words: «Hoy», «Ayer», «Miércoles 2 de diciembre» this
 * year and «Jueves 5 de junio de 2025» in any other (`Thursday June 5, 2025`). A list that goes back years has the
 * same day more than once, and only the year tells them apart. The year follows {@link listDay}'s rule: it is said
 * when it is not the year of `now` in the time zone.
 *
 * @example
 * dayHeading(consultation.startedAt); // 'Hoy'
 * dayHeading(at, { now: new Date('2026-12-12T15:00:00Z'), locale: 'en-US' }); // 'Yesterday'
 * dayHeading('2025-06-05T15:00:00Z', { now: new Date('2026-12-12T15:00:00Z') }); // 'Jueves 5 de junio de 2025'
 */
export function dayHeading(instant: Instant, options: RelativeOptions = {}): string {
  const { locale } = resolved(options);
  const key = dayKey(instant, options);
  const today = dayKey(options.now ?? new Date(), options);
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (key === today) {
    return capitalized(relative.format(0, 'day'), locale);
  }
  if (key === previousDay(today)) {
    return capitalized(relative.format(-1, 'day'), locale);
  }
  return weekdayAndDay(instant, !isThisYear(instant, options), options);
}

/**
 * The hour of an instant, on a 24-hour clock: «09:41».
 *
 * @example
 * timeOf('2026-12-12T14:41:00Z'); // '09:41'
 */
export function timeOf(instant: Instant, options?: FormatOptions): string {
  const { locale, timeZone } = resolved(options);
  return dateFormat(locale, timeZone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    toDate(instant)
  );
}

/**
 * The greeting for the hour, by name when there is one: «Buenos días» from five, «Buenas tardes» from noon and «Buenas
 * noches» from seven until dawn, as who is on duty says it (`Good morning, Ana`).
 *
 * @example
 * greeting('Ana'); // 'Buenos días, Ana'
 */
export function greeting(name?: string, options: RelativeOptions = {}): string {
  const [morning, afternoon, night] = isSpanish(resolved(options).locale)
    ? ['Buenos días', 'Buenas tardes', 'Buenas noches']
    : ['Good morning', 'Good afternoon', 'Good evening'];
  const hour = Number(timeOf(options.now ?? new Date(), options).slice(0, 2));
  const day = hour < 12 ? morning : afternoon;
  const words = hour >= 5 && hour < 19 ? day : night;
  return name ? `${words}, ${name}` : words;
}

const SHORT_SHAPE: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

/** The day, the short month without its full stop and the year of a date. */
function dateParts(date: Date, locale: string, timeZone: string) {
  const parts = dateFormat(locale, timeZone, SHORT_SHAPE).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
  return { day: part('day'), month: part('month').replace('.', ''), year: part('year') };
}

/**
 * «4 dic 2026», or «4 dic» without the year. In Spanish it is built from the parts, since Spanish formats write
 * «4 de dic de 2026» and a column of dates reads better short; other locales keep their own order (`Dec 4, 2026`).
 */
function dayMonth(date: Date, withYear: boolean, locale: string, timeZone: string): string {
  if (!isSpanish(locale)) {
    const shape: Intl.DateTimeFormatOptions = withYear ? SHORT_SHAPE : { day: 'numeric', month: 'short' };
    return dateFormat(locale, timeZone, shape).format(date);
  }
  const { day, month, year } = dateParts(date, locale, timeZone);
  if (!withYear) {
    return `${day} ${month}`;
  }
  return `${day} ${month} ${year}`;
}

/**
 * A date as a column of dates reads it: «4 dic 2026».
 *
 * @example
 * shortDate(patient.createdAt); // '4 dic 2026'
 */
export function shortDate(instant: Instant, options?: FormatOptions): string {
  const { locale, timeZone } = resolved(options);
  return dayMonth(toDate(instant), true, locale, timeZone);
}

/**
 * A calendar date (`YYYY-MM-DD`, a birth date, a due date) as people read it: «4 dic 2026». It is a day, not an
 * instant, so it never shifts with the time zone.
 *
 * @example
 * calendarDate('1968-03-14'); // '14 mar 1968'
 */
export function calendarDate(date: string, options?: FormatOptions): string {
  const { locale } = resolved(options);
  return dayMonth(new Date(`${date}T12:00:00Z`), true, locale, 'UTC');
}

/**
 * «4 dic» this year, «4 dic 2025» before: a date whose year is said only when it is not this one.
 *
 * @example
 * dayOfYear(note.writtenAt); // '4 dic'
 */
export function dayOfYear(instant: Instant, options: RelativeOptions = {}): string {
  const { locale, timeZone } = resolved(options);
  return dayMonth(toDate(instant), !isThisYear(instant, options), locale, timeZone);
}

/**
 * A list's date, in the locale's own words and order: «4 de dic» this year and «4 de dic de 2025» before; `Dec 4`
 * and `Dec 4, 2025` in English. What {@link agoText} writes past a week. A column of dates reads {@link dayOfYear}.
 */
export function listDay(instant: Instant, options: RelativeOptions = {}): string {
  const { locale, timeZone } = resolved(options);
  const shape: Intl.DateTimeFormatOptions = isThisYear(instant, options)
    ? { day: 'numeric', month: 'short' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  return dateFormat(locale, timeZone, shape).format(toDate(instant)).replace('.', '');
}

/**
 * The time a series spans, as short as it reads without losing what matters (docs/ui-system.md, "The trend of a
 * measure"): «09:10 – 16:35» within a day, «3 – 18 dic» within a month, «14 ago – 4 dic» within this year,
 * «14 ago – 4 dic 2025» within another, and «ago 2025 – dic 2026» across years, where the day is noise. Other
 * locales follow the same steps in their own order (`Aug 14 – Dec 4`).
 *
 * @example
 * periodText(first.takenAt, last.takenAt); // '14 ago – 4 dic'
 */
export function periodText(from: Instant, to: Instant, options: RelativeOptions = {}): string {
  const { locale, timeZone } = resolved(options);
  const start = toDate(from);
  const end = toDate(to);
  if (dayKey(start, options) === dayKey(end, options)) {
    return `${timeOf(start, options)} – ${timeOf(end, options)}`;
  }
  const first = dateParts(start, locale, timeZone);
  const last = dateParts(end, locale, timeZone);
  if (!isSpanish(locale)) {
    if (first.year !== last.year) {
      const shape: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' };
      return `${dateFormat(locale, timeZone, shape).format(start)} – ${dateFormat(locale, timeZone, shape).format(end)}`;
    }
    return `${dayMonth(start, false, locale, timeZone)} – ${dayOfYear(end, options)}`;
  }
  if (first.year !== last.year) {
    return `${first.month} ${first.year} – ${last.month} ${last.year}`;
  }
  const ending = dayOfYear(end, options);
  if (first.month === last.month) {
    return `${first.day} – ${ending}`;
  }
  return `${first.day} ${first.month} – ${ending}`;
}

/**
 * When something happened, short: «Hoy, 09:58», «Ayer, 16:35», «4 dic» or «4 dic 2025».
 *
 * @example
 * whenShort(conversation.updatedAt); // 'Ayer, 16:35'
 */
export function whenShort(instant: Instant, options: RelativeOptions = {}): string {
  const key = dayKey(instant, options);
  const today = dayKey(options.now ?? new Date(), options);
  if (key === today || key === previousDay(today)) {
    return `${dayHeading(instant, options)}, ${timeOf(instant, options)}`;
  }
  return dayOfYear(instant, options);
}

/**
 * The exact moment, for a tip or a `title`: «domingo, 6 de diciembre de 2026, 11:13 p. m.».
 *
 * @example
 * <time title={fullTime(message.sentAt)}>…</time>
 */
export function fullTime(instant: Instant, options?: FormatOptions): string {
  const { locale, timeZone } = resolved(options);
  return dateFormat(locale, timeZone, { dateStyle: 'full', timeStyle: 'short' })
    .format(toDate(instant))
    .replaceAll(/[  ]/gu, ' ');
}

/** Whole days between the calendar days of two instants, in the time zone. */
export function daysBetween(from: Instant, to: Instant, options?: FormatOptions): number {
  const start = new Date(`${dayKey(from, options)}T12:00:00Z`).getTime();
  const end = new Date(`${dayKey(to, options)}T12:00:00Z`).getTime();
  return Math.round((end - start) / 86_400_000);
}
