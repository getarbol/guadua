import { showsActivity } from 'eve/events';
import type { EveMessagePart, EveToolPart } from 'eve/react';

import type { ChatChartData, ChatLink, ChatSource, ChatStep, ChatStepKind, ChatTurn } from '../types';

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
const WRITE = /^(create|update|delete|rewrite|register|record|send|remove)/u;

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
  if (separator === -1) {
    return 'other';
  }
  return WRITE.test(part.name.slice(separator + 2)) ? 'write' : 'read';
}

/** What the assistant's presentation call says about its answer: the sources, a chart, follow-ups, where to go. */
export interface EvePresentation {
  sources?: readonly ChatSource[];
  chart?: ChatChartData;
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

/** A chart the agent drew, when it is one: a kind, a title and labelled numbers. */
function chartOf(value: unknown): ChatChartData | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }
  const record: Record<string, unknown> = { ...value };
  const { kind, title, unit, points } = record;
  if ((kind !== 'bar' && kind !== 'line') || typeof title !== 'string' || !Array.isArray(points)) {
    return undefined;
  }
  const items: readonly unknown[] = points;
  const read: { label: string; value: number }[] = [];
  for (const point of items) {
    if (typeof point !== 'object' || point === null) {
      continue;
    }
    const fields: Record<string, unknown> = { ...point };
    const { label, value: amount } = fields;
    if (typeof label === 'string' && typeof amount === 'number') {
      read.push({ label, value: amount });
    }
  }
  return { kind, title, unit: typeof unit === 'string' ? unit : undefined, points: read };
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
  // Some agents name it `plot`.
  const chart = chartOf(record.chart ?? record.plot);
  if (chart) {
    presentation.chart = chart;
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
 * One answer's work, from its eve message parts (the subagents' calls included): its steps, the sources and chart its
 * presentation names, and the questions it expects next.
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
  const presented = tools.findLast((part) => part.name === presentationName && part.state === 'completed');
  const presentation = presentationOf(presented?.output);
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
    links,
  };
}
