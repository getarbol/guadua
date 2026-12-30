import { useSelector } from '@tanstack/react-form';
import { Fragment, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement, ReactNode, Ref } from 'react';

import { useDictation } from '../../audio/use-dictation';
import type { DictationLabels } from '../../audio/use-dictation';
import { Button } from '../../components/button/button';
import { FileDropzone, FilePicker, FilePickerTrigger } from '../../components/file-picker/file-picker';
import { Icon } from '../../components/icon/icon';
import { NO_AUTOFILL } from '../../components/no-autofill';
import { SkeletonRows } from '../../components/skeleton/skeleton';
import { InlineTextArea } from '../../components/text-area/text-area';
import { Orbit } from '../../components/working-indicator/working-indicator';
import { useAppForm } from '../../form/form';
import { useOnline } from '../../hooks/use-online';
import { ApprovalDock } from '../approval-card/approval-card';
import type { ApprovalLabels, PendingApproval } from '../approval-card/approval-card';
import { AttachmentCards, DocumentThumb } from '../attachments/attachment-cards';
import type { DocumentThumbLabels } from '../attachments/attachment-cards';
import { useAttachments } from '../attachments/use-attachments';
import type { Attachment, AttachmentRefusals, KeptDocument } from '../attachments/use-attachments';
import { useChatSettings } from '../chat-context';
import type { ChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import { ChatLiveBar } from '../live-bar/chat-live-bar';
import { MENTION_SCHEME, mentionAt, serializeMentions } from '../mentions/mentions';
import { QUESTION_LIMIT } from '../question/chat-question';
import type { ChatContext, ChatFile, ChatLive, ChatMention, ChatShortcut, ChatSuggestion } from '../types';
import { keepDraft, readDraft } from './draft';

/** What a product can do to the field from outside it: a section's button that asks the assistant, a document to ask about. */
export interface ChatComposerHandle<Document extends KeptDocument = KeptDocument> {
  /** Puts the cursor in the field. */
  focus: () => void;
  /** Writes in the field, replacing what is there, for the person to read before sending. */
  write: (text: string) => void;
  /** Adds a document already kept to the next question. */
  attach: (document: Document & { name: string; mediaType: string }) => void;
}

/** How the field keeps the documents a question carries. */
export interface ChatAttachOptions<Document extends KeptDocument = KeptDocument> {
  /** Keeps one file; resolves what was kept, or null (or rejects) when it could not be. */
  upload: (file: File) => Promise<Document | null>;
  /** The media types taken. Default PDFs and photographs. */
  accept?: readonly string[] | undefined;
  /** The most documents one question carries. Default 5. */
  max?: number | undefined;
  /** The largest file taken, in bytes. Default 10 MB. */
  maxBytes?: number | undefined;
  /** The refusals' words. */
  labels?: Partial<AttachmentRefusals> | undefined;
  /** The thumbnails' words. */
  thumbLabels?: Partial<DocumentThumbLabels> | undefined;
  /**
   * A document of the conversation as the field keeps it, so a file open in the viewer can be asked about. Without it,
   * the viewer offers no question about the file.
   */
  fromFile?: ((file: ChatFile) => (Document & { name: string; mediaType: string }) | undefined) | undefined;
}

/** Mentions: `@` and a name in the field offers the records it names; the question carries a link to each. */
export interface ChatMentionOptions {
  /** The records a query names, best first; the product filters what it already holds. */
  find: (query: string) => readonly ChatMention[];
  /**
   * What is being looked for, each time it changes, for a product that asks its server and then answers `find`; null
   * when nothing is. It must keep its identity from one render to the next.
   */
  onQuery?: ((query: string | null) => void) | undefined;
  /** The records are on their way: the menu waits, instead of saying there are none. Default false. */
  loading?: boolean | undefined;
  /** What each kind is called, as a heading over its records, for a product that offers several. */
  kinds?: Readonly<Record<string, string>> | undefined;
  /** The scheme of the links written into the question. Default `record`. */
  scheme?: string | undefined;
}

/** A short yes, as a person answers a question in chat: it approves what the assistant waits on. */
export const YES =
  /^(?:s[ií]|si+|dale|ok(?:ay)?|listo|va|vale|claro|perfecto|de una|hazlo|h[aá]gale|adelante|apruebo|aprobad[oa]|autorizo|autorizad[oa]|confirmo|confirmad[oa]|correcto|yes|go)(?:[\s,.!]+(?:s[ií]|dale|hazlo|adelante|gracias|por favor|porfa))*[\s.!]*$/iu;
/** A short no: it declines. Anything longer is a note that goes with the answer. */
export const NO =
  /^(?:no|nop|nel|mejor no|rechazo|rechazad[oa]|cancela(?:r|lo)?|para|detente|no lo hagas|no gracias)[\s.!]*$/iu;

const NO_APPROVALS: readonly PendingApproval[] = [];
/** The field of a product that keeps no documents: nothing can be picked, so nothing is kept. */
const NEVER_KEPT = async (): Promise<null> => await Promise.resolve(null);
/** The field of a product that writes down no speech: the microphone is not offered, so this never runs. */
const NEVER_HEARD = async (): Promise<string> => await Promise.reject(new Error('unsupported'));

/** The shortcuts a question that starts with «/» asks for, while it is still one word. */
export function shortcutsFor(
  question: string,
  shortcuts: readonly ChatShortcut[] | undefined
): readonly ChatShortcut[] | null {
  if (!shortcuts || !question.startsWith('/') || /\s/u.test(question)) {
    return null;
  }
  const word = question.toLocaleLowerCase('es');
  return shortcuts.filter((shortcut) => shortcut.key.startsWith(word));
}

/** Seconds spoken, as a clock: 0:07, 1:42. */
function clockOf(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * Where the person asks the assistant: one field that grows with what is written, sends with Enter (Shift and Enter
 * starts a line) and stops a running answer from the same button. Around it, only what the product turns on:
 *
 * - documents picked with +, dropped on the field or pasted, kept as they arrive (`attach`);
 * - a spoken question, written down before it is sent (`transcribe`);
 * - «/» shortcuts (`shortcuts`) and `@` mentions of the product's records (`mentions`);
 * - the question the assistant expects next, waiting in the empty field for Tab (`suggestion`);
 * - the changes the assistant waits on, docked above it, where a «sí» or «no» written in the field answers them
 *   (`approvals`);
 * - live help beside something being recorded (`live`).
 *
 * @example
 * <ChatComposer onSend={(text, documents) => ask(text, documents)} busy={busy} onStop={stop} suggestion={next} />
 */
export function ChatComposer<Document extends KeptDocument = KeptDocument>({
  onSend,
  busy = false,
  connected = true,
  reconnecting = false,
  onStop,
  approvals = NO_APPROVALS,
  onApprovals,
  approvalLabels,
  attach,
  transcribe,
  dictationLabels,
  shortcuts,
  mentions,
  suggestion,
  placeholder,
  about,
  live,
  frequent,
  started = true,
  floating = false,
  centered = false,
  draftKey,
  onDraft,
  handle,
  labels,
}: {
  /** Sends a question, with the documents it carries, its mentions written in as links. */
  onSend: (text: string, documents: readonly Document[]) => void;
  /** The assistant is writing an answer: the field waits, and the button stops it. Default false. */
  busy?: boolean;
  /** The assistant is reachable. Default true. */
  connected?: boolean;
  /** The conversation lost its stream and is catching up. Default false. */
  reconnecting?: boolean;
  /** Stops the answer being written; without it, a running answer shows no stop button. */
  onStop?: (() => void) | undefined;
  /** The changes the assistant waits on, docked above the field. */
  approvals?: readonly PendingApproval[];
  /** Answers them, with what is written in the field as a note; resolves whether the answer reached the assistant. */
  onApprovals?: ((ids: string[], approve: boolean, note?: string) => Promise<boolean>) | undefined;
  /** The dock's words. */
  approvalLabels?: Partial<ApprovalLabels> | undefined;
  /** The field takes documents. */
  attach?: ChatAttachOptions<Document> | undefined;
  /** The field takes a spoken question: writes what was said. */
  transcribe?: ((audio: Blob) => Promise<string>) | undefined;
  /** Dictation's refusals. */
  dictationLabels?: Partial<DictationLabels> | undefined;
  /** The person's «/» shortcuts. */
  shortcuts?: readonly ChatShortcut[] | undefined;
  /** `@` mentions of the product's records. */
  mentions?: ChatMentionOptions | undefined;
  /** The question the assistant expects next: it waits in the empty field, and Tab takes it. */
  suggestion?: string | undefined;
  /** What the empty field says. Default `labels.placeholder`. */
  placeholder?: string | undefined;
  /** What the question is about, such as the record on screen, until the person takes it off. */
  about?: ChatContext | null | undefined;
  /** Live help beside something being recorded, right above the field. */
  live?: ChatLive | null | undefined;
  /** The frequent questions live help offers while it has heard nothing. */
  frequent?: readonly ChatSuggestion[] | undefined;
  /** The conversation began (live help leaves the frequent questions to the welcome before). Default true. */
  started?: boolean;
  /** The field floats over the page, with its own lift, as on the assistant's page. Default false. */
  floating?: boolean;
  /** The reminder under the field is centered. Default false. */
  centered?: boolean;
  /** Where this browser keeps a question half written, for this visit. Without it, a reload forgets it. */
  draftKey?: string | undefined;
  /** The person started writing, so what a question needs can be prepared before it is sent. */
  onDraft?: (() => void) | undefined;
  /** What the product can do to the field from outside it. */
  handle?: Ref<ChatComposerHandle<Document>> | undefined;
  /** The field's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const { labels: words, renderFile } = useChatSettings(labels);
  const fieldId = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const online = useOnline();
  const files = useAttachments<Document>(attach ?? { upload: NEVER_KEPT });
  const thumbLabels = attach?.thumbLabels;
  const [draft] = useState(() => readDraft(draftKey));
  const [chosen, setChosen] = useState<readonly ChatMention[]>(draft.mentions);
  const [caret, setCaret] = useState(0);
  const [menuIndex, setMenuIndex] = useState(0);
  const ready = connected && !busy;
  const waitingIds = approvals.map((item) => item.id);
  const awaiting = waitingIds.length > 0 && Boolean(onApprovals);

  const form = useAppForm({
    defaultValues: { question: draft.text },
    onSubmit: ({ value }) => {
      submit(value.question);
    },
  });
  /** Not `reset`, which would bring a kept draft back. */
  const empty = () => {
    form.setFieldValue('question', '');
  };
  useWatched(
    useSelector(form.store, (state) => state.values.question),
    { caret, chosen, draftKey, mentions }
  );

  const voice = useDictation({
    transcribe: transcribe ?? NEVER_HEARD,
    onText: (text) => {
      const written = form.getFieldValue('question').trim();
      form.setFieldValue('question', written ? `${written} ${text}` : text);
      input.current?.focus();
    },
    labels: dictationLabels,
  });

  useImperativeHandle(
    handle,
    () => ({
      focus: () => input.current?.focus({ preventScroll: true }),
      write: (text) => {
        form.setFieldValue('question', text);
        input.current?.focus();
      },
      attach: (document) => {
        files.attachKept(document);
        input.current?.focus();
      },
    }),
    [form, files]
  );

  async function answerApprovals(ids: string[], approve: boolean): Promise<boolean> {
    const note = form.getFieldValue('question').trim();
    if (note) {
      empty();
    }
    return await (onApprovals?.(ids, approve, note || undefined) ?? Promise.resolve(false));
  }

  function submit(question: string) {
    const text = question.trim();
    const { documents } = files;
    // While a change waits, a reply in the field answers it: «dale» approves, «no» declines, and anything else
    // declines with those words, so the assistant reads them and tries again.
    if (awaiting && text && documents.length === 0) {
      empty();
      if (YES.test(text)) {
        void onApprovals?.(waitingIds, true);
        return;
      }
      if (NO.test(text)) {
        void onApprovals?.(waitingIds, false);
        return;
      }
      void onApprovals?.(waitingIds, false, text);
      return;
    }
    if (!ready || files.uploading || (!text && documents.length === 0)) {
      return;
    }
    const sent = mentions ? serializeMentions(text, chosen, mentions.scheme ?? MENTION_SCHEME) : text;
    empty();
    files.clear();
    setChosen([]);
    onSend(sent, documents);
  }

  const takeShortcut = (shortcut: ChatShortcut) => {
    form.setFieldValue('question', shortcut.text);
    setMenuIndex(0);
    input.current?.focus();
  };

  const mentionQuery = (text: string) => (mentions ? lookedFor(text, caret, chosen) : null);

  const takeMention = (mention: ChatMention) => {
    const text = form.getFieldValue('question');
    const found = mentionAt(text, caret);
    if (!found) {
      return;
    }
    const token = `@${mention.label} `;
    const next = `${text.slice(0, found.start)}${token}${text.slice(caret)}`;
    form.setFieldValue('question', next);
    setChosen((current) => [...current.filter((item) => item.label !== mention.label), mention]);
    setMenuIndex(0);
    const position = found.start + token.length;
    setCaret(position);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(position, position);
    });
  };

  // The menu over the field, if any: shortcuts for «/», records for «@».
  function menuOf(text: string) {
    const offered = shortcutsFor(text, shortcuts);
    if (offered) {
      return { kind: 'shortcut' as const, items: offered };
    }
    const found = mentionQuery(text);
    if (found && mentions) {
      return { kind: 'mention' as const, items: mentions.find(found.query) };
    }
    return null;
  }

  type FieldMenuState = NonNullable<ReturnType<typeof menuOf>>;
  const pick = (menu: FieldMenuState, index: number) => {
    if (menu.kind === 'shortcut') {
      const shortcut = menu.items[index];
      if (shortcut) {
        takeShortcut(shortcut);
      }
      return;
    }
    const mention = menu.items[index];
    if (mention) {
      takeMention(mention);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const menu = menuOf(event.currentTarget.value);
    if (menu && menu.items.length > 0) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        setMenuIndex((index) => (index + step + menu.items.length) % menu.items.length);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        pick(menu, Math.min(menuIndex, menu.items.length - 1));
        return;
      }
    }
    const takesSuggestion = event.key === 'Tab' || event.key === 'ArrowRight';
    if (takesSuggestion && !event.shiftKey && suggestion && event.currentTarget.value === '') {
      event.preventDefault();
      form.setFieldValue('question', suggestion);
      return;
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void form.handleSubmit();
    }
  };

  const readCaret = () => {
    setCaret(input.current?.selectionStart ?? 0);
  };

  const refusal = files.refusal ?? voice.refusal;
  const hint = hintOf(awaiting, suggestion, placeholder, words);
  return (
    <form.AppForm>
      <form.Form>
        <ConnectionLine offline={!online} reconnecting={reconnecting} labels={words} />
        <ApprovalDock approvals={approvals} onAnswer={answerApprovals} labels={approvalLabels} />
        {approvals.length === 0 && (
          <LiveHelp live={live} frequent={frequent} started={started} ready={ready} onAsk={submit} />
        )}
        <div className={liftClass(floating)}>
          <FilePicker layout="bare" accept={files.accept} disabled={!attach} onFiles={files.add}>
            <FileDropzone className={frameClass(floating)}>
              <form.Subscribe selector={(state) => state.values.question}>
                {(text) => {
                  const menu = menuOf(text);
                  if (!menu) {
                    return null;
                  }
                  return (
                    <FieldMenu
                      title={menu.kind === 'shortcut' ? words.shortcuts : words.mentions}
                      empty={menu.kind === 'shortcut' ? words.noShortcut : words.noMention}
                      loading={menu.kind === 'mention' && mentions?.loading === true}
                      selected={Math.min(menuIndex, Math.max(menu.items.length - 1, 0))}
                      items={menuRows(menu, mentions?.kinds)}
                      onPick={(index) => {
                        pick(menu, index);
                      }}
                    />
                  );
                }}
              </form.Subscribe>
              <ContextChip context={about ?? live?.context} labels={words} />
              <AttachmentCards
                attachments={files.attachments}
                onRemove={files.remove}
                labels={thumbLabels}
                renderThumb={(item, remove) => thumbOf(item, remove, renderFile, thumbLabels)}
              />
              <div className="flex items-end gap-1.5">
                {attach && (
                  <FilePickerTrigger
                    render={
                      <button
                        type="button"
                        aria-label={words.attach}
                        className="text-ink-2 hover:bg-ghost hover:text-ink -ml-2 grid size-9 shrink-0 place-items-center rounded-full transition-colors"
                      >
                        <Icon name="plus" size={18} />
                      </button>
                    }
                  />
                )}
                <label htmlFor={fieldId} className="sr-only">
                  {words.question}
                </label>
                <form.Field name="question">
                  {(field) => (
                    <InlineTextArea
                      {...NO_AUTOFILL}
                      id={fieldId}
                      ref={input}
                      rows={1}
                      value={field.state.value}
                      maxLength={QUESTION_LIMIT}
                      onValueChange={(value) => {
                        field.handleChange(value);
                        readCaret();
                        if (value.trim()) {
                          onDraft?.();
                        }
                      }}
                      onKeyUp={readCaret}
                      onPointerUp={readCaret}
                      onBlur={field.handleBlur}
                      onKeyDown={onKeyDown}
                      placeholder={hint}
                      className={fieldClass(floating)}
                    />
                  )}
                </form.Field>
                <form.Subscribe selector={(state) => state.values.question === ''}>
                  {(blank) => (
                    <SuggestionTab
                      shown={blank && Boolean(suggestion)}
                      onTake={() => {
                        form.setFieldValue('question', suggestion ?? '');
                        input.current?.focus();
                      }}
                      labels={words}
                    />
                  )}
                </form.Subscribe>
                <DictationControl offered={Boolean(transcribe) && !busy} voice={voice} labels={words} />
                <form.Subscribe selector={(state) => state.values.question.trim() !== ''}>
                  {(written) => (
                    <SendControl
                      stopping={busy && Boolean(onStop) && !awaiting}
                      onStop={onStop}
                      blocked={
                        awaiting
                          ? !written
                          : (!written && files.documents.length === 0) || !ready || files.uploading
                      }
                      labels={words}
                    />
                  )}
                </form.Subscribe>
              </div>
            </FileDropzone>
          </FilePicker>
        </div>
        <ComposerNotes
          refusal={refusal}
          connected={connected}
          floating={floating}
          centered={centered}
          labels={words}
        />
      </form.Form>
    </form.AppForm>
  );
}

/** The `@` being written at the caret, until it is one of the records picked: what follows one is words again. */
function lookedFor(text: string, caret: number, chosen: readonly ChatMention[]) {
  const found = mentionAt(text, caret);
  return found && chosen.some(({ label }) => `${found.query} `.startsWith(`${label} `)) ? null : found;
}

/** What follows the question as it is written: this browser keeps it, and the product hears what its `@` looks for. */
function useWatched(
  question: string,
  {
    caret,
    chosen,
    draftKey,
    mentions,
  }: {
    caret: number;
    chosen: readonly ChatMention[];
    draftKey: string | undefined;
    mentions: ChatMentionOptions | undefined;
  }
) {
  useEffect(() => {
    keepDraft(draftKey, { text: question, mentions: chosen });
  }, [draftKey, question, chosen]);
  const looked = mentions ? (lookedFor(question, caret, chosen)?.query ?? null) : null;
  const onQuery = mentions?.onQuery;
  useEffect(() => {
    onQuery?.(looked);
  }, [onQuery, looked]);
}

/** The words waiting in the empty field: what to add to an answer, the expected question, or the product's own. */
function hintOf(
  awaiting: boolean,
  suggestion: string | undefined,
  placeholder: string | undefined,
  words: ChatLabels
) {
  if (awaiting) {
    return words.approvalNote;
  }
  return suggestion ?? placeholder ?? words.placeholder;
}

/** The lift under a field that floats over the page. */
function liftClass(floating: boolean) {
  return floating ? 'shadow-lift rounded-[24px]' : '';
}

/** The field's frame, roomier where it floats on a wide screen. */
function frameClass(floating: boolean) {
  const frame =
    'shadow-control relative flex flex-col bg-white transition-shadow focus-within:shadow-[inset_0_0_0_1px_var(--color-muted)] data-dragging:shadow-[inset_0_0_0_2px_var(--color-ink)]';
  if (floating) {
    return `${frame} rounded-[22px] py-1 pr-1 pl-3.5 sm:rounded-[24px] sm:py-1.5 sm:pr-1.5 sm:pl-4`;
  }
  return `${frame} rounded-[22px] py-1.5 pr-1.5 pl-4`;
}

/**
 * The text of the question, a step larger where the field floats on the assistant's page. One line is 36 px, the
 * buttons' height (7 + 22 + 7), so the buttons, held at the bottom as the text grows, stand centred on a single line.
 */
function fieldClass(floating: boolean) {
  const size = floating ? 'text-[15px]' : 'text-[14px]';
  return `text-ink placeholder:text-faint [field-sizing:content] max-h-40 min-h-9 flex-1 resize-none bg-transparent py-[7px] leading-[22px] outline-none ${size}`;
}

/** Live help beside something being recorded, when the product turns it on. */
function LiveHelp({
  live,
  frequent,
  started,
  ready,
  onAsk,
}: {
  live: ChatLive | null | undefined;
  frequent: readonly ChatSuggestion[] | undefined;
  started: boolean;
  ready: boolean;
  onAsk: (question: string) => void;
}) {
  if (!live) {
    return null;
  }
  return <ChatLiveBar live={live} frequent={frequent ?? []} started={started} ready={ready} onAsk={onAsk} />;
}

/** A tap takes the suggestion where there is no Tab key, as on a phone. */
function SuggestionTab({
  shown,
  onTake,
  labels: words,
}: {
  shown: boolean;
  onTake: () => void;
  labels: ChatLabels;
}) {
  if (!shown) {
    return null;
  }
  return (
    <Button
      aria-label={words.useSuggestion}
      onClick={onTake}
      className="text-faint border-hairline hover:text-ink-2 h-6 shrink-0 self-center rounded-md border px-1.5 text-[12px] transition-colors motion-safe:animate-[ui-enter_250ms_var(--ease)]"
    >
      Tab
    </Button>
  );
}

/** The round button at the end of the field: it sends the question, or stops the answer being written. */
function SendControl({
  stopping,
  onStop,
  blocked,
  labels: words,
}: {
  stopping: boolean;
  onStop: (() => void) | undefined;
  blocked: boolean;
  labels: ChatLabels;
}) {
  if (stopping) {
    return (
      <Button
        aria-label={words.stop}
        onClick={onStop}
        className="bg-ink hover:bg-hover-ink focus-visible:outline-ink grid size-9 shrink-0 place-items-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span className="size-3 rounded-[3px] bg-white" aria-hidden="true" />
      </Button>
    );
  }
  return (
    <Button
      type="submit"
      aria-label={words.send}
      disabled={blocked}
      className="bg-ink hover:bg-hover-ink focus-visible:outline-ink grid size-9 shrink-0 place-items-center rounded-full text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-30"
    >
      <Icon name="arrow-up" size={18} />
    </Button>
  );
}

/** A row of the menu over the field, with the heading that starts there, if any. */
interface FieldMenuRow {
  key: string;
  title: string;
  detail?: string | undefined;
  face?: ReactNode;
  heading?: string | undefined;
}

/** The rows of the menu over the field, as it lists them. */
function menuRows(
  menu:
    | { kind: 'shortcut'; items: readonly ChatShortcut[] }
    | { kind: 'mention'; items: readonly ChatMention[] },
  kinds: ChatMentionOptions['kinds']
): FieldMenuRow[] {
  if (menu.kind === 'shortcut') {
    return menu.items.map((item) => ({ key: item.key, title: item.key, detail: item.text }));
  }
  return menu.items.map((item, index) => ({
    key: `${item.kind}/${item.id}`,
    title: item.label,
    detail: item.detail,
    face: item.face,
    heading: item.kind === menu.items[index - 1]?.kind ? undefined : kinds?.[item.kind],
  }));
}

/** A document waiting to go with the question: the product's own card once kept, when it draws one. */
function thumbOf(
  item: Attachment,
  remove: () => void,
  renderFile: ChatSettings['renderFile'],
  labels: Partial<DocumentThumbLabels> | undefined
): ReactElement {
  if (renderFile && item.document) {
    const file = { name: item.name, mediaType: item.mediaType, id: item.document.id };
    return <>{renderFile(file, { onRemove: remove })}</>;
  }
  return (
    <DocumentThumb
      name={item.name}
      mediaType={item.mediaType}
      thumbnail={item.preview}
      state={item.state}
      onRemove={remove}
      labels={labels}
    />
  );
}

/** Said over the field while the connection is lost or coming back. */
function ConnectionLine({
  offline,
  reconnecting,
  labels: words,
}: {
  offline: boolean;
  reconnecting: boolean;
  labels: ChatLabels;
}) {
  if (!offline && !reconnecting) {
    return null;
  }
  return (
    <p
      role="status"
      className="bg-paper text-muted motion-safe:animate-field-note mb-2 flex h-9 items-center justify-center gap-2 rounded-full text-[13px]"
    >
      <Orbit className="size-3" />
      {offline ? words.offline : words.reconnecting}
    </p>
  );
}

/** What the question is about, set by the screen beside it, with a way to take it off. */
function ContextChip({
  context,
  labels: words,
}: {
  context: ChatContext | null | undefined;
  labels: ChatLabels;
}) {
  if (!context) {
    return null;
  }
  return (
    <span className="bg-paper text-ink-2 motion-safe:animate-field-note mb-1 -ml-1.5 inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 self-start rounded-full ps-2.5 pe-1 text-[13px]">
      <Icon name={context.lead ? 'eye' : 'text-quote'} className="text-muted shrink-0" />
      {context.lead && <span className="text-muted shrink-0">{context.lead}</span>}
      <span className="truncate">{context.label}</span>
      <Button
        aria-label={words.removeContext(context.label)}
        onClick={context.onClear}
        className="text-muted hover:text-ink hover:bg-ghost grid size-5 shrink-0 place-items-center rounded-full transition-colors"
      >
        <Icon name="x" size={12} />
      </Button>
    </span>
  );
}

/** The microphone: offered while idle, a clock and a stop while listening, a wait while the words are written. */
function DictationControl({
  offered,
  voice,
  labels: words,
}: {
  offered: boolean;
  voice: ReturnType<typeof useDictation>;
  labels: ChatLabels;
}) {
  if (voice.state === 'listening') {
    return (
      <span className="flex shrink-0 items-center gap-2 motion-safe:animate-[ui-enter_150ms_var(--ease)]">
        <span className="text-coral-ink flex items-center gap-1.5 text-[13px]">
          <span className="bg-coral size-2 rounded-full motion-safe:animate-pulse" aria-hidden="true" />
          {clockOf(voice.seconds)}
        </span>
        <Button
          aria-label={words.dictateStop}
          onClick={voice.stop}
          className="bg-coral-ink hover:bg-ink grid size-9 place-items-center rounded-full text-white transition-colors"
        >
          <span className="size-3 rounded-[3px] bg-white" aria-hidden="true" />
        </Button>
      </span>
    );
  }
  if (voice.state === 'writing') {
    return (
      <span
        role="status"
        aria-label={words.dictateWriting}
        className="text-ink-2 grid size-9 shrink-0 place-items-center"
      >
        <Orbit className="size-4" />
      </span>
    );
  }
  if (!offered || voice.state !== 'idle') {
    return null;
  }
  return (
    <Button
      aria-label={words.dictate}
      onClick={voice.start}
      className="text-ink-2 hover:bg-ghost hover:text-ink grid size-9 shrink-0 place-items-center rounded-full transition-colors"
    >
      <Icon name="mic" size={18} />
    </Button>
  );
}

/** Under the field: what was refused, and the reminder to check the answers (or that it is still connecting). */
function ComposerNotes({
  refusal,
  connected,
  floating,
  centered,
  labels: words,
}: {
  refusal: string | null | undefined;
  connected: boolean;
  floating: boolean;
  centered: boolean;
  labels: ChatLabels;
}) {
  // On a phone the reminder gives its line to the conversation; a lost connection still shows.
  const hidden = connected && floating ? 'hidden sm:block' : '';
  return (
    <>
      {refusal && (
        <p role="alert" className="text-coral-ink motion-safe:animate-field-note mt-2 px-2 text-[13px]">
          {refusal}
        </p>
      )}
      <p className={`text-faint mt-1.5 truncate px-2 text-[12px] ${centered ? 'text-center' : ''} ${hidden}`}>
        {connected ? words.verifyAnswer : words.connecting}
      </p>
    </>
  );
}

/** The list over the field: the shortcuts «/» asks for, or the records «@» names. The field keeps focus. */
function FieldMenu({
  title,
  empty,
  loading,
  items,
  selected,
  onPick,
}: {
  title: string;
  empty: string;
  loading: boolean;
  items: readonly FieldMenuRow[];
  selected: number;
  onPick: (index: number) => void;
}) {
  return (
    <div
      role="listbox"
      aria-label={title}
      aria-busy={loading}
      className="raised shadow-dialog absolute inset-x-2 bottom-[calc(100%+8px)] z-20 max-h-[min(340px,50dvh)] origin-bottom-left overflow-y-auto rounded-2xl bg-white p-1.5 motion-safe:animate-[ui-enter_250ms_var(--ease)]"
    >
      {!items[0]?.heading && <MenuHeading>{title}</MenuHeading>}
      {items.length === 0 && loading && (
        <ul className="px-2.5">
          <SkeletonRows as="li" rows={2} widths={['60%']} />
        </ul>
      )}
      {items.length === 0 && !loading && <p className="text-faint px-2.5 py-2 text-[14px]">{empty}</p>}
      {items.map((item, index) => (
        <Fragment key={item.key}>
          {item.heading && <MenuHeading>{item.heading}</MenuHeading>}
          <Button
            // The arrows walk the list while the field keeps focus: the row they reach is brought into view.
            ref={index === selected ? intoView : undefined}
            role="option"
            aria-selected={index === selected}
            // The pick happens on press, before the field would blur.
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={() => {
              onPick(index);
            }}
            className={`aria-selected:bg-paper flex w-full gap-3 rounded-[10px] px-2.5 py-2 text-left ${
              item.face ? 'items-center' : 'items-baseline'
            }`}
          >
            {item.face}
            <b className="text-ink max-w-[70%] shrink-0 truncate text-[14px] font-medium">{item.title}</b>
            {item.detail && <span className="text-faint min-w-0 truncate text-[13px]">{item.detail}</span>}
          </Button>
        </Fragment>
      ))}
    </div>
  );
}

function MenuHeading({ children }: { children: string }) {
  return (
    <p role="presentation" className="text-faint px-2.5 pt-1 pb-1.5 text-[12px]">
      {children}
    </p>
  );
}

const intoView = (row: HTMLElement | null) => {
  row?.scrollIntoView({ block: 'nearest' });
};
