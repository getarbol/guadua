import { dayHeading, dayKey, daysBetween } from './dates';
import type { Instant } from './dates';
import type { RelativeOptions } from './zone';

/** A run of items of one calendar day, with the day's key and its heading. */
export interface DayGroup<T> {
  /** The day, `YYYY-MM-DD`, in the time zone: a stable React key. */
  key: string;
  /** «Hoy», «Ayer», «Miércoles 2 de diciembre» or, in another year, «Jueves 5 de junio de 2025» ({@link dayHeading}). */
  heading: string;
  items: T[];
}

/**
 * Items of a list already sorted by time, cut into one group per calendar day, in the order they come: the days of a
 * list of consultations or messages, each under its heading.
 *
 * @example
 * groupByDay(consultations, (consultation) => consultation.startedAt).map((day) => (
 *   <section key={day.key} aria-label={day.heading}>…</section>
 * ));
 */
export function groupByDay<T>(
  items: readonly T[],
  at: (item: T) => Instant,
  options?: RelativeOptions
): DayGroup<T>[] {
  const days: DayGroup<T>[] = [];
  for (const item of items) {
    const instant = at(item);
    const key = dayKey(instant, options);
    const last = days.at(-1);
    if (last && last.key === key) {
      last.items.push(item);
      continue;
    }
    days.push({ key, heading: dayHeading(instant, options), items: [item] });
  }
  return days;
}

/** The headings of {@link groupByAge}'s five spans. */
export interface AgeLabels {
  today: string;
  yesterday: string;
  week: string;
  month: string;
  older: string;
}

const AGE_LABELS: AgeLabels = {
  today: 'Hoy',
  yesterday: 'Ayer',
  week: 'Últimos 7 días',
  month: 'Últimos 30 días',
  older: 'Anteriores',
};

/** A span of {@link groupByAge}. */
export interface AgeGroup<T> {
  span: keyof AgeLabels;
  label: string;
  items: T[];
}

/**
 * Items cut into spans of how long ago they happened, as a history of conversations reads: «Hoy», «Ayer»,
 * «Últimos 7 días», «Últimos 30 días» and «Anteriores», counted in calendar days in the time zone. Empty spans are
 * left out; items keep their order inside each.
 *
 * @example
 * groupByAge(conversations, (conversation) => conversation.updatedAt);
 */
export function groupByAge<T>(
  items: readonly T[],
  at: (item: T) => Instant,
  options: RelativeOptions & { labels?: AgeLabels } = {}
): AgeGroup<T>[] {
  const labels = options.labels ?? AGE_LABELS;
  const now = options.now ?? new Date();
  const spans: (keyof AgeLabels)[] = ['today', 'yesterday', 'week', 'month', 'older'];
  const groups: AgeGroup<T>[] = spans.map((span) => ({ span, label: labels[span], items: [] }));
  for (const item of items) {
    const days = daysBetween(at(item), now, options);
    let index = 4;
    if (days <= 0) {
      index = 0;
    } else if (days === 1) {
      index = 1;
    } else if (days < 7) {
      index = 2;
    } else if (days < 30) {
      index = 3;
    }
    groups[index]?.items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
