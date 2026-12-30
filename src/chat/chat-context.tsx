import { createContext, useContext, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';

import type { SpeechReader } from '../audio/use-speech';
import type { ReadingOptions } from '../components/data-inspector/reading';
import { plainLink } from '../components/shell/nav-link';
import type { RenderLink } from '../components/shell/nav-link';
import { CHAT_SPANISH } from './labels';
import type { ChatLabels } from './labels';
import type { ChatFile, ChatLink, ChatStep, StepReading } from './types';

/** Where a link of an answer leads when it is no page of the web: a page of the product, or something to do. */
export type AnswerLink =
  | Pick<ChatLink, 'href' | 'preview'>
  | {
      /** Told the link's words, such as the name of the document it downloads. */
      onPress: (words: string) => Promise<void>;
    };

/**
 * What every block of a chat shares: its words, the product's router, the assistant's face, the voice that reads
 * answers aloud, and how a document opens. A product sets it once around its chat (`ChatProvider`); a block outside one
 * uses Guadua's defaults (Spanish, plain links, a quiet face, no voice).
 */
export interface ChatSettings {
  /** The words the blocks say. Default Spanish (Colombia), `CHAT_SPANISH`. */
  labels?: Partial<ChatLabels> | undefined;
  /** Draws a link with the product's router. Default a plain anchor. */
  renderLink?: RenderLink | undefined;
  /**
   * The assistant's face, drawn at the size of its box (`className` sets it); `alive` where it greets or opens the
   * chat, for one that moves with the pointer. Default a quiet gold disc.
   */
  face?: ((props: { className: string; alive?: boolean }) => ReactElement) | undefined;
  /** The locale numbers, dates and times are written in. Default `es-CO`. */
  locale?: string | undefined;
  /** The voice that reads answers aloud (`createSpeech`); without one, answers have no read-aloud button. */
  speech?: SpeechReader | undefined;
  /**
   * Draws a document's thumbnail (a PDF's first page, a photograph): a product that can read its own documents passes
   * one; without it, Guadua draws the file's kind.
   */
  renderFile?: ((file: ChatFile, options: { onRemove?: (() => void) | undefined }) => ReactNode) | undefined;
  /** Opens a document over the conversation. `ChatThread` sets it when it is given `readFile`. */
  openFile?: ((file: ChatFile) => void) | undefined;
  /**
   * Reads one of the assistant's steps into words: what it did and on what («Revisó la consulta · 12 de marzo»). What
   * it returns undefined for, and without it, reads as `defaultStepReading` says, from the step's kind. Guadua never
   * shows a tool's name.
   */
  readStep?: ((step: ChatStep) => StepReading | undefined) | undefined;
  /** Names several steps in a row that read alike as one line («Revisó 8 consultas»). */
  readSteps?: ((steps: readonly ChatStep[], title: string) => string | undefined) | undefined;
  /** How a step's record reads in its dialog: the product's field names and values. */
  reading?: ReadingOptions | undefined;
  /**
   * What the address of an answer's link means when it is no page of the web. The address comes from a model: answer
   * only for the ones the product knows. For any other, and without it, the link's words are text.
   */
  linkOf?: ((address: string) => AnswerLink | undefined) | undefined;
}

/** The settings as the blocks read them: every word filled in. */
export interface ResolvedChatSettings extends Omit<ChatSettings, 'labels' | 'renderLink' | 'locale'> {
  labels: ChatLabels;
  renderLink: RenderLink;
  locale: string;
}

const DEFAULTS: ResolvedChatSettings = { labels: CHAT_SPANISH, renderLink: plainLink, locale: 'es-CO' };

const ChatSettingsContext = createContext<ResolvedChatSettings>(DEFAULTS);

/**
 * The chat's shared settings for every block inside it. Settings nest: an inner provider changes only what it names.
 *
 * @example
 * <ChatProvider labels={CHAT_ENGLISH} renderLink={(props) => <Link to={props.href} {...props} />} face={ArbiFace}>
 *   <ChatLayout … />
 * </ChatProvider>
 */
export function ChatProvider({ children, ...settings }: ChatSettings & { children: ReactNode }) {
  const outer = useContext(ChatSettingsContext);
  const {
    labels,
    renderLink,
    face,
    locale,
    speech,
    renderFile,
    openFile,
    readStep,
    readSteps,
    reading,
    linkOf,
  } = settings;
  const value = useMemo<ResolvedChatSettings>(
    () => ({
      labels: labels ? { ...outer.labels, ...labels } : outer.labels,
      renderLink: renderLink ?? outer.renderLink,
      locale: locale ?? outer.locale,
      face: face ?? outer.face,
      speech: speech ?? outer.speech,
      renderFile: renderFile ?? outer.renderFile,
      openFile: openFile ?? outer.openFile,
      readStep: readStep ?? outer.readStep,
      readSteps: readSteps ?? outer.readSteps,
      reading: reading ?? outer.reading,
      linkOf: linkOf ?? outer.linkOf,
    }),
    [
      outer,
      labels,
      renderLink,
      face,
      locale,
      speech,
      renderFile,
      openFile,
      readStep,
      readSteps,
      reading,
      linkOf,
    ]
  );
  return <ChatSettingsContext value={value}>{children}</ChatSettingsContext>;
}

/**
 * The chat's settings where a block reads them, with the block's own `labels` over the provider's.
 *
 * @example
 * const { labels, renderLink } = useChatSettings(props.labels);
 */
export function useChatSettings(labels?: Partial<ChatLabels>): ResolvedChatSettings {
  const settings = useContext(ChatSettingsContext);
  return useMemo(
    () => (labels ? { ...settings, labels: { ...settings.labels, ...labels } } : settings),
    [settings, labels]
  );
}

/** The assistant's face at a size; without the product's, a quiet disc of Arbol's gold keeps its place. */
export function ChatFace({ className, alive = false }: { className: string; alive?: boolean }) {
  const { face: Face } = useChatSettings();
  if (!Face) {
    return (
      <span aria-hidden="true" className={`bg-bloom-pale inline-block shrink-0 rounded-full ${className}`} />
    );
  }
  return <Face className={className} alive={alive} />;
}
