import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';

const ICON_BUTTON =
  'steady-hit text-ink hover:bg-paper grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-150 active:scale-[0.92]';

/**
 * The phone's bar: the menu, the page's name, search and one action, on white that blurs what scrolls under it. Hidden
 * on a computer, where the sidebar and the page's own heading say the same.
 */
export function PhoneHeader({
  hidden = false,
  menuOpen,
  onMenu,
  onSearch,
  title,
  action,
  actionSlot,
  labels,
}: {
  hidden?: boolean;
  menuOpen: boolean;
  onMenu: () => void;
  onSearch?: () => void;
  title: ReactNode;
  action?: ReactNode;
  /**
   * Receives the element a page's own action is drawn into (`PhoneAction`), at the right of the bar after `action`.
   * Empty, it takes no room.
   */
  actionSlot?: (element: HTMLDivElement | null) => void;
  labels: { openMenu: string; search: string };
}) {
  return (
    <header
      className={`sticky top-0 z-20 h-[60px] items-center gap-1 bg-white/80 px-2 shadow-[0_1px_0_var(--color-hairline)] backdrop-blur-xl backdrop-saturate-150 lg:hidden ${
        hidden ? 'hidden' : 'flex'
      }`}
    >
      <Button
        className={ICON_BUTTON}
        onClick={onMenu}
        aria-label={labels.openMenu}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
      >
        <Icon name="menu" size={18} />
      </Button>
      <div className="flex min-w-0 flex-1 items-center pl-1">
        {typeof title === 'string' ? <PhoneTitle>{title}</PhoneTitle> : title}
      </div>
      {onSearch && (
        <Button className={ICON_BUTTON} onClick={onSearch} aria-label={labels.search} aria-haspopup="dialog">
          <Icon name="search" size={18} />
        </Button>
      )}
      {action !== undefined && (
        <div className="flex shrink-0 items-center gap-2 pr-1 empty:hidden">{action}</div>
      )}
      <div ref={actionSlot} className="flex shrink-0 items-center gap-2 pr-1 empty:hidden" />
    </header>
  );
}

/** A page's name in the phone's bar, in the serif. */
export function PhoneTitle({ children }: { children: ReactNode }) {
  return (
    <span
      className="title-serif text-ink truncate text-[22px] leading-none tracking-[-0.02em]"
      role="heading"
      aria-level={1}
    >
      {children}
    </span>
  );
}
