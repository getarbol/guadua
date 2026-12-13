import type { ReactNode } from 'react';

/** One name of a {@link ThreadMap}. */
export interface ThreadMapNode {
  /** Unique in the whole map, not only in its column. */
  id: string;
  name: string;
  /** What supports the name: a count, its kind, a pill that says what is wrong. A picked thread's `label` replaces it. */
  detail?: ReactNode;
  /** Its mark, 28 px (`size-7`). A name with a mark takes two lines; without one, its detail goes at the end of its line. */
  mark?: ReactNode;
  /** Its page. A `single` map and the phone's list open it. */
  href?: string;
}

/** One column of a {@link ThreadMap}: its title and its names, top to bottom. */
export interface ThreadMapColumn {
  title: string;
  nodes: ThreadMapNode[];
}

/**
 * What joins two names, whatever their columns. Between neighbours it is a thread. One that skips a column is not
 * drawn, since it would cross the names between, but picking either end still lights the other: link a group with
 * what it reaches two columns away, and its threads are followed to their end.
 */
export interface ThreadMapLink {
  /** The name on the left. */
  from: string;
  /** The name on the right. */
  to: string;
  /** How much goes through it (people, calls, orders), against the heaviest of the map. It sets the thread's width. */
  weight?: number;
  /** Outside the usual way, such as something given to one person alone: a dashed thread. */
  separate?: boolean;
  /** What the link means, written at its other end while one end is picked: «Solo consulta». */
  label?: string;
}

/** What stays bright while a name is picked or pointed at. */
export interface ThreadGlow {
  nodes: Set<string>;
  /** What each bright name says in place of its detail. */
  labels: Map<string, string>;
}

/** One thread, ready to draw. */
export interface Thread {
  key: string;
  link: ThreadMapLink;
  path: string;
  width: number;
}

const PLAIN_ROW = 40;
const MARKED_ROW = 60;
/** Between a name and where its thread starts, so a thread never touches a letter. */
const CLEAR = 8;
/** Threads of one name leave it this far apart, up to `FAN` in all, so the eye can follow one. */
const PORT = 5;
const FAN = 22;
/** Under this width the columns take room from the space between them, and names are written smaller. */
const ROOMY = 1080;

export function isRoomy(width: number): boolean {
  return width >= ROOMY;
}

/** Whether a column's names carry marks: then each takes two lines, and without them one. */
export function isMarked({ nodes }: ThreadMapColumn): boolean {
  return nodes.some(({ mark }) => Boolean(mark));
}

/** How tall one name of a column is: every name of it, so the column reads as one list. */
export function rowHeight(column: ThreadMapColumn): number {
  return isMarked(column) ? MARKED_ROW : PLAIN_ROW;
}

/** Where each column starts and how wide it is, as fractions of the map. Columns and the gaps between them share it. */
export function columnPlaces(count: number, width: number): { left: number; width: number }[] {
  const columnToGap = isRoomy(width) ? 1 : 1.4;
  const gap = 1 / (columnToGap * count + count - 1);
  const own = gap * columnToGap;
  return Array.from({ length: count }, (_, at) => ({ left: at * (own + gap), width: own }));
}

/** How high the map is, and where the middle of each name falls, counted from its top. */
export function placeNodes(
  columns: ThreadMapColumn[],
  isSingle: boolean
): { height: number; middles: Map<string, number> } {
  const height = Math.max(0, ...columns.map((column) => column.nodes.length * rowHeight(column)));
  const middles = new Map<string, number>();
  for (const column of columns) {
    // A whole map spreads every column over its height; one record's few names stay together, in the middle.
    const step = isSingle ? rowHeight(column) : height / Math.max(1, column.nodes.length);
    const top = (height - step * column.nodes.length) / 2;
    for (const [at, node] of column.nodes.entries()) {
      middles.set(node.id, top + (at + 0.5) * step);
    }
  }
  return { height, middles };
}

/** How far from the middle of its name each of its threads leaves, in the order of where they go: they never cross. */
function portsOf(links: ThreadMapLink[], end: 'from' | 'to', middles: Map<string, number>) {
  const other = end === 'from' ? 'to' : 'from';
  const byName = new Map<string, ThreadMapLink[]>();
  for (const link of links) {
    byName.set(link[end], [...(byName.get(link[end]) ?? []), link]);
  }
  const ports = new Map<ThreadMapLink, number>();
  for (const mine of byName.values()) {
    const ordered = mine.toSorted((a, b) => (middles.get(a[other]) ?? 0) - (middles.get(b[other]) ?? 0));
    const gap = Math.min(PORT, FAN / ordered.length);
    for (const [at, link] of ordered.entries()) {
      ports.set(link, (at - (ordered.length - 1) / 2) * gap);
    }
  }
  return ports;
}

/** Every thread between neighbouring columns, as a curve that leaves one name and arrives at the other level. */
export function layThreads({
  columns,
  links,
  middles,
  width,
}: {
  columns: ThreadMapColumn[];
  links: ThreadMapLink[];
  middles: Map<string, number>;
  width: number;
}): Thread[] {
  const places = columnPlaces(columns.length, width);
  const columnOf = new Map(columns.flatMap(({ nodes }, at) => nodes.map(({ id }) => [id, at] as const)));
  const drawn = links.filter(({ from, to }) => {
    const start = columnOf.get(from);
    return start !== undefined && columnOf.get(to) === start + 1;
  });
  const heaviest = Math.max(1, ...drawn.map(({ weight = 1 }) => weight));
  const leaving = portsOf(drawn, 'from', middles);
  const arriving = portsOf(drawn, 'to', middles);
  return drawn.map((link) => {
    const at = columnOf.get(link.from) ?? 0;
    const start = places[at] ?? { left: 0, width: 0 };
    const end = places[at + 1] ?? { left: 1, width: 0 };
    const x1 = (start.left + start.width) * width + CLEAR;
    const x2 = end.left * width - CLEAR;
    const y1 = (middles.get(link.from) ?? 0) + (leaving.get(link) ?? 0);
    const y2 = (middles.get(link.to) ?? 0) + (arriving.get(link) ?? 0);
    const half = (x1 + x2) / 2;
    return {
      key: `${link.from} ${link.to} ${link.separate ? 'separate' : 'usual'}`,
      link,
      path: `M${x1},${y1} C${half},${y1} ${half},${y2} ${x2},${y2}`,
      // The square root keeps a group of sixty from looking twenty times one of three.
      width: 0.75 + 1.25 * Math.sqrt((link.weight ?? 1) / heaviest),
    };
  });
}

/** What a name is linked to, and what each link says there. */
export function linkedTo(id: string, links: ThreadMapLink[]): { id: string; label: string | undefined }[] {
  return links
    .filter(({ from, to }) => from === id || to === id)
    .map(({ from, to, label }) => ({ id: from === id ? to : from, label }));
}

/** The picked name and everything linked to it. A thread is bright when both its ends are. */
export function glowOf(id: string, links: ThreadMapLink[]): ThreadGlow {
  const linked = linkedTo(id, links);
  const labels = new Map<string, string>();
  for (const { id: other, label } of linked) {
    if (label) {
      // Two ways to the same name are both said.
      const said = labels.get(other);
      labels.set(other, said ? `${said}, ${label}` : label);
    }
  }
  return { nodes: new Set([id, ...linked.map((other) => other.id)]), labels };
}
