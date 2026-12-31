/**
 * @arbol-ai/guadua/format: how Arbol's screens write dates, times, numbers, counts and sizes. Every helper takes its
 * locale and time zone as options (default `es-CO` on `America/Bogota`), never from a global, so the server and the
 * browser write the same text and a product switches language by passing its own. Days are counted in the time zone,
 * never the browser's. Dates read short («4 dic 2026», «Hoy, 09:58») and periods as docs/ui-system.md says
 * ("The trend of a measure").
 */
export { DEFAULT_LOCALE, DEFAULT_TIME_ZONE } from './format/zone';
export type { FormatOptions, RelativeOptions } from './format/zone';
export {
  calendarDate,
  dayHeading,
  dayKey,
  dayOfYear,
  daysBetween,
  fullTime,
  greeting,
  listDay,
  longDay,
  periodText,
  shortDate,
  timeOf,
  whenShort,
} from './format/dates';
export type { Instant } from './format/dates';
export { agoText, sinceText } from './format/relative';
export { byCount, clock, countText, durationOf, formatNumber, plural, sizeOf } from './format/numbers';
export { fold } from './format/text';
export { groupByAge, groupByDay } from './format/groups';
export type { AgeGroup, AgeLabels, DayGroup } from './format/groups';
