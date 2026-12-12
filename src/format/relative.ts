import { daysBetween, listDay } from './dates';
import type { Instant } from './dates';
import { resolved, toDate } from './zone';
import type { RelativeOptions } from './zone';

/**
 * How long ago something happened, in calendar days: «hoy», «ayer», «hace 5 días», «hace 3 meses», «hace 2 años».
 * For a record's age («Última consulta: hace 3 meses»); a message's time is {@link agoText}.
 *
 * @example
 * sinceText(patient.lastVisitAt); // 'hace 3 meses'
 */
export function sinceText(instant: Instant, options: RelativeOptions = {}): string {
  const { locale } = resolved(options);
  const days = Math.max(0, daysBetween(instant, options.now ?? new Date(), options));
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (days < 31) {
    return relative.format(-days, 'day');
  }
  const months = Math.round(days / 30.4);
  if (months < 12) {
    return relative.format(-months, 'month');
  }
  return relative.format(-Math.floor(days / 365.25), 'year');
}

/**
 * How long ago a message was sent, as chat apps write it: «ahora», «hace 5 min», «hace 2 h», «ayer», «hace 3 días»
 * this week, and the date before («28 de nov»). {@link AgoTime} keeps it current on the page.
 *
 * @example
 * agoText(message.sentAt); // 'hace 5 min'
 */
export function agoText(instant: Instant, options: RelativeOptions = {}): string {
  const { locale } = resolved(options);
  const at = toDate(instant).getTime();
  const now = toDate(options.now ?? Date.now()).getTime();
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' });
  const seconds = Math.max(0, Math.round((now - at) / 1000));
  if (seconds < 45) {
    return relative.format(0, 'second');
  }
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) {
    return relative.format(-minutes, 'minute');
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return relative.format(-hours, 'hour');
  }
  const days = Math.max(1, daysBetween(at, now, options));
  if (days < 7) {
    return relative.format(-days, 'day');
  }
  return listDay(at, { ...options, now });
}
