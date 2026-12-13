import type { ReactNode } from 'react';

/**
 * The documentation page a component's `<name>.examples.tsx` exports as `docs`. The documentation site
 * renders every one of them as a page. Never part of the published package.
 */
export interface ComponentDocs {
  /** The page title: the component's name (`Button`, `DataTable`). */
  title: string;
  /** The sidebar group the page belongs to. */
  category: DocsCategory;
  /** What the component is for and when to use it, in one or two sentences. */
  description: string;
  /**
   * What a keyboard and a screen reader meet, when it is more than the ui-sdk part it is built on says: the keys it
   * answers, where focus goes, what is announced. The site's Accessibility section. Optional.
   */
  accessibility?: string;
  /** Live examples, from the simplest to the most complete. */
  examples: ComponentExample[];
}

/** The sidebar groups of the documentation site, in display order. */
export const DOCS_CATEGORIES = [
  'Foundations',
  'Shell',
  'Actions',
  'Forms',
  'Overlays',
  'Layout',
  'Feedback',
  'Data',
  'Charts',
  'Chat',
  'Media',
] as const;

/** A sidebar group of the documentation site. */
export type DocsCategory = (typeof DOCS_CATEGORIES)[number];

/** One live example: a title, an optional explanation and what it renders. */
export interface ComponentExample {
  title: string;
  description?: string;
  render: () => ReactNode;
}
