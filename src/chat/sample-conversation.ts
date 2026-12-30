/**
 * An invented conversation the chat's documentation draws: a clinician asks an assistant about a made-up patient.
 * Every name, number and record here is fictional.
 */
import type {
  ChatConversation,
  ChatDocument,
  ChatMessage,
  ChatNote,
  ChatReminder,
  ChatStep,
  ChatTurn,
} from './types';

const MINUTE = 60_000;

/** A moment some minutes before the page opened. */
export function minutesAgo(minutes: number): number {
  return Date.now() - minutes * MINUTE;
}

/** The steps of one answer: a read of the record, a search on the web. */
export const SAMPLE_STEPS: ChatStep[] = [
  {
    id: 'call_1',
    name: 'records__listConsultations',
    kind: 'read',
    live: false,
    failed: false,
    input: { patientId: 'pat_ejemplo' },
    output: { data: [{ title: 'Control de hipertensión' }, { title: 'Consulta de primera vez' }] },
  },
  {
    id: 'call_2',
    name: 'web_search',
    kind: 'web',
    live: false,
    failed: false,
    input: { query: 'meta de presión arterial en diabetes' },
    output: { results: 4 },
  },
];

/** What that answer carried. */
export const SAMPLE_TURN: ChatTurn = {
  steps: SAMPLE_STEPS,
  sources: [
    {
      title: 'Guía de práctica clínica de hipertensión arterial',
      url: 'https://www.minsalud.gov.co/guia-hta.pdf',
      date: '2023',
    },
  ],
  followUps: ['¿Qué laboratorios le pido?', '¿Cada cuánto la controlo?'],
  chart: {
    kind: 'line',
    title: 'Presión sistólica (Ejemplo)',
    unit: 'mmHg',
    points: [
      { label: 'Ene', value: 152 },
      { label: 'Mar', value: 146 },
      { label: 'May', value: 138 },
      { label: 'Jul', value: 131 },
    ],
  },
};

/** The answer of that conversation, with its work. */
export const SAMPLE_ANSWER: ChatMessage = {
  id: 'msg_2',
  role: 'assistant',
  text: 'Viene bajando: pasó de **152** a **131 mmHg** de sistólica entre enero y julio, cerca de la meta de menos de 130 [MinSalud](https://www.minsalud.gov.co/guia-hta.pdf).',
  at: minutesAgo(5),
  thought: 14,
  turn: SAMPLE_TURN,
};

/** A short conversation: a question and its answer. */
export const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_1',
    role: 'user',
    text: '¿Cómo va la presión de Marta Ejemplo este año?',
    at: minutesAgo(6),
  },
  SAMPLE_ANSWER,
];

/** A history of invented conversations. */
export const SAMPLE_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'c1',
    title: 'Presión de Marta Ejemplo',
    createdAt: new Date(minutesAgo(10)).toISOString(),
    updatedAt: new Date(minutesAgo(5)).toISOString(),
  },
  {
    id: 'c2',
    title: 'Nota de evolución en SOAP',
    createdAt: new Date(minutesAgo(60 * 26)).toISOString(),
    updatedAt: new Date(minutesAgo(60 * 25)).toISOString(),
    pinnedAt: new Date(minutesAgo(60)).toISOString(),
  },
  {
    id: 'c3',
    title: 'Remisión a cardiología',
    createdAt: new Date(minutesAgo(60 * 24 * 4)).toISOString(),
    updatedAt: new Date(minutesAgo(60 * 24 * 4)).toISOString(),
  },
  {
    id: 'c4',
    title: 'Fórmula de metformina',
    createdAt: new Date(minutesAgo(60 * 24 * 40)).toISOString(),
    updatedAt: new Date(minutesAgo(60 * 24 * 40)).toISOString(),
    archivedAt: new Date(minutesAgo(60 * 24 * 2)).toISOString(),
  },
];

/** Reminders that came due. */
export const SAMPLE_REMINDERS: ChatReminder[] = [
  {
    id: 'r1',
    text: 'Llamar a Marta Ejemplo por los resultados del perfil lipídico',
    dueAt: new Date(minutesAgo(30)).toISOString(),
    links: [{ label: 'Paciente', href: '#paciente' }],
  },
];

/** Documents the assistant made. */
export const SAMPLE_DOCUMENTS: ChatDocument[] = [
  {
    id: 'd1',
    name: 'Resumen de la semana.pdf',
    mediaType: 'application/pdf',
    sizeBytes: 184_000,
    createdAt: new Date(minutesAgo(60 * 3)).toISOString(),
    summary: 'Pacientes atendidos y pendientes de la semana (Ejemplo).',
    scope: 'personal',
  },
  {
    id: 'd2',
    name: 'Indicadores de la sede.pdf',
    mediaType: 'application/pdf',
    sizeBytes: 420_000,
    createdAt: new Date(minutesAgo(60 * 24 * 3)).toISOString(),
    scope: 'organization',
  },
];

export const SAMPLE_NOTES: ChatNote[] = [
  {
    id: 'n1',
    text: 'Prefiere los resúmenes en una tabla.',
    createdAt: new Date(minutesAgo(60 * 24)).toISOString(),
    scope: 'personal',
  },
  {
    id: 'n2',
    text: 'La sede del norte no atiende los sábados.',
    createdAt: new Date(minutesAgo(60 * 24 * 6)).toISOString(),
    scope: 'organization',
  },
];

/** Answers after a moment, as a server would. */
export async function later<T>(value: T, milliseconds = 600): Promise<T> {
  return await new Promise((resolve) => {
    setTimeout(() => {
      resolve(value);
    }, milliseconds);
  });
}
