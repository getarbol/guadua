import { useEffect, useRef, useState } from 'react';

import { AgoTime } from '../../components/ago-time/ago-time';
import { Button } from '../../components/button/button';
import {
  CollapsiblePanel,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '../../components/collapsible/collapsible';
import { DataInspector } from '../../components/data-inspector/data-inspector';
import { isRecord, itemsOf, plainValue, subjectOf } from '../../components/data-inspector/reading';
import type { ReadingOptions } from '../../components/data-inspector/reading';
import { Icon } from '../../components/icon/icon';
import type { IconName } from '../../components/icon/icon';
import { SiteIcon, siteOf } from '../answer-text/answer-text';
import { useChatSettings } from '../chat-context';
import type { ChatLabels } from '../labels';
import type {
  ChatFile,
  ChatMessage,
  ChatPanelGroup,
  ChatStep,
  ChatStepKind,
  ChatTurn,
  ReadStep,
  StepReading,
} from '../types';

const ICONS: Record<ChatStepKind, IconName> = {
  web: 'globe',
  read: 'database',
  write: 'pen-line',
  expert: 'stethoscope',
  other: 'activity',
};

const QUERY_FIELDS = ['query', 'q', 'search', 'objective', 'question', 'url'];

/**
 * The words a call searched with, from its input or the body it sent.
 *
 * @example
 * askedWith({ body: { search: 'hipertensión' } }); // 'hipertensión'
 */
export function askedWith(input: unknown): string | undefined {
  if (!isRecord(input)) {
    return undefined;
  }
  for (const field of QUERY_FIELDS) {
    const value = input[field];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return input.body ? askedWith(input.body) : undefined;
}

/** What tells a step from the others on its line: the record it read, the words it searched with, or how many it found. */
function detailOf({ input, output }: ChatStep, labels: ChatLabels, reading: ReadingOptions) {
  const items = itemsOf(output, reading);
  const record = isRecord(output) && !items ? subjectOf(output, reading) : undefined;
  const found = items ? labels.results(items.length) : plainValue(output, reading);
  return record ?? askedWith(input) ?? found;
}

/**
 * How Guadua reads a step the product's `readStep` does not: its kind's words (`labels.stepRunning`,
 * `labels.stepDone`), and as its detail the record it read, the words it searched with, or how many it found.
 *
 * @example
 * defaultStepReading(step, CHAT_SPANISH); // { kind: 'web', title: 'Buscó en internet', detail: 'dosis de metformina' }
 */
export function defaultStepReading(
  step: ChatStep,
  labels: ChatLabels,
  reading: ReadingOptions = {}
): StepReading {
  const kind = step.kind ?? 'other';
  const title = step.live ? labels.stepRunning[kind] : labels.stepDone[kind];
  return { kind, title, detail: detailOf(step, labels, reading) };
}

/** The line a step is read by: what it did, what it is doing, or that it could not. */
export function stepTitleOf(reading: StepReading, step: ChatStep, labels: ChatLabels): string {
  if (step.failed && !step.live) {
    return `${reading.title} · ${labels.stepFailed}`;
  }
  return reading.title;
}

/**
 * The line a step running now is read by, from the chat's settings: «Buscando en internet».
 *
 * @example
 * const title = useStepTitle();
 * <ChatWorking label={title(step)} />
 */
export function useStepTitle(): (step: ChatStep) => string {
  const { labels, readStep, reading } = useChatSettings();
  return (step) => {
    const read = { ...defaultStepReading(step, labels, reading), ...readStep?.(step) };
    return stepTitleOf(read, step, labels);
  };
}

/**
 * The conversation, question by question, as the side panel lists what the assistant did: only answers that did
 * something (a step, a source, a document).
 *
 * @example
 * <StepsPanel groups={chatPanelGroups(messages)} focus={openFor} onClose={close} />
 */
export function chatPanelGroups(messages: readonly ChatMessage[], untitled = ''): ChatPanelGroup[] {
  const groups: ChatPanelGroup[] = [];
  let question: ChatMessage | undefined;
  for (const message of messages) {
    if (message.role === 'user') {
      question = message;
      continue;
    }
    const documents: readonly ChatFile[] = question?.files ?? [];
    const turn: ChatTurn = message.turn ?? { steps: [], sources: [] };
    const something = turn.steps.length > 0 || turn.sources.length > 0 || documents.length > 0;
    if (!message.id || !something) {
      continue;
    }
    // An empty question (a file sent alone) has no words to title its answer.
    const asked = question?.text.trim() ?? '';
    groups.push({
      id: message.id,
      question: asked === '' ? untitled : asked,
      at: question?.at,
      turn: { ...turn, documents },
    });
  }
  return groups;
}

/** A step already read, by the product or by Guadua. */
type Read = (step: ChatStep) => StepReading;

/**
 * Names several steps in a row that read alike as one line: eight reads of a consultation are «Revisó 8 consultas».
 * Return undefined to keep Guadua's «Revisó la consulta · 8 veces».
 */
export type ReadSteps = (steps: readonly ChatStep[], title: string) => string | undefined;

/**
 * The side panel of a conversation: question by question, the documents each carried, the web pages the answer read
 * and every step the assistant took, on one thread. Steps in a row that read alike are one line that opens the list of
 * each; a step opens its call in full (`DataInspector`). Opened from an answer (`focus`), that question is marked and
 * scrolled to. With `over`, it slides over a narrow column and its way out goes back to it.
 *
 * The product reads its own steps into words (`readStep`, `readSteps`): Guadua never shows a tool's name.
 *
 * @example
 * <StepsPanel groups={chatPanelGroups(messages)} focus={panelFor} onClose={close} readStep={foliumStep} />
 */
export function StepsPanel({
  groups,
  focus,
  onClose,
  over = false,
  compact = false,
  readStep,
  readSteps,
  reading,
  labels,
}: {
  groups: readonly ChatPanelGroup[];
  /** The answer it was opened from, or null for the latest. */
  focus: string | null;
  onClose: () => void;
  /** Slid over the conversation in a narrow column. Default false. */
  over?: boolean;
  /**
   * Beside the conversation on a computer, shrunk with its bar: 48 px while open, from the 64 px both stand at while
   * closed, at the same pace, so their hairlines are one line as the panel opens. Default false.
   */
  compact?: boolean;
  /** Reads a step into words. Default the provider's `readStep`; what neither says, `defaultStepReading` does. */
  readStep?: ReadStep | undefined;
  /** Names a line of several steps. */
  readSteps?: ReadSteps | undefined;
  /** How a step's record is read in its dialog: the product's field names and values. */
  reading?: ReadingOptions | undefined;
  /** The panel's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const settings = useChatSettings(labels);
  const words = settings.labels;
  const stepReading = reading ?? settings.reading;
  const scroller = useRef<HTMLDivElement>(null);
  const target = focus ?? groups.at(-1)?.id ?? null;
  useEffect(() => {
    if (!target) {
      return;
    }
    const found = scroller.current?.querySelector<HTMLElement>(`[data-group="${CSS.escape(target)}"]`);
    found?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [target]);
  const own = readStep ?? settings.readStep;
  const read: Read = (step) => ({ ...defaultStepReading(step, words, stepReading), ...own?.(step) });
  const readLine = readSteps ?? settings.readSteps;
  return (
    <div className="flex h-full flex-col">
      {/* Beside the conversation the panel's bar is as tall as the conversation's (`ChatLayout`) on every frame, so
      the two hairlines read as one line; over it, as on a phone, it stands where that bar stood. */}
      <header
        className={`flex h-14 shrink-0 items-center gap-1 shadow-[inset_0_-1px_0_var(--color-hairline)] ${barOf(over, compact)}`}
      >
        {over && (
          <Button
            aria-label={words.panelBack}
            title={words.panelBack}
            onClick={onClose}
            className="steady-hit text-ink-2 hover:bg-ghost hover:text-ink grid size-9 shrink-0 place-items-center rounded-full transition-colors"
          >
            <Icon name="chevron-left" size={18} />
          </Button>
        )}
        <h2 className="title-serif text-ink min-w-0 flex-1 truncate text-[18px] leading-none tracking-[-0.02em]">
          {words.panelTitle}
        </h2>
        {!over && (
          <Button
            aria-label={words.close}
            onClick={onClose}
            className="text-muted hover:bg-ghost hover:text-ink grid size-9 place-items-center rounded-full transition-colors"
          >
            <Icon name="x" size={18} />
          </Button>
        )}
      </header>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        {groups.length === 0 && <p className="text-muted px-5 py-6 text-[14px]">{words.panelEmpty}</p>}
        {groups.map((group) => (
          <section
            key={group.id}
            data-group={group.id}
            aria-current={focus === group.id ? 'true' : undefined}
            className="relative space-y-5 px-5 pt-5 pb-6 [&+&]:shadow-[inset_0_1px_0_var(--color-hairline)]"
          >
            <header className="relative">
              {/* The answer the panel was opened from: a gold mark beside its question alone. */}
              {focus === group.id && (
                <span
                  aria-hidden="true"
                  className="bg-bloom absolute inset-y-0.5 -left-5 w-[3px] rounded-e-full"
                />
              )}
              <p className="text-ink line-clamp-3 text-[15px] leading-[1.45] font-medium text-pretty">
                {group.question}
              </p>
              {group.at !== undefined && (
                <AgoTime
                  at={group.at}
                  locale={settings.locale}
                  className="text-faint mt-1 block text-[13px]"
                />
              )}
            </header>
            <TurnContents
              turn={group.turn}
              read={read}
              readSteps={readLine}
              reading={stepReading}
              labels={words}
            />
          </section>
        ))}
      </div>
    </div>
  );
}

/** A part of one answer («Documentos», «Web», «Pasos»): the small capitals every column's labels use. */
const sectionTitle = 'text-faint mb-2 text-[12px] font-medium tracking-[0.14em] uppercase';

function TurnContents({
  turn,
  read,
  readSteps,
  reading,
  labels,
}: {
  turn: ChatTurn;
  read: Read;
  readSteps: ReadSteps | undefined;
  reading: ReadingOptions | undefined;
  labels: ChatLabels;
}) {
  const { renderFile, openFile } = useChatSettings();
  return (
    <>
      {turn.documents && turn.documents.length > 0 && (
        <section>
          <h3 className={sectionTitle}>
            {labels.documents} <span className="text-faint">· {turn.documents.length}</span>
          </h3>
          <ul className="flex flex-wrap gap-2">
            {turn.documents.map((file, index) => (
              <li
                // A name can repeat: two photos of the same page.
                // oxlint-disable-next-line react/no-array-index-key
                key={`${file.name}-${index}`}
              >
                {renderFile ? (
                  renderFile(file, {})
                ) : (
                  <FileRow
                    file={file}
                    onOpen={
                      openFile
                        ? () => {
                            openFile(file);
                          }
                        : undefined
                    }
                  />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {turn.sources.length > 0 && (
        <section>
          <h3 className={sectionTitle}>
            {labels.web} <span className="text-faint">· {turn.sources.length}</span>
          </h3>
          <ol>
            {turn.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-paper -mx-2 flex gap-3 rounded-xl px-2 py-2.5 transition-colors"
                >
                  <span className="shadow-control mt-px grid size-6 shrink-0 place-items-center rounded-full bg-white">
                    <SiteIcon url={source.url} size={14} />
                  </span>
                  <span className="min-w-0">
                    <span className="text-ink line-clamp-2 block text-[14px] leading-[1.4] font-medium">
                      {source.title}
                    </span>
                    <span className="text-muted mt-0.5 block truncate text-[13px]">
                      {siteOf(source.url)}
                      {source.date && ` · ${source.date}`}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      )}
      {turn.steps.length > 0 && (
        <section>
          <h3 className={sectionTitle}>{labels.steps}</h3>
          <StepList steps={turn.steps} read={read} readSteps={readSteps} reading={reading} labels={labels} />
        </section>
      )}
    </>
  );
}

/** A document in the panel, as a line that opens it. */
function FileRow({ file, onOpen }: { file: ChatFile; onOpen: (() => void) | undefined }) {
  const icon: IconName = file.mediaType.startsWith('image/') ? 'file' : 'file-text';
  const content = (
    <>
      <Icon name={icon} className="text-muted shrink-0" />
      <span className="min-w-0 truncate">{file.name}</span>
    </>
  );
  const look =
    'hover:bg-paper text-ink-2 inline-flex h-8 max-w-full items-center gap-2 rounded-lg px-2 text-[14px]';
  if (onOpen) {
    return (
      <Button className={look} onClick={onOpen}>
        {content}
      </Button>
    );
  }
  if (file.href) {
    return (
      <a href={file.href} target="_blank" rel="noopener noreferrer" className={look}>
        {content}
      </a>
    );
  }
  return <span className={look}>{content}</span>;
}

/** Steps in a row that read the same, as one line. */
interface StepLine {
  id: string;
  kind: ChatStepKind;
  title: string;
  live: boolean;
  steps: { step: ChatStep; reading: StepReading }[];
}

function stepLines(
  steps: readonly ChatStep[],
  read: Read,
  readSteps: ReadSteps | undefined,
  labels: ChatLabels
): StepLine[] {
  const lines: StepLine[] = [];
  for (const step of steps) {
    const reading = read(step);
    const title = stepTitleOf(reading, step, labels);
    const last = lines.at(-1);
    if (last?.title === title) {
      last.steps.push({ step, reading });
      last.live ||= step.live;
      continue;
    }
    lines.push({ id: step.id, kind: reading.kind, title, live: step.live, steps: [{ step, reading }] });
  }
  return lines.map((line) => {
    const count = line.steps.length;
    const failed = line.steps.some((entry) => entry.step.failed);
    if (count < 2 || line.live || failed) {
      return line;
    }
    const named = readSteps?.(
      line.steps.map((entry) => entry.step),
      line.title
    );
    return { ...line, title: named ?? `${line.title} · ${labels.stepTimes(count)}` };
  });
}

/** The panel's bar: over the conversation it keeps its own; beside it, it shrinks with the conversation's. */
function barOf(over: boolean, compact: boolean): string {
  if (over) {
    return 'ps-2 pe-4';
  }
  const height = compact ? 'lg:h-12' : 'lg:h-16';
  return `ps-5 pe-2.5 ease-brand transition-[height] duration-250 motion-reduce:transition-none ${height}`;
}

const rowButton =
  'hover:bg-paper focus-visible:outline-ink -mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-xl px-2 py-2 text-left transition-colors focus-visible:outline-2 disabled:cursor-default';

/**
 * The thread that joins the steps, drawn by each step but the last from its mark's centre (20 px down: the row's 8 px
 * and half the 24 px mark) to the next one's. Drawn once under the whole list, it ran past the last mark whenever
 * that step carried a second line.
 */
const thread =
  'relative not-last:before:absolute not-last:before:top-5 not-last:before:-bottom-5 not-last:before:left-3 not-last:before:w-px not-last:before:-translate-x-1/2 not-last:before:bg-hairline';

/** A step's mark on the panel's thread: its icon in a small white disc, over the line that joins the steps. */
function StepMark({ kind, failed }: { kind: ChatStepKind; failed: boolean }) {
  return (
    <span
      className={`shadow-control relative z-[1] grid size-6 shrink-0 place-items-center rounded-full bg-white ${failed ? 'text-coral-ink' : 'text-ink-2'}`}
    >
      <Icon name={ICONS[kind]} size={14} />
    </span>
  );
}

function StepLineRow({
  line,
  labels,
  onOpen,
}: {
  line: StepLine;
  labels: ChatLabels;
  onOpen: (entry: { step: ChatStep; reading: StepReading }) => void;
}) {
  const [first] = line.steps;
  const failed = line.steps.every((entry) => entry.step.failed);
  const title = (
    <span className={`text-ink block text-[14px] leading-[1.4] ${line.live ? 'ui-shimmer' : ''}`}>
      {line.title}
    </span>
  );
  if (line.steps.length === 1 && first) {
    const detail = first.step.live ? undefined : first.reading.detail;
    return (
      <li className={thread}>
        <Button
          className={rowButton}
          disabled={first.step.live}
          onClick={() => {
            onOpen(first);
          }}
        >
          <StepMark kind={line.kind} failed={failed} />
          <span className="min-w-0 flex-1 pt-[2px]">
            {title}
            {detail && detail !== line.title && (
              <span className="text-muted mt-0.5 block truncate text-[13px]">{detail}</span>
            )}
          </span>
        </Button>
      </li>
    );
  }
  return (
    <li className={thread}>
      <CollapsibleRoot className="group/step">
        <CollapsibleTrigger className={`${rowButton} flex! items-start! gap-3! rounded-xl! text-left`}>
          <StepMark kind={line.kind} failed={failed} />
          <span className="flex min-w-0 flex-1 items-center gap-1.5 pt-[2px]">
            {title}
            <Icon
              name="chevron-right"
              className="text-faint shrink-0 transition-transform duration-250 group-data-open/step:rotate-90"
            />
          </span>
        </CollapsibleTrigger>
        <CollapsiblePanel hiddenUntilFound render={<ul />} className="ms-[36px] mb-1">
          {line.steps.map((entry) => (
            <li key={entry.step.id}>
              <Button
                className={`${rowButton} text-ink-2 py-1.5 text-[13px]`}
                disabled={entry.step.live}
                onClick={() => {
                  onOpen(entry);
                }}
              >
                <span className="min-w-0 flex-1 truncate">{entry.reading.detail ?? entry.reading.title}</span>
                {entry.step.failed && <span className="text-coral-ink shrink-0">{labels.stepFailed}</span>}
              </Button>
            </li>
          ))}
        </CollapsiblePanel>
      </CollapsibleRoot>
    </li>
  );
}

/** The steps of one answer, on one thread, and the dialog that shows one of them in full. */
function StepList({
  steps,
  read,
  readSteps,
  reading,
  labels,
}: {
  steps: readonly ChatStep[];
  read: Read;
  readSteps: ReadSteps | undefined;
  reading: ReadingOptions | undefined;
  labels: ChatLabels;
}) {
  const [shown, setShown] = useState<{ step: ChatStep; reading: StepReading } | null>(null);
  return (
    <>
      <ol>
        {stepLines(steps, read, readSteps, labels).map((line) => (
          <StepLineRow key={line.id} line={line} labels={labels} onOpen={setShown} />
        ))}
      </ol>
      <DataInspector
        open={shown !== null}
        onClose={() => {
          setShown(null);
        }}
        title={shown ? stepTitleOf(shown.reading, shown.step, labels) : ''}
        description={shown?.reading.detail}
        input={shown?.step.input}
        output={shown?.step.output}
        failed={shown?.step.failed ?? false}
        reading={reading}
        labels={{
          view: labels.stepView,
          summary: labels.stepSummary,
          asked: labels.stepAsked,
          answered: labels.stepAnswered,
          item: labels.stepItem,
          more: labels.more,
          failed: labels.stepFailedLong,
          nothing: labels.nothing,
          copy: labels.copy,
          copied: labels.copied,
          close: labels.close,
        }}
      />
    </>
  );
}
