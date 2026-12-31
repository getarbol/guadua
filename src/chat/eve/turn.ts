import { showsActivity } from 'eve/events';
import type { EveMessagePart, EveToolPart } from 'eve/react';

import type {
  ChatChartBand,
  ChatChartData,
  ChatChartGroup,
  ChatChartPoint,
  ChatLink,
  ChatSource,
  ChatStep,
  ChatStepKind,
  ChatTurn,
} from '../types';

/** The states of a call still under way: its step is live. */
export const LIVE_STATES: ReadonlySet<string> = new Set([
  'streaming',
  'requested',
  'running',
  'approval',
  'blocked',
]);

/** The states of a call that did not get done. */
export const FAILED_STATES: ReadonlySet<string> = new Set(['rejected', 'cancelled', 'failed']);

/** The calls that read the web, by name. */
export const WEB_TOOLS: ReadonlySet<string> = new Set(['research', 'search-web', 'web_search', 'fetch']);

/** An operation's name that changes something: everything else a connection does is a read. */
const WRITE = /^(create|save|update|fill|delete|rewrite|register|record|send|remove)/u;

/** The assistant's own bookkeeping: its reminders, its notes, the person's templates and eve's searches. */
const OWN = /^(?:eve|personal|schedule|shared)__/u;

/**
 * What kind of step a call is, as Guadua guesses it from its name: the web, an expert (a subagent), a read or a write
 * through a connection (`<connection>__<operation>`), or other (the assistant's own bookkeeping, left out by default).
 *
 * @example
 * eveStepKind(part) // 'read' for `folium__listPatients`
 */
export function eveStepKind(part: EveToolPart): ChatStepKind {
  if (WEB_TOOLS.has(part.name)) {
    return 'web';
  }
  if (part.kind === 'agent') {
    return 'expert';
  }
  const separator = part.name.lastIndexOf('__');
  if (separator === -1 || OWN.test(part.name)) {
    return 'other';
  }
  return WRITE.test(part.name.slice(separator + 2)) ? 'write' : 'read';
}

/** What the assistant's presentation call says about its answer: the sources, its charts, follow-ups, where to go. */
export interface EvePresentation {
  sources?: readonly ChatSource[];
  chart?: ChatChartData;
  /** Several charts, which an agent names `charts` or `plots`. */
  charts?: readonly ChatChartData[];
  followUps?: readonly string[];
  links?: readonly ChatLink[];
  [field: string]: unknown;
}

/** How an eve turn is read into the chat's terms. */
export interface EveTurnOptions {
  /** The call that presents the answer, whose output is an `EvePresentation`. Default `presentation`. */
  presentation?: string | undefined;
  /** The kind of a call. Default `eveStepKind`. */
  kindOf?: ((part: EveToolPart) => ChatStepKind) | undefined;
  /** Whether a call shows as a step. Default: every call eve shows as activity whose kind is not `other`. */
  shows?: ((part: EveToolPart, kind: ChatStepKind) => boolean) | undefined;
  /** The links the answer offers, from its presentation (a page of the product). Default its `links`. */
  linksOf?: ((presentation: EvePresentation) => readonly ChatLink[] | undefined) | undefined;
}

const CHART_KINDS: ReadonlySet<unknown> = new Set([
  'bar',
  'line',
  'breakdown',
  'rank',
  'periods',
  'cumulative',
  'band',
  'diverging',
  'mirror',
  'tiles',
]);

const CHART_TONES: ReadonlySet<unknown> = new Set(['arbol', 'critical', 'green']);

function isChartTone(tone: unknown): tone is NonNullable<ChatChartData['tone']> {
  return CHART_TONES.has(tone);
}

function isChartKind(kind: unknown): kind is ChatChartData['kind'] {
  return CHART_KINDS.has(kind);
}

/** A chart's points, as far as they are labelled numbers. */
function pointsOf(points: readonly unknown[]): ChatChartPoint[] {
  const read: ChatChartPoint[] = [];
  for (const point of points) {
    if (typeof point !== 'object' || point === null) {
      continue;
    }
    const fields: Record<string, unknown> = { ...point };
    const { label, value: amount, versus, projected, highlight } = fields;
    if (typeof label !== 'string' || typeof amount !== 'number') {
      continue;
    }
    const chartPoint: ChatChartPoint = { label, value: amount };
    if (typeof versus === 'number') {
      chartPoint.versus = versus;
    }
    if (projected === true) {
      chartPoint.projected = true;
    }
    if (highlight === true) {
      chartPoint.highlight = true;
    }
    read.push(chartPoint);
  }
  return read;
}

/** The names of a line that compares, when both are written. */
function namesOf(names: unknown): ChatChartData['names'] {
  if (typeof names !== 'object' || names === null) {
    return undefined;
  }
  const fields: Record<string, unknown> = { ...names };
  const { value, versus } = fields;
  return typeof value === 'string' && typeof versus === 'string' ? { value, versus } : undefined;
}

/** The band of a chart, when both ends are numbers or the ceiling is null. */
function bandOf(band: unknown): ChatChartBand | undefined {
  if (typeof band !== 'object' || band === null) {
    return undefined;
  }
  const fields: Record<string, unknown> = { ...band };
  const { floor, ceiling } = fields;
  if (typeof floor !== 'number') {
    return undefined;
  }
  if (ceiling === null || ceiling === undefined) {
    return { floor, ceiling: null };
  }
  return typeof ceiling === 'number' ? { floor, ceiling } : undefined;
}

/** The subjects of a small multiple, each with a title and labelled numbers. */
function groupsOf(groups: unknown): ChatChartGroup[] | undefined {
  if (!Array.isArray(groups)) {
    return undefined;
  }
  const items: readonly unknown[] = groups;
  return items.flatMap((item) => {
    if (typeof item !== 'object' || item === null) {
      return [];
    }
    const fields: Record<string, unknown> = { ...item };
    const { title, detail, points } = fields;
    if (typeof title !== 'string' || !Array.isArray(points)) {
      return [];
    }
    return [{ title, detail: typeof detail === 'string' ? detail : undefined, points: pointsOf(points) }];
  });
}

/** A chart the agent drew, when it is one: a kind, a title and labelled numbers. */
function chartOf(value: unknown): ChatChartData | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }
  const record: Record<string, unknown> = { ...value };
  const { kind, title, unit, points, names, tone, band, groups } = record;
  if (!isChartKind(kind) || typeof title !== 'string') {
    return undefined;
  }
  // A small multiple carries its figures in its groups; every other chart, in its points.
  if (kind !== 'tiles' && !Array.isArray(points)) {
    return undefined;
  }
  return {
    kind,
    title,
    unit: typeof unit === 'string' ? unit : undefined,
    points: Array.isArray(points) ? pointsOf(points) : [],
    names: namesOf(names),
    band: bandOf(band),
    groups: groupsOf(groups),
    tone: isChartTone(tone) ? tone : undefined,
  };
}

/** The charts of a list the agent drew, each as far as it is one. */
function chartsOf(value: unknown): ChatChartData[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: readonly unknown[] = value;
  return items.map(chartOf).filter((chart) => chart !== undefined);
}

/** The presentation's output, when it is an object: a call's output is whatever the agent answered. */
function presentationOf(output: unknown): EvePresentation | undefined {
  if (typeof output !== 'object' || output === null || Array.isArray(output)) {
    return undefined;
  }
  const record: Record<string, unknown> = { ...output };
  const presentation: EvePresentation = {};
  if (Array.isArray(record.sources)) {
    presentation.sources = record.sources.filter(
      (source): source is ChatSource =>
        typeof source === 'object' && source !== null && 'url' in source && 'title' in source
    );
  }
  if (Array.isArray(record.followUps)) {
    presentation.followUps = record.followUps.filter((question) => typeof question === 'string');
  }
  if (Array.isArray(record.links)) {
    presentation.links = record.links.filter(
      (link): link is ChatLink =>
        typeof link === 'object' && link !== null && 'href' in link && 'label' in link
    );
  }
  // Some agents name it `plot`, and several of them `plots`.
  const chart = chartOf(record.chart ?? record.plot);
  if (chart) {
    presentation.chart = chart;
  }
  const charts = chartsOf(record.charts ?? record.plots);
  if (charts.length > 0) {
    presentation.charts = charts;
  }
  for (const [field, value] of Object.entries(record)) {
    if (!(field in presentation)) {
      presentation[field] = value;
    }
  }
  return presentation;
}

function isTool(part: EveMessagePart): part is EveToolPart {
  return part.type === 'tool';
}

/**
 * What an answer's presentation calls say together. An agent usually presents once; one that draws its charts from
 * inside a program and names its follow-ups afterwards presents twice, so a later call adds to the earlier ones and
 * replaces only what it names again.
 */
function presentedBy(tools: readonly EveToolPart[], name: string): EvePresentation | undefined {
  const said: EvePresentation = {};
  let presented = false;
  for (const part of tools) {
    if (part.name !== name || part.state !== 'completed') {
      continue;
    }
    const presentation = presentationOf(part.output);
    if (presentation) {
      Object.assign(said, presentation);
      presented = true;
    }
  }
  return presented ? said : undefined;
}

/**
 * One answer's work, from its eve message parts (the subagents' calls and a program's included): its steps, the
 * sources and charts its presentation names, and the questions it expects next.
 *
 * @example
 * const turn = eveTurnOf(message.parts, { linksOf: (p) => (p.openPage ? [{ label: 'Abrir', href: p.openPage }] : []) });
 */
export function eveTurnOf(parts: readonly EveMessagePart[], options: EveTurnOptions = {}): ChatTurn {
  const presentationName = options.presentation ?? 'presentation';
  const kindOf = options.kindOf ?? eveStepKind;
  const shows =
    options.shows ?? ((part: EveToolPart, kind: ChatStepKind) => showsActivity(part) && kind !== 'other');
  const tools = parts.filter(isTool);
  const presentation = presentedBy(tools, presentationName);
  const steps: ChatStep[] = [];
  for (const part of tools) {
    if (part.name === presentationName) {
      continue;
    }
    const kind = kindOf(part);
    if (!shows(part, kind)) {
      continue;
    }
    steps.push({
      id: part.callId,
      name: part.name,
      kind,
      live: LIVE_STATES.has(part.state),
      failed: FAILED_STATES.has(part.state),
      input: part.input,
      output: part.output,
    });
  }
  const links = presentation ? (options.linksOf?.(presentation) ?? presentation.links) : undefined;
  return {
    steps,
    sources: presentation?.sources ?? [],
    followUps: presentation?.followUps,
    chart: presentation?.chart,
    charts: presentation?.charts,
    links,
  };
}
