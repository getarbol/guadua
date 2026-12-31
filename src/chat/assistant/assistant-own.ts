import type { PendingApproval } from '../approval-card/approval-card';
import { fieldsOf } from '../approval-card/describe';
import type { ApprovalRequest } from '../approval-card/describe-approvals';

/**
 * What an assistant asks to change of its own, the same in every product: its reminders, the person's templates, what
 * it keeps of how the organization works, a case for Arbol's support, and a change in any of Arbol's products through
 * the connection they share. A product names only its own changes.
 */
export const OWN =
  /^(?:(?:personal|schedule|shared)__|arbol__write$|report_to_support$|set_support_notifications$)/u;

/** The words of those changes. */
interface OwnWords {
  actions: Readonly<Record<string, string>>;
  names: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  /** What a reminder says to do, and when. */
  what: string;
  when: string;
  /** A time that comes back: every day, from Monday to Friday, or on some days. */
  daily: string;
  weekdays: string;
  weekly: (days: string) => string;
  /** The operations a change in Arbol's products goes through, and the organization it is made in. */
  through: string;
  where: string;
}

const SPANISH: OwnWords = {
  actions: {
    schedule__reminders__create: 'Crear un recordatorio',
    schedule__reminders__update: 'Cambiar el recordatorio',
    schedule__reminders__delete: 'Borrar el recordatorio',
    schedule__reminders__disable: 'Pausar el recordatorio',
    schedule__reminders__enable: 'Reanudar el recordatorio',
    schedule__reminders__invoke: 'Dar el recordatorio ahora',
    personal__create: 'Guardar tu plantilla',
    personal__publish: 'Usar esta versión de tu plantilla',
    personal__set_mode: 'Cambiar cuándo se usa tu plantilla',
    personal__remove: 'Eliminar tu plantilla',
    shared__save_memory: 'Recordarlo para toda la organización',
    shared__forget_memory: 'Olvidarlo en toda la organización',
    arbol__write: 'Hacer un cambio en Árbol',
    report_to_support: 'Enviar un caso a soporte',
    set_support_notifications: 'Cambiar los avisos del caso por WhatsApp',
  },
  names: {
    applicationMode: 'Cuándo se usa',
    description: 'Para qué sirve',
    details: 'Detalles',
    enabled: 'Recibir avisos',
    instructions: 'Qué dice',
    kind: 'Tipo',
    mode: 'Cuándo se usa',
    name: 'Nombre',
    reference: 'Caso',
    skills: 'Plantillas',
    text: 'Qué recordar',
    title: 'Título',
  },
  values: {
    always: 'Siempre',
    'on-demand': 'Cuando haga falta',
    deferred: 'Solo si la pides',
    bug: 'Error',
    improvement: 'Mejora',
    question: 'Consulta',
  },
  what: 'Qué',
  when: 'Cuándo',
  daily: 'Cada día',
  weekdays: 'De lunes a viernes',
  weekly: (days) => `Cada ${days}`,
  through: 'Operaciones',
  where: 'Organización',
};

const ENGLISH: OwnWords = {
  actions: {
    schedule__reminders__create: 'Create a reminder',
    schedule__reminders__update: 'Change the reminder',
    schedule__reminders__delete: 'Delete the reminder',
    schedule__reminders__disable: 'Pause the reminder',
    schedule__reminders__enable: 'Resume the reminder',
    schedule__reminders__invoke: 'Give the reminder now',
    personal__create: 'Save your template',
    personal__publish: 'Use this version of your template',
    personal__set_mode: 'Change when your template is used',
    personal__remove: 'Delete your template',
    shared__save_memory: 'Remember it for the whole organization',
    shared__forget_memory: 'Forget it in the whole organization',
    arbol__write: 'Make a change in Arbol',
    report_to_support: 'Send a case to support',
    set_support_notifications: 'Change the case’s updates on WhatsApp',
  },
  names: {
    applicationMode: 'When it is used',
    description: 'What it is for',
    details: 'Details',
    enabled: 'Get updates',
    instructions: 'What it says',
    kind: 'Kind',
    mode: 'When it is used',
    name: 'Name',
    reference: 'Case',
    skills: 'Templates',
    text: 'What to remember',
    title: 'Title',
  },
  values: {
    always: 'Always',
    'on-demand': 'When it is needed',
    deferred: 'Only when you ask for it',
    bug: 'Bug',
    improvement: 'Improvement',
    question: 'Question',
  },
  what: 'What',
  when: 'When',
  daily: 'Every day',
  weekdays: 'Monday to Friday',
  weekly: (days) => `Every ${days}`,
  through: 'Operations',
  where: 'Organization',
};

const WORDS = { es: SPANISH, en: ENGLISH };

function fieldsIn(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? { ...value } : {};
}

const MINUTE = 60_000;
const [HOUR, DAY] = [60, 1440];
/** A Sunday, from which the days of a schedule are counted: 0 is Sunday. */
const SUNDAY = Date.UTC(2026, 0, 4);

/** A wait as said: «dentro de 30 minutos». */
function waitOf(minutes: number, locale: string): string {
  const said = new Intl.RelativeTimeFormat(locale);
  if (minutes >= DAY && minutes % DAY === 0) {
    return said.format(minutes / DAY, 'day');
  }
  return minutes >= HOUR && minutes % HOUR === 0
    ? said.format(minutes / HOUR, 'hour')
    : said.format(minutes, 'minute');
}

/** A schedule that comes back as said, or as written when it is one people do not say: every day, or on some days. */
function repeatOf(cron: string, words: OwnWords, locale: string): string {
  const [minute = '', hour = '', date, month, days = ''] = cron.trim().split(/\s+/u);
  if (!/^\d+$/u.test(minute) || !/^\d+$/u.test(hour) || date !== '*' || month !== '*') {
    return cron;
  }
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone: 'UTC' }).format(
    SUNDAY + (Number(hour) * HOUR + Number(minute)) * MINUTE
  );
  if (days === '*') {
    return `${words.daily}, ${time}`;
  }
  if (days === '1-5') {
    return `${words.weekdays}, ${time}`;
  }
  if (!/^[0-7](?:,[0-7])*$/u.test(days)) {
    return cron;
  }
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const named = days.split(',').map((day) => weekday.format(SUNDAY + Number(day) * DAY * MINUTE));
  return `${words.weekly(new Intl.ListFormat(locale).format(named))}, ${time}`;
}

/** When a reminder is given, in words. */
function whenOf(expression: unknown, words: OwnWords, locale: string): string | undefined {
  const { at, cron, minutes } = fieldsIn(expression);
  if (typeof minutes === 'number') {
    return waitOf(minutes, locale);
  }
  if (typeof cron === 'string') {
    return repeatOf(cron, words, locale);
  }
  // The time as the person says it, in the place the reminder is for: written and read on one clock, it never moves.
  const time = typeof at === 'string' ? Date.parse(`${at}Z`) : Number.NaN;
  return Number.isNaN(time)
    ? undefined
    : new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC' }).format(
        time
      );
}

/**
 * A change in Arbol's products, which the assistant writes as a program: its server asks for it in the words the program
 * says of itself, then names the operations it goes through, in italics, so the approval never rests on those words
 * alone.
 */
function describeWrite(
  prompt: string,
  title: string,
  words: OwnWords,
  organization: string | undefined
): Omit<PendingApproval, 'id'> {
  const [, ...told] = prompt.split('\n\n');
  const operations = told.find((part) => /^_.+_$/u.test(part))?.slice(1, -1);
  const change = told.filter((part) => part.slice(1, -1) !== operations).join(' ');
  return {
    title: change || title,
    fields: [
      ...(organization ? [{ label: words.where, values: [organization] }] : []),
      ...(operations ? [{ label: words.through, values: operations.split(', ') }] : []),
    ],
  };
}

/**
 * One of the assistant's own changes as the person approves it. A reminder says what to do and when, never the name
 * the assistant files it under.
 *
 * @example
 * describeOwn({ id, name: 'schedule__reminders__create', input }, 'es', 'es-CO');
 * // { title: 'Crear un recordatorio', fields: [{ label: 'Qué', … }, { label: 'Cuándo', … }] }
 */
export function describeOwn(
  { id, name, input, prompt = '' }: ApprovalRequest,
  language: 'es' | 'en',
  locale: string,
  organization?: string
): PendingApproval {
  const words = WORDS[language];
  const title = words.actions[name] ?? '';
  if (name === 'arbol__write') {
    return { id, ...describeWrite(prompt, title, words, organization) };
  }
  if (!name.startsWith('schedule__')) {
    return { id, title, fields: fieldsOf(input, words) };
  }
  const { expression, payload } = fieldsIn(input);
  const { text } = fieldsIn(payload);
  const when = whenOf(expression, words, locale);
  return {
    id,
    title,
    fields: [
      ...(typeof text === 'string' ? [{ label: words.what, values: [text] }] : []),
      ...(when === undefined ? [] : [{ label: words.when, values: [when] }]),
    ],
  };
}
