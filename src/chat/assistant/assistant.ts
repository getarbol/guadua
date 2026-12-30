import { queryOptions } from '@tanstack/react-query';

import { createSpeech } from '../../audio/use-speech';
import { createChatResources, evePaths } from '../eve/resources';
import type { ChatResourceOptions } from '../eve/resources';
import { createDocuments } from './documents';
import type { AssistantDocuments } from './documents';

/** An id as the assistant's server gives it. */
const CONVERSATION_ID = /^[\w-]{1,160}$/u;

/**
 * Whether an address names a conversation, for the route of the assistant's page: anything else in its place is none.
 *
 * @example
 * const id = isConversationId(params.id) ? params.id : undefined;
 */
export const isConversationId = (value: unknown): value is string =>
  typeof value === 'string' && CONVERSATION_ID.test(value);

/** All a product says to have an assistant: where it answers, and who asks. */
export interface AssistantOptions extends Pick<ChatResourceOptions, 'fetch'> {
  /** Its address, such as `https://agent.example.com/clinic`. */
  origin: string;
  /** Its eve channel: what it keeps beside its sessions is under `/eve/v1/<channel>`. */
  channel: string;
  /** The token of whoever is signed in, read afresh before each request. */
  token: () => string | Promise<string>;
  /**
   * The person's permission, so it can work after they leave and in Arbol's other products: `true` asks for it before
   * the first question, and `offered` leaves it at the foot of the history, for an assistant that works without it.
   * Default false.
   */
  consent?: boolean | 'offered' | undefined;
  /** The documents a question carries. Without them, the field takes words alone. */
  documents?: AssistantDocuments | undefined;
}

/** How long what its server answered counts as current. */
const FRESH_MS = 30_000;
/** How often the page renews the person's access while the assistant works: well within a short token's life. */
const RENEW_MS = 30_000;
/** A reminder comes due while the page is open. */
const REMIND_MS = 5 * 60_000;

/**
 * An assistant as its product reaches it, declared once: its address, its channel and the token of whoever is signed
 * in. Everything else lives in its server: the conversations, the answers, the voice, the permission. Each read is a
 * `queryOptions` a route's loader can warm; `person` keeps one person's history from another's in the same browser.
 *
 * @example
 * export const arbi = createAssistant({ origin: 'https://arbi.getarbol.com/clinic', channel: 'clinic', token: getAccessToken });
 */
export function createAssistant({
  origin,
  channel,
  token,
  consent = false,
  documents,
  fetch,
}: AssistantOptions) {
  const headers = async () => ({ authorization: `Bearer ${await token()}` });
  const paths = evePaths(channel);
  const resources = createChatResources({
    origin,
    headers,
    fetch,
    paths: {
      ...paths,
      access: '/v1/workflow-authorization',
      ...(consent ? { consent: '/oauth' } : {}),
    },
  });
  const key = (...rest: readonly string[]) => ['assistant', origin, ...rest];
  return {
    origin,
    headers,
    /** Every request to its server, for what the blocks do not cover. */
    resources,
    /** Whether it asks the person's permission, or only offers it. */
    consents: consent,
    /** The documents its questions carry, read and kept in the product, or by the assistant itself. */
    documents: documents && createDocuments(documents, `${origin}${paths.attachments}`, headers, fetch),
    /** The voice that reads its answers aloud, shared by every chat of the page. */
    speech: createSpeech({ synthesize: async (text, around) => await resources.speak(text, around) }),
    /** Whether it hears and speaks. */
    voice: () =>
      queryOptions({
        queryKey: key('voice'),
        queryFn: async () => await resources.voice(),
        retry: false,
        staleTime: Infinity,
      }),
    /** The person's conversations, archived ones included, most recent first. */
    conversations: (person: string) =>
      queryOptions({
        queryKey: key(person, 'conversations'),
        queryFn: async () => await resources.listConversations(),
        staleTime: FRESH_MS,
      }),
    /** The versions of each changed question of a conversation. */
    branches: (person: string, conversationId: string) =>
      queryOptions({
        queryKey: key(person, 'branches', conversationId),
        queryFn: async () => await resources.branches(conversationId),
        staleTime: FRESH_MS,
      }),
    /** The reminders due. */
    reminders: (person: string) =>
      queryOptions({
        queryKey: key(person, 'reminders'),
        queryFn: async () => await resources.reminders(),
        retry: false,
        staleTime: FRESH_MS,
        refetchInterval: REMIND_MS,
      }),
    /** The documents it made for the person and their organization, newest first. */
    library: (person: string) =>
      queryOptions({
        queryKey: key(person, 'library'),
        queryFn: async () => await resources.documents(),
        retry: false,
        staleTime: FRESH_MS,
      }),
    /** What it remembers of the person and of how their organization works, newest first. */
    notes: (person: string) =>
      queryOptions({
        queryKey: key(person, 'notes'),
        queryFn: async () => await resources.notes(),
        retry: false,
        staleTime: FRESH_MS,
      }),
    /** Whether the person lets it work with their account, read again on coming back: it can be taken elsewhere. */
    consent: (person: string) =>
      queryOptions({
        queryKey: key(person, 'consent'),
        queryFn: async () => await resources.consent(),
        retry: false,
        staleTime: 0,
        refetchOnWindowFocus: true,
      }),
    /**
     * Keeps the person's access fresh while the assistant works or waits for them: it acts as them, with their own
     * short token. Only that it was renewed is kept, never the token.
     */
    access: (person: string) =>
      queryOptions({
        queryKey: key(person, 'access'),
        queryFn: async () => {
          await resources.renewAccess();
          return true;
        },
        retry: false,
        refetchInterval: RENEW_MS,
        refetchIntervalInBackground: true,
        refetchOnWindowFocus: 'always',
        refetchOnReconnect: 'always',
      }),
  };
}

/** What `createAssistant` answers. */
export type Assistant = ReturnType<typeof createAssistant>;
