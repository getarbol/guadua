import type { ReactNode } from 'react';

import { Icon } from '../icon/icon';
import { plainLink } from './nav-link';
import type { RenderLink } from './nav-link';

/**
 * The bar across the top of a page that folds the product's menu away (a consultation, an editor): the way back at the
 * left, the page's own controls after it (`start`) and its actions at the right. It sticks to the top. The bar is its
 * own container (`@container/bar`), so as the page narrows the back link keeps only its arrow, and children can fold
 * their words the same way (`@max-[50rem]/bar:sr-only`), so every action always fits.
 *
 * @example
 * <TopBar back={{ href: '/consultations', label: 'Consultas' }} renderLink={routerLink} start={<TemplateChip />}>
 *   <Button className={button({ tone: 'ink' })}>Terminar</Button>
 * </TopBar>
 */
export function TopBar({
  back,
  renderLink = plainLink,
  start,
  children,
}: {
  /** Where the arrow at the left goes, and its word. */
  back?: { href: string; label: string };
  /** The product's router link. Default: a plain anchor. */
  renderLink?: RenderLink;
  /** What follows the way back: the page's name, a chip. */
  start?: ReactNode;
  /** The page's actions, at the right. */
  children?: ReactNode;
}) {
  return (
    <div className="@container/bar sticky top-0 z-[6] flex h-[60px] shrink-0 items-center gap-2 bg-white px-4 max-[420px]:gap-1 lg:h-[68px] lg:px-8 print:hidden">
      {back !== undefined &&
        renderLink({
          href: back.href,
          className:
            'text-ink hover:bg-ghost -ml-1.5 inline-flex h-10 items-center gap-1 rounded-full pr-3.5 pl-1.5 text-[18px] transition-colors duration-150 @max-[50rem]/bar:pr-1.5',
          children: (
            <>
              <Icon name="chevron-left" />
              <span className="@max-[50rem]/bar:sr-only">{back.label}</span>
            </>
          ),
        })}
      {start}
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}
