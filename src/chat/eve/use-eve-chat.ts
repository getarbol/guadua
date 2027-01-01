import { ClientError } from 'eve/client';
import type { SendTurnOptions } from 'eve/client';
import { APPROVE_OPTION_ID, DENY_OPTION_ID, openInteractions, turns } from 'eve/events';
import type { SessionView } from 'eve/events';
import { useEveAgent } from 'eve/react';
import type { EveMessagePart } from 'eve/react';
import { useEffect, useRef, useState } from 'react';

import { reportFailure } from '../../report';
import type { ApprovalRequest } from '../approval-card/describe-approvals';
import { CHAT_SPANISH } from '../labels';
import type { ChatLabels } from '../labels';
import type { ChatFile, ChatInteraction, ChatMessage, ChatStatus } from '../types';
import { eveTurnOf } from './turn';
import type { EveTurnOptions } from './turn';
import { RETRY_MARK, withVersions } from './versions';

/** A document a question carries, kept by the product before it is sent. */
export interface ChatSentDocument {
  id: string;
  name: string;
  mediaType: string;
}

/** A question as it is sent: its words and its documents. */
export interface ChatQuestionDraft {
  text: string;
  documents: readonly ChatSentDocument[];
}

/** A change the assistant asked to make that already has an answer. */
export interface AnsweredApproval {
  id: string;
  name: string;
  /** The question it answered, when the assistant's server words its own. */
  prompt?: string | undefined;
  approved: boolean;
}

/** The headers of every eve request: the person's tokens, read afresh before each request and reconnection. */
export type EveHeaders =
  | Readonly<Record<string, string>>
  | (() => Readonly<Record<string, string>> | Promise<Readonly<Record<string, string>>>);

/** What the agent is told about where the person is: words, or a JSON object (the page, the record open). */
export type EveClientContext = NonNullable<SendTurnOptions['clientContext']>;

/** One conversation with an eve agent. */
export interface EveChatOptions extends EveTurnOptions {
  /** The agent's origin, such as `https://arbi.getarbol.com`. */
  baseUrl: string;
  /** The person's headers. */
  headers: EveHeaders;
  /** The conversation: its eve session. */
  conversationId: string;
  /** The question that started it elsewhere (a new conversation's page), sent once the session is ready. */
  firstQuestion?: ChatQuestionDraft | undefined;
  /** What the agent is told about where the person is (`clientContext`), read when each question is sent. */
  clientContext?: (() => EveClientContext | undefined) | undefined;
  /** Runs before a question is sent, such as saving what the page has not saved. */
  beforeSend?: (() => Promise<void>) | undefined;
  /** A question reached the agent. */
  onSent?: ((text: string) => void) | undefined;
  /** The address the agent reads a document from. Without it, documents travel as their ids. */
  documentUrl?: ((document: ChatSentDocument) => string) | undefined;
  /** A document's id in the address a message carries, or undefined when it is not the product's. */
  documentIdOf?: ((url: string | undefined) => string | undefined) | undefined;
  /** The words a retry starts with. Default `[Reintentar]`. */
  retryMarker?: string | undefined;
  /** The versions of each changed question, by position (`createChatResources().branches`), and how one opens. */
  branches?: Readonly<Record<string, { ids: readonly string[]; current: number }>> | undefined;
  onOpenBranch?: ((conversationId: string) => void) | undefined;
  /** A question was changed: the product forks the conversation from the `kept` questions before it. */
  onFork?: ((kept: number, text: string) => void) | undefined;
  /** The words of a note sent with an answer to a change. Default Spanish. */
  labels?:
    | Partial<Pick<ChatLabels, 'approvalNoteApproved' | 'approvalNoteDeclined' | 'documents'>>
    | undefined;
}

/** When each turn started, when it settled and the seconds between, by turn. */
function timesOf(view: SessionView) {
  const times = new Map<string, { startedAt?: number; endedAt?: number; seconds?: number }>();
  for (const turn of turns(view)) {
    const startedAt = turn.startedAt ? Date.parse(turn.startedAt) : undefined;
    const endedAt = turn.status === 'settled' && turn.endedAt ? Date.parse(turn.endedAt) : undefined;
    let seconds: number | undefined;
    if (startedAt !== undefined && endedAt !== undefined) {
      seconds = Math.max(0, Math.round((endedAt - startedAt) / 1000));
    }
    times.set(turn.turnId, { startedAt, endedAt, seconds });
  }
  return times;
}

/** A question on screen before the agent's own copy of it arrives. */
export function questionOf(question: ChatQuestionDraft): ChatMessage {
  return {
    role: 'user',
    text: question.text,
    files: question.documents.map((document) => ({
      name: document.name,
      mediaType: document.mediaType,
      id: document.id,
    })),
  };
}

type EveAgent = ReturnType<typeof useEveAgent>;
type EveAgentMessage = EveAgent['messages'][number];

/** How a server refuses a conversation that is no longer the person's: deleted from another device, or never theirs. */
const GONE: ReadonlySet<number> = new Set([403, 404]);

/** A message the agent has: eve lists the ones that did not arrive among them. */
const arrived = (message: EveAgentMessage) => message.metadata?.status !== 'failed';

/** The words of a question as eve receives it: the words alone, or the words and each document's address. */
function eveMessageOf(
  text: string,
  documents: readonly ChatSentDocument[],
  documentUrl: ((document: ChatSentDocument) => string) | undefined
) {
  if (documents.length === 0) {
    return text;
  }
  const words = text ? [{ type: 'text' as const, text }] : [];
  const files = documents.map((document) => ({
    type: 'file' as const,
    data: documentUrl ? documentUrl(document) : document.id,
    mediaType: document.mediaType,
    filename: document.name,
  }));
  return [...words, ...files];
}

/** The documents a message carries. */
function filesOf(
  message: EveAgentMessage,
  untitled: string,
  documentIdOf: ((url: string | undefined) => string | undefined) | undefined
): ChatFile[] {
  return message.parts.flatMap((part) => {
    if (part.type !== 'file') {
      return [];
    }
    const file: ChatFile = { name: part.filename ?? untitled, mediaType: part.mediaType };
    const id = documentIdOf?.(part.url);
    if (id) {
      file.id = id;
    }
    return [file];
  });
}

/** The calls of the subagents a message started: they count as its own work. */
function childPartsOf(message: EveAgentMessage, agents: EveAgent['agents']): EveMessagePart[] {
  return Object.values(agents).flatMap((child) => {
    const started = message.parts.some((part) => part.type === 'tool' && part.callId === child.callId);
    if (child.observation.status === 'not-followed' || !started) {
      return [];
    }
    return child.observation.conversation.messages.flatMap((entry) =>
      entry.parts.filter((part) => part.type === 'tool')
    );
  });
}

/** One message in the chat's terms, timed by its turn; undefined when it holds nothing to show. */
function entryOf(
  message: EveAgentMessage,
  chat: EveAgent,
  options: EveChatOptions,
  untitled: string,
  time: { startedAt?: number; endedAt?: number; seconds?: number } | undefined,
  first: boolean
): ChatMessage | undefined {
  // Each text part is whole (eve folds a stream into one part per id): two parts are two paragraphs, as what Arbi says
  // before it asks for approval and what it says once answered, never one run-on sentence.
  const text = message.parts
    .flatMap((part) => (part.type === 'text' && part.text.trim() !== '' ? [part.text] : []))
    .join('\n\n');
  const hasTools = message.parts.some((part) => part.type === 'tool');
  const files = filesOf(message, untitled, options.documentIdOf);
  if (!text && !hasTools && files.length === 0) {
    return undefined;
  }
  const entry: ChatMessage = { id: message.id, role: message.role, text, at: time?.startedAt };
  if (message.role === 'assistant') {
    entry.at = first ? time?.endedAt : undefined;
  }
  if (first && time?.seconds !== undefined) {
    entry.thought = time.seconds;
  }
  if (files.length > 0) {
    entry.files = files;
  }
  if (hasTools && message.role === 'assistant') {
    entry.turn = eveTurnOf([...message.parts, ...childPartsOf(message, chat.agents)], options);
  }
  return entry;
}

/** The conversation eve holds, in the chat's terms, and each question's position among the questions. */
function readConversation(chat: EveAgent, options: EveChatOptions, untitled: string) {
  const times = timesOf(chat.view);
  const timed = new Set<string>();
  const read: ChatMessage[] = [];
  const positions: (number | undefined)[] = [];
  let position = 0;
  for (const message of chat.messages.filter(arrived)) {
    const turnId = message.metadata?.turnId;
    // An answer shows when its turn ended, once: a turn's later messages join it.
    const first = message.role === 'assistant' && turnId !== undefined && !timed.has(turnId);
    const time = turnId ? times.get(turnId) : undefined;
    const entry = entryOf(message, chat, options, untitled, time, first);
    if (!entry) {
      continue;
    }
    if (first && turnId) {
      timed.add(turnId);
    }
    positions.push(message.role === 'user' ? position : undefined);
    if (message.role === 'user') {
      position += 1;
    }
    read.push(entry);
  }
  return { read, positions };
}

/** Each changed question with its versions, by its position among the questions, and the way to the others. */
function withBranches(
  read: readonly ChatMessage[],
  positions: readonly (number | undefined)[],
  branches: EveChatOptions['branches'],
  open: EveChatOptions['onOpenBranch']
): ChatMessage[] {
  if (!branches || !open) {
    return [...read];
  }
  return read.map((message, index) => {
    const at = positions[index];
    const versions = at === undefined ? undefined : branches[String(at)];
    if (!versions) {
      return message;
    }
    const onChoose = (chosen: number) => {
      const id = versions.ids[chosen];
      if (id) {
        open(id);
      }
    };
    return { ...message, branch: { index: versions.current, total: versions.ids.length, onChoose } };
  });
}

/** What the agent waits on: changes to approve, those already answered, and its sign-ins and questions. */
function readInteractions(view: SessionView) {
  const approvals: ApprovalRequest[] = [];
  const answered: AnsweredApproval[] = [];
  const interactions: ChatInteraction[] = [];
  for (const item of openInteractions(view)) {
    const { request } = item;
    if (request.kind === 'approval') {
      const name = item.call?.name ?? '';
      if (item.answer) {
        const approved = item.answer.optionId === APPROVE_OPTION_ID;
        answered.push({ id: item.interactionId, name, prompt: request.prompt, approved });
        continue;
      }
      approvals.push({ id: item.interactionId, name, input: item.call?.input, prompt: request.prompt });
      continue;
    }
    if (item.answer || request.kind === 'budget') {
      continue;
    }
    if (request.kind === 'sign-in') {
      interactions.push({
        id: item.interactionId,
        kind: 'sign-in',
        title: request.title,
        service: request.signIn?.displayName ?? request.signIn?.name,
        url: request.signIn?.url ?? request.link?.url,
      });
      continue;
    }
    interactions.push({
      id: item.interactionId,
      kind: 'question',
      title: request.title ?? request.prompt,
      options: request.options?.map(({ id, label, description }) => ({ id, label, description })),
    });
  }
  return { approvals, answered, interactions };
}

/** Where the conversation stands, as the chat says it. */
function statusOf(busy: boolean, resuming: boolean): ChatStatus {
  if (busy) {
    return 'busy';
  }
  if (resuming) {
    return 'resuming';
  }
  return 'idle';
}

/** The conversation's questions the agent has. */
const askedIn = (chat: EveAgent) =>
  chat.messages.filter((message) => message.role === 'user' && arrived(message));

/**
 * What the person asks: sent with where they are, shown at once until the agent's own copy arrives (`sending`), and kept
 * when it never does (`lost`), to be asked again as it was written.
 */
function useAsk(chat: EveAgent, options: EveChatOptions) {
  const { firstQuestion } = options;
  const asked = askedIn(chat).length;
  // eve keeps every message that did not arrive, whatever was asked since: one more than before is this one.
  const undelivered = chat.messages.filter((message) => !arrived(message)).length;
  const [sent, setSent] = useState<
    (ChatQuestionDraft & { after: number; undelivered: number; refused?: boolean }) | null
  >(null);
  const lost = sent !== null && (sent.refused || undelivered > sent.undelivered) ? sent : null;
  // The product's latest callbacks, read when a question is sent rather than when it was written.
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const ask = (text: string, documents: readonly ChatSentDocument[] = []) => {
    setSent({ text, documents, after: asked, undelivered });
    const deliver = async () => {
      const { current } = latest;
      try {
        await current.beforeSend?.().catch((error: unknown) => {
          reportFailure('chat.beforeSend', error);
        });
        const context = current.clientContext?.();
        const message = eveMessageOf(text, documents, current.documentUrl);
        await chat.send(message, context === undefined ? {} : { clientContext: context });
        current.onSent?.(text);
      } catch (error) {
        reportFailure('chat.ask', error);
        setSent((question) => question && { ...question, refused: true });
      }
    };
    void deliver();
  };

  // The first question is sent once, when the session is ready.
  const started = useRef(false);
  const askFirst = useRef(ask);
  useEffect(() => {
    askFirst.current = ask;
  });
  const ready = chat.status === 'idle' && asked === 0;
  useEffect(() => {
    if (!firstQuestion || started.current || !ready) {
      return;
    }
    started.current = true;
    askFirst.current(firstQuestion.text, firstQuestion.documents);
  }, [firstQuestion, ready]);

  let sending: ChatQuestionDraft | null = null;
  if (!lost && firstQuestion && asked === 0) {
    sending = firstQuestion;
  } else if (!lost && sent !== null && asked <= sent.after) {
    sending = sent;
  }
  return { ask, sending, lost };
}

/** Whether the person has no such conversation: it was deleted, or it is not theirs. */
const isGone = ({ error, messages }: EveAgent, first: ChatQuestionDraft | undefined) =>
  !first && messages.length === 0 && ClientError.is(error) && GONE.has(error.status);

/**
 * One conversation with an eve agent, in the chat's terms: the messages `ChatThread` draws (each answer's steps, sources
 * and chart read from its calls and its subagents', retries kept as versions, a changed question's branches), the
 * changes the agent waits on and those already answered, the sign-ins and questions it asks, and the actions.
 *
 * The question just sent shows at once, before the agent's own copy arrives; one that never does stays, to be asked
 * again. A note written with an answer to a change goes to the agent as the next message.
 *
 * @example
 * const chat = useEveChat({ baseUrl: EVE_ORIGIN, headers: arbiHeaders, conversationId });
 * <ChatThread messages={chat.messages} busy={chat.busy} onAsk={chat.ask} onStop={chat.stop}
 *   approvals={describeApprovals(chat.approvals, names)} onApprovals={chat.respond} />
 */
export function useEveChat(options: EveChatOptions) {
  const { baseUrl, headers, conversationId, firstQuestion, retryMarker = RETRY_MARK } = options;
  const labels = { ...CHAT_SPANISH, ...options.labels };
  const chat = useEveAgent({
    baseUrl,
    headers,
    initialSession: { sessionId: conversationId, streamIndex: 0 },
    resume: true,
    followAgents: true,
    prewarm: true,
  });
  const { ask, sending, lost } = useAsk(chat, options);
  const loading = chat.status === 'resuming' && chat.messages.length === 0 && !firstQuestion;
  const busy = chat.status === 'busy' || sending !== null;

  const isRetry = (question: { text: string } | null | undefined) =>
    question?.text.startsWith(retryMarker) === true;
  const { read, positions } = readConversation(chat, options, labels.documents);
  const lastRead = read.at(-1);
  const retrying = isRetry(sending) || (lastRead?.role === 'user' && isRetry(lastRead));
  const branched = withBranches(read, positions, options.branches, options.onOpenBranch);
  const conversation = withVersions(branched, retrying, retryMarker);
  const pending = sending ?? lost;
  const messages =
    pending === null || isRetry(pending) ? conversation : [...conversation, questionOf(pending)];
  const transcript = conversation
    .map((message) => (message.role === 'user' ? `## ${message.text.trim()}` : message.text.trim()))
    .join('\n\n');
  const { approvals, answered, interactions } = readInteractions(chat.view);

  /** Answers the changes waiting; a note goes to the agent as the next message. Resolves whether it arrived. */
  const respond = async (ids: string[], approve: boolean, note = ''): Promise<boolean> => {
    const optionId = approve ? APPROVE_OPTION_ID : DENY_OPTION_ID;
    try {
      await chat.respond(ids.map((interactionId) => ({ interactionId, optionId })));
    } catch {
      return false;
    }
    if (note) {
      ask(approve ? labels.approvalNoteApproved(note) : labels.approvalNoteDeclined(note));
    }
    return true;
  };

  /** Answers a question the agent asked with one of its options. */
  const answer = (interactionId: string, optionId: string) => {
    chat.respond([{ interactionId, optionId }]).catch(() => undefined);
  };

  /** Asks for the last answer again: it comes back in place, as a new version. */
  const regenerate = (question: string) => {
    ask(`${retryMarker} ${question}`);
  };

  /** Stops the answer being written. */
  const stop = () => {
    chat.cancel().catch(() => undefined);
  };

  const failed = Boolean(chat.error) || lost !== null;
  const unanswered = conversation.at(-1);
  /** Asks again the question that got no answer: one that never arrived, as it was written. */
  let retry: (() => void) | undefined;
  if (lost) {
    retry = () => {
      ask(lost.text, lost.documents);
    };
  } else if (failed && unanswered?.role === 'user') {
    retry = () => {
      regenerate(unanswered.text);
    };
  }

  const fork = options.onFork;
  /** Sends a question again, changed: the product forks the conversation from there. */
  let edit: ((messageId: string, text: string) => void) | undefined;
  if (fork) {
    edit = (messageId, text) => {
      const kept = askedIn(chat).findIndex((message) => message.id === messageId);
      if (kept !== -1) {
        fork(kept, text);
      }
    };
  }

  return {
    messages,
    status: statusOf(busy, chat.status === 'resuming'),
    busy,
    loading,
    /** The conversation lost its stream and is catching up. */
    reconnecting: chat.status === 'resuming' && chat.messages.length > 0,
    /** The last question got no answer; `retry` asks it again. */
    failed,
    retry,
    /** The person has no such conversation: it was deleted, or it is not theirs. */
    gone: isGone(chat, firstQuestion),
    error: chat.error,
    approvals,
    answered,
    interactions,
    transcript,
    ask,
    stop,
    regenerate,
    edit,
    respond,
    answer,
    /** eve's own session, for what the chat does not cover. */
    agent: chat,
  };
}

/** What `useEveChat` answers. */
export type EveChat = ReturnType<typeof useEveChat>;
