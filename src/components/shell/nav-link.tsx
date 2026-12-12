import type { ReactElement, ReactNode } from 'react';

import type { IconName } from '../icon/icons';

/** One place of a product's navigation: where it goes, its word, its icon, and whether the person is there. */
export interface NavItem {
  href: string;
  label: string;
  /** An icon of Guadua's set, or a drawing of the product's own (an assistant's face). */
  icon: IconName | ReactElement;
  current?: boolean;
}

/** What a link of the shell needs from the product's router. */
export interface NavLinkProps {
  href: string;
  className: string;
  'aria-current'?: 'page';
  'aria-label'?: string;
  /** Set while the link is out of sight (the logo in the folded rail): it stays mounted so it can fade back. */
  'aria-hidden'?: boolean;
  tabIndex?: number;
  onClick?: () => void;
  children: ReactNode;
}

/**
 * Draws a link of the shell. Guadua imports no router: a product gives its own (`(props) => <Link to={props.href}
 * {...props} />`), so every link is the router's, preloads and keeps its history. The default is a plain anchor.
 */
export type RenderLink = (props: NavLinkProps) => ReactElement;

export const plainLink: RenderLink = ({ href, children, ...rest }) => (
  <a href={href} {...rest}>
    {children}
  </a>
);
