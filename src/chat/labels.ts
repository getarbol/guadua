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

  // Requests other than an approval
  signInTitle: (service: string) => string;
  signInAction: string;
  requestTitle: string;

  // The docked chat
  openChat: string;
  closeChat: string;
}

/** The chat's words in Spanish (Colombia), its default. */
export const CHAT_SPANISH: ChatLabels = {
  assistant: 'Arbi',

  thinking: 'Pensando',
  unavailable: 'Arbi no pudo responder ahora.',
  retry: 'Intentar de nuevo',
  toLatest: 'Ir a lo último',
  loadingConversation: 'Cargando la conversación…',
  unanswered: 'No alcancé a escribir la respuesta.',
  thought: (seconds, locale = 'es-CO') => `Pensó ${durationOf(seconds, locale)}`,
  waitingApproval: 'Esperando tu aprobación',

  edit: 'Editar pregunta',
  editCancel: 'Cancelar',
  editSend: 'Enviar',
  sentAt: (time) => `Enviado: ${time}`,
  askedAt: 'Preguntado a las',
  documents: 'Documentos',

  copy: 'Copiar',
  copied: 'Copiado',
  sources: 'Fuentes',
  answeredAt: (time) => `Respondió: ${time}`,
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

  question: 'Pregúntale a Arbi',
  placeholder: 'Pregúntale a Arbi',
  send: 'Enviar',
  stop: 'Detener respuesta',
  attach: 'Adjuntar un archivo',
  dictate: 'Hablarle a Arbi',
  dictateStop: 'Terminar de hablar',
  dictateWriting: 'Escribiendo lo que dijiste',
  useSuggestion: 'Usar la sugerencia',
  approvalNote: 'Añade una nota o responde sí o no',
  approvalNoteApproved: (note) => `Aprobé el cambio. ${note}`,
  approvalNoteDeclined: (note) => `No apruebo el cambio. ${note}`,
  offline: 'Sin conexión. Arbi sigue cuando vuelva.',
  reconnecting: 'Reconectando…',
  connecting: 'Conectando con Arbi…',
  verifyAnswer: 'Arbi puede equivocarse. Revisa sus respuestas.',
  shortcuts: 'Tus atajos',
  noShortcut: 'Ningún atajo con ese nombre',
  removeContext: (part) => `Quitar «${part}» de la pregunta`,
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
  panelEmpty: 'Sin fuentes ni pasos todavía',
  web: 'Web',
  steps: 'Pasos',
  results: (total) => `${total} resultados`,
  more: (total) => `+${total} más`,
  stepRunning: {
    web: 'Buscando en internet',
    read: 'Revisando los datos',
    write: 'Preparando un cambio',
    expert: 'Consultando a un especialista',
    other: 'Trabajando en tu pregunta',
  },
  stepDone: {
    web: 'Buscó en internet',
    read: 'Revisó los datos',
    write: 'Preparó un cambio',
    expert: 'Consultó a un especialista',
    other: 'Revisó tu pregunta',
  },
  stepFailed: 'no se pudo',
  stepFailedLong: 'No se pudo hacer',
  stepTimes: (total) => `${total} veces`,
  stepView: 'Vista',
  stepSummary: 'Resumen',
  stepAsked: 'Pidió',
  stepAnswered: 'Respondió',
  stepItem: (position) => `Elemento ${position}`,
  nothing: 'Nada que mostrar',

  history: 'Conversaciones con Arbi',
  newConversation: 'Nueva conversación',
  search: 'Buscar conversaciones',
  searchCount: (count) => `Buscar en ${count} chats`,
  historyMore: 'Más opciones del historial',
  select: 'Seleccionar conversaciones',
  settings: 'Ajustes de Arbi',
  untitled: 'Conversación sin título',
  empty: 'Aún no hay conversaciones',
  noMatches: 'Ninguna conversación coincide',
  historyUnavailable: 'No se pudo cargar el historial',
  loadingHistory: 'Cargando el historial…',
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
  deleteAgent: 'Eliminar la conversación para siempre',
  deleteFailed: 'No se pudo eliminar. Inténtalo de nuevo.',
  deleteSomeTitle: (count) => `¿Eliminar ${count} conversaciones?`,
  deleteSomeBody: 'Se borran sus mensajes. No se puede deshacer.',
  deleteSomeAgent: 'Eliminar las conversaciones seleccionadas para siempre',
  statActive: 'activas',
  statArchived: 'archivadas',
  tidy: 'Ordenar',
  archiveOld: 'Archivar las de más de 30 días',
  archiveAll: 'Archivar todas',
  archiveKept: 'Siguen en Archivadas y en la búsqueda',
  careful: 'Zona de cuidado',
  deleteAll: 'Eliminar todas las conversaciones',
  deleteAllDetail: 'Con sus mensajes. No se puede deshacer',
  deleteAllTitle: (count) => `¿Eliminar las ${count} conversaciones?`,
  deleteAllBody: 'Se borran sus mensajes. Tus recordatorios se quedan.',
  deleteAllConfirm: 'Eliminar todo',
  deleteAllAgent: 'Eliminar todas las conversaciones para siempre',
  deleteWord: 'eliminar',
  typeToConfirm: (word) => `Escribe «${word}» para confirmar`,
  deleting: 'Eliminando…',
  showHistory: 'Mostrar historial',
  hideHistory: 'Ocultar historial',
  download: 'Descargar la conversación',

  reminders: 'Recordatorios',
  reminderDone: 'Listo',
  reminderFailed: 'No se pudo marcar como listo',

  library: 'Documentos',
  libraryMine: 'Tuyos',
  libraryMineDetail: 'Solo tú los ves',
  libraryShared: 'De tu organización',
  librarySharedDetail: 'Los ve todo tu equipo',
  libraryEmpty: 'Ninguno todavía',
  libraryUnavailable: 'No se pudieron cargar los documentos',
  downloadDocument: (name) => `Descargar ${name}`,
  deleteDocument: (name) => `Eliminar ${name}`,
  deleteDocumentTitle: '¿Eliminar este documento?',
  deleteDocumentBody: (name) => `«${name}». No se puede deshacer.`,
  deleteDocumentAgent: 'Eliminar el documento para siempre',
  askAbout: 'Preguntar sobre esto',
  viewerDownload: 'Descargar',
  viewerUnavailable: 'No se pudo abrir el documento. Inténtalo de nuevo en un momento.',
  viewerPage: (name, page) => `${name}, página ${page}`,

  signInTitle: (service) => `Conecta ${service} para seguir`,
  signInAction: 'Conectar',
  requestTitle: 'Arbi necesita una respuesta',

  openChat: 'Arbi',
  closeChat: 'Cerrar Arbi',
};

/** The chat's words in English. */
export const CHAT_ENGLISH: ChatLabels = {
  assistant: 'Arbi',

  thinking: 'Thinking',
  unavailable: 'Arbi couldn’t answer right now.',
  retry: 'Try again',
  toLatest: 'Go to the latest',
  loadingConversation: 'Loading the conversation…',
  unanswered: 'I did not get to write the answer.',
  thought: (seconds, locale = 'en') => `Thought for ${durationOf(seconds, locale)}`,
  waitingApproval: 'Waiting for your approval',

  edit: 'Edit question',
  editCancel: 'Cancel',
  editSend: 'Send',
  sentAt: (time) => `Sent: ${time}`,
  askedAt: 'Asked at',
  documents: 'Documents',

  copy: 'Copy',
  copied: 'Copied',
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

  question: 'Ask Arbi',
  placeholder: 'Ask Arbi',
  send: 'Send',
  stop: 'Stop answer',
  attach: 'Attach a file',
  dictate: 'Talk to Arbi',
  dictateStop: 'Stop speaking',
  dictateWriting: 'Writing down what you said',
  useSuggestion: 'Use the suggestion',
  approvalNote: 'Add a note or answer yes or no',
  approvalNoteApproved: (note) => `I approved the change. ${note}`,
  approvalNoteDeclined: (note) => `I don't approve the change. ${note}`,
  offline: 'Offline. Arbi will continue when you are back.',
  reconnecting: 'Reconnecting…',
  connecting: 'Connecting to Arbi…',
  verifyAnswer: 'Arbi can make mistakes. Check its answers.',
  shortcuts: 'Your shortcuts',
  noShortcut: 'No shortcut by that name',
  removeContext: (part) => `Remove «${part}» from the question`,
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
  panelEmpty: 'No sources or steps yet',
  web: 'Web',
  steps: 'Steps',
  results: (total) => `${total} results`,
  more: (total) => `+${total} more`,
  stepRunning: {
    web: 'Searching the web',
    read: 'Looking at the data',
    write: 'Preparing a change',
    expert: 'Asking a specialist',
    other: 'Working on your question',
  },
  stepDone: {
    web: 'Searched the web',
    read: 'Looked at the data',
    write: 'Prepared a change',
    expert: 'Asked a specialist',
    other: 'Went over your question',
  },
  stepFailed: 'could not finish',
  stepFailedLong: 'It could not be done',
  stepTimes: (total) => `${total} times`,
  stepView: 'View',
  stepSummary: 'Summary',
  stepAsked: 'Asked',
  stepAnswered: 'Answered',
  stepItem: (position) => `Item ${position}`,
  nothing: 'Nothing to show',

  history: 'Conversations with Arbi',
  newConversation: 'New conversation',
  search: 'Search conversations',
  searchCount: (count) => `Search ${count} chats`,
  historyMore: 'More history options',
  select: 'Select conversations',
  settings: 'Arbi settings',
  untitled: 'Untitled conversation',
  empty: 'No conversations yet',
  noMatches: 'No conversation matches',
  historyUnavailable: 'The history could not be loaded',
  loadingHistory: 'Loading the history…',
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
  deleteAgent: 'Delete the conversation for good',
  deleteFailed: 'Could not delete. Try again.',
  deleteSomeTitle: (count) => `Delete ${count} conversations?`,
  deleteSomeBody: 'Their messages are deleted. This can’t be undone.',
  deleteSomeAgent: 'Delete the selected conversations for good',
  statActive: 'active',
  statArchived: 'archived',
  tidy: 'Tidy up',
  archiveOld: 'Archive those older than 30 days',
  archiveAll: 'Archive all',
  archiveKept: 'They stay in Archived and in search',
  careful: 'Careful',
  deleteAll: 'Delete every conversation',
  deleteAllDetail: 'With their messages. This can’t be undone',
  deleteAllTitle: (count) => `Delete all ${count} conversations?`,
  deleteAllBody: 'Their messages are deleted. Your reminders stay.',
  deleteAllConfirm: 'Delete everything',
  deleteAllAgent: 'Delete every conversation forever',
  deleteWord: 'delete',
  typeToConfirm: (word) => `Type «${word}» to confirm`,
  deleting: 'Deleting…',
  showHistory: 'Show history',
  hideHistory: 'Hide history',
  download: 'Download the conversation',

  reminders: 'Reminders',
  reminderDone: 'Done',
  reminderFailed: 'Could not mark as done',

  library: 'Documents',
  libraryMine: 'Yours',
  libraryMineDetail: 'Only you see them',
  libraryShared: 'Your organization’s',
  librarySharedDetail: 'Your whole team sees them',
  libraryEmpty: 'None yet',
  libraryUnavailable: 'The documents could not be loaded',
  downloadDocument: (name) => `Download ${name}`,
  deleteDocument: (name) => `Delete ${name}`,
  deleteDocumentTitle: 'Delete this document?',
  deleteDocumentBody: (name) => `“${name}”. This cannot be undone.`,
  deleteDocumentAgent: 'Delete the document for good',
  askAbout: 'Ask about this',
  viewerDownload: 'Download',
  viewerUnavailable: 'The document could not be opened. Try again in a moment.',
  viewerPage: (name, page) => `${name}, page ${page}`,

  signInTitle: (service) => `Connect ${service} to go on`,
  signInAction: 'Connect',
  requestTitle: 'Arbi needs an answer',

  openChat: 'Arbi',
  closeChat: 'Close Arbi',
};
