import { useEffect, useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

import type { SpeechReader } from '../../audio/use-speech';
import { useSpeech } from '../../audio/use-speech';
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from '../../components/action-menu/action-menu';
import { AgoTime } from '../../components/ago-time/ago-time';
import { Button } from '../../components/button/button';
import { Icon } from '../../components/icon/icon';
import { SpeakingBars } from '../../components/level-meter/level-meter';
import { useNarrowScreen } from '../../hooks/use-narrow-screen';
import { AnswerSources, AnswerText, SiteIcon } from '../answer-text/answer-text';
import { turnCharts } from '../chart/turn-charts';
import { ChatFace, useChatSettings } from '../chat-context';
import { ChatTurnDetails } from '../follow-ups/chat-follow-ups';
import type { ChatLabels } from '../labels';
import { ClockTime } from '../question/chat-question';
import type { ChatMessage } from '../types';
import { ChatWorking, ChatWorkingFace } from '../working/chat-working';
import { VersionSwitch } from './version-switch';

/**
 * The assistant's answer beside its face: the text as it is written (Markdown, with its citations), what the turn
 * carries (the step it is on, a chart, follow-ups), and under it, quiet until wanted, copy, read aloud, its sources and
 * a menu to ask again or open its steps. An answer asked for again keeps every attempt (`message.versions`), and
 * «‹ 2 de 2 ›» goes back to the earlier ones.
 *
 * It says on its own when it is waiting on an approval below, and when the assistant worked but wrote nothing, with the
 * way to try again.
 *
 * @example
 * <ChatAnswer message={answer} busy={false} latest onPanel={() => openPanel(answer.id)} onRetry={retry} onAsk={ask} />
 */
export function ChatAnswer({
  message,
  busy = false,
  latest = false,
  awaiting = false,
  waiting,
  narrow = false,
  voiceKey,
  onPanel,
  onRetry,
  onAsk,
  labels,
}: {
  /** The answer, with its earlier attempts in `versions`. */
  message: ChatMessage;
  /** The assistant is still writing this answer. Default false. */
  busy?: boolean;
  /** The conversation's last answer: it offers follow-ups and links. Default false. */
  latest?: boolean;
  /** The assistant waits for the person to approve a change, docked above the field. Default false. */
  awaiting?: boolean;
  /** What follows this answer in its turn, such as a request to sign in. */
  waiting?: ReactNode;
  /** In a narrow column the face heads the answer instead of standing beside it, as it always does on a phone. Default false. */
  narrow?: boolean;
  /** The name its voice is read under; without it, it is not read aloud. Default the message's id. */
  voiceKey?: string | undefined;
  /** Opens the side panel on this answer. */
  onPanel?: ((id: string) => void) | undefined;
  /** Asks for this answer again. */
  onRetry?: (() => void) | undefined;
  /** Asks a follow-up. */
  onAsk?: ((question: string) => void) | undefined;
  /** The block's words. */
  labels?: Partial<ChatLabels> | undefined;
}) {
  const versions = message.versions && message.versions.length > 0 ? message.versions : [message];
  const [chosen, setChosen] = useState<number | null>(null);
  const [seen, setSeen] = useState(versions.length);
  // A new attempt shows itself as it arrives; going back is the person's choice until then.
  if (seen !== versions.length) {
    setSeen(versions.length);
    setChosen(null);
  }
  const index = chosen ?? versions.length - 1;
  const shown = versions[index] ?? message;
  const isLatest = index === versions.length - 1;
  const key = voiceKey ?? message.id;
  const stacked = useStacked(narrow);
  return (
    <AnswerBody
      message={shown}
      voiceKey={key === undefined ? undefined : `${key}.${index}`}
      waiting={isLatest ? waiting : undefined}
      awaiting={awaiting && isLatest}
      done={isLatest ? !busy : true}
      latest={latest && isLatest}
      narrow={stacked}
      onPanel={
        onPanel && shown.id
          ? () => {
              onPanel(shown.id ?? '');
            }
          : undefined
      }
      onRetry={isLatest ? onRetry : undefined}
      onAsk={onAsk}
      versions={versions.length > 1 ? { index, total: versions.length, onChoose: setChosen } : undefined}
      labels={labels}
    />
  );
}

/** Whether the face heads the answer: in a narrow column, and on a phone, where beside it its column takes a ninth of
 * the screen from the words. */
function useStacked(narrow: boolean): boolean {
  const phone = useNarrowScreen();
  return narrow || phone;
}

/** One attempt of an answer: its head, its words, what its turn carries, and the actions under it once written. */
function AnswerBody({
  message,
  voiceKey,
  waiting,
  awaiting,
  done,
  latest,
  narrow,
  onPanel,
  onRetry,
  onAsk,
  versions,
  labels,
}: {
  message: ChatMessage;
  voiceKey: string | undefined;
  waiting: ReactNode;
  awaiting: boolean;
  done: boolean;
  latest: boolean;
  narrow: boolean;
  onPanel: (() => void) | undefined;
  onRetry: (() => void) | undefined;
  onAsk: ((question: string) => void) | undefined;
  versions: AnswerVersions | undefined;
  labels: Partial<ChatLabels> | undefined;
}) {
  const { labels: words, speech } = useChatSettings(labels);
  const { text, turn, details } = message;
  const hasPanel = panelFor(onPanel, turn);
  const state = answerState(message, done, waiting, awaiting);
  if (state === 'nothing') {
    return null;
  }
  if (state === 'approval') {
    return <WaitingApproval labels={words} />;
  }
  const voice = voiceOf(speech, voiceKey);
  return (
    <div className={`group/answer ${narrow ? '' : 'flex gap-2.5 sm:gap-3'}`}>
      <AnswerHead
        message={message}
        done={done}
        narrow={narrow}
        hasPanel={hasPanel}
        onPanel={onPanel}
        labels={words}
      />
      <div className="min-w-0 flex-1 space-y-4">
        {!narrow && (
          <AnswerLead message={message} done={done} hasPanel={hasPanel} onPanel={onPanel} labels={words} />
        )}
        <AnswerWords text={text} sources={turn?.sources} done={done} labels={words} />
        <AnswerVoice voice={voice} text={text} done={done} labels={words} />
        {turn && <ChatTurnDetails turn={turn} latest={latest} busy={!done} onAsk={onAsk} onPanel={onPanel} />}
        {details}
        {state === 'unanswered' && <Unanswered onRetry={onRetry} labels={words} />}
        {waiting}
        {done && Boolean(text) && !waiting && (
          <AnswerActions
            message={message}
            voice={voice}
            narrow={narrow}
            hasPanel={hasPanel}
            onPanel={onPanel}
            onRetry={onRetry}
            versions={versions}
            labels={labels}
          />
        )}
      </div>
    </div>
  );
}

/** Whether the answer has a side panel to open: its sources or its steps. */
function panelFor(onPanel: (() => void) | undefined, turn: ChatMessage['turn']) {
  if (!onPanel || !turn) {
    return false;
  }
  return turn.sources.length > 0 || turn.steps.length > 0;
}

/**
 * What an attempt shows: nothing at all, the line that points at an approval below, the note that the assistant wrote
 * nothing, or the answer.
 */
function answerState(message: ChatMessage, done: boolean, waiting: ReactNode, awaiting: boolean) {
  // A turn that only asked for approval has nothing to say yet: one quiet line points at the card below.
  const blank = done && !message.text && turnCharts(message.turn).length === 0 && !waiting;
  if (!blank) {
    return 'answer';
  }
  if (awaiting) {
    return 'approval';
  }
  // The assistant worked but wrote nothing, as when a turn is stopped or fails at its end: said once, with a retry.
  if (!message.details && message.thought === undefined) {
    return 'nothing';
  }
  return 'unanswered';
}

/** The voice the answer is read in, when the product gives one and the answer has a name to be read under. */
function voiceOf(speech: SpeechReader | undefined, voiceKey: string | undefined) {
  if (!speech || voiceKey === undefined) {
    return undefined;
  }
  return { speech, voiceKey };
}

/** While the answer is written, the voice follows it, and a line says it is being read. */
function AnswerVoice({
  voice,
  text,
  done,
  labels: words,
}: {
  voice: { speech: SpeechReader; voiceKey: string } | undefined;
  text: string;
  done: boolean;
  labels: ChatLabels;
}) {
  if (!voice) {
    return null;
  }
  return (
    <>
      <VoiceOffer speech={voice.speech} voiceKey={voice.voiceKey} text={text} done={done} />
      {!done && (
        <VoiceControl
          speech={voice.speech}
          voiceKey={voice.voiceKey}
          text={text}
          done={done}
          labels={words}
          following
        />
      )}
    </>
  );
}

/** The arrows between the attempts of an answer asked for again. */
type AnswerVersions = { index: number; total: number; onChoose: (index: number) => void };

/** A turn that only asked for approval: one quiet line points at the card below. */
function WaitingApproval({ labels: words }: { labels: ChatLabels }) {
  return (
    <p className="text-muted flex items-center gap-2.5 text-[14px]">
      <ChatFace className="size-7" />
      <span className="bg-bloom size-1.5 rounded-full motion-safe:animate-pulse" aria-hidden="true" />
      {words.waitingApproval}
      <Icon name="arrow-down" className="text-faint" />
    </p>
  );
}

/** The face beside the answer; in a narrow column it heads it, with what the assistant is doing or its name. */
function AnswerHead({
  message,
  done,
  narrow,
  hasPanel,
  onPanel,
  labels: words,
}: {
  message: ChatMessage;
  done: boolean;
  narrow: boolean;
  hasPanel: boolean;
  onPanel: (() => void) | undefined;
  labels: ChatLabels;
}) {
  if (!narrow) {
    return done ? <ChatFace className="mt-0.5 size-6 shrink-0 sm:size-7" /> : <ChatWorkingFace />;
  }
  return (
    <div className="mb-2 flex h-6 items-center gap-2">
      {done ? <ChatFace className="size-5 shrink-0" /> : <ChatWorkingFace />}
      <AnswerLead
        message={message}
        done={done}
        hasPanel={hasPanel}
        onPanel={onPanel}
        labels={words}
        fallback={<span className="text-muted text-[13px]">{words.assistant}</span>}
      />
    </div>
  );
}

/** What leads the answer: the assistant at work before its first words, or how long it worked once done. */
function AnswerLead({
  message,
  done,
  hasPanel,
  onPanel,
  fallback = null,
  labels: words,
}: {
  message: ChatMessage;
  done: boolean;
  hasPanel: boolean;
  onPanel: (() => void) | undefined;
  /** What stands there when there is nothing to say. */
  fallback?: ReactElement | null;
  labels: ChatLabels;
}): ReactElement | null {
  const { locale } = useChatSettings();
  const { text, details, thought, turn } = message;
  const live = turn?.steps.some((step) => step.live) ?? false;
  if (!done && !text && !details && !live) {
    return (
      <p className="text-muted flex h-7 items-center text-[14px]">
        <ChatWorking />
      </p>
    );
  }
  if (!done || thought === undefined || thought < 1) {
    return fallback;
  }
  // How long the assistant worked, as Claude says it: «Pensó 14 s», which opens what it did.
  return (
    <Button
      onClick={onPanel}
      disabled={!hasPanel}
      className="text-muted enabled:hover:text-ink-2 focus-visible:outline-ink -ms-1 -mb-1 inline-flex h-6 items-center gap-1 rounded-md px-1 text-[13px] transition-colors focus-visible:outline-2"
    >
      {words.thought(thought, locale)}
      {hasPanel && <Icon name="chevron-right" />}
    </Button>
  );
}

/** The answer's words, with the sources its citations point at. */
function AnswerWords({
  text,
  sources,
  done,
  labels: words,
}: {
  text: string;
  sources: NonNullable<ChatMessage['turn']>['sources'] | undefined;
  done: boolean;
  labels: ChatLabels;
}) {
  const cited = useMemo(() => [...(sources ?? [])], [sources]);
  if (!text) {
    return null;
  }
  return (
    <AnswerSources.Provider value={cited}>
      <AnswerText text={text} streaming={!done} labels={{ copy: words.copy, copied: words.copied }} />
    </AnswerSources.Provider>
  );
}

/** The assistant worked but wrote nothing: said once, with the way to try again. */
function Unanswered({ onRetry, labels: words }: { onRetry: (() => void) | undefined; labels: ChatLabels }) {
  return (
    <p className="text-muted flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
      {words.unanswered}
      {onRetry && (
        <Button
          onClick={onRetry}
          className="text-ink-2 hover:bg-ghost hover:text-ink -my-1 inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] transition-colors"
        >
          <Icon name="refresh-cw" />
          {words.retryAnswer}
        </Button>
      )}
    </p>
  );
}

/** Under a written answer, quiet until wanted: its versions, copy, read aloud, its sources, a menu, and its time. */
function AnswerActions({
  message,
  voice,
  narrow,
  hasPanel,
  onPanel,
  onRetry,
  versions,
  labels,
}: {
  message: ChatMessage;
  voice: { speech: SpeechReader; voiceKey: string } | undefined;
  narrow: boolean;
  hasPanel: boolean;
  onPanel: (() => void) | undefined;
  onRetry: (() => void) | undefined;
  versions: AnswerVersions | undefined;
  labels: Partial<ChatLabels> | undefined;
}) {
  const { labels: words } = useChatSettings(labels);
  const { text, turn, at } = message;
  const sources = turn?.sources ?? [];
  return (
    <div className="text-muted -ms-1.5 -mt-2 flex h-8 items-center gap-0.5">
      {versions && <VersionSwitch {...versions} labels={labels} />}
      <CopyAnswer text={text} labels={words} />
      {voice && (
        <VoiceControl speech={voice.speech} voiceKey={voice.voiceKey} text={text} done labels={words} />
      )}
      {sources.length > 0 && onPanel && <SourcesButton sources={sources} onPanel={onPanel} labels={words} />}
      <AnswerMenu hasPanel={hasPanel} onPanel={onPanel} onRetry={onRetry} labels={words} />
      {at !== undefined && <AnswerTime at={at} narrow={narrow} labels={words} />}
    </div>
  );
}

/** The answer's sources, by the sites they come from: they open the side panel. */
function SourcesButton({
  sources,
  onPanel,
  labels: words,
}: {
  sources: NonNullable<ChatMessage['turn']>['sources'];
  onPanel: () => void;
  labels: ChatLabels;
}) {
  return (
    <Button
      onClick={onPanel}
      className="hover:bg-ghost hover:text-ink-2 inline-flex h-7 items-center gap-1.5 rounded-full ps-1 pe-2.5 text-[13px] transition-colors"
    >
      <span className="flex -space-x-1">
        {sources.slice(0, 3).map((source) => (
          <span
            key={source.url}
            className="grid size-5 place-items-center rounded-full bg-white ring-1 ring-white"
          >
            <SiteIcon url={source.url} size={14} />
          </span>
        ))}
      </span>
      {words.sources}
    </Button>
  );
}

/** «⋯»: ask for the answer again, or open its steps. */
function AnswerMenu({
  hasPanel,
  onPanel,
  onRetry,
  labels: words,
}: {
  hasPanel: boolean;
  onPanel: (() => void) | undefined;
  onRetry: (() => void) | undefined;
  labels: ChatLabels;
}) {
  if (!hasPanel && !onRetry) {
    return null;
  }
  return (
    <MenuRoot
      onAction={(value) => {
        if (value === 'retry') {
          onRetry?.();
          return;
        }
        onPanel?.();
      }}
    >
      <MenuTrigger
        aria-label={words.moreActions}
        className="hover:bg-ghost hover:text-ink-2 data-open:bg-ghost grid size-7 place-items-center rounded-md transition-colors"
      >
        <Icon name="ellipsis" size={14} />
      </MenuTrigger>
      <MenuContent align="start" className="min-w-[200px]">
        {onRetry && (
          <MenuItem value="retry">
            <Icon name="refresh-cw" />
            {words.retryAnswer}
          </MenuItem>
        )}
        {hasPanel && (
          <MenuItem value="panel">
            <Icon name="layers" />
            {words.details}
          </MenuItem>
        )}
      </MenuContent>
    </MenuRoot>
  );
}

/** When the answer was written: the clock in a narrow column, how long ago on hover elsewhere. */
function AnswerTime({ at, narrow, labels: words }: { at: number; narrow: boolean; labels: ChatLabels }) {
  const { locale } = useChatSettings();
  if (narrow) {
    return (
      <ClockTime
        at={at}
        label={words.answeredAtClock}
        locale={locale}
        className="text-faint ms-1.5 text-[12px]"
      />
    );
  }
  return (
    <AgoTime
      at={at}
      locale={locale}
      label={words.answeredAt}
      className="text-faint ms-1.5 text-[12px] opacity-0 transition-opacity duration-150 group-hover/answer:opacity-100"
    />
  );
}

/** Tells the voice what the answer says as it is written, so a voice already reading it follows. */
function VoiceOffer({
  speech,
  voiceKey,
  text,
  done,
}: {
  speech: SpeechReader;
  voiceKey: string;
  text: string;
  done: boolean;
}) {
  useEffect(() => {
    if (text) {
      speech.offer(voiceKey, text, done);
    }
  }, [speech, voiceKey, text, done]);
  return null;
}

/**
 * «Leer en voz alta»: the assistant reads the answer in its voice, from the start; the same button stops it. While the
 * answer is still written (`following`), a line says it is being read and stops it.
 */
function VoiceControl({
  speech,
  voiceKey,
  text,
  done,
  following = false,
  labels,
}: {
  speech: SpeechReader;
  voiceKey: string;
  text: string;
  done: boolean;
  following?: boolean;
  labels: ChatLabels;
}) {
  const voice = useSpeech(speech);
  const reading = voice.key === voiceKey;
  if (following) {
    if (!reading) {
      return null;
    }
    return (
      <Button
        onClick={() => {
          voice.stop();
        }}
        className="text-muted hover:text-ink-2 hover:bg-ghost -ms-1 inline-flex h-7 items-center gap-2 rounded-full ps-1.5 pe-3 text-[13px] transition-colors"
      >
        <SpeakingBars playing={voice.status === 'playing'} />
        {labels.readingAloud}
        <Icon name="square" />
      </Button>
    );
  }
  const label = reading ? labels.stopReading : labels.readAloud;
  return (
    <Button
      aria-label={label}
      title={label}
      aria-pressed={reading}
      onClick={() => {
        if (reading) {
          voice.stop();
          return;
        }
        voice.speak(voiceKey, text, done);
      }}
      className={`hover:bg-ghost hover:text-ink-2 grid h-7 place-items-center rounded-md transition-colors ${
        reading ? 'text-ink-2 w-8' : 'w-7'
      }`}
    >
      {reading ? <SpeakingBars playing={voice.status === 'playing'} /> : <Icon name="volume-2" size={14} />}
    </Button>
  );
}

/** Copies the answer's words, and says so for a moment. */
function CopyAnswer({ text, labels }: { text: string; labels: ChatLabels }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // A browser that refuses the clipboard leaves the button as it was: the text can still be selected.
    }
  };
  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      setCopied(false);
    }, 1600);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);
  return (
    <Button
      aria-label={copied ? labels.copied : labels.copy}
      className="hover:bg-ghost hover:text-ink-2 grid size-7 place-items-center rounded-md transition-colors"
      onClick={() => void copy()}
    >
      <Icon name={copied ? 'check' : 'copy'} size={14} />
    </Button>
  );
}
