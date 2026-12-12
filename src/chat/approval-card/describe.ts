/**
 * How a change an assistant asks to make is told to the person who approves it: its fields as words, never JSON or raw
 * keys. A product passes its own names (`names` for fields, `values` for codes it stores); what it does not name is
 * worded from the key itself.
 */

/** The words a product gives its fields and stored values, and which keys say nothing to a person. */
export interface DescribeOptions {
  /** A field's name by its key: `{ givenName: 'Nombres' }`. */
  names?: Readonly<Record<string, string>>;
  /** A stored value as said: `{ female: 'Femenino', draft: 'Borrador' }`. */
  values?: Readonly<Record<string, string>>;
  /** Keys left out: identifiers and wiring say which record or how it is stored, not what changes. */
  hidden?: RegExp;
  /** A list whose items have no names, by its length. Default «N elementos». */
  items?: (count: number) => string;
  /** `true` and `false`. Default «Sí» and «No». */
  yes?: string;
  no?: string;
}

/** One field of a change, as the card lists it: its name and its values in words. */
export interface ApprovalField {
  label: string;
  /** One value, or each item of a list. */
  values: string[];
}

/** An object's own fields, read without a cast. */
function entriesOf(value: object): [string, unknown][] {
  return Object.entries(value);
}

/** Identifiers and wiring, which the card leaves out unless a product says otherwise. */
export const HIDDEN_KEYS = /(?:^|[a-z])Id$|^id$|Ids$|^key$|^type$|^required$|^version$|^expand$/u;

/**
 * A word for a key: its name from `names`, or the key itself in words (`chiefComplaint` → «Chief complaint»), never the
 * raw key.
 *
 * @example
 * labelOf('birthDate', { birthDate: 'Fecha de nacimiento' }); // 'Fecha de nacimiento'
 */
export function labelOf(key: string, names?: Readonly<Record<string, string>>): string {
  const known = names?.[key];
  if (known) {
    return known;
  }
  const words = key.replaceAll(/([a-z])([A-Z])/gu, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * What one item is called, as a person would list it: a word for a stored value, or an object's label, name or title.
 * Null when it has none.
 *
 * @example
 * nameOf({ id: 'a1', label: 'Hipertensión' }); // 'Hipertensión'
 */
export function nameOf(value: unknown, values?: Readonly<Record<string, string>>): string | null {
  if (typeof value === 'string' || typeof value === 'number') {
    return values?.[String(value)] ?? String(value);
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const record = new Map(entriesOf(value));
    for (const key of ['label', 'name', 'title', 'display', 'medicine', 'text']) {
      const named = record.get(key);
      if (typeof named === 'string' && named.trim()) {
        return named;
      }
    }
  }
  return null;
}

/**
 * One value as words: a list of names for a list, «Sí» for true, «—» for nothing, and an unnamed object as its fields
 * («Dosis: 50 mg»), never JSON.
 *
 * @example
 * valuesOf(['es', 'en'], { values: { es: 'Español', en: 'Inglés' } }); // ['Español', 'Inglés']
 */
export function valuesOf(value: unknown, options: DescribeOptions = {}): string[] {
  if (value === null || value === undefined || value === '') {
    return ['—'];
  }
  if (typeof value === 'boolean') {
    return [value ? (options.yes ?? 'Sí') : (options.no ?? 'No')];
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return [options.values?.[String(value)] ?? String(value)];
  }
  if (Array.isArray(value)) {
    const names = value
      .map((item) => nameOf(item, options.values))
      .filter((name): name is string => name !== null);
    if (names.length > 0) {
      return names;
    }
    return [options.items?.(value.length) ?? `${value.length} elementos`];
  }
  const named = nameOf(value, options.values);
  if (named) {
    return [named];
  }
  const hidden = options.hidden ?? HIDDEN_KEYS;
  return entriesOf(value)
    .filter(([key]) => !hidden.test(key))
    .map(([key, inner]) => `${labelOf(key, options.names)}: ${valuesOf(inner, options).join(', ')}`);
}

/**
 * A change's input as the fields a card lists. An input with a `body` object is read from its body, as an HTTP
 * operation's input is; identifiers and wiring are left out.
 *
 * @example
 * fieldsOf({ patientId: 'p1', body: { givenName: 'Marta' } }, { names: { givenName: 'Nombres' } });
 * // [{ label: 'Nombres', values: ['Marta'] }]
 */
export function fieldsOf(input: unknown, options: DescribeOptions = {}): ApprovalField[] {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return [];
  }
  const body = 'body' in input && input.body && typeof input.body === 'object' ? input.body : input;
  const hidden = options.hidden ?? HIDDEN_KEYS;
  return entriesOf(body)
    .filter(([key]) => !hidden.test(key))
    .map(([key, value]) => ({ label: labelOf(key, options.names), values: valuesOf(value, options) }));
}
