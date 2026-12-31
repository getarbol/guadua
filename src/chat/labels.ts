/**
 * Every word the chat's blocks say on their own. Spanish (Colombia) is the default; `CHAT_ENGLISH` is the English set;
 * a product passes `labels` with what it says differently, such as its assistant's name or its own steps.
 */
import { durationOf } from '../format/numbers';
import type { ChatStepKind } from './types';

/** The chat's words. Functions take what a sentence names. */
export interface ChatLabels {
  /** The assistant's name, as the person calls it. */
  assistant: string;

  // The thread
  thinking: string;
  unavailable: string;
  /** The conversation asked for was deleted from another device. */
  gone: string;
  retry: string;
  toLatest: string;
  loadingConversation: string;
  unanswered: string;
  thought: (seconds: number, locale?: string) => string;
  waitingApproval: string;

  // A question
  edit: string;
  editCancel: string;
  editSend: string;
  sentAt: (time: string) => string;
  askedAt: string;
  documents: string;

  // An answer
  copy: string;
  copied: string;
  /** Copies a table's rows as the cells of a spreadsheet, or saves them as a CSV file, named `tableFile`. */
  copyTable: string;
  saveTable: string;
  tableFile: string;
  /** While a diagram is drawn; under its text, when it could not be; and saves the drawing, named `diagramFile`. */
  diagramDrawing: string;
  diagramFailed: string;
  saveDiagram: string;
  diagramFile: string;
  sources: string;
  answeredAt: (time: string) => string;
  answeredAtClock: string;
  moreActions: string;
  retryAnswer: string;
  details: string;
  previousVersion: string;
  nextVersion: string;
  versionCount: (current: number, total: number) => string;
  readAloud: string;
  stopReading: string;
  readingAloud: string;
  followUps: string;
  loadingChart: string;
  /** A chart whose values are all zero or missing. */
  emptyChart: string;
  /** Opens an answer's charts as a report of their own, larger, with their tables. */
  openReport: string;
  /** The report's title when it holds several charts. */
  report: string;
  /** Saves every chart's figures as a CSV file. */
  reportCsv: string;
  /** Prints the report, or saves it as a PDF. */
  reportPdf: string;
  /** The columns of a chart's table and of the CSV: the chart, the label, its figure, what it is compared with. */
  reportChart: string;
  reportLabel: string;
  reportValue: string;
  reportVersus: string;
  /** The gap between a figure and what it is compared with, and that gap as a share. */
  reportDifference: string;
  reportChange: string;
  /** A row's part of the whole, in a breakdown. */
  reportShare: string;
  reportTotal: string;
  /** The latest figure of a line, at the head of its section. */
  reportLatest: string;
  /** A line's state against its agreed band, written beside its figure. */
  bandWithin: string;
  bandUnder: string;
  bandOver: string;
  /** The two sides of a diverging chart. */
  divergingLess: string;
  divergingMore: string;
  /** The legend of a comparison: its name, the agreed band with its range, and the periods still to come. */
  chartLegend: string;
  chartBand: (floor: number, ceiling: number | null) => string;
  chartProjected: string;
  /** Against what a total or a figure is compared: «frente a Semana pasada». */
  reportAgainst: (name: string) => string;

  // The composer
  question: string;
  placeholder: string;
  send: string;
  stop: string;
  attach: string;
  dictate: string;
  dictateStop: string;
  dictateWriting: string;
  useSuggestion: string;
  approvalNote: string;
  approvalNoteApproved: (note: string) => string;
  approvalNoteDeclined: (note: string) => string;
  offline: string;
  reconnecting: string;
  connecting: string;
  verifyAnswer: string;
  shortcuts: string;
  noShortcut: string;
  removeContext: (part: string) => string;
  /** Before the name of the record on screen, over the field. */
  onScreen: string;
  mentions: string;
  noMention: string;

  // Live help
  liveHelp: string;
  listening: string;
  about: (topic: string) => string;
  frequent: string;
  hideTips: string;

  // The side panel
  panelTitle: string;
  panelOpen: string;
  panelBack: string;
  close: string;
  panelEmpty: string;
  web: string;
  steps: string;
  results: (total: number) => string;
  more: (total: number) => string;
  stepRunning: Record<ChatStepKind, string>;
  stepDone: Record<ChatStepKind, string>;
  stepFailed: string;
  stepFailedLong: string;
  stepTimes: (total: number) => string;
  stepView: string;
  stepSummary: string;
  stepAsked: string;
  stepAnswered: string;
  stepItem: (position: number) => string;
  nothing: string;

  // The history
  history: string;
  newConversation: string;
  search: string;
  searchCount: (count: number) => string;
  historyMore: string;
  select: string;
  settings: string;
  untitled: string;
  empty: string;
  noMatches: string;
  historyUnavailable: string;
  loadingHistory: string;
  today: string;
  yesterday: string;
  week: string;
  month: string;
  older: string;
  pinned: string;
  pin: string;
  unpin: string;
  rename: string;
  archive: string;
  unarchive: string;
  delete: string;
  cancel: string;
  save: string;
  all: string;
  options: (title: string) => string;
  archived: (count: number) => string;
  archivedOne: string;
  archivedMany: (count: number) => string;
  deletedOne: string;
  deletedMany: (count: number) => string;
  undo: string;
  pinFailed: string;
  unpinFailed: string;
  archiveFailed: string;
  unarchiveFailed: string;
  shownOf: (shown: number, total: number) => string;
  renameTitle: string;
  titleLabel: string;
  titleRequired: string;
  renameFailed: string;
  deleteTitle: string;
  deleteBody: (title: string) => string;
  deleteAgent: string;
  deleteFailed: string;
  deleteSomeTitle: (count: number) => string;
  deleteSomeBody: string;
  deleteSomeAgent: string;
  statActive: string;
  statArchived: string;
  tidy: string;
  archiveOld: string;
  archiveAll: string;
  archiveKept: string;
  careful: string;
  deleteAll: string;
  deleteAllDetail: string;
  deleteAllTitle: (count: number) => string;
  deleteAllBody: string;
  deleteAllConfirm: string;
  deleteAllAgent: string;
  deleteWord: string;
  typeToConfirm: (word: string) => string;
  deleting: string;
  showHistory: string;
  hideHistory: string;
  download: string;

  // Reminders
  reminders: string;
  reminderDone: string;
  /** Opens the conversation a reminder was asked in. */
  reminderChat: string;
  reminderFailed: string;

  // Documents
  library: string;
  libraryMine: string;
  libraryMineDetail: string;
  libraryShared: string;
  librarySharedDetail: string;
  libraryEmpty: string;
  libraryUnavailable: string;
  downloadDocument: (name: string) => string;
  deleteDocument: (name: string) => string;
  deleteDocumentTitle: string;
  deleteDocumentBody: (name: string) => string;
  deleteDocumentAgent: string;
  askAbout: string;
  viewerDownload: string;
  viewerUnavailable: string;
  viewerPage: (name: string, page: number) => string;

  // What it remembers
  memory: string;
  memoryDetail: string;
  memoryMine: string;
  memoryMineDetail: string;
  memoryShared: string;
  memorySharedDetail: string;
  memoryEmpty: string;
  memoryUnavailable: string;
  forget: string;
  forgetNote: (text: string) => string;
  forgetNoteTitle: string;
  forgetNoteBody: string;
  forgetSharedNoteBody: string;
  forgetNoteAgent: string;

  // Requests other than an approval
  signInTitle: (service: string) => string;
  signInAction: string;
  requestTitle: string;

  // The docked chat
  openChat: string;
  closeChat: string;
  /** Goes on with the docked conversation in the assistant's own page. */
  openPage: string;

  // The person's permission for the assistant to work with their account
  consentTitle: string;
  consentText: string;
  consentStart: string;
  consentOpening: string;
  consentWaiting: string;
  consentFailed: string;
  /** Offered where the assistant works without it: the button, and what it adds. */
  consentOffer: string;
  consentOfferText: string;
  consentEnd: string;
  consentEndTitle: string;
  consentEndText: string;
  consentEndConfirm: string;
  consentEndFailed: string;
}

/** The chat's words in Spanish (Colombia), its default. */
export const CHAT_SPANISH: ChatLabels = {
  assistant: 'Arbi',

  thinking: 'Razonando',
  unavailable: 'Arbi no está disponible. Inténtalo de nuevo.',
  gone: 'Esa conversación ya no existe.',
  retry: 'Intentar de nuevo',
  toLatest: 'Ir al final',
  loadingConversation: 'Cargando la conversación…',
  unanswered: 'Respuesta no completada.',
  thought: (seconds, locale = 'es-CO') => `Pensó ${durationOf(seconds, locale)}`,
  waitingApproval: 'Pendiente de aprobación',

  edit: 'Editar pregunta',
  editCancel: 'Cancelar',
  editSend: 'Enviar',
  sentAt: (time) => `Enviado: ${time}`,
  askedAt: 'Preguntado a las',
  documents: 'Documentos',

  copy: 'Copiar',
  copied: 'Copiado',
  copyTable: 'Copiar la tabla',
  saveTable: 'Descargar la tabla en CSV',
  tableFile: 'tabla',
  diagramDrawing: 'Dibujando el diagrama…',
  diagramFailed: 'No se pudo dibujar este diagrama: este es su texto.',
  saveDiagram: 'Descargar el diagrama',
  diagramFile: 'diagrama',
  sources: 'Fuentes',
  answeredAt: (time) => `Respuesta: ${time}`,
  answeredAtClock: 'Respondido a las',
  moreActions: 'Más opciones',
  retryAnswer: 'Reintentar',
  details: 'Ver fuentes y pasos',
  previousVersion: 'Respuesta anterior',
  nextVersion: 'Respuesta siguiente',
  versionCount: (current, total) => `${current} de ${total}`,
  readAloud: 'Leer en voz alta',
  stopReading: 'Dejar de leer',
  readingAloud: 'Leyendo en voz alta',
  followUps: 'Preguntas sugeridas',
  loadingChart: 'Cargando gráfico…',
  emptyChart: 'Sin datos',
  openReport: 'Abrir informe',
  report: 'Informe',
  reportCsv: 'CSV',
  reportPdf: 'PDF',
  reportChart: 'Gráfico',
  reportLabel: 'Dato',
  reportValue: 'Valor',
  reportVersus: 'Comparación',
  reportDifference: 'Diferencia',
  reportChange: 'Cambio',
  reportShare: 'Del total',
  reportTotal: 'Total',
  reportLatest: 'Último',
  bandWithin: 'Dentro de la banda',
  bandUnder: 'Bajo el piso',
  bandOver: 'Sobre el techo',
  divergingLess: 'Menos',
  divergingMore: 'Más',
  chartLegend: 'Leyenda',
  chartBand: (floor, ceiling) =>
    ceiling === null ? `Banda desde ${floor} %` : `Banda ${floor} %–${ceiling} %`,
  chartProjected: 'Proyectado',
  reportAgainst: (name) => `frente a ${name}`,

  question: 'Pregúntale a Arbi',
  placeholder: 'Pregúntale a Arbi',
  send: 'Enviar',
  stop: 'Detener respuesta',
  attach: 'Adjuntar un archivo',
  dictate: 'Dictar a Arbi',
  dictateStop: 'Detener dictado',
  dictateWriting: 'Transcribiendo dictado',
  useSuggestion: 'Usar sugerencia',
  approvalNote: 'Añade una nota o responde sí o no',
  approvalNoteApproved: (note) => `Aprobé el cambio. ${note}`,
  approvalNoteDeclined: (note) => `No apruebo el cambio. ${note}`,
  offline: 'Sin conexión. Arbi continúa al restablecerse la conexión.',
  reconnecting: 'Reconectando…',
  connecting: 'Conectando con Arbi…',
  verifyAnswer: 'Arbi puede cometer errores. Verifica sus respuestas.',
  shortcuts: 'Atajos',
  noShortcut: 'Ningún atajo con ese nombre',
  removeContext: (part) => `Quitar «${part}» de la pregunta`,
  onScreen: 'En pantalla',
  mentions: 'Mencionar',
  noMention: 'Nada con ese nombre',

  liveHelp: 'Ayuda en vivo',
  listening: 'Escuchando',
  about: (topic) => `Sobre ${topic}`,
  frequent: 'Preguntas frecuentes',
  hideTips: 'Ocultar',

  panelTitle: 'Fuentes y pasos',
  panelOpen: 'Fuentes y pasos',
  panelBack: 'Volver a la conversación',
  close: 'Cerrar',
  panelEmpty: 'Sin fuentes ni pasos',
  web: 'Web',
  steps: 'Pasos',
  results: (total) => (total === 1 ? '1 resultado' : `${total} resultados`),
  more: (total) => `+${total} más`,
  stepRunning: {
    web: 'Buscando en internet',
    read: 'Revisando los datos',
    write: 'Preparando un cambio',
    expert: 'Consultando a un especialista',
    other: 'Procesando la pregunta',
  },
  stepDone: {
    web: 'Buscó en internet',
    read: 'Revisó los datos',
    write: 'Preparó un cambio',
    expert: 'Consultó a un especialista',
    other: 'Procesó la pregunta',
  },
  stepFailed: 'no se pudo',
  stepFailedLong: 'No se pudo completar',
  stepTimes: (total) => `${total} veces`,
  stepView: 'Vista',
  stepSummary: 'Resumen',
  stepAsked: 'Pidió',
  stepAnswered: 'Respondió',
  stepItem: (position) => `Elemento ${position}`,
  nothing: 'Sin contenido',

  history: 'Conversaciones con Arbi',
  newConversation: 'Nueva conversación',
  search: 'Buscar conversaciones',
  searchCount: (count) => `Buscar en ${count} chats`,
  historyMore: 'Más opciones del historial',
  select: 'Seleccionar conversaciones',
  settings: 'Ajustes de Arbi',
  untitled: 'Conversación sin título',
  empty: 'Sin conversaciones',
  noMatches: 'Sin resultados',
  historyUnavailable: 'No se pudo cargar el historial',
  loadingHistory: 'Cargando historial…',
  today: 'Hoy',
  yesterday: 'Ayer',
  week: 'Últimos 7 días',
  month: 'Últimos 30 días',
  older: 'Anteriores',
  pinned: 'Fijadas',
  pin: 'Fijar',
  unpin: 'Dejar de fijar',
  rename: 'Renombrar',
  archive: 'Archivar',
  unarchive: 'Desarchivar',
  delete: 'Eliminar',
  cancel: 'Cancelar',
  save: 'Guardar',
  all: 'Todas',
  options: (title) => `Opciones de «${title}»`,
  archived: (count) => `Archivadas · ${count}`,
  archivedOne: 'Archivada',
  archivedMany: (count) => `${count} archivadas`,
  deletedOne: 'Eliminada',
  deletedMany: (count) => `${count} eliminadas`,
  undo: 'Deshacer',
  pinFailed: 'No se pudo fijar',
  unpinFailed: 'No se pudo dejar de fijar',
  archiveFailed: 'No se pudo archivar',
  unarchiveFailed: 'No se pudo desarchivar',
  shownOf: (shown, total) => `${shown} de ${total}`,
  renameTitle: 'Renombrar conversación',
  titleLabel: 'Nombre',
  titleRequired: 'Falta el nombre',
  renameFailed: 'No se pudo renombrar',
  deleteTitle: '¿Eliminar esta conversación?',
  deleteBody: (title) => `«${title}» y sus mensajes. No se puede deshacer.`,
  deleteAgent: 'Eliminar la conversación de forma permanente',
  deleteFailed: 'No se pudo eliminar. Inténtalo de nuevo.',
  deleteSomeTitle: (count) => `¿Eliminar ${count} conversaciones?`,
  deleteSomeBody: 'Se eliminan los mensajes. No se puede deshacer.',
  deleteSomeAgent: 'Eliminar de forma permanente las conversaciones seleccionadas',
  statActive: 'activas',
  statArchived: 'archivadas',
  tidy: 'Gestionar',
  archiveOld: 'Archivar las de más de 30 días',
  archiveAll: 'Archivar todas',
  archiveKept: 'Permanecen en Archivadas y en la búsqueda',
  careful: 'Acciones irreversibles',
  deleteAll: 'Eliminar todas las conversaciones',
  deleteAllDetail: 'Incluye los mensajes. No se puede deshacer',
  deleteAllTitle: (count) => `¿Eliminar las ${count} conversaciones?`,
  deleteAllBody: 'Se eliminan los mensajes. No se puede deshacer.',
  deleteAllConfirm: 'Eliminar todo',
  deleteAllAgent: 'Eliminar todas las conversaciones de forma permanente',
  deleteWord: 'eliminar',
  typeToConfirm: (word) => `Escribe «${word}» para confirmar`,
  deleting: 'Eliminando…',
  showHistory: 'Mostrar historial',
  hideHistory: 'Ocultar historial',
  download: 'Descargar la conversación',

  reminders: 'Recordatorios',
  reminderDone: 'Listo',
  reminderChat: 'Ver el chat',
  reminderFailed: 'No se pudo marcar como listo',

  library: 'Documentos',
  libraryMine: 'Tuyos',
  libraryMineDetail: 'Solo tú los ves',
  libraryShared: 'De tu organización',
  librarySharedDetail: 'Los ve todo tu equipo',
  libraryEmpty: 'Sin documentos',
  libraryUnavailable: 'No se pudieron cargar los documentos',
  downloadDocument: (name) => `Descargar ${name}`,
  deleteDocument: (name) => `Eliminar ${name}`,
  deleteDocumentTitle: '¿Eliminar este documento?',
  deleteDocumentBody: (name) => `«${name}». No se puede deshacer.`,
  deleteDocumentAgent: 'Eliminar el documento para siempre',
  askAbout: 'Preguntar sobre esto',
  viewerDownload: 'Descargar',
  viewerUnavailable: 'No se pudo abrir el documento. Inténtalo de nuevo.',
  viewerPage: (name, page) => `${name}, página ${page}`,

  memory: 'Memoria',
  memoryDetail: 'Notas que Arbi conserva entre conversaciones, a solicitud tuya.',
  memoryMine: 'Tus notas',
  memoryMineDetail: 'Solo tú las ves',
  memoryShared: 'De tu organización',
  memorySharedDetail: 'Arbi las usa con todo tu equipo',
  memoryEmpty: 'Sin notas guardadas',
  memoryUnavailable: 'No se pudo cargar la memoria',
  forget: 'Olvidar',
  forgetNote: (text) => `Olvidar «${text}»`,
  forgetNoteTitle: '¿Olvidar esta nota?',
  forgetNoteBody: 'Arbi deja de usarla en tus conversaciones nuevas.',
  forgetSharedNoteBody: 'Arbi deja de usarla con todo tu equipo.',
  forgetNoteAgent: 'Olvidar la nota de forma permanente',

  signInTitle: (service) => `Falta conectar ${service}`,
  signInAction: 'Conectar',
  requestTitle: 'Respuesta requerida',

  openChat: 'Arbi',
  closeChat: 'Cerrar Arbi',
  openPage: 'Abrir en la página de Arbi',

  consentTitle: 'Permiso de Arbi pendiente',
  consentText: 'Arbi trabaja con tu cuenta en esta organización.',
  consentStart: 'Dar permiso',
  consentOpening: 'Abriendo Arbi…',
  consentWaiting: 'Permiso abierto en otra pestaña.',
  consentFailed: 'No se pudo dar el permiso. El navegador no abrió la otra pestaña.',
  consentOffer: 'Dar permiso a Arbi',
  consentOfferText:
    'Con tu permiso, Arbi consulta también los demás productos de Árbol que usas en esta organización y sigue una tarea cuando cierras la página.',
  consentEnd: 'Quitar permiso a Arbi',
  consentEndTitle: '¿Quitar el permiso a Arbi?',
  consentEndText:
    'Arbi deja de trabajar con tu cuenta en esta organización, en todos los productos y en WhatsApp. El historial se conserva.',
  consentEndConfirm: 'Quitar permiso',
  consentEndFailed: 'No se pudo quitar el permiso. Inténtalo de nuevo.',
};

/** The chat's words in English. */
export const CHAT_ENGLISH: ChatLabels = {
  assistant: 'Arbi',

  thinking: 'Reasoning',
  unavailable: 'Arbi is unavailable. Try again.',
  gone: 'That conversation no longer exists.',
  retry: 'Try again',
  toLatest: 'Go to latest',
  loadingConversation: 'Loading the conversation…',
  unanswered: 'The answer was not completed.',
  thought: (seconds, locale = 'en') => `Thought for ${durationOf(seconds, locale)}`,
  waitingApproval: 'Pending approval',

  edit: 'Edit question',
  editCancel: 'Cancel',
  editSend: 'Send',
  sentAt: (time) => `Sent: ${time}`,
  askedAt: 'Asked at',
  documents: 'Documents',

  copy: 'Copy',
  copied: 'Copied',
  copyTable: 'Copy the table',
  saveTable: 'Download the table as CSV',
  tableFile: 'table',
  diagramDrawing: 'Drawing the diagram…',
  diagramFailed: 'This diagram could not be drawn: this is its text.',
  saveDiagram: 'Download the diagram',
  diagramFile: 'diagram',
  sources: 'Sources',
  answeredAt: (time) => `Answered: ${time}`,
  answeredAtClock: 'Answered at',
  moreActions: 'More options',
  retryAnswer: 'Retry',
  details: 'View sources and steps',
  previousVersion: 'Previous answer',
  nextVersion: 'Next answer',
  versionCount: (current, total) => `${current} of ${total}`,
  readAloud: 'Read aloud',
  stopReading: 'Stop reading',
  readingAloud: 'Reading aloud',
  followUps: 'Suggested questions',
  loadingChart: 'Loading chart…',
  emptyChart: 'No data',
  openReport: 'Open report',
  report: 'Report',
  reportCsv: 'CSV',
  reportPdf: 'PDF',
  reportChart: 'Chart',
  reportLabel: 'Label',
  reportValue: 'Value',
  reportVersus: 'Compared with',
  reportDifference: 'Difference',
  reportChange: 'Change',
  reportShare: 'Of total',
  reportTotal: 'Total',
  reportLatest: 'Latest',
  bandWithin: 'Within the band',
  bandUnder: 'Below the floor',
  bandOver: 'Above the ceiling',
  divergingLess: 'Less',
  divergingMore: 'More',
  chartLegend: 'Legend',
  chartBand: (floor, ceiling) => (ceiling === null ? `Band from ${floor} %` : `Band ${floor}–${ceiling} %`),
  chartProjected: 'Projected',
  reportAgainst: (name) => `against ${name}`,

  question: 'Ask Arbi',
  placeholder: 'Ask Arbi',
  send: 'Send',
  stop: 'Stop answer',
  attach: 'Attach a file',
  dictate: 'Dictate to Arbi',
  dictateStop: 'Stop dictation',
  dictateWriting: 'Transcribing dictation',
  useSuggestion: 'Use suggestion',
  approvalNote: 'Add a note or answer yes or no',
  approvalNoteApproved: (note) => `I approved the change. ${note}`,
  approvalNoteDeclined: (note) => `I don't approve the change. ${note}`,
  offline: 'Offline. Arbi resumes when the connection is restored.',
  reconnecting: 'Reconnecting…',
  connecting: 'Connecting to Arbi…',
  verifyAnswer: 'Arbi can make mistakes. Verify its answers.',
  shortcuts: 'Shortcuts',
  noShortcut: 'No shortcut by that name',
  removeContext: (part) => `Remove «${part}» from the question`,
  onScreen: 'On screen',
  mentions: 'Mention',
  noMention: 'Nothing by that name',

  liveHelp: 'Live help',
  listening: 'Listening',
  about: (topic) => `About ${topic}`,
  frequent: 'Frequent questions',
  hideTips: 'Hide',

  panelTitle: 'Sources and steps',
  panelOpen: 'Sources and steps',
  panelBack: 'Back to the conversation',
  close: 'Close',
  panelEmpty: 'No sources or steps',
  web: 'Web',
  steps: 'Steps',
  results: (total) => (total === 1 ? '1 result' : `${total} results`),
  more: (total) => `+${total} more`,
  stepRunning: {
    web: 'Searching the web',
    read: 'Looking at the data',
    write: 'Preparing a change',
    expert: 'Asking a specialist',
    other: 'Processing the question',
  },
  stepDone: {
    web: 'Searched the web',
    read: 'Looked at the data',
    write: 'Prepared a change',
    expert: 'Asked a specialist',
    other: 'Processed the question',
  },
  stepFailed: 'could not finish',
  stepFailedLong: 'Could not be completed',
  stepTimes: (total) => `${total} times`,
  stepView: 'View',
  stepSummary: 'Summary',
  stepAsked: 'Asked',
  stepAnswered: 'Answered',
  stepItem: (position) => `Item ${position}`,
  nothing: 'No content',

  history: 'Conversations with Arbi',
  newConversation: 'New conversation',
  search: 'Search conversations',
  searchCount: (count) => `Search ${count} chats`,
  historyMore: 'More history options',
  select: 'Select conversations',
  settings: 'Arbi settings',
  untitled: 'Untitled conversation',
  empty: 'No conversations',
  noMatches: 'No results',
  historyUnavailable: 'The history could not be loaded',
  loadingHistory: 'Loading history…',
  today: 'Today',
  yesterday: 'Yesterday',
  week: 'Last 7 days',
  month: 'Last 30 days',
  older: 'Older',
  pinned: 'Pinned',
  pin: 'Pin',
  unpin: 'Unpin',
  rename: 'Rename',
  archive: 'Archive',
  unarchive: 'Unarchive',
  delete: 'Delete',
  cancel: 'Cancel',
  save: 'Save',
  all: 'All',
  options: (title) => `Options for “${title}”`,
  archived: (count) => `Archived · ${count}`,
  archivedOne: 'Archived',
  archivedMany: (count) => `${count} archived`,
  deletedOne: 'Deleted',
  deletedMany: (count) => `${count} deleted`,
  undo: 'Undo',
  pinFailed: 'Could not pin',
  unpinFailed: 'Could not unpin',
  archiveFailed: 'Could not archive',
  unarchiveFailed: 'Could not unarchive',
  shownOf: (shown, total) => `${shown} of ${total}`,
  renameTitle: 'Rename conversation',
  titleLabel: 'Name',
  titleRequired: 'Name is missing',
  renameFailed: 'Could not rename',
  deleteTitle: 'Delete this conversation?',
  deleteBody: (title) => `“${title}” and its messages. This cannot be undone.`,
  deleteAgent: 'Permanently delete the conversation',
  deleteFailed: 'Could not delete. Try again.',
  deleteSomeTitle: (count) => `Delete ${count} conversations?`,
  deleteSomeBody: 'Messages are deleted. This cannot be undone.',
  deleteSomeAgent: 'Permanently delete the selected conversations',
  statActive: 'active',
  statArchived: 'archived',
  tidy: 'Manage',
  archiveOld: 'Archive those older than 30 days',
  archiveAll: 'Archive all',
  archiveKept: 'They remain in Archived and in search',
  careful: 'Irreversible actions',
  deleteAll: 'Delete every conversation',
  deleteAllDetail: 'Includes messages. This cannot be undone',
  deleteAllTitle: (count) => `Delete all ${count} conversations?`,
  deleteAllBody: 'Messages are deleted. This cannot be undone.',
  deleteAllConfirm: 'Delete everything',
  deleteAllAgent: 'Permanently delete all conversations',
  deleteWord: 'delete',
  typeToConfirm: (word) => `Type «${word}» to confirm`,
  deleting: 'Deleting…',
  showHistory: 'Show history',
  hideHistory: 'Hide history',
  download: 'Download the conversation',

  reminders: 'Reminders',
  reminderDone: 'Done',
  reminderChat: 'Open the chat',
  reminderFailed: 'Could not mark as done',

  library: 'Documents',
  libraryMine: 'Yours',
  libraryMineDetail: 'Only you see them',
  libraryShared: 'Your organization’s',
  librarySharedDetail: 'Your whole team sees them',
  libraryEmpty: 'None',
  libraryUnavailable: 'The documents could not be loaded',
  downloadDocument: (name) => `Download ${name}`,
  deleteDocument: (name) => `Delete ${name}`,
  deleteDocumentTitle: 'Delete this document?',
  deleteDocumentBody: (name) => `“${name}”. This cannot be undone.`,
  deleteDocumentAgent: 'Delete the document for good',
  askAbout: 'Ask about this',
  viewerDownload: 'Download',
  viewerUnavailable: 'The document could not be opened. Try again.',
  viewerPage: (name, page) => `${name}, page ${page}`,

  memory: 'Memory',
  memoryDetail: 'Notes Arbi keeps from one conversation to the next, at your request.',
  memoryMine: 'Your notes',
  memoryMineDetail: 'Only you see them',
  memoryShared: 'Your organization’s',
  memorySharedDetail: 'Arbi uses them with your whole team',
  memoryEmpty: 'No saved notes',
  memoryUnavailable: 'The memory could not be loaded',
  forget: 'Forget',
  forgetNote: (text) => `Forget “${text}”`,
  forgetNoteTitle: 'Forget this note?',
  forgetNoteBody: 'Arbi stops using it in your new conversations.',
  forgetSharedNoteBody: 'Arbi stops using it with your whole team.',
  forgetNoteAgent: 'Forget the note for good',

  signInTitle: (service) => `${service} is not connected`,
  signInAction: 'Connect',
  requestTitle: 'Response required',

  openChat: 'Arbi',
  closeChat: 'Close Arbi',
  openPage: 'Open on Arbi’s page',

  consentTitle: 'Arbi needs your permission',
  consentText: 'Arbi works with your account in this organization.',
  consentStart: 'Give permission',
  consentOpening: 'Opening Arbi…',
  consentWaiting: 'The permission is open in another tab.',
  consentFailed: 'Could not give permission. The browser did not open the other tab.',
  consentOffer: 'Give Arbi permission',
  consentOfferText:
    'With your permission, Arbi also reads the other Arbol products you use in this organization, and goes on with a task when you close the page.',
  consentEnd: 'Take back Arbi’s permission',
  consentEndTitle: 'Take back Arbi’s permission?',
  consentEndText:
    'Arbi stops working with your account in this organization, in every product and on WhatsApp. The history is kept.',
  consentEndConfirm: 'Take it back',
  consentEndFailed: 'Could not take the permission back. Try again.',
};
