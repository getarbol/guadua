/**
 * Header tabs for the Guadua docs site, same idea as docs.getarbol.com's
 * product tabs: one tab per area, sidebar scoped to that folder.
 *
 * Home holds the idea and the guides (Start, Foundations, Brand, Patterns,
 * For agents, Internals). Components, Blocks and Chat are the library's
 * catalogs, each with its own rail of pages.
 */
export type SectionId = '' | 'components' | 'blocks' | 'chat';

export const SECTIONS: { id: SectionId; label: string; href: string }[] = [
  { id: '', label: 'Home', href: '/' },
  { id: 'components', label: 'Components', href: '/components/' },
  { id: 'blocks', label: 'Blocks', href: '/blocks/' },
  { id: 'chat', label: 'Chat', href: '/chat/' },
];

/** Folders that belong to the Home tab (not a library catalog). */
const HOME_ROOTS = new Set([
  'start',
  'foundations',
  'brand',
  'patterns',
  'for-agents',
  'internals',
  'changelog',
]);

/** The tab a path belongs to: its first segment, or Home. */
export function sectionOf(path: string): SectionId {
  const segment = path.replace(/\/$/, '').split('/').filter(Boolean)[0] ?? '';
  if (segment === 'components' || segment === 'blocks' || segment === 'chat') {
    return segment;
  }
  return '';
}

/** Whether an href belongs under the Home tab. */
export function isHomeHref(href: string): boolean {
  const trimmed = href.replace(/\/$/, '') || '/';
  if (trimmed === '/') return true;
  const segment = trimmed.split('/').filter(Boolean)[0] ?? '';
  return HOME_ROOTS.has(segment);
}
