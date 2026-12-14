/**
 * Cut the full-site sidebar Nimbus builds down to the page's header tab,
 * as docs.getarbol.com does with its product folders.
 */
import type { Breadcrumb, SidebarItem } from '@cloudflare/nimbus-docs/types';

import { isHomeHref, sectionOf, type SectionId } from './sections';

const trim = (href: string) => href.replace(/\/$/, '') || '/';

/** Every in-site href in an item, its own and its descendants'. */
function hrefs(item: SidebarItem): string[] {
  if (item.type !== 'group') return item.type === 'link' ? [trim(item.href)] : [];
  return [...(item.indexHref ? [trim(item.indexHref)] : []), ...item.children.flatMap(hrefs)];
}

const within =
  (prefix: string) =>
  (href: string): boolean =>
    href === prefix || href.startsWith(`${prefix}/`);

/** A group's landing page as the first link of its tab. */
function landing(group: Extract<SidebarItem, { type: 'group' }>): SidebarItem[] {
  if (!group.indexHref) return [];
  return [
    {
      type: 'link',
      label: group._indexLabel ?? 'Overview',
      href: group.indexHref,
      isCurrent: group.indexIsCurrent,
      order: -1,
    },
  ];
}

function matchesSection(item: SidebarItem, section: SectionId): boolean {
  const links = hrefs(item);
  if (links.length === 0) return false;
  if (section === '') return links.every(isHomeHref);
  const prefix = `/${section}`;
  return links.every(within(prefix));
}

/** The sidebar of the tab `path` is in. */
export function sectionSidebar(tree: SidebarItem[], path: string): SidebarItem[] {
  const section = sectionOf(path);
  // Home is several top-level groups (Start, Foundations, …), not one folder.
  if (section === '') {
    return tree.filter((item) => matchesSection(item, ''));
  }
  const tab = tree.find((item) => matchesSection(item, section));
  if (!tab) return [];
  return tab.type === 'group' ? [...landing(tab), ...tab.children] : [tab];
}

/**
 * Breadcrumbs that start at the tab's landing when the page is in a catalog,
 * otherwise at the site home.
 */
export function sectionBreadcrumbs(crumbs: Breadcrumb[], path: string): Breadcrumb[] {
  const section = sectionOf(path);
  if (section === '' || crumbs.length === 0) return crumbs;
  const home = { label: 'Home', href: '/' };
  const tab = {
    label: section === 'components' ? 'Components' : section === 'blocks' ? 'Blocks' : 'Chat',
    href: `/${section}/`,
  };
  const tabHref = trim(tab.href);
  const rest = crumbs.filter((crumb) => {
    const href = crumb.href ? trim(crumb.href) : null;
    if (href === '/' || href === tabHref) return false;
    // Nimbus also emits the folder group with the same label and no useful href.
    if (!href && crumb.label === tab.label) return false;
    return true;
  });
  return [home, tab, ...rest];
}
