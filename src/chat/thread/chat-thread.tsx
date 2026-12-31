import {
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { createPortal } from 'react-dom';

import type { DictationLabels } from '../../audio/use-dictation';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { textLink } from '../../components/recipes';
import { useShortcut } from '../../hooks/use-shortcut';
import { ChatAnswer } from '../answer/chat-answer';
import type { ApprovalLabels, PendingApproval } from '../approval-card/approval-card';
import type { KeptDocument } from '../attachments/use-attachments';
import { ChatFace, ChatProvider, useChatSettings } from '../chat-context';
import { ChatComposer } from '../composer/chat-composer';
import type { ChatAttachOptions, ChatComposerHandle, ChatMentionOptions } from '../composer/chat-composer';
import { ChatFileViewer } from '../file-viewer/chat-file-viewer';
import type { ChatLabels } from '../labels';
import { ALL_ANSWERS, ChatSideContext } from '../layout/chat-side';
import { ChatQuestion } from '../question/chat-question';
import { StepsPanel, chatPanelGroups } from '../steps/steps-panel';
import type {
  ChatContext,
  ChatFile,
  ChatInteraction,
  ChatLive,
  ChatMention,
  ChatMessage,
  ChatShortcut,
  ChatSuggestion,
} from '../types';
import { ChatWelcome } from '../welcome/chat-welcome';
import { ChatClock, ChatSkeleton, ChatWorking, ChatWorkingFace, WritingDots } from '../working/chat-working';

/**
 * Where the thread sits, which decides its margins, where the welcome stands and how the side panel opens:
 *
 * - `page`: the assistant's own page. Wide, centered, the field floating; the panel opens beside it on a wide screen.
 * - `column`: a column beside other work. The panel opens beside it on a wide screen.
 * - `narrow`: a narrow column (beside a consultation being recorded, a docked drawer). The face heads each answer, the
 *   time stays in view, and the panel slides over the conversation.
 */
export type ChatPlace = 'page' | 'column' | 'narrow';

/** What the assistant says before the first question. */
export interface ChatWelcomeContent {
  title: string;
  text?: ReactNode;
  suggestions: readonly ChatSuggestion[];
  /** What the product says first, under the suggestions, such as what waits for the person. */
  more?: ReactNode;
}

/**
 * A whole conversation with an assistant: the questions and answers, the welcome before the first, the field, the
 * changes it waits on, and the side panel with each answer's sources and steps. Data in, callbacks out: the product
 * holds the conversation (`useEveChat` from `@arbol-ai/guadua/chat/eve`, or its own) and its router.
 *
 * A question just sent rises to the top of the view and its answer is written below it, as it is read; the view follows
 * the answer down only while the person is at the end, and a button takes them back to the latest. Esc closes the side
 * panel; ⌘/ (Ctrl / elsewhere) puts the cursor in the field from anywhere on the page.
 *
 * @example
 * <ChatProvider face={ArbiFace} renderLink={routerLink}>
 *   <ChatThread place="page" messages={chat.messages} busy={chat.status === 'busy'} onAsk={chat.ask} onStop={chat.stop} />
 * </ChatProvider>
 */
export function ChatThread<Document extends KeptDocument = KeptDocument>({
  messages,
  busy = false,
  loading = false,
  reconnecting = false,
  failed = false,
  connected = true,
  place,
  onAsk,
  onRetry,
  onStop,
  onEdit,
  onRegenerate,
  approvals,
  onApprovals,
  approvalLabels,
  interactions,
  onInteraction,
  trailing,
  welcome,
  attach,
  transcribe,
  dictationLabels,
  shortcuts,
  mentions,
  mentionHref,
  about,
  live,
  placeholder,
  draftKey,
  readFile,
  renderPages,
  summon,
  composer,
  onDraft,
  labels,
}: {
  /** The conversation, oldest first. */
  messages: readonly ChatMessage[];
  /** The assistant is writing an answer. Default false. */
  busy?: boolean;
  /** An earlier conversation still loading: its outline shows instead of the welcome. Default false. */
  loading?: boolean;
  /** The conversation lost its stream and is catching up. Default false. */
  reconnecting?: boolean;
  /** The last question got no answer. Default false. */
  failed?: boolean;
  /** The assistant is reachable. Default true. */
  connected?: boolean;
  /** Where the thread sits. Default `column`. */
  place?: ChatPlace;
  /** Asks a question, with the documents it carries. */
  onAsk: (text: string, documents: readonly Document[]) => void;
  /** Asks the failed question again. */
  onRetry?: (() => void) | undefined;
  /** Stops the answer being written. */
  onStop?: (() => void) | undefined;
  /** Sends a question again, changed: the conversation goes on from there. */
  onEdit?: ((messageId: string, text: string) => void) | undefined;
  /** Asks for the last answer again, in place. Default `onAsk` with its question. */
  onRegenerate?: ((question: string) => void) | undefined;
  /** The changes the assistant waits on (`describeApprovals`), docked above the field. */
  approvals?: readonly PendingApproval[];
  /** Answers them; what is written in the field goes with the answer, as a note. */
  onApprovals?: ((ids: string[], approve: boolean, note?: string) => Promise<boolean>) | undefined;
  /** The dock's words. */
  approvalLabels?: Partial<ApprovalLabels> | undefined;
  /** What else the assistant waits on: a service to sign in to, a question with options. */
  interactions?: readonly ChatInteraction[];
  /** Answers a question with options. */
  onInteraction?: ((id: string, optionId: string) => void) | undefined;
  /** What follows the last answer, such as a change already answered. */
  trailing?: ReactNode;
  /** What the assistant says before the first question. */
  welcome?: ChatWelcomeContent | undefined;
  /** The field takes documents. */
  attach?: ChatAttachOptions<Document> | undefined;
  /** The field takes a spoken question. */
  transcribe?: ((audio: Blob) => Promise<string>) | undefined;
  dictationLabels?: Partial<DictationLabels> | undefined;
  /** The person's «/» shortcuts. */
  shortcuts?: readonly ChatShortcut[] | undefined;
  /** `@` mentions of the product's records. */
  mentions?: ChatMentionOptions | undefined;
  /** Where a mentioned record opens. */
  mentionHref?: ((mention: { id: string; kind: string; label: string }) => string | undefined) | undefined;
  /** What the question is about, such as the record on screen, until the person takes it off. */
  about?: ChatContext | null | undefined;
  /** Live help beside something being recorded. */
  live?: ChatLive | null | undefined;
  /** What the empty field says. */
  placeholder?: string | undefined;
  /** Where this browser keeps a question half written, for this visit. */
  draftKey?: string | undefined;
  /** Reads a document's bytes, so the chat's documents open in place. Without it, they open by their `href`. */
  readFile?: ((file: ChatFile) => Promise<Blob>) | undefined;
  /** Draws a PDF's pages (`drawPages`). */
  renderPages?: ((data: Blob) => Promise<Blob[]>) | undefined;
  /**
   * Counts calls to the assistant from the page beside it, such as a section's button: each new one closes the side
   * panel, goes to the end and puts the cursor in the field.
   */
  summon?: number | undefined;
  /** The field's handle: write in it, attach a document, focus it. */
  composer?: Ref<ChatComposerHandle<Document>> | undefined;
  /** The person started writing a question. */
  onDraft?: (() => void) | undefined;
  /** The thread's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const settings = useChatSettings(labels);
  const words = settings.labels;
  const field = useRef<ChatComposerHandle<Document> | null>(null);
  // The product's handle reaches the field through the thread, which also keeps one for itself.
  useImperativeHandle(
    composer,
    () => ({
      focus: () => field.current?.focus(),
      write: (text) => field.current?.write(text),
      attach: (document) => field.current?.attach(document),
    }),
    []
  );
  const { scroller, content, end, lastQuestion, following, room, hold, onScroll, toLatest, toEnd } =
    useThreadView(messages);
  const { side, panelFor, setPanelFor } = useSidePanel();
  const panelOpen = panelFor !== null;
  const busySince = useBusySince(busy);
  useShortcut(
    'escape',
    () => {
      setPanelFor(null);
    },
    { when: () => panelOpen }
  );
  useShortcut('mod+/', (event) => {
    event.preventDefault();
    field.current?.focus();
  });
  const [viewing, setViewing] = useState<ChatFile | null>(null);
  const openFile = useMemo(() => (readFile ? setViewing : undefined), [readFile]);
  const layout = threadLayout(place);
  const ready = connected && !busy;

  const summoned = useRef(summon);
  useEffect(() => {
    if (summon === summoned.current) {
      return;
    }
    summoned.current = summon;
    setPanelFor(null);
    toEnd();
    field.current?.focus();
  }, [summon, setPanelFor, toEnd]);

  const { speech } = settings;
  useEffect(
    () => () => {
      speech?.stop();
    },
    [speech]
  );

  const { last, lastAnswer, lastUserIndex } = threadEnds(messages);
  const suggestion = nextQuestionOf(last, busy || failed);
  const awaiting = awaitsApproval(approvals, onApprovals);

  const send = (text: string, documents: readonly Document[] = []) => {
    hold();
    onAsk(text, documents);
  };

  const ask = (question: string) => {
    if (ready) {
      send(question);
    }
  };

  // The last answer is asked for again in place; an earlier one becomes a version of its question, as an edit does.
  const retryFor = (index: number) => {
    const question = messages.slice(0, index).findLast((entry) => entry.role === 'user');
    if (!ready || !question) {
      return undefined;
    }
    if (index === lastAnswer) {
      return () => {
        if (onRegenerate) {
          onRegenerate(question.text);
          return;
        }
        send(question.text);
      };
    }
    const { id } = question;
    if (!onEdit || !id) {
      return undefined;
    }
    return () => {
      onEdit(id, question.text);
    };
  };

  const hasWaiting = waitsOn(interactions, trailing);
  const waitingAll = (
    <Waiting interactions={interactions} onInteraction={onInteraction} trailing={trailing} />
  );

  const empty = messages.length === 0 && !busy && !failed && !loading;
  const panel = (
    <ThreadPanel
      groups={chatPanelGroups(messages, words.untitled)}
      panelFor={panelFor}
      open={panelOpen}
      narrow={layout.narrow}
      onClose={() => {
        setPanelFor(null);
      }}
      labels={words}
    />
  );

  return (
    <ChatProvider openFile={openFile}>
      <ChatClock value={busySince}>
        <div className="relative flex min-h-0 flex-1 overflow-x-clip">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="relative flex min-h-0 flex-1 flex-col">
              <div ref={scroller} onScroll={onScroll} className={layout.scroller}>
                <div className={bodyClass(layout, empty)}>
                  <ThreadWelcome
                    welcome={welcome}
                    empty={empty}
                    layout={layout}
                    onAsk={ask}
                    onWrite={() => field.current?.focus()}
                    ready={ready}
                  />
                  {loading && <ChatSkeleton />}
                  <div ref={content}>
                    <ol className={layout.list} aria-live="polite">
                      {messages.map((message, index) => (
                        <ThreadEntry
                          // Positions are stable as a conversation grows: keyed by them, a message that gets its id
                          // from the server, or a retry that replaces an answer, never mounts again or flashes.
                          // oxlint-disable-next-line react/no-array-index-key
                          key={index}
                          message={message}
                          index={index}
                          anchor={index === lastUserIndex ? lastQuestion : undefined}
                          writing={busy && index === messages.length - 1}
                          latest={index === lastAnswer}
                          awaiting={index === messages.length - 1 && awaiting}
                          waiting={index === lastAnswer && hasWaiting ? waitingAll : undefined}
                          narrow={layout.narrow}
                          mentions={mentions}
                          mentionHref={mentionHref}
                          ready={ready}
                          onEdit={onEdit}
                          onPanel={(id) => {
                            setPanelFor(panelFor === id ? null : id);
                          }}
                          onRetry={retryFor(index)}
                          onAsk={ask}
                        />
                      ))}
                      <ThreadStatus
                        working={busy && lastAnswer < 0}
                        failed={failed}
                        connected={connected}
                        onRetry={onRetry}
                        labels={words}
                      />
                    </ol>
                    <WaitingAlone shown={hasWaiting && lastAnswer < 0}>{waitingAll}</WaitingAlone>
                  </div>
                  <div ref={end} style={{ height: room }} aria-hidden="true" />
                </div>
              </div>
              <ToLatest
                shown={!following && messages.length > 0}
                busy={busy}
                onClick={toLatest}
                labels={words}
              />
            </div>
            <div className={layout.footer}>
              <div className={layout.measure}>
                <ChatComposer<Document>
                  handle={field}
                  onSend={send}
                  busy={busy}
                  connected={connected}
                  reconnecting={reconnecting}
                  onStop={onStop}
                  approvals={approvals}
                  onApprovals={onApprovals}
                  approvalLabels={approvalLabels}
                  attach={attach}
                  transcribe={transcribe}
                  dictationLabels={dictationLabels}
                  shortcuts={shortcuts}
                  mentions={mentions}
                  suggestion={suggestion}
                  placeholder={placeholder}
                  about={about}
                  live={layout.narrow ? live : undefined}
                  draftKey={draftKey}
                  frequent={welcome?.suggestions}
                  started={!empty}
                  floating={layout.page}
                  centered={layout.centered}
                  onDraft={onDraft}
                  labels={labels}
                />
              </div>
            </div>
          </div>
          <PanelPlace slot={side?.slot}>{panel}</PanelPlace>
        </div>
      </ChatClock>
      <ThreadFileViewer
        file={viewing}
        onClose={() => {
          setViewing(null);
        }}
        readFile={readFile}
        renderPages={renderPages}
        fromFile={attach?.fromFile}
        onAttach={(document) => field.current?.attach(document)}
      />
    </ChatProvider>
  );
}

/** A change waits for the person, and the product can take the answer. */
function awaitsApproval(
  approvals: readonly PendingApproval[] | undefined,
  onApprovals: ((ids: string[], approve: boolean, note?: string) => Promise<boolean>) | undefined
) {
  return approvals !== undefined && approvals.length > 0 && onApprovals !== undefined;
}

/** Something waits under the last answer: a sign-in, a question with options, or what the product adds. */
function waitsOn(interactions: readonly ChatInteraction[] | undefined, trailing: ReactNode) {
  return (interactions !== undefined && interactions.length > 0) || Boolean(trailing);
}

/** What waits before any answer was written, such as a sign-in asked before the first. */
function WaitingAlone({ shown, children }: { shown: boolean; children: ReactNode }) {
  if (!shown) {
    return null;
  }
  return <div className="mt-5 space-y-3">{children}</div>;
}

/** What the assistant waits on besides an approval, then what the product adds after the last answer. */
function Waiting({
  interactions,
  onInteraction,
  trailing,
}: {
  interactions: readonly ChatInteraction[] | undefined;
  onInteraction: ((id: string, optionId: string) => void) | undefined;
  trailing: ReactNode;
}) {
  return (
    <>
      {interactions !== undefined && interactions.length > 0 && (
        <ChatInteractions interactions={interactions} onAnswer={onInteraction} />
      )}
      {trailing}
    </>
  );
}

/** The side panel in the layout's slot when the thread sits in a `ChatLayout`, beside the thread otherwise. */
function PanelPlace({ slot, children }: { slot: HTMLElement | null | undefined; children: ReactElement }) {
  if (slot) {
    return createPortal(children, slot);
  }
  return children;
}

/** The side panel's state: the layout's when the thread sits in one, its own otherwise. */
function useSidePanel() {
  const side = useContext(ChatSideContext);
  const [own, setOwn] = useState<string | null>(null);
  if (side) {
    return { side, panelFor: side.panelFor, setPanelFor: side.setPanelFor };
  }
  return { side, panelFor: own, setPanelFor: setOwn };
}

/** The last message, the last answer's position (-1 while the last message is a question), and the last question's. */
function threadEnds(messages: readonly ChatMessage[]) {
  const last = messages.at(-1);
  const lastUserIndex = messages.findLastIndex((message) => message.role === 'user');
  if (last?.role !== 'assistant') {
    return { last, lastAnswer: -1, lastUserIndex };
  }
  return { last, lastAnswer: messages.length - 1, lastUserIndex };
}

/** The thread's measure, standing the welcome in the middle of an empty page or column. */
function bodyClass(layout: ReturnType<typeof threadLayout>, empty: boolean) {
  if (empty && layout.centered) {
    return `${layout.measure} flex min-h-full flex-col justify-center`;
  }
  return layout.measure;
}

/** What the assistant says before the first question, when the product gives it something to say. */
function ThreadWelcome({
  welcome,
  empty,
  layout,
  onAsk,
  onWrite,
  ready,
}: {
  welcome: ChatWelcomeContent | undefined;
  /** Nothing was asked yet: only then does the welcome show. */
  empty: boolean;
  layout: ReturnType<typeof threadLayout>;
  onAsk: (question: string) => void;
  onWrite: () => void;
  ready: boolean;
}) {
  if (!welcome || !empty) {
    return null;
  }
  return (
    <ChatWelcome
      title={welcome.title}
      text={welcome.text}
      suggestions={welcome.suggestions}
      more={welcome.more}
      page={layout.page}
      centered={layout.centered}
      onAsk={onAsk}
      onWrite={onWrite}
      ready={ready}
    />
  );
}

/** The conversation's documents, opened in place when the product can read them. */
function ThreadFileViewer<Document extends KeptDocument>({
  file,
  onClose,
  readFile,
  renderPages,
  fromFile,
  onAttach,
}: {
  file: ChatFile | null;
  onClose: () => void;
  readFile: ((file: ChatFile) => Promise<Blob>) | undefined;
  renderPages: ((data: Blob) => Promise<Blob[]>) | undefined;
  fromFile: ChatAttachOptions<Document>['fromFile'];
  onAttach: (document: Document & { name: string; mediaType: string }) => void;
}) {
  if (!readFile) {
    return null;
  }
  const askAbout = (chosen: ChatFile) => {
    const document = fromFile?.(chosen);
    if (document) {
      onAttach(document);
    }
  };
  return (
    <ChatFileViewer
      file={file}
      onClose={onClose}
      readFile={readFile}
      renderPages={renderPages}
      onAskAbout={fromFile ? askAbout : undefined}
    />
  );
}

/** The question the assistant expects next, waiting in the empty field: the first of its answer's follow-ups. */
function nextQuestionOf(last: ChatMessage | undefined, held: boolean) {
  if (held || last?.role !== 'assistant') {
    return undefined;
  }
  return last.turn?.followUps?.[0];
}

/** The thread's margins and measure for where it sits. */
function threadLayout(place: ChatPlace = 'column') {
  const page = place === 'page';
  const narrow = place === 'narrow';
  let gutter = 'px-9';
  if (page) {
    gutter = 'px-4 sm:px-6 lg:px-10';
  }
  if (narrow) {
    gutter = 'px-4 sm:px-6';
  }
  const fade = narrow ? '[mask-image:linear-gradient(to_bottom,#000_calc(100%-20px),transparent)]' : '';
  let list = 'flex flex-col gap-5 sm:gap-6';
  if (page) {
    list = `${list} pt-6 sm:pt-10`;
  }
  if (narrow) {
    list = `${list} pt-5`;
  }
  const roomy = page || narrow;
  return {
    page,
    narrow,
    centered: roomy,
    measure: page ? 'mx-auto w-full max-w-[760px] xl:max-w-[860px] 2xl:max-w-[940px]' : '',
    scroller: `min-h-0 flex-1 overflow-y-auto pb-10 ${gutter} ${fade}`,
    list,
    footer: roomy
      ? `shrink-0 pb-[max(10px,env(safe-area-inset-bottom))] sm:pb-3 ${gutter}`
      : 'shrink-0 px-6 pb-6',
  };
}

/** When the assistant started on the answer it is writing, for the clock its working line shows. */
function useBusySince(busy: boolean) {
  const [since, setSince] = useState<number | null>(null);
  useEffect(() => {
    setSince(busy ? Date.now() : null);
  }, [busy]);
  return since;
}

/**
 * How the conversation moves: a question just sent rises to the top of the view and the room under it shrinks as the
 * answer grows; the view follows the answer down only while the person is at the end.
 */
function useThreadView(messages: readonly ChatMessage[]) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef<HTMLLIElement>(null);
  const anchored = useRef(false);
  const [following, setFollowing] = useState(true);
  const [room, setRoom] = useState(0);
  const [holding, setHolding] = useState(false);
  const noMessages = messages.length === 0;
  if (noMessages && (holding || room !== 0)) {
    setHolding(false);
    setRoom(0);
  }
  // Measured after layout, whenever the conversation or the view changes size: never on a timer.
  useLayoutEffect(() => {
    const box = scroller.current;
    const written = content.current;
    if (!holding || !box || !written) {
      return;
    }
    const measure = () => {
      const question = lastQuestion.current;
      if (!question) {
        return;
      }
      const used = written.getBoundingClientRect().bottom - question.getBoundingClientRect().top;
      const padding = Number(getComputedStyle(box).paddingBottom.replace('px', '')) || 0;
      setRoom(Math.max(0, Math.round(box.clientHeight - used - padding)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(written);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [holding]);
  /** Whether the end is in view, measured to the last message and not to the room held under a new question. */
  const look = () => {
    const box = scroller.current;
    if (box) {
      setFollowing(box.scrollHeight - room - box.scrollTop - box.clientHeight < 80);
    }
  };
  // After every render: a question just sent is brought to the top once; otherwise the end stays in view while
  // the person follows it.
  useEffect(() => {
    if (anchored.current) {
      anchored.current = false;
      lastQuestion.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      // The first question is at the top already: nothing scrolls, so nothing else would say its answer is in view.
      look();
      return;
    }
    if (following && room === 0) {
      end.current?.scrollIntoView({ block: 'end' });
    }
  });

  const toEnd = useCallback(() => {
    setFollowing(true);
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, []);

  return {
    scroller,
    content,
    end,
    lastQuestion,
    following,
    room,
    /** Holds room under a question about to be sent, so it rises to the top. */
    hold: () => {
      const height = scroller.current?.clientHeight ?? 0;
      setRoom(Math.max(0, height - 200));
      setHolding(true);
      anchored.current = true;
      setFollowing(false);
    },
    onScroll: look,
    toLatest: () => {
      setFollowing(true);
      const box = scroller.current;
      box?.scrollTo({
        top: Math.max(0, box.scrollHeight - room - box.clientHeight + 40),
        behavior: 'smooth',
      });
    },
    toEnd,
  };
}

/** One message of the thread: a question, or an answer with what it waits on. */
function ThreadEntry({
  message,
  index,
  anchor,
  writing,
  latest,
  awaiting,
  waiting,
  narrow,
  mentions,
  mentionHref,
  ready,
  onEdit,
  onPanel,
  onRetry,
  onAsk,
}: {
  message: ChatMessage;
  index: number;
  anchor: Ref<HTMLLIElement> | undefined;
  writing: boolean;
  latest: boolean;
  awaiting: boolean;
  waiting: ReactNode;
  narrow: boolean;
  mentions: ChatMentionOptions | undefined;
  mentionHref: ((mention: ChatMention) => string | undefined) | undefined;
  /** The assistant can take a question now: an edit and a follow-up wait otherwise. */
  ready: boolean;
  onEdit: ((messageId: string, text: string) => void) | undefined;
  onPanel: (id: string) => void;
  onRetry: (() => void) | undefined;
  onAsk: (question: string) => void;
}) {
  const { id } = message;
  const editable = ready && onEdit !== undefined && id !== undefined;
  if (message.role === 'user') {
    return (
      <li ref={anchor} className={`motion-safe:animate-field-note ${index > 0 ? 'mt-2' : ''}`}>
        <ChatQuestion
          text={message.text}
          files={message.files}
          at={message.at}
          branch={message.branch}
          narrow={narrow}
          mentionScheme={mentions?.scheme}
          mentionHref={mentionHref}
          onEdit={
            editable
              ? (text) => {
                  onEdit(id, text);
                }
              : undefined
          }
        />
      </li>
    );
  }
  return (
    <li className="motion-safe:animate-field-note" aria-live={writing ? 'off' : undefined}>
      <ChatAnswer
        message={message}
        voiceKey={String(index)}
        latest={latest}
        busy={writing}
        awaiting={awaiting}
        waiting={waiting}
        narrow={narrow}
        onPanel={onPanel}
        onRetry={onRetry}
        onAsk={ready ? onAsk : undefined}
      />
    </li>
  );
}

/** The end of the thread while there is no answer to show: the assistant at work, or why it did not answer. */
function ThreadStatus({
  working,
  failed,
  connected,
  onRetry,
  labels: words,
}: {
  working: boolean;
  failed: boolean;
  connected: boolean;
  onRetry: (() => void) | undefined;
  labels: ChatLabels;
}) {
  return (
    <>
      {working && (
        <li className="text-muted flex items-center gap-3 text-[14px]">
          <ChatWorkingFace />
          <ChatWorking />
        </li>
      )}
      {failed && (
        <li className="flex gap-3" role="alert">
          <ChatFace className="mt-0.5 size-7" />
          <p className="text-ink-2 text-[14px]">
            {words.unavailable}{' '}
            {onRetry && (
              <Button className={textLink} disabled={!connected} onClick={onRetry}>
                {words.retry}
              </Button>
            )}
          </p>
        </li>
      )}
    </>
  );
}

/** Back to the latest, while the person reads higher up; three dots while the assistant still writes below. */
function ToLatest({
  shown,
  busy,
  onClick,
  labels: words,
}: {
  shown: boolean;
  busy: boolean;
  onClick: () => void;
  labels: ChatLabels;
}) {
  if (!shown) {
    return null;
  }
  return (
    <Button
      aria-label={words.toLatest}
      onClick={onClick}
      className={`shadow-lift text-ink-2 hover:text-ink motion-safe:animate-field-note absolute bottom-3 left-1/2 grid h-9 -translate-x-1/2 place-items-center rounded-full bg-white ring-1 ring-[var(--color-hairline)] transition-colors ${
        busy ? 'w-12' : 'w-9'
      }`}
    >
      {busy ? <WritingDots /> : <Icon name="arrow-down" size={18} />}
    </Button>
  );
}

/** The side panel with each answer's sources and steps: beside the thread on a wide screen, over it when narrow. */
function ThreadPanel({
  groups,
  panelFor,
  open,
  narrow,
  onClose,
  labels: words,
}: {
  groups: ReturnType<typeof chatPanelGroups>;
  /** The answer the panel is open for, `ALL_ANSWERS` for every one, or null while closed. */
  panelFor: string | null;
  open: boolean;
  narrow: boolean;
  onClose: () => void;
  labels: ChatLabels;
}) {
  // The hairline at its left edge is drawn only beside the conversation: over it (a phone, a narrow column) the panel
  // covers the whole column and a line there would stand against nothing.
  let place = `max-lg:absolute max-lg:inset-0 max-lg:z-30 max-lg:transition-transform lg:shadow-[inset_1px_0_0_var(--color-hairline)] lg:transition-[width] ${
    open ? 'lg:w-[380px]' : 'max-lg:translate-x-full lg:w-0'
  }`;
  if (narrow) {
    place = `absolute inset-0 z-30 transition-[translate,opacity] ${open ? '' : 'pointer-events-none translate-x-6 opacity-0'}`;
  }
  return (
    <aside
      aria-label={words.panelTitle}
      inert={!open}
      className={`ease-brand shrink-0 overflow-hidden bg-white duration-400 motion-reduce:transition-none ${place}`}
    >
      <div className={`h-full w-full ${narrow ? '' : 'lg:w-[380px]'}`}>
        <StepsPanel
          groups={groups}
          focus={panelFor === ALL_ANSWERS ? null : panelFor}
          onClose={onClose}
          over={narrow}
          compact={open}
        />
      </div>
    </aside>
  );
}

/**
 * What the assistant waits on besides an approval, under its answer: a service to sign in to (a link that opens it),
 * or a question with options (a button each). Words of the person's own answer it too, written in the field.
 */
export function ChatInteractions({
  interactions,
  onAnswer,
  labels,
}: {
  interactions: readonly ChatInteraction[];
  /** Answers a question with options. */
  onAnswer?: ((id: string, optionId: string) => void) | undefined;
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  return (
    <ul className="space-y-3">
      {interactions.map((item) => (
        <li
          key={item.id}
          className="shadow-control motion-safe:animate-field-note rounded-2xl bg-white p-4 text-[14px]"
        >
          <p className="text-ink font-medium">
            {item.kind === 'sign-in'
              ? words.signInTitle(item.service ?? '')
              : (item.title ?? words.requestTitle)}
          </p>
          {item.kind === 'sign-in' && item.url?.startsWith('https://') && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-ink hover:bg-hover-ink mt-3 inline-flex h-9 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-white transition-colors"
            >
              {words.signInAction}
              <Icon name="external-link" />
            </a>
          )}
          {item.options && item.options.length > 0 && onAnswer && (
            <div className="mt-3 flex flex-wrap gap-2">
              {item.options.map((option) => (
                <Button
                  key={option.id}
                  onClick={() => {
                    onAnswer(item.id, option.id);
                  }}
                  className="shadow-control text-ink-2 hover:text-ink hover:bg-paper min-h-8 rounded-2xl bg-white px-3 py-1 text-start text-[13px] transition-colors"
                >
                  {option.label}
                  {option.description && <span className="text-muted block">{option.description}</span>}
                </Button>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
