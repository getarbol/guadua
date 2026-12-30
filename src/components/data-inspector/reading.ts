import { calendarDate, shortDate, timeOf } from '../../format/dates';
import type { FormatOptions } from '../../format/zone';

/**
 * How {@link DataInspector} reads any JSON the way a screen reads a record: field names as words, dates as dates, ids
 * never, a nested record by its name. What a product's API means (its field names, its states in its own words, how a
 * record of its is named) arrives as options; Guadua knows only what every API shares.
 */
export interface ReadingOptions extends FormatOptions {
  /** A field's name in the screen's words, or `null` to leave the field out: `{ documentNumber: 'Documento' }`. */
  fieldLabels?: Record<string, string | null>;
  /** A value's words: the API's `active` as «En uso». */
  valueWords?: Record<string, string>;
  /** The fields in which the product's lists come, beside `data`, `results` and `items`: `['rows', 'entries']`. */
  lists?: readonly string[];
  /** Names a record in one line («Marta Gómez · 7 dic · General»); falls back on its name, title or label. */
  subjectOf?: (value: Record<string, unknown>) => string | undefined;
  /** How a true and a false are said. Default «Sí» and «No». */
  yes?: string;
  no?: string;
}

const ID = /^[a-z]{2,5}_[0-9a-zA-Z]{16,}$/u;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/u;
const DAY = /^\d{4}-\d{2}-\d{2}$/u;

/** Fields every API answers that mean nothing to a person: an id, a page's machinery. */
const HIDDEN: Record<string, null> = {
  id: null,
  object: null,
  cursor: null,
  direction: null,
  pageInfo: null,
  expand: null,
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/** A person or a thing by name: `givenName` and `familyName`, or a `name`, `title`, `label` or `display`. */
function nameOf(value: Record<string, unknown>): string | undefined {
  const given = text(value.givenName);
  const family = text(value.familyName);
  if (given || family) {
    return [given, family].filter(Boolean).join(' ');
  }
  return (
    text(value.name) ??
    text(value.fullName) ??
    text(value.displayName) ??
    text(value.title) ??
    text(value.label) ??
    text(value.display)
  );
}

/** A value as a person reads it: a date as a date, the API's words in the screen's, an id never. */
export function plainValue(value: unknown, options: ReadingOptions = {}): string | undefined {
  if (typeof value === 'number') {
    return value.toLocaleString(options.locale ?? 'es-CO');
  }
  if (typeof value === 'boolean') {
    return value ? (options.yes ?? 'Sí') : (options.no ?? 'No');
  }
  const words = text(value);
  if (!words || ID.test(words) || UUID.test(words)) {
    return undefined;
  }
  if (INSTANT.test(words)) {
    return `${shortDate(words, options)} · ${timeOf(words, options)}`;
  }
  if (DAY.test(words)) {
    return calendarDate(words, options);
  }
  const known = options.valueWords?.[words];
  if (known !== undefined) {
    return known;
  }
  return words.length > 160 ? `${words.slice(0, 159)}…` : words;
}

/** One line that names a record, or undefined when it says nothing a person reads. */
export function subjectOf(value: unknown, options: ReadingOptions = {}): string | undefined {
  if (!isRecord(value)) {
    return typeof value === 'string' ? plainValue(value, options) : undefined;
  }
  return options.subjectOf?.(value) ?? nameOf(value);
}

/** The items of a list answer: an array, the `data`, `results` or `items` of a page, or one of the product's `lists`. */
export function itemsOf(value: unknown, { lists = [] }: ReadingOptions = {}): unknown[] | undefined {
  if (Array.isArray(value)) {
    const list: unknown[] = value;
    return list;
  }
  if (!isRecord(value)) {
    return undefined;
  }
  for (const entry of ['data', 'results', 'items', ...lists].map((field) => value[field])) {
    if (Array.isArray(entry)) {
      const list: unknown[] = entry;
      return list;
    }
  }
  return undefined;
}

/** «documentNumber» as «Document number»: a field's name read as words when the screen has none for it. */
export function wordsOf(key: string): string {
  const words = key
    .replaceAll(/([a-z])([A-Z])/gu, '$1 $2')
    .replaceAll(/[_-]+/gu, ' ')
    .toLowerCase();
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

function labelOf(key: string, options: ReadingOptions): string | null {
  const labels = { ...HIDDEN, ...options.fieldLabels };
  if (key in labels) {
    return labels[key] ?? null;
  }
  // `patientId`, `siteId`: the record they name is told by what came back, not by its id.
  if (/Id$|Ids$/u.test(key)) {
    return null;
  }
  return wordsOf(key);
}

/**
 * A record's fields as label and value, the way a record's screen lists them: ids left out, dates read as dates, a
 * nested record by its name, a short list by its names. A `body`, `input` or `values` with no name of its own is
 * read through, since its fields are what was asked.
 *
 * @example
 * readableFields({ documentNumber: '12345678', createdAt: '2026-12-04T15:00:00Z' }, { fieldLabels: { documentNumber: 'Documento' } });
 * // [['Documento', '12345678'], ['Created at', '4 dic 2026 · 10:00']]
 */
export function readableFields(value: unknown, options: ReadingOptions = {}, limit = 24): [string, string][] {
  if (!isRecord(value)) {
    return [];
  }
  const fields: [string, string][] = [];
  for (const [key, entry] of Object.entries(value)) {
    const label = labelOf(key, options);
    if (!label || entry === null || entry === undefined || entry === '') {
      continue;
    }
    let shown: string | undefined;
    if (Array.isArray(entry)) {
      const names = entry
        .map((item) => subjectOf(item, options) ?? plainValue(item, options))
        .filter(Boolean);
      shown = names.length > 0 ? names.join(', ') : undefined;
    } else if (isRecord(entry)) {
      shown = subjectOf(entry, options);
      if (!shown && (key === 'body' || key === 'input' || key === 'values')) {
        fields.push(...readableFields(entry, options, limit - fields.length));
        continue;
      }
    } else {
      shown = plainValue(entry, options);
    }
    if (shown) {
      fields.push([label, shown]);
    }
    if (fields.length >= limit) {
      break;
    }
  }
  return fields;
}

/** What went and came as indented JSON, for whoever wants to check it exactly. */
export function rawOf(input: unknown, output: unknown): string {
  return JSON.stringify({ input: input ?? null, output: output ?? null }, null, 2);
}
