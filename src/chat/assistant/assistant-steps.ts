import type { ReadingOptions } from '../../components/data-inspector/reading';
import { eveStepKind } from '../eve/turn';
import type { EveTurnOptions } from '../eve/turn';
import type { ChatLabels } from '../labels';
import { defaultStepReading } from '../steps/steps-panel';
import type { ChatStep, ChatStepKind, StepReading } from '../types';

/** A step's words: done, and while it runs. */
type Words = readonly [done: string, running: string];

/**
 * What an assistant can do in every product beside the product's own operations, by the name of each call: Arbol's
 * other products through the connection they share, the documents it makes and reads, its figures, and Arbol's support.
 * A product names only its own.
 */
const SHARED: Readonly<Record<string, { kind: ChatStepKind; es: Words; en: Words }>> = {
  arbol__read: {
    kind: 'read',
    es: ['Revisó los datos en Árbol', 'Revisando los datos en Árbol'],
    en: ['Checked the data in Arbol', 'Checking the data in Arbol'],
  },
  arbol__write: {
    kind: 'write',
    es: ['Hizo el cambio en Árbol', 'Haciendo el cambio en Árbol'],
    en: ['Made the change in Arbol', 'Making the change in Arbol'],
  },
  generate_report: {
    kind: 'write',
    es: ['Escribió el informe', 'Escribiendo el informe'],
    en: ['Wrote the report', 'Writing the report'],
  },
  generate_spreadsheet: {
    kind: 'write',
    es: ['Hizo la hoja de cálculo', 'Haciendo la hoja de cálculo'],
    en: ['Made the spreadsheet', 'Making the spreadsheet'],
  },
  get_support_status: {
    kind: 'read',
    es: ['Revisó tus casos de soporte', 'Revisando tus casos de soporte'],
    en: ['Checked your support cases', 'Checking your support cases'],
  },
  notify_me: {
    kind: 'write',
    es: ['Te avisó por WhatsApp', 'Avisándote por WhatsApp'],
    en: ['Told you on WhatsApp', 'Telling you on WhatsApp'],
  },
  read_docs: {
    kind: 'read',
    es: ['Consultó la documentación de Árbol', 'Consultando la documentación de Árbol'],
    en: ['Read Arbol’s documentation', 'Reading Arbol’s documentation'],
  },
  read_document: {
    kind: 'read',
    es: ['Leyó el documento', 'Leyendo el documento'],
    en: ['Read the document', 'Reading the document'],
  },
  read_file: {
    kind: 'read',
    es: ['Leyó el archivo', 'Leyendo el archivo'],
    en: ['Read the file', 'Reading the file'],
  },
  report_to_support: {
    kind: 'write',
    es: ['Envió el caso a soporte', 'Enviando el caso a soporte'],
    en: ['Sent the case to support', 'Sending the case to support'],
  },
  'run-analysis': {
    kind: 'read',
    es: ['Calculó las cifras', 'Calculando las cifras'],
    en: ['Worked out the figures', 'Working out the figures'],
  },
  search_library: {
    kind: 'read',
    es: ['Buscó en los documentos', 'Buscando en los documentos'],
    en: ['Searched the documents', 'Searching the documents'],
  },
  set_support_notifications: {
    kind: 'write',
    es: ['Cambió los avisos del caso', 'Cambiando los avisos del caso'],
    en: ['Changed the case’s updates', 'Changing the case’s updates'],
  },
  transcribe_audio: {
    kind: 'read',
    es: ['Transcribió el audio', 'Transcribiendo el audio'],
    en: ['Transcribed the audio', 'Transcribing the audio'],
  },
};

/** The kind of a call: one of those, or what the product or its name says. */
export const sharedStepKind =
  (kindOf: EveTurnOptions['kindOf'] = eveStepKind): NonNullable<EveTurnOptions['kindOf']> =>
  (part) =>
    SHARED[part.name]?.kind ?? kindOf(part);

/** One of those steps in words, with what Guadua says of any step beside them; undefined for the rest. */
export function readSharedStep(
  step: ChatStep,
  language: 'es' | 'en',
  labels: ChatLabels,
  reading: ReadingOptions | undefined
): StepReading | undefined {
  const words = SHARED[step.name]?.[language];
  return words && { ...defaultStepReading(step, labels, reading), title: words[step.live ? 1 : 0] };
}
