import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { ComponentProps, ReactNode, RefObject } from 'react';

import { say } from '../../components/toast/toast';
import { ApprovalAnswered } from '../approval-card/approval-card';
import type { ApprovalRequest } from '../approval-card/describe-approvals';
import { keepHere, readHere } from '../browser-keeps';
import { useChatSettings } from '../chat-context';
import type { ChatAttachOptions, ChatComposerHandle } from '../composer/chat-composer';
import { questionOf, useEveChat } from '../eve/use-eve-chat';
import type { ChatQuestionDraft, ChatSentDocument, EveChat, EveClientContext } from '../eve/use-eve-chat';
import { ChatThread } from '../thread/chat-thread';
import type { ChatPlace, ChatWelcomeContent } from '../thread/chat-thread';
import type { ChatContext, ChatConversation, ChatFile, ChatLive } from '../types';
import { AssistantConsent } from './assistant-consent';
import { useAssistant } from './assistant-context';
import { attachOptions } from './assistant-documents';
import { useHistoryKeeper } from './use-assistant-history';

/**
 * Something the page beside the chat asks of it: to come to the front, and `text` to write in its field for the person
 * to finish or, with `send`, to ask at once. Each object is taken once: a new one asks again.
 */
export interface AssistantRequest {
  text?: string | undefined;
  send?: boolean | undefined;
}

/** Answers changes the assistant waits on; resolves whether the answer arrived. */
export type AnswerApprovals = (ids: string[], approve: boolean) => Promise<boolean>;

/** One chat with the assistant, on its own page or beside other work. */
export interface AssistantChatProps {
  /** The conversation open. Without one, the first question starts it. */
  conversationId?: string | undefined;
  /** Opens a conversation: the one a first question started, or another version of a changed question. */
  onOpen: (conversationId: string) => void;
  /** Where the chat sits. Default `page`. */
  place?: ChatPlace | undefined;
  /** What the assistant says before the first question, and what the empty field says. */
  welcome?: ChatWelcomeContent | undefined;
  placeholder?: string | undefined;
  /** What the assistant is told about where the person is, read when each question is sent. */
  context?: (() => EveClientContext | undefined) | undefined;
  /**
   * The record on screen: its name stands over the field, and what it says of itself goes with each question in the
   * place of `context`, so «resume esta llamada» needs no more. The person can take it off; another record brings its
   * own.
   */
  about?: { label: string; context: EveClientContext } | null | undefined;
  /** Where this browser keeps a first question half written, for this visit. */
  draftKey?: string | undefined;
  /** What a question becomes before it is sent, such as its documents named in words. */
  compose?: ((question: ChatQuestionDraft) => ChatQuestionDraft) | undefined;
  /** Runs before a question is sent, such as saving what the page has not saved. */
  beforeSend?: (() => Promise<void>) | undefined;
  /** A question reached the assistant. */
  onSent?: (() => void) | undefined;
  /** It began (true) or ended (false) an answer: what it may have changed is read again. */
  onWorking?: ((working: boolean) => void) | undefined;
  /** The changes it waits on, each time they change, for a page that shows and answers them where they land. */
  onWaiting?: ((waiting: readonly ApprovalRequest[], answer: AnswerApprovals) => void) | undefined;
  /** A line for a change the page itself shows and answers, in the place of its card. */
  elsewhere?: ((request: ApprovalRequest) => ReactNode) | undefined;
  /** Changes were answered, here or through `onWaiting`; `arrived` resolves whether the assistant heard it. */
  onAnswer?: ((ids: string[], approve: boolean, arrived: Promise<boolean>) => void) | undefined;
  /** The conversation as text, for the page to download it. */
  onTranscript?: ((markdown: string) => void) | undefined;
  /** What the page beside it asks. */
  request?: AssistantRequest | null | undefined;
  /** How this chat keeps the documents of a question, when it is not as the product's others. */
  attach?: ChatAttachOptions<ChatSentDocument> | undefined;
  /** Whether the field takes dictation. Default true; false where something else is already listening. */
  dictate?: boolean | undefined;
  /** Live help beside something being recorded. */
  live?: ChatLive | null | undefined;
  /** The conversation open is no longer there, deleted from another device: the chat says so and starts a new one. */
  onGone?: (() => void) | undefined;
}

const asWritten = (question: ChatQuestionDraft) => question;

/**
 * A whole chat with the product's assistant: its welcome, the first question, which starts the conversation and names
 * it, and everything after: the answers with their work, the versions of a changed question, the changes it asks to
 * make, the voice and the documents. Writing prepares the conversation, so its session is ready when the question goes.
 *
 * It keeps the first question while the page opens the conversation it started, so it stays mounted across both. An
 * assistant that works with the person's account asks for their permission here, before the first question.
 *
 * @example
 * const [conversationId, open] = useRememberedConversation(`clinic.visit.${visitId}`);
 * <AssistantChat place="narrow" conversationId={conversationId} onOpen={open} context={() => ({ visitId })} />
 */
export function AssistantChat(props: AssistantChatProps) {
  const { assistant, person } = useAssistant();
  const chat = <Chat {...props} />;
  return assistant.consents === true ? <AssistantConsent key={person}>{chat}</AssistantConsent> : chat;
}

function Chat({ compose = asWritten, about, conversationId: asked, onGone, ...page }: AssistantChatProps) {
  const { onOpen } = page;
  // One that is no longer there leaves its place to a new one, whatever the page still remembers.
  const [gone, setGone] = useState<string>();
  const conversationId = asked === gone ? undefined : asked;
  const { assistant, person } = useAssistant();
  const { labels } = useChatSettings();
  const history = useHistoryKeeper();
  const [takenOff, takeOff] = useState<string>();
  const screen = about && JSON.stringify(about.context);
  const shown = screen === takenOff ? null : about;
  const props = {
    ...page,
    context: shown ? () => shown.context : page.context,
    chip: shown && {
      label: shown.label,
      lead: labels.onScreen,
      onClear: () => {
        takeOff(screen ?? undefined);
      },
    },
  };
  const create = useMutation({
    mutationFn: async (body: Readonly<Record<string, unknown>>) =>
      await assistant.resources.createConversation(body),
  });
  const prepared = useRef<Promise<ChatConversation | null> | null>(null);
  // The question that starts each conversation, until its session takes it.
  const [first] = useState(() => new Map<string, ChatQuestionDraft>());
  const [asking, setAsking] = useState<ChatQuestionDraft | null>(null);
  const [opened, setOpened] = useState(conversationId);
  // The question stays on screen until the conversation it started opens.
  if (opened !== conversationId) {
    setOpened(conversationId);
    setAsking(null);
  }

  const prepare = async () => {
    const conversation =
      prepared.current ??
      create.mutateAsync({}).catch(() => {
        prepared.current = null;
        return null;
      });
    prepared.current = conversation;
    return await conversation;
  };

  const start = async (question: ChatQuestionDraft) => {
    setAsking(question);
    const conversation = await prepare();
    prepared.current = null;
    if (!conversation) {
      return;
    }
    first.set(conversation.id, question);
    history.start(conversation, question.text || (question.documents[0]?.name ?? ''));
    onOpen(conversation.id);
  };

  /** A changed question goes on in a conversation of its own, from the `kept` questions before it. */
  const fork = async (from: string, kept: number, text: string) => {
    const conversation = await create.mutateAsync({ question: text, forkOf: from, kept }).catch(() => null);
    if (!conversation) {
      say(labels.unavailable);
      return;
    }
    first.set(conversation.id, { text, documents: [] });
    history.refresh();
    void history.client.invalidateQueries({ queryKey: assistant.branches(person, from).queryKey });
    onOpen(conversation.id);
  };

  if (conversationId) {
    return (
      <Conversation
        key={conversationId}
        {...props}
        conversationId={conversationId}
        compose={compose}
        first={first.get(conversationId)}
        onFork={(kept, text) => void fork(conversationId, kept, text)}
        onGone={() => {
          setGone(conversationId);
          say(labels.gone);
          onGone?.();
        }}
      />
    );
  }
  const failed = asking !== null && create.isError;
  return (
    <Thread
      {...threadOf(props)}
      draftKey={page.draftKey}
      messages={asking ? [questionOf(asking)] : []}
      busy={asking !== null && !failed}
      failed={failed}
      onAsk={(text, documents = []) => void start(compose({ text, documents }))}
      onDraft={() => void prepare()}
      onRetry={failed ? () => void start(asking) : undefined}
    />
  );
}

/** What a chat hands down: what its page gave it, with the record on screen as the field shows it. */
type Handed = Omit<AssistantChatProps, 'about' | 'onGone'> & { chip: ChatContext | null | undefined };

/** What the thread takes as the page gave it, before the first question and after. */
const threadOf = ({
  place = 'page',
  welcome,
  placeholder,
  request,
  attach,
  dictate,
  live,
  chip,
}: Handed) => ({ place, welcome, placeholder, request, attach, dictate, live, about: chip });

/** One conversation, streamed from the assistant. */
function Conversation({
  conversationId,
  first,
  compose,
  onFork,
  onGone,
  onOpen,
  context,
  beforeSend,
  onSent,
  elsewhere,
  ...page
}: Handed & {
  conversationId: string;
  first: ChatQuestionDraft | undefined;
  compose: (question: ChatQuestionDraft) => ChatQuestionDraft;
  onFork: (kept: number, text: string) => void;
  onGone: () => void;
}) {
  const { assistant, person, describe, kindOf, linksOf, words } = useAssistant();
  const { labels } = useChatSettings();
  const { refresh } = useHistoryKeeper();
  const branches = useQuery(assistant.branches(person, conversationId));
  const chat = useEveChat({
    baseUrl: assistant.origin,
    headers: assistant.headers,
    conversationId,
    firstQuestion: first,
    clientContext: context,
    beforeSend,
    onSent: () => {
      refresh();
      onSent?.();
    },
    documentUrl: assistant.documents?.urlOf,
    documentIdOf: assistant.documents?.idOf,
    branches: branches.data,
    onOpenBranch: onOpen,
    onFork,
    kindOf,
    linksOf,
    labels,
  });
  const respond = usePage(chat, page);
  const leave = useRef(onGone);
  useEffect(() => {
    if (chat.gone) {
      leave.current();
    }
  }, [chat.gone]);

  const lines = new Map(chat.approvals.map((item) => [item.id, elsewhere?.(item)]));
  const docked = chat.approvals.filter((item) => !lines.get(item.id));
  const trailing = [
    ...chat.answered.map(({ approved, id, ...change }) => (
      <ApprovalAnswered
        key={id}
        title={describe([{ id, ...change, input: undefined }])[0]?.title ?? ''}
        approved={approved}
        labels={words.approval}
      />
    )),
    ...[...lines].flatMap(([id, line]) => (line ? [<Fragment key={id}>{line}</Fragment>] : [])),
  ];
  return (
    <Thread
      {...threadOf({ onOpen, ...page })}
      messages={chat.messages}
      busy={chat.busy}
      loading={chat.loading}
      reconnecting={chat.reconnecting}
      failed={chat.failed}
      onRetry={chat.retry}
      onAsk={(text, files = []) => {
        const question = compose({ text, documents: files });
        chat.ask(question.text, question.documents);
      }}
      onStop={chat.stop}
      onEdit={chat.edit}
      onRegenerate={chat.regenerate}
      approvals={describe(docked)}
      onApprovals={respond}
      interactions={chat.interactions}
      onInteraction={chat.answer}
      trailing={trailing.length > 0 ? trailing : undefined}
    />
  );
}

/** Tells the page beside the conversation what happens in it, and keeps the person's access fresh meanwhile. */
function usePage(
  { approvals, busy, respond, transcript }: EveChat,
  page: Pick<AssistantChatProps, 'onAnswer' | 'onTranscript' | 'onWaiting' | 'onWorking'>
) {
  const { assistant, person } = useAssistant();
  const waits = approvals.length > 0;
  useQuery({ ...assistant.access(person), enabled: busy || waits });

  const answer = async (ids: string[], approve: boolean, note?: string) => {
    const arrived = respond(ids, approve, note);
    page.onAnswer?.(ids, approve, arrived);
    return await arrived;
  };
  // The page's callbacks are new functions on every render: the effects below call the latest ones.
  const latest = useRef({ ...page, approvals, answer });
  useEffect(() => {
    latest.current = { ...page, approvals, answer };
  });

  useEffect(() => {
    if (!busy) {
      return;
    }
    latest.current.onWorking?.(true);
    return () => {
      latest.current.onWorking?.(false);
    };
  }, [busy]);

  useEffect(() => {
    latest.current.onTranscript?.(transcript);
  }, [transcript]);

  // Told only when they change: the list is a new one on every render. Gone, the conversation waits on nothing.
  const waiting = approvals.map((item) => item.id).join(' ');
  useEffect(() => {
    if (!waiting) {
      return;
    }
    latest.current.onWaiting?.(
      latest.current.approvals,
      async (ids, approve) => await latest.current.answer(ids, approve)
    );
    return () => {
      latest.current.onWaiting?.([], async () => await Promise.resolve(false));
    };
  }, [waiting]);

  return answer;
}

type ThreadProps = Omit<
  ComponentProps<typeof ChatThread<ChatSentDocument>>,
  'composer' | 'onAsk' | 'summon'
> &
  Pick<AssistantChatProps, 'dictate' | 'request'> & {
    onAsk: (text: string, documents?: readonly ChatSentDocument[]) => void;
  };

/** The thread with what every chat of the product shares: its voice, its documents, its shortcuts and mentions. */
function Thread({ dictate = true, request, attach, onAsk, ...thread }: ThreadProps) {
  const { assistant, attach: takes, shortcuts, mentions, mentionHref, words } = useAssistant();
  const { documents } = assistant;
  // A chat that keeps its documents its own way says only what is its own: the words are the chat's.
  const own = attach && { ...words.attach, ...attach, labels: { ...words.attach.labels, ...attach.labels } };
  const client = useQueryClient();
  const { data: speaks = false } = useQuery(assistant.voice());
  const composer = useRef<ChatComposerHandle<ChatSentDocument>>(null);
  const summon = useRequest(request, composer, onAsk);
  const transcribe = async (audio: Blob) => await assistant.resources.transcribe(audio);
  return (
    <ChatThread<ChatSentDocument>
      {...thread}
      onAsk={onAsk}
      attach={own ?? (documents && takes ? attachOptions(documents, words.attach) : undefined)}
      readFile={documents && (async ({ id = '' }: ChatFile) => await client.query(documents.bytes(id)))}
      renderPages={documents?.pagesOf}
      transcribe={speaks && dictate ? transcribe : undefined}
      dictationLabels={words.dictation}
      approvalLabels={words.approval}
      shortcuts={shortcuts}
      mentions={mentions}
      mentionHref={mentionHref}
      composer={composer}
      summon={summon}
    />
  );
}

/** What was already asked by a page, so a chat that closes and opens again never asks it twice. */
const taken = new WeakSet<AssistantRequest>();

/** Takes each thing the page asks once; answers how many it took, which brings the chat to the front. */
function useRequest(
  request: AssistantRequest | null | undefined,
  composer: RefObject<ChatComposerHandle<ChatSentDocument> | null>,
  ask: (text: string) => void
) {
  const [count, setCount] = useState(0);
  const send = useRef(ask);
  useEffect(() => {
    send.current = ask;
  });
  useEffect(() => {
    if (!request || taken.has(request)) {
      return;
    }
    taken.add(request);
    setCount((before) => before + 1);
    if (request.text && request.send) {
      send.current(request.text);
    } else if (request.text) {
      composer.current?.write(request.text);
    }
  }, [request, composer]);
  return count;
}

/**
 * The conversation about something on the page (a board, a draft, a visit being recorded), remembered in this browser
 * under `key`, which names the person too. Opening `undefined` starts a new one; only its id is kept, never a word.
 *
 * @example
 * const [conversationId, open] = useRememberedConversation(`clinic.draft.${person}.${draftId}`);
 */
export function useRememberedConversation(key: string) {
  const read = () => ({ key, id: readHere('localStorage', key) ?? undefined });
  const [kept, keep] = useState(read);
  if (kept.key !== key) {
    keep(read());
  }
  const open = (id: string | undefined) => {
    keep({ key, id });
    keepHere('localStorage', key, id ?? null);
  };
  return [kept.key === key ? kept.id : undefined, open] as const;
}
