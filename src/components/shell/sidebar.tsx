import { useShortcutHint } from '@ui-sdk/react/shortcuts';
import { isValidElement } from 'react';
import type { ReactNode } from 'react';

import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { hitBridge } from '../recipes';
import { Tip, TipGroupBubble, useTipGroup } from '../tip/tip';
import type { TipGroup } from '../tip/tip';
import { plainLink } from './nav-link';
import type { NavItem, RenderLink } from './nav-link';

/** How far a tip stands from the folded rail, so it clears the ink. */
const TIP_OFFSET = { link: 24, toggle: { rail: 30, open: 24 } } as const;

/** The height of a row plus the gap between rows: the step the pill slides by. */
const ROW_STEP = 42;

export interface SidebarLabels {
  navigation: string;
  openMenu: string;
  collapseMenu: string;
  home: string;
}

const SPANISH: SidebarLabels = {
  navigation: 'Navegación',
  openMenu: 'Abrir el menú',
  collapseMenu: 'Plegar el menú',
  home: 'Inicio',
};

const NO_ITEMS: NavItem[] = [];

/**
 * The product's menu, in ink: its logo, search, the places, settings and the account at the foot. 252 px open and 76 px
 * folded to a rail; a person folds it, a page never does. The place you are on is a white pill that slides to the new
 * place in 250 ms, with a gold dot: on most screens the one gold mark. Folded, every place keeps its word in a tip. No
 * counts and no badges: what needs attention is said on the page it belongs to (docs/ui-system.md, "The sidebar").
 *
 * Drawn by `AppShell` twice: in the desktop column and in the phone's drawer (`onNavigate` closes it).
 */
export function Sidebar({
  logo,
  mark,
  homeHref = '/',
  items,
  footerItems = NO_ITEMS,
  account,
  search,
  rail = false,
  onToggleRail,
  onNavigate,
  renderLink = plainLink,
  labels = SPANISH,
}: {
  /** The product's logo, about 24 px tall, in white (`currentColor`). */
  logo: ReactNode;
  /** The product's mark, shown in the folded rail where the logo was. */
  mark?: ReactNode;
  homeHref?: string;
  items: NavItem[];
  /** Places at the foot, above the account: settings. */
  footerItems?: NavItem[];
  /** The account at the foot (`AccountMenu`). */
  account?: ReactNode;
  /** The search that opens the command palette, with its keys (`mod+k`). */
  search?: { label: string; keys?: string; onSearch: () => void };
  rail?: boolean;
  onToggleRail?: () => void;
  onNavigate?: () => void;
  renderLink?: RenderLink;
  labels?: SidebarLabels;
}) {
  const tips = useTipGroup();
  const hereIndex = items.findIndex((item) => item.current === true);
  return (
    <div className="flex min-h-full flex-col px-3 pt-[calc(22px+env(safe-area-inset-top))] pb-[calc(12px+env(safe-area-inset-bottom))] [&_:focus-visible]:outline-white">
      <div className={`flex min-h-10 items-center ${rail ? 'justify-center' : 'justify-between pl-2.5'}`}>
        {!rail &&
          renderLink({
            href: homeHref,
            className: 'flex text-white',
            'aria-label': labels.home,
            onClick: onNavigate,
            children: logo,
          })}
        {onToggleRail && <RailToggle rail={rail} mark={mark} labels={labels} onToggle={onToggleRail} />}
      </div>

      {search && <SearchButton rail={rail} search={search} tips={tips} />}
      {rail && <TipGroupBubble group={tips} sideOffset={TIP_OFFSET.link} />}

      <nav className={search ? 'mt-3' : 'mt-6'} aria-label={labels.navigation}>
        <ul className="relative grid gap-0.5">
          <span
            className={`ease-brand pointer-events-none absolute inset-x-0 top-0 h-10 rounded-full bg-white/13 transition-[translate,opacity] duration-250 motion-reduce:transition-none ${
              hereIndex === -1 ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ translate: `0 ${Math.max(hereIndex, 0) * ROW_STEP}px` }}
            aria-hidden="true"
          />
          {items.map((item) => (
            <li key={item.href}>
              <Place
                item={item}
                rail={rail}
                tips={tips}
                onNavigate={onNavigate}
                renderLink={renderLink}
                slides
              />
            </li>
          ))}
        </ul>
      </nav>

      {footerItems.length > 0 && (
        <ul className="mt-auto grid gap-0.5 pt-6">
          {footerItems.map((item) => (
            <li key={item.href}>
              <Place item={item} rail={rail} onNavigate={onNavigate} renderLink={renderLink} slides={false} />
            </li>
          ))}
        </ul>
      )}

      {account !== undefined && (
        <div
          className={`${footerItems.length > 0 ? 'mt-2' : 'mt-auto'} border-t border-white/12 pt-2 ${rail ? 'flex justify-center' : ''}`}
        >
          {account}
        </div>
      )}
    </div>
  );
}

/** One place: its icon and word, the gold dot when the person is there, and its word in a tip when folded. */
function Place({
  item,
  rail,
  tips,
  onNavigate,
  renderLink,
  slides,
}: {
  item: NavItem;
  rail: boolean;
  tips?: TipGroup;
  onNavigate?: () => void;
  renderLink: RenderLink;
  /** Whether the sliding pill draws its ground; a place at the foot draws its own. */
  slides: boolean;
}) {
  const current = item.current === true;
  let ground = 'text-white/74 hover:bg-white/8 hover:text-white';
  if (current) {
    ground = slides ? 'font-medium text-white' : 'bg-white/13 font-medium text-white';
  }
  const link = renderLink({
    href: item.href,
    onClick: onNavigate,
    'aria-current': current ? 'page' : undefined,
    className: `relative flex h-10 items-center gap-3 rounded-full text-[15px] transition-colors duration-150 ${hitBridge} ${
      rail ? 'justify-center' : 'px-3'
    } ${ground}`,
    children: (
      <>
        {isValidElement(item.icon) ? (
          item.icon
        ) : (
          <Icon name={item.icon} size={18} className={current ? 'text-white' : 'text-white/56'} />
        )}
        <span className={rail ? 'sr-only' : undefined}>{item.label}</span>
        {current && (
          <span
            className={`bg-bloom motion-safe:animate-nav-dot rounded-full ${rail ? 'absolute top-2 right-2 size-1.5' : 'ml-auto size-[7px]'}`}
            aria-hidden="true"
          />
        )}
      </>
    ),
  });
  if (!rail) {
    return link;
  }
  return (
    <Tip label={item.label} group={tips} sideOffset={TIP_OFFSET.link}>
      {link}
    </Tip>
  );
}

/** Folds the menu to its rail and opens it again; folded, the product's mark turns into the panel icon under the pointer. */
function RailToggle({
  rail,
  mark,
  labels,
  onToggle,
}: {
  rail: boolean;
  mark: ReactNode;
  labels: SidebarLabels;
  onToggle: () => void;
}) {
  const label = rail ? labels.openMenu : labels.collapseMenu;
  const showsMark = rail && mark !== undefined;
  return (
    <Tip label={label} sideOffset={rail ? TIP_OFFSET.toggle.rail : TIP_OFFSET.toggle.open}>
      <Button
        className="group/toggle relative grid size-10 place-items-center rounded-full text-white/56 transition-colors hover:bg-white/8 hover:text-white"
        onClick={onToggle}
        aria-label={label}
      >
        {showsMark && (
          <span className="ease-brand absolute grid size-[26px] place-items-center text-white transition-[opacity,scale] duration-250 group-hover/toggle:scale-75 group-hover/toggle:opacity-0 group-focus-visible/toggle:opacity-0">
            {mark}
          </span>
        )}
        <Icon
          name="panel-left"
          size={18}
          className={
            showsMark
              ? 'ease-brand scale-75 opacity-0 transition-[opacity,scale] duration-250 group-hover/toggle:scale-100 group-hover/toggle:opacity-100 group-focus-visible/toggle:scale-100 group-focus-visible/toggle:opacity-100'
              : undefined
          }
        />
      </Button>
    </Tip>
  );
}

/** The search at the top of the menu: it opens the command palette and says its keys. */
function SearchButton({
  rail,
  search,
  tips,
}: {
  rail: boolean;
  search: { label: string; keys?: string; onSearch: () => void };
  tips: TipGroup;
}) {
  const keys = useShortcutHint(search.keys ?? 'mod+k');
  const button = (
    <Button
      className={`group/search mt-5 flex h-10 w-full items-center gap-3 rounded-full text-[15px] text-white/74 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] transition-[background-color,color,box-shadow] duration-150 hover:bg-white/8 hover:text-white hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)] ${
        rail ? 'justify-center' : 'px-3'
      }`}
      onClick={search.onSearch}
      aria-label={rail ? search.label : undefined}
      aria-keyshortcuts={keys.ariaKeyshortcuts}
      aria-haspopup="dialog"
    >
      <Icon
        name="search"
        size={18}
        className="text-white/56 transition-colors group-hover/search:text-white"
      />
      {!rail && (
        <>
          <span>{search.label}</span>
          <kbd className="ml-auto rounded-md bg-white/10 px-1.5 py-0.5 font-sans text-[12px] text-white/64">
            {keys.text}
          </kbd>
        </>
      )}
    </Button>
  );
  if (!rail) {
    return button;
  }
  return (
    <Tip label={`${search.label} · ${keys.text}`} group={tips}>
      {button}
    </Tip>
  );
}
