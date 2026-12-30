/**
 * The data a conversation with an assistant is drawn from. These are view types only: what a screen shows, with no
 * transport in them. A product fills them from its own backend, or from eve with `@arbol-ai/guadua/chat/eve`.
 */
import type { ReactNode } from 'react';

import type { IconName } from '../components/icon/icon';
import type { AnswerSource } from './answer-text/answer-text';

/** Who wrote a message: the person (`user`) or the assistant (`assistant`). */
export type ChatRole = 'user' | 'assistant';

/** A document a question carried, or one the assistant made: its name, its kind, and where it can be read. */
export interface ChatFile {
  /** The file's name, as the person sees it. */
  name: string;
  /** Its media type: `application/pdf`, `image/png`… */
  mediaType: string;
  /** The product's id for it, once it is kept. */
  id?: string | undefined;
  /** Where it opens in a tab of its own, when it has a page. */
  href?: string | undefined;
}

/** A page the assistant read for an answer: its title, its address and, when known, its date. */
export type ChatSource = AnswerSource;

/** What a step does, in words a person uses: never a tool's name. */
export type ChatStepKind = 'web' | 'read' | 'write' | 'expert' | 'other';

/**
 * One thing the assistant did for an answer: a call, as it went and came. `name` is the tool's name, which the product
 * reads into words with `readStep`; Guadua never shows it.
 */
export interface ChatStep {
  /** The call's id. */
  id: string;
  /** The tool's name (`web_search`, `folium__getConsultation`). */
  name: string;
  /** What kind of step it is, when the source already knows; otherwise `readStep` decides. */
  kind?: ChatStepKind | undefined;
  /** It is still running. */
  live: boolean;
  /** It ended without doing what it was asked. */
  failed: boolean;
  /** What it was asked, as it went. */
  input: unknown;
  /** What it answered, as it came back. */
  output: unknown;
}

/** A step as a person reads it: what kind it is, its line, and what tells it from the others on that line. */
export interface StepReading {
  kind: ChatStepKind;
  /** What it did or is doing: «Revisó la consulta», «Buscando en internet». */
  title: string;
  /** The record it read or the words it searched with: «Marta Gómez · 7 dic.». */
  detail?: string | undefined;
}

/**
 * Reads one of the product's own steps into words: its line is enough («Revisó la consulta»). What it leaves out, and
 * every step it returns undefined for, reads as `defaultStepReading` says. Guadua never shows a tool's name.
 */
export type ReadStep = (
  step: ChatStep
) => (Pick<StepReading, 'title'> & Partial<Omit<StepReading, 'title'>>) | undefined;

/** One labelled number of a chart. */
export interface ChatChartPoint {
  label: string;
  value: number;
  /**
   * The number it is compared with: on a line that compares, the same day of the week before; on `periods`, what was
   * expected; on `cumulative`, the target; on `mirror`, the right-hand series.
   */
  versus?: number | undefined;
  /** On `periods`, a period still to come, drawn hatched. */
  projected?: boolean | undefined;
  /** On `diverging`, a group the reading is about, drawn in the series' colour while the rest stay quiet. */
  highlight?: boolean | undefined;
}

/** A band an agreement allows, as percentages of what was expected: 90 and 110. A null ceiling has no top. */
export interface ChatChartBand {
  floor: number;
  ceiling: number | null;
}

/** One small multiple of a `tiles` chart: a subject and its points over the same periods as the others. */
export interface ChatChartGroup {
  title: string;
  /** Quieter, after the title: its codes. */
  detail?: string | undefined;
  points: readonly ChatChartPoint[];
}

/**
 * A chart an answer draws from numbers it was given: a bar for each label, a line through them, or, as a `breakdown`,
 * a row for each label with its figure, for names too long to stand under a bar or more of them than fit. The other
 * kinds are Guadua's drawn charts, for comparing against what was expected or agreed:
 *
 * - `rank`: the items that weigh most, ordered, each with its figure (`RankBars`).
 * - `periods`: a bar per period against its expected value (`versus`), with the agreed `band` and the periods to
 *   come `projected` (`PeriodBars`).
 * - `cumulative`: a running total against its target (`versus`), the `band` widening with it (`CumulativeLine`).
 * - `band`: each line's percentage of what was expected against the agreed `band`, with its state in words
 *   (`BandBullets`).
 * - `diverging`: how far each group stands from a reference, in percentage points, the `highlight`ed ones in colour
 *   (`DivergingBars`).
 * - `mirror`: two series per label, mirrored, named by `names` (`MirrorBars`).
 * - `tiles`: the same measure for several subjects over the same periods, a small multiple each (`groups`,
 *   `TrendTiles`).
 */
export interface ChatChartData {
  kind:
    | 'bar'
    | 'line'
    | 'breakdown'
    | 'rank'
    | 'periods'
    | 'cumulative'
    | 'band'
    | 'diverging'
    | 'mirror'
    | 'tiles';
  /** What it shows, as its caption. */
  title: string;
  /** The values' unit: «mmHg». */
  unit?: string | undefined;
  /** The points, oldest or first to the left; the rows of a breakdown, from the top. */
  points: readonly ChatChartPoint[];
  /**
   * A line that compares: what its points count and what their `versus` counts, each written at the end of its line,
   * «Esta semana» and «Semana pasada». Without them the points' `versus` is not drawn.
   */
  names?: { value: string; versus: string } | undefined;
  /** On `periods`, `cumulative` and `band`: the band an agreement allows. `band` without it reads 90 to 110. */
  band?: ChatChartBand | undefined;
  /** On `tiles`: the subjects, each with its points. */
  groups?: readonly ChatChartGroup[] | undefined;
  /**
   * The two series the brand colours (getarbol.com/design.md): `arbol` draws in gold what Arbol did, such as the
   * calls its agents made; `critical` draws in coral what cannot wait. `green` draws a data product's series in
   * teal and green (Ambar, Manglar). Without it the chart takes its container's tone, ink by default.
   */
  tone?: 'arbol' | 'critical' | 'green' | undefined;
}

/** A place an answer offers to open: «Abrir la consulta». */
export interface ChatLink {
  label: string;
  href: string;
  /** What the page holds, drawn when the person rests on the link in an answer: spans, as it is in a sentence. */
  preview?: (() => ReactNode) | undefined;
}

/** What the assistant did for one answer and where its facts come from. */
export interface ChatTurn {
  /** Each step, in the order it ran. */
  steps: readonly ChatStep[];
  /** The pages it read. */
  sources: readonly ChatSource[];
  /** The documents the question carried. */
  documents?: readonly ChatFile[] | undefined;
  /** Questions the assistant suggests next; the first waits in the empty field, Tab takes it. */
  followUps?: readonly string[] | undefined;
  /** A chart it drew. */
  chart?: ChatChartData | undefined;
  /** The charts it drew when they are several, after `chart`, in the order it gave them. */
  charts?: readonly ChatChartData[] | undefined;
  /** Places it offers to open. */
  links?: readonly ChatLink[] | undefined;
}

/** «‹ 2 de 3 ›»: which version of a question or an answer shows, and the way to the others. */
export interface ChatBranch {
  /** The version shown, counted from 0. */
  index: number;
  total: number;
  onChoose: (index: number) => void;
}

/** One message of a conversation, as the thread draws it. */
export interface ChatMessage {
  /** The message's id; a question without one cannot be edited. */
  id?: string | undefined;
  role: ChatRole;
  /** What it says, in Markdown for an answer and plain text for a question. */
  text: string;
  /** When the question was sent, or the answer finished, in milliseconds. */
  at?: number | undefined;
  /** The documents a question carried. */
  files?: readonly ChatFile[] | undefined;
  /** What the assistant did for this answer. */
  turn?: ChatTurn | undefined;
  /** How long the assistant worked on this answer, in seconds. */
  thought?: number | undefined;
  /** Every attempt at this answer, the last one included, when it was asked for again. */
  versions?: readonly ChatMessage[] | undefined;
  /** A changed question: which version shows, and the way to the others. */
  branch?: ChatBranch | undefined;
  /** Anything the product shows under an answer, after Guadua's own. */
  details?: ReactNode;
}

/** Where a conversation's answer stands. */
export type ChatStatus = 'idle' | 'resuming' | 'busy';

/**
 * A change the assistant waits for the person to approve, as the source gives it: the tool it would call and what it
 * would send. A product names it in words (`describeApprovals`) before the dock shows it.
 */
export interface ChatApproval {
  /** The interaction's id, which the answer names. */
  id: string;
  /** The tool it would call. */
  name: string;
  /** What it would send. */
  input: unknown;
}

/**
 * Something the assistant asks of the person that is not an approval: to connect an account (`sign-in`), or to answer
 * a question with options.
 */
export interface ChatInteraction {
  id: string;
  kind: 'sign-in' | 'question' | 'other';
  /** What it asks, when the source names it. */
  title?: string | undefined;
  /** The account's name, for a sign-in. */
  service?: string | undefined;
  /** Where the person goes to answer it; only an `https:` address opens. */
  url?: string | undefined;
  /** The answers it offers, each with what choosing it means when the assistant says so. */
  options?: readonly { id: string; label: string; description?: string | undefined }[] | undefined;
}

/** One of the person's conversations, as the history lists it. */
export interface ChatConversation {
  id: string;
  /** Its name; `null` until the first question or the person names it. */
  title: string | null;
  createdAt: string;
  /** Its latest activity, as an ISO instant: the history groups by it. */
  updatedAt: string;
  /** Every conversation of its family when a question in it was changed: the history lists the family once. */
  family?: readonly string[] | undefined;
  /** When it was pinned: pinned conversations sit on top, the last pinned first. */
  pinnedAt?: string | null | undefined;
  /** When it was archived: it leaves the list until taken back. */
  archivedAt?: string | null | undefined;
}

/** A reminder the person asked the assistant for that came due. */
export interface ChatReminder {
  id: string;
  /** What to do. */
  text: string;
  /** When it came due, as an ISO instant. */
  dueAt: string;
  /** Where to go for it: a patient, a consultation, the conversation it was asked in. */
  links?: readonly ChatLink[] | undefined;
}

/** A document the assistant made for the person, in their library. */
export interface ChatDocument {
  id: string;
  name: string;
  mediaType: string;
  sizeBytes: number;
  /** When it was saved, as an ISO instant. */
  createdAt: string;
  /** What it holds, in a sentence. */
  summary?: string | undefined;
  /** The person's alone, or shared with their organization. */
  scope: 'personal' | 'organization';
}

/** Something the assistant keeps because the person asked it to: a preference of theirs, or how their organization works. */
export interface ChatNote {
  id: string;
  text: string;
  /** When it was saved, as an ISO instant. */
  createdAt: string;
  /** The person's alone, or everyone's in their organization. */
  scope: 'personal' | 'organization';
}

/** A record the composer's `@` menu offers, and the mention it leaves in a question. */
export interface ChatMention {
  id: string;
  /** What kind of record: `patient`, `agent`… The product's own words. */
  kind: string;
  /** Its name, as the mention reads. */
  label: string;
  /** A second line saying what it is. */
  detail?: string | undefined;
  /** What stands for it in the menu, such as a person's face. */
  face?: ReactNode;
}

/** What the question is about, over the field, with a way to take it off. */
export interface ChatContext {
  /** Its name: the part of the page pointed at, the record on screen. */
  label: string;
  /** What it is, in a word or two before its name («En pantalla»). */
  lead?: string | undefined;
  onClear: () => void;
}

/** A shortcut a question that starts with «/» offers: its key and the words it writes. */
export interface ChatShortcut {
  key: string;
  text: string;
}

/** A way in from the welcome: a question sent as it is, or, without one, the field to write one in. */
export interface ChatSuggestion {
  label: string;
  /** One of Guadua's icons. */
  icon?: IconName | undefined;
  question?: string | undefined;
}

/**
 * Live help beside something happening now (a consultation being recorded): whether it is on, and what the last look
 * found: questions a tap asks, their topic, and reminders of what has not been covered yet.
 */
export interface ChatLive {
  on: boolean;
  onChange: (on: boolean) => void;
  topic: string;
  questions: readonly string[];
  tips: readonly string[];
  /** What the tips are about: a new key brings back tips the person closed. Default: the tips' own words. */
  tipsKey?: string | undefined;
  /** The switch's name. */
  switchLabel?: string | undefined;
  /** Whether the room is being heard: off, nothing pulses as if listening. Default true. */
  listening?: boolean | undefined;
  /** The part of the page the person pointed at, shown in the field until taken off. */
  context?: ChatContext | null | undefined;
}

/** One question of the conversation in the side panel: what the assistant did for its answer. */
export interface ChatPanelGroup {
  /** The answer's id. */
  id: string;
  question: string;
  at?: number | undefined;
  turn: ChatTurn;
}
