import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

import { SegmentedChoice } from '../segmented-choice/segmented-choice';
import { plainLink } from '../shell/nav-link';
import type { RenderLink } from '../shell/nav-link';
import {
  columnPlaces,
  glowOf,
  isMarked,
  isRoomy,
  layThreads,
  linkedTo,
  placeNodes,
  rowHeight,
} from './thread-layout';
import type { ThreadGlow, ThreadMapColumn, ThreadMapLink, ThreadMapNode } from './thread-layout';

export type { ThreadMapColumn, ThreadMapLink, ThreadMapNode } from './thread-layout';

/** The words a {@link ThreadMap} says on its own. */
export interface ThreadMapLabels {
  /** What a name is linked to, for a screen reader. Default «Unido a {names}». */
  linkedTo: (names: string) => string;
  /** A name nothing is linked to. Default «Sin nada que lo una». */
  alone: string;
  /** Names the choice of column on a phone. Default «Ver». */
  view: string;
}

const LABELS: ThreadMapLabels = {
  linkedTo: (names) => `Unido a ${names}`,
  alone: 'Sin nada que lo una',
  view: 'Ver',
};

/** Under this width the threads have no room to be followed: the map reads as a list. */
const NARROW = 640;

/** A name something is linked to, and what the link says. */
interface Linked {
  id: string;
  name: string;
  label: string | undefined;
}

interface Drawn {
  columns: ThreadMapColumn[];
  links: ThreadMapLink[];
  renderLink: RenderLink;
  /** What a name is linked to: what the threads say, for the words that say it too. */
  linkedOf: (id: string) => Linked[];
  words: ThreadMapLabels;
}

/** What a name is linked to, in a sentence. */
function describe(linked: Linked[], words: ThreadMapLabels): string {
  if (linked.length === 0) {
    return words.alone;
  }
  return words.linkedTo(linked.map(({ name, label }) => (label ? `${name} (${label})` : name)).join(', '));
}

/** A name with its mark and what supports it, on one line or two. */
function NodeFace({
  node,
  says,
  isOneLine,
  isSmall,
}: {
  node: ThreadMapNode;
  says?: string;
  isOneLine: boolean;
  isSmall: boolean;
}) {
  const detail = says ?? node.detail;
  return (
    <>
      {node.mark && (
        <span aria-hidden="true" className="shrink-0">
          {node.mark}
        </span>
      )}
      <span className={`min-w-0 flex-1 ${isOneLine ? 'flex items-baseline justify-between gap-3' : 'block'}`}>
        <span
          className={`title-serif block truncate ${isSmall ? 'text-[18px] leading-[1.4]' : 'text-[22px] leading-[1.2]'}`}
        >
          {node.name}
        </span>
        {detail && (
          <span
            className={`block truncate text-[13px] leading-[1.5] ${isOneLine ? 'max-w-[60%] shrink-0' : ''} ${says ? 'text-ink' : 'text-muted'}`}
          >
            {detail}
          </span>
        )}
      </span>
    </>
  );
}

/** The map itself: names in columns and, behind them, a thread for each pair that is linked. */
function Drawing({
  columns,
  links,
  renderLink,
  linkedOf,
  words,
  width,
  isSingle,
  selected,
  onSelect,
}: Drawn & {
  width: number;
  isSingle: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const ids = useId();
  const [pointed, setPointed] = useState<string | null>(null);
  const places = columnPlaces(columns.length, width);
  const { height, middles } = placeNodes(columns, isSingle);
  const threads = layThreads({ columns, links, middles, width });
  const picked = isSingle ? null : (selected ?? pointed);
  const glow: ThreadGlow | null = picked === null ? null : glowOf(picked, links);
  const isBright = ({ from, to }: ThreadMapLink) =>
    glow !== null && glow.nodes.has(from) && glow.nodes.has(to);
  const inInk = (link: ThreadMapLink) => isSingle || isBright(link);
  // The bright threads are drawn last, over the others.
  const ordered = threads.toSorted((a, b) => Number(isBright(a.link)) - Number(isBright(b.link)));

  const letGo = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && selected !== null) {
      event.stopPropagation();
      onSelect(null);
    }
  };

  const drawNode = (column: ThreadMapColumn, node: ThreadMapNode) => {
    const look = `flex w-full items-center gap-3 rounded-lg text-left transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
      glow && !glow.nodes.has(node.id) ? 'opacity-25' : ''
    } ${picked === node.id ? '[&_.title-serif]:underline [&_.title-serif]:decoration-1 [&_.title-serif]:underline-offset-[5px]' : ''}`;
    const says = glow?.labels.get(node.id);
    const isOneLine = !isMarked(column);
    const face = (
      <NodeFace node={node} says={says} isOneLine={isOneLine} isSmall={isOneLine || !isRoomy(width)} />
    );
    if (isSingle) {
      return node.href ? (
        renderLink({
          href: node.href,
          className: `${look} decoration-line-2 underline-offset-[5px] hover:[&_.title-serif]:underline`,
          children: face,
        })
      ) : (
        <span className={look}>{face}</span>
      );
    }
    return (
      <button
        type="button"
        aria-pressed={selected === node.id}
        aria-describedby={`${ids}${node.id}`}
        className={`${look} min-h-[34px] cursor-pointer`}
        onClick={() => {
          onSelect(selected === node.id ? null : node.id);
        }}
        onPointerEnter={({ pointerType }) => {
          if (pointerType === 'mouse') {
            setPointed(node.id);
          }
        }}
        onFocus={() => {
          setPointed(node.id);
        }}
        onBlur={() => {
          setPointed(null);
        }}
        onKeyDown={letGo}
      >
        {face}
      </button>
    );
  };

  return (
    <div>
      <div className="relative mb-3 h-5" aria-hidden="true">
        {columns.map(({ title }, at) => (
          <span
            key={title}
            className="text-muted absolute truncate text-[13px]"
            style={{ left: percent(places[at]?.left), width: percent(places[at]?.width) }}
          >
            {title}
          </span>
        ))}
      </div>
      <div
        className="relative"
        style={{ height }}
        onPointerLeave={() => {
          setPointed(null);
        }}
      >
        <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          {ordered.map(({ key, link, path, width: thickness }) => (
            <path
              key={key}
              d={path}
              fill="none"
              stroke={inInk(link) ? 'var(--color-ink)' : 'var(--color-line-2)'}
              strokeWidth={inInk(link) ? 1.4 : thickness}
              strokeDasharray={link.separate ? '3 4' : undefined}
              className={`transition-[opacity,stroke] duration-150 ${threadOpacity({ isSingle, isFaded: glow !== null && !isBright(link) })}`}
            />
          ))}
        </svg>
        {columns.map((column, at) => (
          <ul key={column.title} aria-label={column.title}>
            {column.nodes.map((node) => (
              <li
                key={node.id}
                className="absolute flex -translate-y-1/2 items-center"
                style={{
                  top: middles.get(node.id),
                  left: percent(places[at]?.left),
                  width: percent(places[at]?.width),
                  height: rowHeight(column),
                }}
              >
                {drawNode(column, node)}
                <span id={`${ids}${node.id}`} className="sr-only">
                  {describe(linkedOf(node.id), words)}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function percent(fraction = 0): string {
  return `${fraction * 100}%`;
}

function threadOpacity({ isSingle, isFaded }: { isSingle: boolean; isFaded: boolean }): string {
  if (isSingle) {
    return 'opacity-50';
  }
  return isFaded ? 'opacity-[0.16]' : '';
}

/** The same map on a phone: one column at a time, each name with what it is linked to in words. */
function LinkedList({ columns, renderLink, linkedOf, words, label }: Drawn & { label: string }) {
  const [shown, setShown] = useState('0');
  const column = columns[Number(shown)] ?? columns[0];
  const rowOf = (node: ThreadMapNode): ReactNode => (
    <>
      {node.mark && (
        <span aria-hidden="true" className="shrink-0 pt-0.5">
          {node.mark}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="title-serif text-[22px] leading-[1.2]">{node.name}</span>
          {node.detail && <span className="text-muted shrink-0 text-[13px]">{node.detail}</span>}
        </span>
        <span className="text-muted mt-1 block text-[14px] leading-[1.5]">
          {linkedOf(node.id).map(({ id, name, label: meaning }, at, all) => (
            <span key={id}>
              <span className="text-ink">{name}</span>
              {meaning && ` ${meaning}`}
              {at < all.length - 1 && '\u00A0· '}
            </span>
          ))}
          {linkedOf(node.id).length === 0 && words.alone}
        </span>
      </span>
    </>
  );
  return (
    <div>
      {columns.length > 1 && (
        <SegmentedChoice
          wide
          label={`${words.view}: ${label}`}
          value={shown}
          onChange={setShown}
          options={columns.map(({ title }, at) => ({ value: String(at), label: title }))}
        />
      )}
      <ul className="mt-2">
        {column?.nodes.map((node) => (
          <li key={node.id} className="border-hairline border-b last:border-b-0">
            {node.href ? (
              renderLink({
                href: node.href,
                className: 'focus-visible:outline-ink flex gap-3 rounded-lg py-4 focus-visible:outline-2',
                children: rowOf(node),
              })
            ) : (
              <span className="flex gap-3 py-4">{rowOf(node)}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Who reaches what, and through what: names in columns, joined by fine threads. It answers the question a table of
 * crosses cannot at a glance, «what does this touch?»: which applications a team opens and which systems they use,
 * which services a site gives and who pays for them.
 *
 * Pointing at a name, or focusing it, leaves bright only what it is linked to; a press keeps it so until the next
 * press or Escape. While it is picked, each linked name says what the link means (`label`) where its detail was. At
 * rest the threads are as quiet as the line between two rows and their width says how much goes through them; the
 * bright ones are ink. `single` draws one record's own threads, for its page: nothing to pick, every name a link.
 *
 * Under 640 px of its own width there is no room to follow a thread, so it becomes a list with the same links in words.
 *
 * It holds up to some fifteen names a column. For more, group them first: three hundred people are a dozen teams.
 *
 * @example
 * const [picked, setPicked] = useState<string | null>(null);
 * <ThreadMap
 *   label="Qué abre cada equipo"
 *   columns={[
 *     { title: 'Equipos', nodes: teams.map((team) => ({ id: team.id, name: team.name, detail: team.size })) },
 *     { title: 'Aplicaciones', nodes: apps.map((app) => ({ id: app.id, name: app.name, mark: <AppMark app={app} /> })) },
 *   ]}
 *   links={access.map(({ team, app, role }) => ({ from: team, to: app, label: role }))}
 *   selected={picked}
 *   onSelectedChange={setPicked}
 * />
 */
export function ThreadMap({
  label,
  columns,
  links,
  single = false,
  selected,
  onSelectedChange,
  renderLink = plainLink,
  labels,
  className = '',
}: {
  /** What the map shows, for a screen reader: «Qué abre cada equipo». */
  label: string;
  /** Two to four, left to right in the order the threads go. */
  columns: ThreadMapColumn[];
  links: ThreadMapLink[];
  /** One record's threads alone: all of them ink, its names links instead of buttons. */
  single?: boolean;
  /** The picked name's id, or `null` for none. Leave it out and the map keeps it on its own. */
  selected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** Draws a name's link with the product's router. Default: a plain `<a>`. */
  renderLink?: RenderLink;
  labels?: Partial<ThreadMapLabels>;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [kept, setKept] = useState<string | null>(null);
  const words = { ...LABELS, ...labels };
  const names = new Map(columns.flatMap(({ nodes }) => nodes.map(({ id, name }) => [id, name] as const)));

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setWidth(entry.contentRect.width);
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  const select = (id: string | null) => {
    setKept(id);
    onSelectedChange?.(id);
  };
  const linkedOf = (id: string): Linked[] =>
    linkedTo(id, links).flatMap((linked) => {
      const name = names.get(linked.id);
      return name ? [{ ...linked, name }] : [];
    });
  const drawn: Drawn = { columns, links, renderLink, linkedOf, words };

  return (
    <div ref={box} role="group" aria-label={label} className={className}>
      {width > 0 && width < NARROW && <LinkedList {...drawn} label={label} />}
      {width >= NARROW && (
        <Drawing
          {...drawn}
          width={width}
          isSingle={single}
          selected={selected === undefined ? kept : selected}
          onSelect={select}
        />
      )}
    </div>
  );
}
