import type { ChatConversation, ChatDocument, ChatReminder } from '../types';

/**
 * Where an assistant's server keeps what lives beside its eve sessions: the conversations, and, where it has them, the
 * branches of a changed question, reminders and documents. A path a server lacks is left out, and its call refuses with
 * `NOT_FOUND`.
 */
export interface ChatPaths {
  /** GET lists the conversations; POST makes one. */
  conversations: string;
  /** PATCH changes one (`title`, `pinned`, `archived`); DELETE ends it. */
  conversation: (id: string) => string;
  /** POST names a conversation from its first question. */
  title?: ((id: string) => string) | undefined;
  /** GET the conversations that answer each changed question. */
  branches?: ((id: string) => string) | undefined;
  /** POST archives, brings back or deletes several. */
  bulk?: string | undefined;
  /** GET the reminders due. */
  reminders?: string | undefined;
  /** POST marks one done. */
  dismissReminder?: ((id: string) => string) | undefined;
  /** GET the documents the assistant made. */
  documents?: string | undefined;
  /** GET a document's bytes; DELETE it. */
  document?: ((id: string) => string) | undefined;
}

const escaped = encodeURIComponent;

/**
 * The routes of a product's own eve channel, `/eve/v1/<channel>`, beside eve's own: conversations, their titles and
 * branches, bulk changes and reminders.
 */
export function evePaths(channel: string): ChatPaths {
  const root = `/eve/v1/${escaped(channel)}`;
  return {
    conversations: `${root}/conversations`,
    conversation: (id) => `${root}/conversations/${escaped(id)}`,
    title: (id) => `${root}/conversations/${escaped(id)}/title`,
    branches: (id) => `${root}/conversations/${escaped(id)}/branches`,
    bulk: `${root}/conversations/bulk`,
    reminders: `${root}/reminders`,
    dismissReminder: (id) => `${root}/reminders/${escaped(id)}/dismiss`,
  };
}

/** Amate's assistant (formerly Folium): its channel `amate`. */
export const amatePaths: ChatPaths = evePaths('amate');

/** The `folium` channel, for deployments that still serve it. */
export const foliumPaths: ChatPaths = evePaths('folium');

/** Arbi, Arbol's agent (`arbi.getarbol.com`): its routes under `/v1`. */
export const arbiPaths: ChatPaths = {
  conversations: '/v1/conversations',
  conversation: (id) => `/v1/conversations/${escaped(id)}`,
  documents: '/v1/documents',
  document: (id) => `/v1/documents/${escaped(id)}`,
};

/** The stable codes a call to the assistant's server refuses with. */
export type ChatErrorCode =
  | 'ALREADY_DECIDED'
  | 'CONVERSATION_ENDED'
  | 'CONVERSATION_READ_ONLY'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
  | 'INVALID_REQUEST'
  | 'INVALID_RESPONSE'
  | 'LIBRARY_UNAVAILABLE'
  | 'MESSAGE_ALREADY_SENT'
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'PAYLOAD_TOO_LARGE'
  | 'RUN_FAILED'
  | 'RUN_IN_PROGRESS'
  | 'SERVICE_UNAVAILABLE'
  | 'TOO_MANY_REQUESTS'
  | 'UNAUTHORIZED';

/** What each code means to the person, in Spanish (Colombia). A product passes its own to `chatErrorText`. */
export const CHAT_ERRORS_SPANISH: Record<ChatErrorCode, string> = {
  ALREADY_DECIDED: 'Ese cambio ya tenía respuesta.',
  CONVERSATION_ENDED: 'Esta conversación terminó. Empieza una nueva.',
  CONVERSATION_READ_ONLY: 'Esta conversación es solo de lectura.',
  FORBIDDEN: 'No tienes permiso para hacer esto.',
  INTERNAL_ERROR: 'Algo falló de nuestro lado. Inténtalo de nuevo.',
  INVALID_REQUEST: 'No se pudo enviar. Revisa lo que escribiste.',
  INVALID_RESPONSE: 'La respuesta llegó incompleta. Inténtalo de nuevo.',
  LIBRARY_UNAVAILABLE: 'Los documentos no están disponibles ahora.',
  MESSAGE_ALREADY_SENT: 'Ese mensaje ya se envió.',
  NETWORK_ERROR: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  NOT_FOUND: 'No se encontró.',
  PAYLOAD_TOO_LARGE: 'El archivo es demasiado grande.',
  RUN_FAILED: 'No se pudo terminar la respuesta. Inténtalo de nuevo.',
  RUN_IN_PROGRESS: 'Todavía está respondiendo en esta conversación.',
  SERVICE_UNAVAILABLE: 'El asistente no está disponible ahora. Inténtalo en un momento.',
  TOO_MANY_REQUESTS: 'Demasiadas solicitudes seguidas. Espera un momento.',
  UNAUTHORIZED: 'Tu sesión expiró. Vuelve a iniciar sesión.',
};

/** A call to the assistant's server that was refused: its HTTP status (0 when it never arrived) and its code. */
export class ChatRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);
    this.name = 'ChatRequestError';
    this.status = status;
    this.code = code;
  }
}

/**
 * What a refusal means to the person: its code's sentence, or the generic one for a code the product does not know.
 *
 * @example
 * say(chatErrorText(error));
 */
export function chatErrorText(
  error: unknown,
  messages: Partial<Record<string, string>> = CHAT_ERRORS_SPANISH
): string {
  const code = error instanceof ChatRequestError ? error.code : 'INTERNAL_ERROR';
  return messages[code] ?? messages.INTERNAL_ERROR ?? CHAT_ERRORS_SPANISH.INTERNAL_ERROR;
}

/** The headers of a request: the person's tokens, read afresh each time. `run` asks for the tokens a run needs too. */
export type ChatHeaders =
  | Readonly<Record<string, string>>
  | ((context: {
      run: boolean;
    }) => Readonly<Record<string, string>> | Promise<Readonly<Record<string, string>>>);

/** How the server is reached. */
export interface ChatResourceOptions {
  /** The server's origin, such as `https://arbi.getarbol.com`. */
  origin: string;
  /** Its routes: `foliumPaths`, `arbiPaths` or the product's own. */
  paths: ChatPaths;
  /** The person's headers. */
  headers: ChatHeaders;
  /** The fetch to use. Default the page's. */
  fetch?: typeof fetch | undefined;
}

/** Placing a conversation: pinned or not, archived or not. */
export interface ChatPlacement {
  pinned?: boolean | undefined;
  archived?: boolean | undefined;
}

/** Several conversations at once. */
export type ChatBulk =
  | { action: 'archive' | 'unarchive' | 'delete'; ids: readonly string[] }
  | { action: 'archive' | 'delete'; all: true; olderThanDays?: number | undefined };

/** The versions of a changed question: the conversations that answer it, oldest first, and the one open. */
export interface ChatBranches {
  ids: readonly string[];
  current: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function conversationOf(value: unknown): ChatConversation | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null;
  }
  const createdAt = typeof value.createdAt === 'string' ? value.createdAt : '';
  return {
    id: value.id,
    title: typeof value.title === 'string' ? value.title : null,
    createdAt,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : createdAt,
    family: Array.isArray(value.family) ? value.family.filter((id) => typeof id === 'string') : undefined,
    pinnedAt: typeof value.pinnedAt === 'string' ? value.pinnedAt : null,
    archivedAt: typeof value.archivedAt === 'string' ? value.archivedAt : null,
  };
}

function documentOf(value: unknown): ChatDocument | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string') {
    return null;
  }
  const scope = value.scope ?? value.visibility;
  return {
    id: value.id,
    name: value.name,
    mediaType: typeof value.mediaType === 'string' ? value.mediaType : 'application/octet-stream',
    sizeBytes: typeof value.sizeBytes === 'number' ? value.sizeBytes : 0,
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : '',
    summary: typeof value.summary === 'string' && value.summary ? value.summary : undefined,
    scope: scope === 'organization' ? 'organization' : 'personal',
  };
}

function reminderOf(value: unknown): ChatReminder | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.text !== 'string') {
    return null;
  }
  return { id: value.id, text: value.text, dueAt: typeof value.dueAt === 'string' ? value.dueAt : '' };
}

/** The list a server answered, under any of the names servers use for it. */
function listOf(value: unknown, names: readonly string[]): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (!isRecord(value)) {
    return [];
  }
  for (const name of names) {
    const list = value[name];
    if (Array.isArray(list)) {
      return list;
    }
  }
  return [];
}

/** A route the server has, or the refusal a server without it would answer. */
function need<T>(path: T | undefined): T {
  if (path === undefined) {
    throw new ChatRequestError(404, 'NOT_FOUND');
  }
  return path;
}

/** The most pages of conversations read at once: a history longer than this is read when it is reached. */
const MAX_PAGES = 20;

/**
 * Every call a chat makes to its assistant's server besides eve's own session API, with the person's headers and the
 * server's refusals as `ChatRequestError`. Guadua holds no cache: a product wraps these in its own queries.
 *
 * @example
 * const arbi = createChatResources({ origin: 'https://arbi.getarbol.com', paths: arbiPaths, headers: arbiHeaders });
 * const conversations = await arbi.listConversations();
 */
export function createChatResources({ origin, paths, headers, fetch: send = fetch }: ChatResourceOptions) {
  async function respond(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
    const own = typeof headers === 'function' ? await headers({ run: false }) : headers;
    const sent = new Headers({ accept: 'application/json', ...own });
    if (init.body !== undefined) {
      sent.set('content-type', 'application/json');
    }
    let response: Response;
    try {
      response = await send(`${origin}${path}`, {
        method: init.method ?? 'GET',
        headers: sent,
        cache: 'no-store',
        body: init.body === undefined ? null : JSON.stringify(init.body),
      });
    } catch {
      throw new ChatRequestError(0, 'NETWORK_ERROR');
    }
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      const code = isRecord(body) && typeof body.code === 'string' ? body.code : 'SERVICE_UNAVAILABLE';
      throw new ChatRequestError(response.status, code);
    }
    return response;
  }

  async function call(path: string, init: { method?: string; body?: unknown } = {}): Promise<unknown> {
    const response = await respond(path, init);
    if (response.status === 204) {
      return null;
    }
    return await response.json().catch(() => null);
  }

  return {
    /** The person's conversations, most recent first, every page read. */
    async listConversations(): Promise<ChatConversation[]> {
      const conversations: ChatConversation[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < MAX_PAGES; page += 1) {
        const query: string = cursor === null ? '' : `?${new URLSearchParams({ cursor }).toString()}`;
        // Each page names the next: they are read one after another.
        // oxlint-disable-next-line no-await-in-loop
        const answer = await call(`${paths.conversations}${query}`);
        for (const item of listOf(answer, ['conversations', 'items'])) {
          const conversation = conversationOf(item);
          if (conversation) {
            conversations.push(conversation);
          }
        }
        const next = isRecord(answer) ? answer.nextCursor : null;
        if (typeof next !== 'string' || !next) {
          break;
        }
        cursor = next;
      }
      return conversations;
    },
    /** Makes a conversation; `body` is what the server takes (Folium: `question`, `forkOf`, `kept`; Arbi: `title`). */
    async createConversation(body: Readonly<Record<string, unknown>> = {}): Promise<ChatConversation> {
      const answer = await call(paths.conversations, { method: 'POST', body });
      const conversation = conversationOf(
        isRecord(answer) && 'conversation' in answer ? answer.conversation : answer
      );
      if (!conversation) {
        throw new ChatRequestError(200, 'INVALID_RESPONSE');
      }
      return conversation;
    },
    /** Names a conversation from its first question; answers it named, or null when it keeps no title yet. */
    async titleConversation(id: string, question: string): Promise<ChatConversation | null> {
      const answer = await call(need(paths.title)(id), { method: 'POST', body: { question } });
      return conversationOf(isRecord(answer) && 'conversation' in answer ? answer.conversation : answer);
    },
    /** Gives a conversation the name the person chose. */
    async renameConversation(id: string, title: string): Promise<void> {
      await call(paths.conversation(id), { method: 'PATCH', body: { title } });
    },
    /** Pins, unpins, archives or brings back one. */
    async placeConversation(id: string, placement: ChatPlacement): Promise<void> {
      await call(paths.conversation(id), { method: 'PATCH', body: placement });
    },
    /** Ends a conversation for good. */
    async deleteConversation(id: string): Promise<void> {
      await call(paths.conversation(id), { method: 'DELETE' });
    },
    /** Several conversations at once; answers how many were done. */
    async bulkConversations(bulk: ChatBulk): Promise<number> {
      const answer = await call(need(paths.bulk), { method: 'POST', body: bulk });
      return isRecord(answer) && typeof answer.count === 'number' ? answer.count : 0;
    },
    /** The versions of each changed question, by its position among the conversation's questions. */
    async branches(id: string): Promise<Record<string, ChatBranches>> {
      const answer = await call(need(paths.branches)(id));
      const branches = isRecord(answer) && isRecord(answer.branches) ? answer.branches : {};
      const read: Record<string, ChatBranches> = {};
      for (const [position, value] of Object.entries(branches)) {
        if (isRecord(value) && Array.isArray(value.ids) && typeof value.current === 'number') {
          read[position] = {
            ids: value.ids.filter((item) => typeof item === 'string'),
            current: value.current,
          };
        }
      }
      return read;
    },
    /** The reminders due. */
    async reminders(): Promise<ChatReminder[]> {
      const answer = await call(need(paths.reminders));
      return listOf(answer, ['reminders', 'items']).flatMap((item) => reminderOf(item) ?? []);
    },
    /** Marks a reminder done. */
    async dismissReminder(id: string): Promise<void> {
      await call(need(paths.dismissReminder)(id), { method: 'POST' });
    },
    /** The documents the assistant made for the person and their organization. */
    async documents(): Promise<ChatDocument[]> {
      const answer = await call(need(paths.documents));
      return listOf(answer, ['documents', 'items']).flatMap((item) => documentOf(item) ?? []);
    },
    /** A document's bytes. */
    async readDocument(id: string): Promise<Blob> {
      const response = await respond(need(paths.document)(id));
      return await response.blob();
    },
    /** Deletes a document. */
    async deleteDocument(id: string): Promise<void> {
      await call(need(paths.document)(id), { method: 'DELETE' });
    },
  };
}

/** What `createChatResources` answers. */
export type ChatResources = ReturnType<typeof createChatResources>;
