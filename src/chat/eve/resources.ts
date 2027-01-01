import { reportFailure } from '../../report';
import type { ChatConversation, ChatDocument, ChatNote, ChatReminder } from '../types';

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
  /** GET what the assistant keeps of the person and of how their organization works. */
  notes?: string | undefined;
  /** DELETE one. */
  note?: ((id: string) => string) | undefined;
  /** POST says which file a question will carry, and answers where the browser leaves it; GET `/<id>` its bytes. */
  attachments?: string | undefined;
  /** GET whether the assistant hears and speaks; POST `/dictation` writes audio down, `/speech` reads a text aloud. */
  voice?: string | undefined;
  /** POST `/status`, `/authorize` and `/revoke`: the person's permission for the assistant to work with their account. */
  consent?: string | undefined;
  /** POST keeps the person's access fresh while the assistant works. */
  access?: string | undefined;
}

const escaped = encodeURIComponent;

/**
 * The routes of a product's own eve channel, `/eve/v1/<channel>`, beside eve's own: conversations, their titles and
 * branches, bulk changes, reminders, the documents it makes, the ones it is given, what it remembers and the voice.
 */
export function evePaths(channel: string): ChatPaths & { attachments: string } {
  const root = `/eve/v1/${escaped(channel)}`;
  return {
    conversations: `${root}/conversations`,
    conversation: (id) => `${root}/conversations/${escaped(id)}`,
    title: (id) => `${root}/conversations/${escaped(id)}/title`,
    branches: (id) => `${root}/conversations/${escaped(id)}/branches`,
    bulk: `${root}/conversations/bulk`,
    reminders: `${root}/reminders`,
    dismissReminder: (id) => `${root}/reminders/${escaped(id)}/dismiss`,
    documents: `${root}/documents`,
    document: (id) => `${root}/documents/${escaped(id)}`,
    notes: `${root}/notes`,
    note: (id) => `${root}/notes/${escaped(id)}`,
    attachments: `${root}/attachments`,
    voice: `${root}/voice`,
  };
}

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
  /** Its routes: `evePaths` for an eve channel, or the server's own. */
  paths: ChatPaths;
  /** The person's headers. */
  headers: ChatHeaders;
  /** The fetch to use. Default the page's. */
  fetch?: Window['fetch'] | undefined;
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

/** A reminder due, with whatever else the server says of it, such as the record it is about, for the product's links. */
export type ChatDueReminder = ChatReminder & Readonly<Record<string, unknown>>;

/** Whether the person lets the assistant work with their account. */
export interface ChatConsent {
  /** They do. */
  granted: boolean;
  /** It is theirs to give: a person whose role allows none chats without it. */
  needed: boolean;
}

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
  return {
    id: value.id,
    name: value.name,
    mediaType: typeof value.mediaType === 'string' ? value.mediaType : 'application/octet-stream',
    sizeBytes: typeof value.sizeBytes === 'number' ? value.sizeBytes : 0,
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : '',
    summary: typeof value.summary === 'string' && value.summary ? value.summary : undefined,
    scope: value.visibility === 'organization' ? 'organization' : 'personal',
  };
}

function noteOf(value: unknown): ChatNote | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.text !== 'string') {
    return null;
  }
  const { id, text, createdAt, scope } = value;
  return {
    id,
    text,
    createdAt: typeof createdAt === 'string' ? createdAt : '',
    scope: scope === 'organization' ? 'organization' : 'personal',
  };
}

function reminderOf(value: unknown): ChatDueReminder | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.text !== 'string') {
    return null;
  }
  const { id, text, dueAt } = value;
  return { ...value, id, text, dueAt: typeof dueAt === 'string' ? dueAt : '', links: undefined };
}

/** The list an answer holds under a name, each item as the chat reads it. */
function listOf<T>(answer: unknown, name: string, read: (item: unknown) => T | null): T[] {
  const list = isRecord(answer) ? answer[name] : undefined;
  return Array.isArray(list) ? list.flatMap((item) => read(item) ?? []) : [];
}

/** The conversation an answer holds. */
const conversationIn = (answer: unknown) => conversationOf(isRecord(answer) ? answer.conversation : null);

/** The refusal a server answered: with its own code, or `SERVICE_UNAVAILABLE` when it gives none. */
export async function refusalOf(response: Response): Promise<ChatRequestError> {
  const refusal: unknown = await response.json().catch(() => null);
  const code = isRecord(refusal) && typeof refusal.code === 'string' ? refusal.code : 'SERVICE_UNAVAILABLE';
  return new ChatRequestError(response.status, code);
}

/** A route the server has, or the refusal a server without it would answer. */
function need<T>(path: T | undefined): T {
  if (path === undefined) {
    throw new ChatRequestError(404, 'NOT_FOUND');
  }
  return path;
}

/**
 * Every call a chat makes to its assistant's server besides eve's own session API, with the person's headers and the
 * server's refusals as `ChatRequestError`. Guadua holds no cache: a product wraps these in its own queries.
 *
 * @example
 * const arbi = createChatResources({ origin, paths: evePaths('clinic'), headers: arbiHeaders });
 * const conversations = await arbi.listConversations();
 */
export function createChatResources({ origin, paths, headers, fetch: send = fetch }: ChatResourceOptions) {
  async function respond(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
    const own = typeof headers === 'function' ? await headers({ run: false }) : headers;
    const sent = new Headers({ accept: 'application/json', ...own });
    const { body } = init;
    const file = body instanceof Blob;
    if (body !== undefined) {
      sent.set('content-type', file ? body.type : 'application/json');
    }
    let response: Response;
    try {
      response = await send(`${origin}${path}`, {
        method: init.method ?? 'GET',
        headers: sent,
        cache: 'no-store',
        body: file || body === undefined ? (body ?? null) : JSON.stringify(body),
      });
    } catch (error) {
      reportFailure('chat.request', error);
      throw new ChatRequestError(0, 'NETWORK_ERROR');
    }
    if (!response.ok) {
      throw await refusalOf(response);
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
    /** The person's conversations, most recent first. */
    async listConversations(): Promise<ChatConversation[]> {
      return listOf(await call(paths.conversations), 'conversations', conversationOf);
    },
    /** Makes a conversation; `body` is what the server takes, such as the one it goes on from (`forkOf`, `kept`). */
    async createConversation(body: Readonly<Record<string, unknown>> = {}): Promise<ChatConversation> {
      const conversation = conversationIn(await call(paths.conversations, { method: 'POST', body }));
      if (!conversation) {
        throw new ChatRequestError(200, 'INVALID_RESPONSE');
      }
      return conversation;
    },
    /** Names a conversation from its first question; answers it named, or null when it keeps no title yet. */
    async titleConversation(id: string, question: string): Promise<ChatConversation | null> {
      return conversationIn(await call(need(paths.title)(id), { method: 'POST', body: { question } }));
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
    async reminders(): Promise<ChatDueReminder[]> {
      return listOf(await call(need(paths.reminders)), 'reminders', reminderOf);
    },
    /** Marks a reminder done. */
    async dismissReminder(id: string): Promise<void> {
      await call(need(paths.dismissReminder)(id), { method: 'POST' });
    },
    /** The documents the assistant made for the person and their organization. */
    async documents(): Promise<ChatDocument[]> {
      return listOf(await call(need(paths.documents)), 'documents', documentOf);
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
    /** What the assistant keeps of the person and of how their organization works, newest first. */
    async notes(): Promise<ChatNote[]> {
      return listOf(await call(need(paths.notes)), 'notes', noteOf);
    },
    /** Forgets one. */
    async forgetNote(id: string): Promise<void> {
      await call(need(paths.note)(id), { method: 'DELETE' });
    },
    /** Whether the assistant hears and speaks: a microphone that cannot work is not drawn. */
    async voice(): Promise<boolean> {
      const answer = await call(need(paths.voice));
      return isRecord(answer) && answer.available === true;
    },
    /** A spoken question written down, for the person to read before sending it. */
    async transcribe(audio: Blob): Promise<string> {
      const answer = await call(`${need(paths.voice)}/dictation`, { method: 'POST', body: audio });
      if (!isRecord(answer) || typeof answer.text !== 'string') {
        throw new ChatRequestError(200, 'INVALID_RESPONSE');
      }
      return answer.text;
    },
    /** A piece of an answer read aloud (`createSpeech`'s `synthesize`), told what comes before and after it. */
    async speak(
      text: string,
      { previous, next }: { previous?: string | undefined; next?: string | undefined } = {}
    ): Promise<Blob> {
      const response = await respond(`${need(paths.voice)}/speech`, {
        method: 'POST',
        body: { text, previousText: previous, nextText: next },
      });
      return await response.blob();
    },
    /** Whether the person lets the assistant work with their account. */
    async consent(): Promise<ChatConsent> {
      const answer = await call(`${need(paths.consent)}/status`, { method: 'POST' });
      const read = isRecord(answer) ? answer : {};
      return { granted: read.connected === true, needed: read.canDelegate !== false };
    },
    /** The address where the person gives it, in a tab of its own; it is always the assistant's. */
    async startConsent(): Promise<string> {
      const answer = await call(`${need(paths.consent)}/authorize`, { method: 'POST' });
      const url = isRecord(answer) && typeof answer.url === 'string' ? answer.url : '';
      if (!url.startsWith(`${origin}${paths.consent}/`)) {
        throw new ChatRequestError(200, 'INVALID_RESPONSE');
      }
      return url;
    },
    /** Takes it back. */
    async endConsent(): Promise<void> {
      await call(`${need(paths.consent)}/revoke`, { method: 'POST' });
    },
    /** Keeps the person's access fresh while the assistant works. */
    async renewAccess(): Promise<void> {
      await call(need(paths.access), { method: 'POST' });
    },
  };
}

/** What `createChatResources` answers. */
export type ChatResources = ReturnType<typeof createChatResources>;
