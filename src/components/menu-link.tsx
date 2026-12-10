import type { ComponentProps } from 'react';

/**
 * A menu row that is a link: the element a `MenuItem` renders as (`render={<MenuLink href="…" />}`), so the row keeps
 * the menu's keys and roles and the browser keeps the link's own (a new tab, a copy of the address). The row's text
 * arrives as its children.
 */
export function MenuLink({
  external = false,
  children,
  ...props
}: ComponentProps<'a'> & { external?: boolean }) {
  return (
    <a target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined} {...props}>
      {children}
    </a>
  );
}
